package com.farmlink.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

public record OrderCreateRequest(
        @NotEmpty(message = "Order must contain at least one item")
        @Valid
        List<OrderItemRequest> items,

        @NotBlank(message = "Delivery address is required")
        @Size(max = 300, message = "Delivery address must be at most 300 characters")
        String deliveryAddress,

        @NotBlank(message = "Delivery district is required")
        @Size(max = 120, message = "Delivery district must be at most 120 characters")
        String deliveryDistrict,

        @Size(max = 300, message = "Notes must be at most 300 characters")
        String notes
) {
}
