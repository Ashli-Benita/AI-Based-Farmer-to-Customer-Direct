package com.farmlink.backend.controller;

import com.farmlink.backend.dto.ApiResponse;
import com.farmlink.backend.dto.MarketPriceRequest;
import com.farmlink.backend.dto.MarketPriceResponse;
import com.farmlink.backend.dto.PriceRecommendationResponse;
import com.farmlink.backend.service.MarketPriceService;
import com.farmlink.backend.service.PriceRecommendationService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class MarketPriceController {

    private final MarketPriceService marketPriceService;
    private final PriceRecommendationService priceRecommendationService;

    public MarketPriceController(
            MarketPriceService marketPriceService,
            PriceRecommendationService priceRecommendationService) {
        this.marketPriceService = marketPriceService;
        this.priceRecommendationService = priceRecommendationService;
    }

    @GetMapping("/market-prices")
    public ApiResponse<List<MarketPriceResponse>> listMarketPrices(
            @RequestParam(required = false) String commodity,
            @RequestParam(required = false) String district) {
        return ApiResponse.ok(
                "Market prices fetched successfully",
                marketPriceService.searchMarketPrices(commodity, district));
    }

    @GetMapping("/market-prices/meta")
    public ApiResponse<Map<String, List<String>>> getMarketPriceMeta() {
        return ApiResponse.ok(
                "Market price metadata fetched",
                marketPriceService.getMetadata());
    }

    @PostMapping("/market-prices")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MarketPriceResponse>> addMarketPrice(
            @Valid @RequestBody MarketPriceRequest request) {
        MarketPriceResponse created = marketPriceService.addMarketPrice(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Market price record saved", created));
    }

    @GetMapping("/price-recommendation")
    public ApiResponse<PriceRecommendationResponse> recommendPrice(
            @RequestParam String commodity,
            @RequestParam(required = false) String variety,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String marketName) {
        return ApiResponse.ok(
                "Price recommendation computed successfully",
                priceRecommendationService.recommend(commodity, variety, district, marketName));
    }
}
