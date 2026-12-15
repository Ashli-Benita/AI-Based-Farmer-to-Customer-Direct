package com.farmlink.backend.dto;

import com.farmlink.backend.entity.MarketPrice;
import com.farmlink.backend.entity.VerificationStatus;
import java.math.BigDecimal;
import java.time.LocalDate;

public record MarketPriceResponse(
        Long id,
        String commodityEn,
        String commodityTa,
        String variety,
        String marketName,
        String district,
        String state,
        LocalDate priceDate,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        BigDecimal modalPrice,
        String unit,
        String sourceName,
        VerificationStatus verificationStatus
) {
    public static MarketPriceResponse fromEntity(MarketPrice mp) {
        return new MarketPriceResponse(
                mp.getId(),
                mp.getCommodityEn(),
                mp.getCommodityTa(),
                mp.getVariety(),
                mp.getMarketName(),
                mp.getDistrict(),
                mp.getState(),
                mp.getPriceDate(),
                mp.getMinPrice(),
                mp.getMaxPrice(),
                mp.getModalPrice(),
                mp.getUnit(),
                mp.getSourceName(),
                mp.getVerificationStatus()
        );
    }
}
