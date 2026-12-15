package com.farmlink.backend.dto;

import com.farmlink.backend.entity.VerificationStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public record PriceObservationRequest(
        @NotBlank(message = "Commodity name is required")
        String commodityEn,
        String variety,
        @NotBlank(message = "District is required")
        String district,
        @NotNull(message = "Observation date is required")
        LocalDate observationDate,
        BigDecimal farmerSellingPrice,
        BigDecimal wholesalePrice,
        BigDecimal retailPrice,
        String unit,
        VerificationStatus farmerPriceStatus,
        VerificationStatus wholesalePriceStatus,
        VerificationStatus retailPriceStatus,
        @NotBlank(message = "Source name is required")
        String sourceName,
        String notes
) {
}
