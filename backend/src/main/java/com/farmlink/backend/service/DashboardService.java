package com.farmlink.backend.service;

import com.farmlink.backend.dto.DashboardSummaryResponse;
import com.farmlink.backend.dto.UserSummaryResponse;
import com.farmlink.backend.entity.AvailabilityStatus;
import com.farmlink.backend.entity.Role;
import com.farmlink.backend.repository.AssistantActionRepository;
import com.farmlink.backend.repository.AssistantProfileRepository;
import com.farmlink.backend.repository.CategoryRepository;
import com.farmlink.backend.repository.FarmerProfileRepository;
import com.farmlink.backend.repository.MarketPriceRepository;
import com.farmlink.backend.repository.NotificationRepository;
import com.farmlink.backend.repository.OrderRepository;
import com.farmlink.backend.repository.ProductRepository;
import com.farmlink.backend.repository.UserRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Provides real database-backed dashboard summaries for each role.
 * Additional entity counts (orders, voice sessions) are added in Phases 6-11.
 */
@Service
@Transactional(readOnly = true)
public class DashboardService {

    private static final List<AvailabilityStatus> ACTIVE_STATUSES =
            List.of(AvailabilityStatus.AVAILABLE, AvailabilityStatus.LOW_STOCK);

    private final AuthService authService;
    private final UserRepository userRepository;
    private final FarmerProfileRepository farmerProfileRepository;
    private final AssistantProfileRepository assistantProfileRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final AssistantActionRepository assistantActionRepository;
    private final OrderRepository orderRepository;
    private final MarketPriceRepository marketPriceRepository;
    private final NotificationRepository notificationRepository;

    public DashboardService(
            AuthService authService,
            UserRepository userRepository,
            FarmerProfileRepository farmerProfileRepository,
            AssistantProfileRepository assistantProfileRepository,
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            AssistantActionRepository assistantActionRepository,
            OrderRepository orderRepository,
            MarketPriceRepository marketPriceRepository,
            NotificationRepository notificationRepository) {
        this.authService = authService;
        this.userRepository = userRepository;
        this.farmerProfileRepository = farmerProfileRepository;
        this.assistantProfileRepository = assistantProfileRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.assistantActionRepository = assistantActionRepository;
        this.orderRepository = orderRepository;
        this.marketPriceRepository = marketPriceRepository;
        this.notificationRepository = notificationRepository;
    }

    public DashboardSummaryResponse getSummaryForUser(Long userId) {
        UserSummaryResponse user = authService.getCurrentUser(userId);
        Map<String, Object> metrics = new LinkedHashMap<>();

        switch (user.role()) {
            case FARMER -> {
                Long farmerProfileId = farmerProfileRepository.findByUserId(userId)
                        .map(fp -> fp.getId())
                        .orElse(null);
                long myTotal = farmerProfileId != null
                        ? productRepository.countByFarmerId(farmerProfileId)
                        : 0L;
                long myActive = farmerProfileId != null
                        ? productRepository.countByFarmerIdAndAvailabilityStatusIn(
                                farmerProfileId, ACTIVE_STATUSES)
                        : 0L;

                metrics.put("myTotalListings", myTotal);
                metrics.put("myActiveListings", myActive);
                metrics.put("availableCategories", categoryRepository.count());
                metrics.put("village", user.profile().getOrDefault("village", "Not set"));
                metrics.put("district", user.profile().getOrDefault("district", "Not set"));
            }
            case VILLAGE_ASSISTANT -> {
                Long assistantProfileId = assistantProfileRepository.findByUserId(userId)
                        .map(ap -> ap.getId())
                        .orElse(null);
                long registeredByMe = assistantProfileId != null
                        ? farmerProfileRepository.countByRegisteredByAssistantId(assistantProfileId)
                        : 0L;
                long actionsByMe = assistantProfileId != null
                        ? assistantActionRepository.countByAssistantId(assistantProfileId)
                        : 0L;

                metrics.put("farmersRegisteredByMe", registeredByMe);
                metrics.put("actionsLoggedByMe", actionsByMe);
                metrics.put("registeredFarmersTotal", farmerProfileRepository.count());
                metrics.put("assistantCode", user.profile().getOrDefault("assistantCode", "Pending"));
                metrics.put("assignedDistrict", user.profile().getOrDefault("assignedDistrict", "Not set"));
            }
            case CONSUMER, RETAILER -> {
                metrics.put("liveAvailableProducts",
                        productRepository.countByAvailabilityStatusIn(ACTIVE_STATUSES));
                metrics.put("myOrdersCount", orderRepository.countByBuyerId(userId));
                metrics.put("unreadNotifications", notificationRepository.countByUserIdAndReadFalse(userId));
                metrics.put("activeFarmersOnPlatform", farmerProfileRepository.count());
            }
            case ADMIN -> {
                metrics.put("totalUsers", userRepository.count());
                metrics.put("totalFarmers", userRepository.countByRole(Role.FARMER));
                metrics.put("totalAssistants", assistantProfileRepository.count());
                metrics.put("totalActiveListings",
                        productRepository.countByAvailabilityStatusIn(ACTIVE_STATUSES));
                metrics.put("totalOrders", orderRepository.count());
                metrics.put("marketPriceRecords", marketPriceRepository.count());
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
