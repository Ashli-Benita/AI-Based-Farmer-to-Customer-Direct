package com.farmlink.backend.dto;

import com.farmlink.backend.entity.AvailabilityStatus;
import jakarta.validation.constraints.NotNull;

public record ProductAvailabilityRequest(
        @NotNull(message = "Availability status is required")
        AvailabilityStatus availabilityStatus
) {
}
