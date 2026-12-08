package com.farmlink.backend.dto;

import com.farmlink.backend.entity.AssistantAction;
import com.farmlink.backend.entity.AssistantActionType;
import java.time.Instant;

public record AssistantActionResponse(
        Long id,
        String assistantName,
        String assistantCode,
        Long farmerProfileId,
        String farmerName,
        Long productId,
        String productNameEn,
        AssistantActionType actionType,
        String actionSummary,
        Instant performedAt
) {
    public static AssistantActionResponse fromEntity(AssistantAction action) {
        return new AssistantActionResponse(
                action.getId(),
                action.getAssistant().getUser().getFullName(),
                action.getAssistant().getAssistantCode(),
                action.getFarmer().getId(),
                action.getFarmer().getUser().getFullName(),
                action.getProduct() != null ? action.getProduct().getId() : null,
                action.getProduct() != null ? action.getProduct().getNameEn() : null,
                action.getActionType(),
                action.getActionSummary(),
                action.getPerformedAt()
        );
    }
}
