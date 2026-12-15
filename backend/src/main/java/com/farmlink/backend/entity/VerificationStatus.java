package com.farmlink.backend.entity;

/**
 * Mirrors `verification_status` ENUM in `market_prices` and `price_observations`.
 */
public enum VerificationStatus {
    VERIFIED,
    ESTIMATED,
    UNAVAILABLE
}
