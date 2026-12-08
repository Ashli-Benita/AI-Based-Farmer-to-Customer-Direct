package com.farmlink.backend;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.farmlink.backend.controller.AuthController;
import com.farmlink.backend.controller.CategoryController;
import com.farmlink.backend.controller.DashboardController;
import com.farmlink.backend.controller.HealthController;
import com.farmlink.backend.controller.ProductController;
import com.farmlink.backend.dto.AuthResponse;
import com.farmlink.backend.dto.CategoryResponse;
import com.farmlink.backend.dto.DashboardSummaryResponse;
import com.farmlink.backend.dto.HealthStatusResponse;
import com.farmlink.backend.dto.ProductResponse;
import com.farmlink.backend.dto.UserSummaryResponse;
import com.farmlink.backend.entity.AvailabilityStatus;
import com.farmlink.backend.entity.ListingSource;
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
import com.farmlink.backend.service.ProductService;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest({
    HealthController.class,
    CategoryController.class,
    AuthController.class,
    DashboardController.class,
    ProductController.class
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
    private ProductService productService;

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

    @Test
    void marketplaceListingEndpointIsPublic() throws Exception {
        ProductResponse sample = new ProductResponse(
                10L, 1L, "Vegetables", "காய்கறிகள்", "Country Tomato", "நாட்டுத் தக்காளி",
                "Nattu Thakkali", new BigDecimal("50"), "kg", new BigDecimal("28.00"),
                "Oddanchatram", "Dindigul", AvailabilityStatus.AVAILABLE,
                ListingSource.FARMER_WEB, 1L, "Murugan S", "9876543210", null,
                Instant.now(), Instant.now());

        when(productService.listPublicMarketplace(any(), any(), any()))
                .thenReturn(List.of(sample));

        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].nameEn").value("Country Tomato"))
                .andExpect(jsonPath("$.data[0].nameTa").value("நாட்டுத் தக்காளி"));
    }

    @Test
    void myProductsEndpointRequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/products/my"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void consumerCannotCreateProductListing() throws Exception {
        User consumer = new User();
        consumer.setPhone("9876543211");
        consumer.setFullName("Anand R");
        consumer.setRole(Role.CONSUMER);
        consumer.setPreferredLanguage("en");
        UserPrincipal principal = new UserPrincipal(consumer);

        String body = """
                {
                  "categoryId": 1,
                  "nameEn": "Tomato",
                  "quantity": 25,
                  "unit": "kg",
                  "expectedPricePerUnit": 30
                }
                """;

        mockMvc.perform(post("/api/products")
                        .with(SecurityMockMvcRequestPostProcessors.user(principal))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void farmerCanCreateProductListing() throws Exception {
        User farmer = new User();
        farmer.setPhone("9876543210");
        farmer.setFullName("Murugan S");
        farmer.setRole(Role.FARMER);
        farmer.setPreferredLanguage("ta");
        UserPrincipal principal = new UserPrincipal(farmer);

        ProductResponse created = new ProductResponse(
                11L, 1L, "Vegetables", "காய்கறிகள்", "Country Tomato", "நாட்டுத் தக்காளி",
                "Nattu", new BigDecimal("50"), "kg", new BigDecimal("28.00"),
                "Oddanchatram", "Dindigul", AvailabilityStatus.AVAILABLE,
                ListingSource.FARMER_WEB, 1L, "Murugan S", "9876543210", null,
                Instant.now(), Instant.now());
        when(productService.createProductForFarmer(any(), any())).thenReturn(created);

        String body = """
                {
                  "categoryId": 1,
                  "nameEn": "Country Tomato",
                  "nameTa": "நாட்டுத் தக்காளி",
                  "variety": "Nattu",
                  "quantity": 50,
                  "unit": "kg",
                  "expectedPricePerUnit": 28
                }
                """;

        mockMvc.perform(post("/api/products")
                        .with(SecurityMockMvcRequestPostProcessors.user(principal))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(11));
    }

    @Test
    void farmerCannotModifyAnotherFarmersListing() throws Exception {
        User farmer = new User();
        farmer.setPhone("9876543210");
        farmer.setFullName("Murugan S");
        farmer.setRole(Role.FARMER);
        farmer.setPreferredLanguage("ta");
        UserPrincipal principal = new UserPrincipal(farmer);

        when(productService.updateAvailabilityForFarmer(any(), any(), any()))
                .thenThrow(new AccessDeniedException("You can only modify your own farm listings."));

        mockMvc.perform(patch("/api/products/99/availability")
                        .with(SecurityMockMvcRequestPostProcessors.user(principal))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"availabilityStatus\":\"SOLD_OUT\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));
    }
}
