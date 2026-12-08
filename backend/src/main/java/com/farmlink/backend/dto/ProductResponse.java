package com.farmlink.backend.dto;

import com.farmlink.backend.entity.AvailabilityStatus;
import com.farmlink.backend.entity.ListingSource;
import com.farmlink.backend.entity.Product;
import java.math.BigDecimal;
import java.time.Instant;

public record ProductResponse(
        Long id,
        Long categoryId,
        String categoryNameEn,
        String categoryNameTa,
        String nameEn,
        String nameTa,
        String variety,
        BigDecimal quantity,
        String unit,
        BigDecimal expectedPricePerUnit,
        String locationVillage,
        String locationDistrict,
        AvailabilityStatus availabilityStatus,
        ListingSource listingSource,
        Long farmerProfileId,
        String farmerName,
        String farmerPhone,
        String createdByAssistantName,
        Instant createdAt,
        Instant updatedAt
) {
    public static ProductResponse fromEntity(Product product) {
        String assistantName = product.getCreatedByAssistant() != null
                ? product.getCreatedByAssistant().getUser().getFullName()
                : null;

        return new ProductResponse(
                product.getId(),
                product.getCategory().getId(),
                product.getCategory().getNameEn(),
                product.getCategory().getNameTa(),
                product.getNameEn(),
                product.getNameTa(),
                product.getVariety(),
                product.getQuantity(),
                product.getUnit(),
                product.getExpectedPricePerUnit(),
                product.getLocationVillage(),
                product.getLocationDistrict(),
                product.getAvailabilityStatus(),
                product.getListingSource(),
                product.getFarmer().getId(),
                product.getFarmer().getUser().getFullName(),
                product.getFarmer().getUser().getPhone(),
                assistantName,
                product.getCreatedAt(),
                product.getUpdatedAt()
        );
    }
}
