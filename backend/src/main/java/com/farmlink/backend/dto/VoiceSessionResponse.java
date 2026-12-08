package com.farmlink.backend.dto;

import com.farmlink.backend.entity.VoiceActionStatus;
import com.farmlink.backend.entity.VoiceSession;
import java.math.BigDecimal;
import java.time.Instant;

public record VoiceSessionResponse(
        Long id,
        String languageCode,
        String transcriptText,
        String detectedIntent,
        String extractedCommodityEn,
        String extractedCommodityTa,
        Long suggestedCategoryId,
        String suggestedCategoryNameEn,
        BigDecimal extractedQuantity,
        String extractedUnit,
        BigDecimal extractedPrice,
        VoiceActionStatus actionStatus,
        boolean requiresPriceInput,
        String confirmationPromptTa,
        String confirmationPromptEn,
        String spokenResponseTa,
        Long createdProductId,
        Instant createdAt
) {
    public static VoiceSessionResponse fromHistoryEntity(VoiceSession session) {
        return new VoiceSessionResponse(
                session.getId(),
                session.getLanguageCode(),
                session.getTranscriptText(),
                session.getDetectedIntent(),
                session.getExtractedCommodity(),
                null,
                null,
                null,
                session.getExtractedQuantity(),
                session.getExtractedUnit(),
                session.getExtractedPrice(),
                session.getActionStatus(),
                session.getExtractedPrice() == null,
                null,
                null,
                null,
                session.getCreatedProduct() != null ? session.getCreatedProduct().getId() : null,
                session.getCreatedAt()
        );
    }
}
