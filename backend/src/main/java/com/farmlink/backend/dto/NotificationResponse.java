package com.farmlink.backend.dto;

import com.farmlink.backend.entity.Notification;
import java.time.Instant;

public record NotificationResponse(
        Long id,
        String title,
        String message,
        String notificationType,
        boolean read,
        Instant createdAt
) {
    public static NotificationResponse fromEntity(Notification n) {
        return new NotificationResponse(
                n.getId(),
                n.getTitle(),
                n.getMessage(),
                n.getNotificationType(),
                n.isRead(),
                n.getCreatedAt()
        );
    }
}
