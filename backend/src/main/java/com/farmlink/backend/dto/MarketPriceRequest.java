package com.farmlink.backend.dto;

import com.farmlink.backend.entity.VerificationStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public record MarketPriceRequest(
        @NotBlank(message = "Commodity name is required")
        String commodityEn,
        String commodityTa,
        String variety,
        @NotBlank(message = "Market name is required")
        String marketName,
        @NotBlank(message = "District is required")
        String district,
        @NotNull(message = "Price date is required")
        LocalDate priceDate,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        @NotNull(message = "Modal price is required")
        @DecimalMin(value = "0.50", message = "Modal price must be positive")
        BigDecimal modalPrice,
        String unit,
        @NotBlank(message = "Source name is required")
        String sourceName,
        VerificationStatus verificationStatus
) {
}
