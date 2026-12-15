package com.farmlink.backend.dto;

import com.farmlink.backend.entity.OrderItem;
import java.math.BigDecimal;

public record OrderItemResponse(
        Long id,
        Long productId,
        String productNameEn,
        String productNameTa,
        String unit,
        Long farmerProfileId,
        String farmerName,
        BigDecimal quantity,
        BigDecimal unitPrice,
        BigDecimal subtotal
) {
    public static OrderItemResponse fromEntity(OrderItem item) {
        return new OrderItemResponse(
                item.getId(),
                item.getProduct().getId(),
                item.getProduct().getNameEn(),
                item.getProduct().getNameTa(),
                item.getProduct().getUnit(),
                item.getFarmer().getId(),
                item.getFarmer().getUser().getFullName(),
                item.getQuantity(),
                item.getUnitPrice(),
                item.getSubtotal()
        );
    }
}
