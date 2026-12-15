package com.farmlink.backend.dto;

import com.farmlink.backend.entity.BuyerType;
import com.farmlink.backend.entity.Order;
import com.farmlink.backend.entity.OrderStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
        Long id,
        Long buyerUserId,
        String buyerName,
        String buyerPhone,
        BuyerType buyerType,
        BigDecimal totalAmount,
        String deliveryAddress,
        String deliveryDistrict,
        OrderStatus orderStatus,
        String notes,
        List<OrderItemResponse> items,
        Instant createdAt,
        Instant updatedAt
) {
    public static OrderResponse fromEntity(Order order) {
        return new OrderResponse(
                order.getId(),
                order.getBuyer().getId(),
                order.getBuyer().getFullName(),
                order.getBuyer().getPhone(),
                order.getBuyerType(),
                order.getTotalAmount(),
                order.getDeliveryAddress(),
                order.getDeliveryDistrict(),
                order.getOrderStatus(),
                order.getNotes(),
                order.getItems().stream().map(OrderItemResponse::fromEntity).toList(),
                order.getCreatedAt(),
                order.getUpdatedAt()
        );
    }
}
