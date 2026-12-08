package com.farmlink.backend.dto;

import com.farmlink.backend.entity.Role;
import java.util.Map;

public record UserSummaryResponse(
        Long id,
        String fullName,
        String phone,
        String email,
        Role role,
        String preferredLanguage,
        Map<String, Object> profile
) {
}
