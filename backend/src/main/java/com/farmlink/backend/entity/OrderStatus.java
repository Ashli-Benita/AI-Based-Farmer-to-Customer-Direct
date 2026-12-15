package com.farmlink.backend.entity;

/**
 * Mirrors `order_status` ENUM in `orders`.
 */
public enum OrderStatus {
    PENDING,
    CONFIRMED,
    DISPATCHED,
    DELIVERED,
    CANCELLED
}
