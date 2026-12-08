package com.farmlink.backend.dto;

import com.farmlink.backend.entity.Category;

public record CategoryResponse(
        Long id,
        String nameEn,
        String nameTa,
        String description
) {
    public static CategoryResponse fromEntity(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getNameEn(),
                category.getNameTa(),
                category.getDescription()
        );
    }
}
