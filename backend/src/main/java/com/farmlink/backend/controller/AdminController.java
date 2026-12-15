package com.farmlink.backend.controller;

import com.farmlink.backend.dto.AdminAssistantSummaryResponse;
import com.farmlink.backend.dto.ApiResponse;
import com.farmlink.backend.dto.UserSummaryResponse;
import com.farmlink.backend.service.AdminService;
import java.util.List;
import java.util.Map;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/assistants")
    public ApiResponse<List<AdminAssistantSummaryResponse>> listAssistants() {
        return ApiResponse.ok("Assistants fetched", adminService.listAssistants());
    }

    @PatchMapping("/assistants/{id}/verify")
    public ApiResponse<AdminAssistantSummaryResponse> verifyAssistant(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body) {
        boolean verified = Boolean.TRUE.equals(body.get("verified"));
        return ApiResponse.ok(
                verified ? "Village Assistant verified" : "Village Assistant unverified",
                adminService.setAssistantVerification(id, verified));
    }

    @GetMapping("/users")
    public ApiResponse<List<UserSummaryResponse>> listUsers() {
        return ApiResponse.ok("Users fetched", adminService.listRecentUsers());
    }
}
