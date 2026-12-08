package com.farmlink.backend.dto;

import com.farmlink.backend.entity.Role;
import java.util.Map;

public record DashboardSummaryResponse(
        Role role,
        String welcomeTitle,
        Map<String, Object> metrics,
        UserSummaryResponse user
) {
}
