package com.farmlink.backend.dto;

import com.farmlink.backend.entity.PriceObservation;
import com.farmlink.backend.entity.VerificationStatus;
import java.math.BigDecimal;
import java.time.LocalDate;

public record PriceObservationResponse(
        Long id,
        String commodityEn,
        String variety,
        String district,
        LocalDate observationDate,
        BigDecimal farmerSellingPrice,
        BigDecimal wholesalePrice,
        BigDecimal retailPrice,
        BigDecimal livePlatformFarmerAvg,
        String unit,
        VerificationStatus farmerPriceStatus,
        VerificationStatus wholesalePriceStatus,
        VerificationStatus retailPriceStatus,
        String sourceName,
        String notes
) {
    public static PriceObservationResponse fromEntity(
            PriceObservation po, BigDecimal livePlatformFarmerAvg) {
        return new PriceObservationResponse(
                po.getId(),
                po.getCommodityEn(),
                po.getVariety(),
                po.getDistrict(),
                po.getObservationDate(),
                po.getFarmerSellingPrice(),
                po.getWholesalePrice(),
                po.getRetailPrice(),
                livePlatformFarmerAvg,
                po.getUnit(),
                po.getFarmerPriceStatus(),
                po.getWholesalePriceStatus(),
                po.getRetailPriceStatus(),
                po.getSourceName(),
                po.getNotes()
        );
    }
}
