package com.farmlink.backend.controller;

import com.farmlink.backend.dto.ApiResponse;
import com.farmlink.backend.dto.DashboardSummaryResponse;
import com.farmlink.backend.security.UserPrincipal;
import com.farmlink.backend.service.DashboardService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Exposes role-specific dashboard summary endpoints guarded by Spring Security URL rules.
 */
@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/farmer")
    public ApiResponse<DashboardSummaryResponse> farmerDashboard(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok("Farmer dashboard loaded",
                dashboardService.getSummaryForUser(principal.getId()));
    }

    @GetMapping("/assistant")
    public ApiResponse<DashboardSummaryResponse> assistantDashboard(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok("Assistant dashboard loaded",
                dashboardService.getSummaryForUser(principal.getId()));
    }

    @GetMapping("/buyer")
    public ApiResponse<DashboardSummaryResponse> buyerDashboard(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok("Buyer dashboard loaded",
                dashboardService.getSummaryForUser(principal.getId()));
    }

    @GetMapping("/admin")
    public ApiResponse<DashboardSummaryResponse> adminDashboard(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok("Admin dashboard loaded",
                dashboardService.getSummaryForUser(principal.getId()));
    }
}
