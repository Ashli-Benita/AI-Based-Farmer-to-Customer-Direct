package com.farmlink.backend.service;

import com.farmlink.backend.dto.MarketPriceRequest;
import com.farmlink.backend.dto.MarketPriceResponse;
import com.farmlink.backend.entity.MarketPrice;
import com.farmlink.backend.entity.VerificationStatus;
import com.farmlink.backend.repository.MarketPriceRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MarketPriceService {

    private final MarketPriceRepository marketPriceRepository;

    public MarketPriceService(MarketPriceRepository marketPriceRepository) {
        this.marketPriceRepository = marketPriceRepository;
    }

    @Transactional(readOnly = true)
    public List<MarketPriceResponse> searchMarketPrices(String commodity, String district) {
        return marketPriceRepository
                .searchMarketPrices(normalizeBlank(commodity), normalizeBlank(district))
                .stream()
                .map(MarketPriceResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, List<String>> getMetadata() {
        Map<String, List<String>> meta = new LinkedHashMap<>();
        meta.put("commodities", marketPriceRepository.findDistinctCommodities());
        meta.put("districts", marketPriceRepository.findDistinctDistricts());
        return meta;
    }

    @Transactional
    public MarketPriceResponse addMarketPrice(MarketPriceRequest request) {
        MarketPrice mp = new MarketPrice();
        mp.setCommodityEn(request.commodityEn().trim());
        mp.setCommodityTa(normalizeBlank(request.commodityTa()));
        mp.setVariety(normalizeBlank(request.variety()));
        mp.setMarketName(request.marketName().trim());
        mp.setDistrict(request.district().trim());
        mp.setPriceDate(request.priceDate());
        mp.setMinPrice(request.minPrice());
        mp.setMaxPrice(request.maxPrice());
        mp.setModalPrice(request.modalPrice());
        mp.setUnit(normalizeBlank(request.unit()) != null ? request.unit().trim() : "kg");
        mp.setSourceName(request.sourceName().trim());
        mp.setVerificationStatus(
                request.verificationStatus() != null
                        ? request.verificationStatus()
                        : VerificationStatus.VERIFIED);

        return MarketPriceResponse.fromEntity(marketPriceRepository.save(mp));
    }

    private String normalizeBlank(String value) {
        return (value == null || value.trim().isEmpty()) ? null : value.trim();
    }
}
