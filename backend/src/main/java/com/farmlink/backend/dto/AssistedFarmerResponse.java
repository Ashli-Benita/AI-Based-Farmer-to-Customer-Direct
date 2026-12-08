package com.farmlink.backend.dto;

import com.farmlink.backend.entity.FarmerProfile;
import java.time.Instant;

public record AssistedFarmerResponse(
        Long farmerProfileId,
        Long userId,
        String fullName,
        String phone,
        String village,
        String taluk,
        String district,
        String primaryCrops,
        boolean hasSmartphone,
        boolean consentGiven,
        Instant consentRecordedAt,
        String registeredByAssistantName,
        String registeredByAssistantCode,
        long totalListings,
        Instant createdAt
) {
    public static AssistedFarmerResponse fromEntity(FarmerProfile fp, long totalListings) {
        String assistantName = fp.getRegisteredByAssistant() != null
                ? fp.getRegisteredByAssistant().getUser().getFullName()
                : null;
        String assistantCode = fp.getRegisteredByAssistant() != null
                ? fp.getRegisteredByAssistant().getAssistantCode()
                : null;

        return new AssistedFarmerResponse(
                fp.getId(),
                fp.getUser().getId(),
                fp.getUser().getFullName(),
                fp.getUser().getPhone(),
                fp.getVillage(),
                fp.getTaluk(),
                fp.getDistrict(),
                fp.getPrimaryCrops(),
                fp.isHasSmartphone(),
                fp.isConsentGiven(),
                fp.getConsentRecordedAt(),
                assistantName,
                assistantCode,
                totalListings,
                fp.getCreatedAt()
        );
    }
}
