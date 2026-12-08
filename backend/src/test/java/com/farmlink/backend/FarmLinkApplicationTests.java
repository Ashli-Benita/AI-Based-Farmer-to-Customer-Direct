package com.farmlink.backend;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.farmlink.backend.controller.AuthController;
import com.farmlink.backend.controller.CategoryController;
import com.farmlink.backend.controller.DashboardController;
import com.farmlink.backend.controller.HealthController;
import com.farmlink.backend.dto.AuthResponse;
import com.farmlink.backend.dto.CategoryResponse;
import com.farmlink.backend.dto.DashboardSummaryResponse;
import com.farmlink.backend.dto.HealthStatusResponse;
import com.farmlink.backend.dto.UserSummaryResponse;
import com.farmlink.backend.entity.Role;
import com.farmlink.backend.entity.User;
import com.farmlink.backend.exception.ResourceNotFoundException;
import com.farmlink.backend.security.CustomUserDetailsService;
import com.farmlink.backend.security.JwtAuthenticationFilter;
import com.farmlink.backend.security.JwtService;
import com.farmlink.backend.security.SecurityConfig;
import com.farmlink.backend.security.UserPrincipal;
import com.farmlink.backend.service.AuthService;
import com.farmlink.backend.service.CategoryService;
import com.farmlink.backend.service.DashboardService;
import com.farmlink.backend.service.HealthService;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest({
    HealthController.class,
    CategoryController.class,
    AuthController.class,
    DashboardController.class
})
@Import({SecurityConfig.class, JwtService.class, JwtAuthenticationFilter.class})
class FarmLinkApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private HealthService healthService;

    @MockitoBean
    private CategoryService categoryService;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private DashboardService dashboardService;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void healthEndpointIsPublicAndReturnsConnectedStatus() throws Exception {
        when(healthService.checkHealth())
                .thenReturn(new HealthStatusResponse("FarmLink Backend", "UP", "CONNECTED", 5L));

        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("UP"));
    }

    @Test
    void categoriesEndpointReturnsTamilAndEnglishNames() throws Exception {
        when(categoryService.getAllCategories())
                .thenReturn(List.of(new CategoryResponse(1L, "Vegetables", "காய்கறிகள்", "Fresh veggies")));

        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].nameEn").value("Vegetables"))
                .andExpect(jsonPath("$.data[0].nameTa").value("காய்கறிகள்"));
    }

    @Test
    void missingCategoryReturnsNotFoundJson() throws Exception {
        when(categoryService.getCategoryById(999L))
                .thenThrow(new ResourceNotFoundException("Category not found with id: 999"));

        mockMvc.perform(get("/api/categories/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void registerReturnsCreatedWithToken() throws Exception {
        UserSummaryResponse userSummary = new UserSummaryResponse(
                1L, "Murugan S", "9876543210", null, Role.FARMER, "ta",
                Map.of("village", "Oddanchatram", "district", "Dindigul"));
        when(authService.register(any()))
                .thenReturn(new AuthResponse("mock-jwt-token", userSummary));

        String body = """
                {
                  "fullName": "Murugan S",
                  "phone": "9876543210",
                  "password": "password123",
                  "role": "FARMER",
                  "village": "Oddanchatram",
                  "district": "Dindigul"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").value("mock-jwt-token"))
                .andExpect(jsonPath("$.data.user.role").value("FARMER"));
    }

    @Test
    void protectedDashboardRejectsUnauthenticatedUser() throws Exception {
        mockMvc.perform(get("/api/dashboard/farmer"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void farmerCannotAccessAdminDashboard() throws Exception {
        User farmer = new User();
        farmer.setPhone("9876543210");
        farmer.setFullName("Murugan S");
        farmer.setRole(Role.FARMER);
        farmer.setPreferredLanguage("ta");
        UserPrincipal principal = new UserPrincipal(farmer);

        mockMvc.perform(get("/api/dashboard/admin")
                        .with(SecurityMockMvcRequestPostProcessors.user(principal)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void farmerCanAccessFarmerDashboard() throws Exception {
        User farmer = new User();
        farmer.setPhone("9876543210");
        farmer.setFullName("Murugan S");
        farmer.setRole(Role.FARMER);
        farmer.setPreferredLanguage("ta");
        UserPrincipal principal = new UserPrincipal(farmer);

        UserSummaryResponse summary = new UserSummaryResponse(
                1L, "Murugan S", "9876543210", null, Role.FARMER, "ta", Map.of());
        when(dashboardService.getSummaryForUser(any()))
                .thenReturn(new DashboardSummaryResponse(
                        Role.FARMER, "Farmer Dashboard", Map.of("availableCategories", 5), summary));

        mockMvc.perform(get("/api/dashboard/farmer")
                        .with(SecurityMockMvcRequestPostProcessors.user(principal)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.welcomeTitle").value("Farmer Dashboard"));
    }
}
