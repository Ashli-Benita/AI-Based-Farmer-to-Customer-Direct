package com.farmlink.backend.dto;

public record HealthStatusResponse(
        String application,
        String status,
        String databaseStatus,
        long categoryCount
) {
}
