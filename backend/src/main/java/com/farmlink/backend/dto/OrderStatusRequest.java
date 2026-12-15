package com.farmlink.backend.dto;

import com.farmlink.backend.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record OrderStatusRequest(
        @NotNull(message = "Order status is required")
        OrderStatus orderStatus
) {
}
