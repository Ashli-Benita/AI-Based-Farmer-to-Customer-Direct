package com.farmlink.backend.dto;

public record AuthResponse(
        String token,
        UserSummaryResponse user
) {
}
