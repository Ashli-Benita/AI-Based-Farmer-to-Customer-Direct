package com.farmlink.backend.controller;

import com.farmlink.backend.dto.ApiResponse;
import com.farmlink.backend.dto.NotificationResponse;
import com.farmlink.backend.security.UserPrincipal;
import com.farmlink.backend.service.NotificationService;
import java.util.List;
import java.util.Map;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ApiResponse<Map<String, Object>> listMyNotifications(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<NotificationResponse> items = notificationService.listMyNotifications(principal.getId());
        long unreadCount = notificationService.countUnread(principal.getId());
        return ApiResponse.ok(
                "Notifications fetched",
                Map.of("items", items, "unreadCount", unreadCount));
    }

    @PatchMapping("/{id}/read")
    public ApiResponse<Void> markRead(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        notificationService.markAsRead(principal.getId(), id);
        return ApiResponse.ok("Notification marked as read", null);
    }

    @PatchMapping("/read-all")
    public ApiResponse<Void> markAllRead(@AuthenticationPrincipal UserPrincipal principal) {
        notificationService.markAllAsRead(principal.getId());
        return ApiResponse.ok("All notifications marked as read", null);
    }
}
