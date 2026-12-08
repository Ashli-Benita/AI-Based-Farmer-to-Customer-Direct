package com.farmlink.backend.dto;

import com.farmlink.backend.entity.AvailabilityStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ProductRequest(
        @NotNull(message = "Category is required")
        Long categoryId,

        @NotBlank(message = "Product name in English is required")
        @Size(max = 120, message = "Product name must be at most 120 characters")
        String nameEn,

        @Size(max = 120, message = "Tamil product name must be at most 120 characters")
        String nameTa,

        @Size(max = 120, message = "Variety must be at most 120 characters")
        String variety,

        @NotNull(message = "Quantity is required")
        @DecimalMin(value = "0.01", message = "Quantity must be greater than zero")
        BigDecimal quantity,

        @NotBlank(message = "Unit is required")
        @Size(max = 30, message = "Unit must be at most 30 characters")
        String unit,

        @NotNull(message = "Expected selling price is required")
        @DecimalMin(value = "0.01", message = "Expected price must be greater than zero")
        BigDecimal expectedPricePerUnit,

        @Size(max = 120, message = "Village must be at most 120 characters")
        String locationVillage,

        @Size(max = 120, message = "District must be at most 120 characters")
        String locationDistrict,

        AvailabilityStatus availabilityStatus
) {
}
