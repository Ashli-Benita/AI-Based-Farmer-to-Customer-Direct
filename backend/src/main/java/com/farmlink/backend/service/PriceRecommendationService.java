package com.farmlink.backend.service;

import com.farmlink.backend.dto.MarketPriceResponse;
import com.farmlink.backend.dto.PriceRecommendationResponse;
import com.farmlink.backend.entity.MarketPrice;
import com.farmlink.backend.entity.VerificationStatus;
import com.farmlink.backend.repository.MarketPriceRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

/**
 * Provides AI/ML price recommendations by calling the Python FastAPI ML microservice,
 * with an automatic transparent fallback to historical MySQL modal-price baselines.
 */
@Service
public class PriceRecommendationService {

    private static final String DISCLAIMER =
            "Recommended price range is an informational reference from historical market data "
                    + "and does not guarantee a sale at the suggested price.";

    private final MarketPriceRepository marketPriceRepository;
    private final RestClient restClient;

    public PriceRecommendationService(
            MarketPriceRepository marketPriceRepository,
            @Value("${farmlink.ml-service.url:http://localhost:8000}") String mlServiceUrl) {
        this.marketPriceRepository = marketPriceRepository;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(1500);
        factory.setReadTimeout(2500);
        this.restClient = RestClient.builder()
                .baseUrl(mlServiceUrl)
                .requestFactory(factory)
                .build();
    }

    @Transactional(readOnly = true)
    public PriceRecommendationResponse recommend(
            String commodity, String variety, String district, String marketName) {
        String cleanCommodity = commodity == null ? "" : commodity.trim();
        if (cleanCommodity.isEmpty()) {
            throw new IllegalArgumentException("Commodity name is required for price recommendation.");
        }

        String cleanDistrict = normalizeBlank(district);
        String cleanVariety = normalizeBlank(variety);
        String cleanMarket = normalizeBlank(marketName);

        List<MarketPrice> matches = marketPriceRepository.searchMarketPrices(cleanCommodity, cleanDistrict);
        if (matches.isEmpty() && cleanDistrict != null) {
            // Broaden across Tamil Nadu if district-specific records are unavailable
            matches = marketPriceRepository.searchMarketPrices(cleanCommodity, null);
        }

        List<MarketPriceResponse> recentRecords = matches.stream()
                .limit(10)
                .map(MarketPriceResponse::fromEntity)
                .toList();

        MarketPrice latest = matches.isEmpty() ? null : matches.get(0);
        String sourceName = latest != null
                ? latest.getSourceName()
                : "No verified MySQL market bulletin found for this commodity";
        LocalDate latestDate = latest != null ? latest.getPriceDate() : null;
        VerificationStatus verificationStatus = latest != null
                ? latest.getVerificationStatus()
                : VerificationStatus.UNAVAILABLE;
        String unit = latest != null ? latest.getUnit() : "kg";

        // 1. Try Python FastAPI Scikit-learn microservice first
        Map<String, Object> mlResult = tryCallMlService(
                cleanCommodity, cleanVariety, cleanDistrict, cleanMarket);

        if (mlResult != null && mlResult.get("recommended_modal") != null) {
            BigDecimal recMin = toBigDecimal(mlResult.get("recommended_min"));
            BigDecimal recModal = toBigDecimal(mlResult.get("recommended_modal"));
            BigDecimal recMax = toBigDecimal(mlResult.get("recommended_max"));
            String modelType = String.valueOf(mlResult.getOrDefault("model_type", "RandomForestRegressor"));
            Object samples = mlResult.getOrDefault("training_samples", 0);

            return new PriceRecommendationResponse(
                    cleanCommodity,
                    cleanVariety,
                    cleanDistrict,
                    unit,
                    recMin,
                    recModal,
                    recMax,
                    "ML_MODEL",
                    modelType + " (" + samples + " training records)",
                    matches.size(),
                    sourceName,
                    latestDate,
                    latest != null ? verificationStatus : VerificationStatus.ESTIMATED,
                    DISCLAIMER,
                    recentRecords
            );
        }

        // 2. Transparent historical baseline fallback from MySQL `market_prices`
        if (matches.isEmpty()) {
            return new PriceRecommendationResponse(
                    cleanCommodity,
                    cleanVariety,
                    cleanDistrict,
                    unit,
                    null,
                    null,
                    null,
                    "UNAVAILABLE",
                    "No historical market price records found and ML service is offline.",
                    0,
                    sourceName,
                    null,
                    VerificationStatus.UNAVAILABLE,
                    DISCLAIMER,
                    List.of()
            );
        }

        BigDecimal sumModal = BigDecimal.ZERO;
        BigDecimal minObserved = null;
        BigDecimal maxObserved = null;

        for (MarketPrice row : matches) {
            sumModal = sumModal.add(row.getModalPrice());
            BigDecimal rowMin = row.getMinPrice() != null ? row.getMinPrice() : row.getModalPrice();
            BigDecimal rowMax = row.getMaxPrice() != null ? row.getMaxPrice() : row.getModalPrice();
            if (minObserved == null || rowMin.compareTo(minObserved) < 0) {
                minObserved = rowMin;
            }
            if (maxObserved == null || rowMax.compareTo(maxObserved) > 0) {
                maxObserved = rowMax;
            }
        }

        BigDecimal avgModal = sumModal.divide(
                BigDecimal.valueOf(matches.size()), 2, RoundingMode.HALF_UP);

        return new PriceRecommendationResponse(
                cleanCommodity,
                cleanVariety,
                cleanDistrict,
                unit,
                minObserved.setScale(2, RoundingMode.HALF_UP),
                avgModal,
                maxObserved.setScale(2, RoundingMode.HALF_UP),
                "HISTORICAL_BASELINE",
                "Transparent historical modal-price average from MySQL market_prices",
                matches.size(),
                sourceName,
                latestDate,
                verificationStatus,
                DISCLAIMER,
                recentRecords
        );
    }

    private Map<String, Object> tryCallMlService(
            String commodity, String variety, String district, String marketName) {
        try {
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("commodity_en", commodity);
            payload.put("variety", variety);
            payload.put("district", district);
            payload.put("market_name", marketName);
            payload.put("price_date", LocalDate.now().toString());

            return restClient.post()
                    .uri("/predict")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .body(new ParameterizedTypeReference<Map<String, Object>>() {});
        } catch (Exception ex) {
            return null;
        }
    }

    private BigDecimal toBigDecimal(Object val) {
        if (val == null) return null;
        return new BigDecimal(String.valueOf(val)).setScale(2, RoundingMode.HALF_UP);
    }

    private String normalizeBlank(String value) {
        return (value == null || value.trim().isEmpty()) ? null : value.trim();
    }
}
