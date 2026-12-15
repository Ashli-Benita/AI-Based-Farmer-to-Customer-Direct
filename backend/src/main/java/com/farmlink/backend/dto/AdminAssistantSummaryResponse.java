package com.farmlink.backend.dto;

import com.farmlink.backend.entity.AssistantProfile;
import java.time.Instant;

public record AdminAssistantSummaryResponse(
        Long assistantProfileId,
        String assistantCode,
        String fullName,
        String phone,
        String assignedVillage,
        String assignedDistrict,
        boolean verifiedByAdmin,
        long farmersRegistered,
        long totalActions,
        Instant createdAt
) {
    public static AdminAssistantSummaryResponse fromEntity(
            AssistantProfile ap, long farmersRegistered, long totalActions) {
        return new AdminAssistantSummaryResponse(
                ap.getId(),
                ap.getAssistantCode(),
                ap.getUser().getFullName(),
                ap.getUser().getPhone(),
                ap.getAssignedVillage(),
                ap.getAssignedDistrict(),
                ap.isVerifiedByAdmin(),
                farmersRegistered,
                totalActions,
                ap.getCreatedAt()
        );
    }
}
