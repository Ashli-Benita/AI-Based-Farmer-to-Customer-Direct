package com.farmlink.backend.service;

import com.farmlink.backend.dto.DashboardSummaryResponse;
import com.farmlink.backend.dto.UserSummaryResponse;
import com.farmlink.backend.entity.Role;
import com.farmlink.backend.repository.AssistantProfileRepository;
import com.farmlink.backend.repository.CategoryRepository;
import com.farmlink.backend.repository.FarmerProfileRepository;
import com.farmlink.backend.repository.UserRepository;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Provides real database-backed dashboard summaries for each role.
 * Additional entity counts (products, orders, voice sessions) are added in Phases 5-11.
 */
@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final AuthService authService;
    private final UserRepository userRepository;
    private final FarmerProfileRepository farmerProfileRepository;
    private final AssistantProfileRepository assistantProfileRepository;
    private final CategoryRepository categoryRepository;

    public DashboardService(
            AuthService authService,
            UserRepository userRepository,
            FarmerProfileRepository farmerProfileRepository,
            AssistantProfileRepository assistantProfileRepository,
            CategoryRepository categoryRepository) {
        this.authService = authService;
        this.userRepository = userRepository;
        this.farmerProfileRepository = farmerProfileRepository;
        this.assistantProfileRepository = assistantProfileRepository;
        this.categoryRepository = categoryRepository;
    }

    public DashboardSummaryResponse getSummaryForUser(Long userId) {
        UserSummaryResponse user = authService.getCurrentUser(userId);
        Map<String, Object> metrics = new LinkedHashMap<>();

        switch (user.role()) {
            case FARMER -> {
                metrics.put("availableCategories", categoryRepository.count());
                metrics.put("village", user.profile().getOrDefault("village", "Not set"));
                metrics.put("district", user.profile().getOrDefault("district", "Not set"));
                metrics.put("listingModuleReadyIn", "Phase 5 & Phase 6 (Tamil Voice)");
            }
            case VILLAGE_ASSISTANT -> {
                metrics.put("registeredFarmersTotal", farmerProfileRepository.count());
                metrics.put("assistantCode", user.profile().getOrDefault("assistantCode", "Pending"));
                metrics.put("assignedDistrict", user.profile().getOrDefault("assignedDistrict", "Not set"));
                metrics.put("assistedWorkflowReadyIn", "Phase 7");
            }
            case CONSUMER, RETAILER -> {
                metrics.put("availableCategories", categoryRepository.count());
                metrics.put("activeFarmersOnPlatform", farmerProfileRepository.count());
                metrics.put("marketplaceReadyIn", "Phase 5 & Phase 11");
            }
            case ADMIN -> {
                metrics.put("totalUsers", userRepository.count());
                metrics.put("totalFarmers", userRepository.countByRole(Role.FARMER));
                metrics.put("totalAssistants", assistantProfileRepository.count());
                metrics.put("totalCategories", categoryRepository.count());
            }
        }

        String title = switch (user.role()) {
            case FARMER -> "Farmer Dashboard";
            case VILLAGE_ASSISTANT -> "Village Assistant Dashboard";
            case CONSUMER -> "Consumer Marketplace Dashboard";
            case RETAILER -> "Retailer Sourcing Dashboard";
            case ADMIN -> "Administrator Overview";
        };

        return new DashboardSummaryResponse(user.role(), title, metrics, user);
    }
}
