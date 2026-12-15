package com.farmlink.backend;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.farmlink.backend.controller.AdminController;
import com.farmlink.backend.controller.AssistantController;
import com.farmlink.backend.controller.AuthController;
import com.farmlink.backend.controller.CategoryController;
import com.farmlink.backend.controller.DashboardController;
import com.farmlink.backend.controller.HealthController;
import com.farmlink.backend.controller.MarketPriceController;
import com.farmlink.backend.controller.NotificationController;
import com.farmlink.backend.controller.OrderController;
import com.farmlink.backend.controller.ProductController;
import com.farmlink.backend.controller.TransparencyController;
import com.farmlink.backend.controller.VoiceAssistantController;
import com.farmlink.backend.dto.AdminAssistantSummaryResponse;
import com.farmlink.backend.dto.AssistedFarmerResponse;
import com.farmlink.backend.dto.AuthResponse;
import com.farmlink.backend.dto.CategoryResponse;
import com.farmlink.backend.dto.DashboardSummaryResponse;
import com.farmlink.backend.dto.HealthStatusResponse;
import com.farmlink.backend.dto.OrderItemResponse;
import com.farmlink.backend.dto.OrderResponse;
import com.farmlink.backend.dto.PriceObservationResponse;
import com.farmlink.backend.dto.PriceRecommendationResponse;
import com.farmlink.backend.dto.ProductResponse;
import com.farmlink.backend.dto.UserSummaryResponse;
import com.farmlink.backend.dto.VoiceSessionResponse;
import com.farmlink.backend.entity.AvailabilityStatus;
import com.farmlink.backend.entity.BuyerType;
import com.farmlink.backend.entity.ListingSource;
import com.farmlink.backend.entity.OrderStatus;
import com.farmlink.backend.entity.Role;
import com.farmlink.backend.entity.User;
import com.farmlink.backend.entity.VerificationStatus;
import com.farmlink.backend.entity.VoiceActionStatus;
import com.farmlink.backend.exception.ResourceNotFoundException;
import com.farmlink.backend.security.CustomUserDetailsService;
import com.farmlink.backend.security.JwtAuthenticationFilter;
import com.farmlink.backend.security.JwtService;
import com.farmlink.backend.security.SecurityConfig;
import com.farmlink.backend.security.UserPrincipal;
import com.farmlink.backend.service.AdminService;
import com.farmlink.backend.service.AssistantService;
import com.farmlink.backend.service.AuthService;
import com.farmlink.backend.service.CategoryService;
import com.farmlink.backend.service.DashboardService;
import com.farmlink.backend.service.HealthService;
import com.farmlink.backend.service.MarketPriceService;
import com.farmlink.backend.service.NotificationService;
import com.farmlink.backend.service.OrderService;
import com.farmlink.backend.service.PriceRecommendationService;
import com.farmlink.backend.service.ProductService;
import com.farmlink.backend.service.TamilVoiceParserService;
import com.farmlink.backend.service.TransparencyService;
import com.farmlink.backend.service.VoiceAssistantService;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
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
    ProductController.class,
    VoiceAssistantController.class,
    AssistantController.class,
    MarketPriceController.class,
    TransparencyController.class,
    OrderController.class,
    NotificationController.class,
    AdminController.class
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
    private VoiceAssistantService voiceAssistantService;

    @MockitoBean
    private AssistantService assistantService;

    @MockitoBean
    private MarketPriceService marketPriceService;

    @MockitoBean
    private PriceRecommendationService priceRecommendationService;

    @MockitoBean
    private TransparencyService transparencyService;

    @MockitoBean
    private OrderService orderService;

    @MockitoBean
    private NotificationService notificationService;

    @MockitoBean
    private AdminService adminService;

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

    @Test
    void tamilVoiceParserExtractsCommodityQuantityAndPrice() {
        TamilVoiceParserService parser = new TamilVoiceParserService();

        var noPrice = parser.parse("என்னிடம் 50 கிலோ தக்காளி விற்பனைக்கு உள்ளது.");
        org.junit.jupiter.api.Assertions.assertEquals("CREATE_LISTING", noPrice.detectedIntent());
        org.junit.jupiter.api.Assertions.assertEquals("Tomato", noPrice.commodity().nameEn());
        org.junit.jupiter.api.Assertions.assertEquals(new BigDecimal("50"), noPrice.quantity());
        org.junit.jupiter.api.Assertions.assertEquals("kg", noPrice.unit());
        org.junit.jupiter.api.Assertions.assertNull(noPrice.price());
        org.junit.jupiter.api.Assertions.assertTrue(noPrice.requiresPriceInput());

        var withPrice = parser.parse("50 கிலோ நாட்டுத் தக்காளி கிலோ 28 ரூபாய் விற்பனைக்கு உள்ளது");
        org.junit.jupiter.api.Assertions.assertEquals("CREATE_LISTING", withPrice.detectedIntent());
        org.junit.jupiter.api.Assertions.assertEquals("Country Tomato", withPrice.commodity().nameEn());
        org.junit.jupiter.api.Assertions.assertEquals(new BigDecimal("50"), withPrice.quantity());
        org.junit.jupiter.api.Assertions.assertEquals(new BigDecimal("28"), withPrice.price());
        org.junit.jupiter.api.Assertions.assertFalse(withPrice.requiresPriceInput());
    }

    @Test
    void voiceParseEndpointIsAccessibleAndReturnsConfirmationPrompt() throws Exception {
        VoiceSessionResponse mockParsed = new VoiceSessionResponse(
                1L, "ta-IN", "என்னிடம் 50 கிலோ தக்காளி விற்பனைக்கு உள்ளது.", "CREATE_LISTING",
                "Tomato", "தக்காளி", 1L, "Vegetables",
                new BigDecimal("50"), "kg", null, VoiceActionStatus.AWAITING_CONFIRMATION,
                true, "50 kg தக்காளி விற்பனைக்குப் பட்டியலிடவா?",
                "List 50 kg of Tomato?", "50 kg தக்காளி விற்பனைக்கு உள்ளது எனப் புரிந்தது.",
                null, Instant.now());

        when(voiceAssistantService.parseTranscript(any(), any())).thenReturn(mockParsed);

        mockMvc.perform(post("/api/voice/parse")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"transcriptText\":\"என்னிடம் 50 கிலோ தக்காளி விற்பனைக்கு உள்ளது.\",\"languageCode\":\"ta-IN\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.detectedIntent").value("CREATE_LISTING"))
                .andExpect(jsonPath("$.data.actionStatus").value("AWAITING_CONFIRMATION"));
    }

    @Test
    void voiceConfirmRequiresFarmerRole() throws Exception {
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
                  "quantity": 50,
                  "unit": "kg",
                  "expectedPricePerUnit": 28
                }
                """;

        mockMvc.perform(post("/api/voice/sessions/1/confirm")
                        .with(SecurityMockMvcRequestPostProcessors.user(principal))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void farmerCannotAccessAssistantEndpoints() throws Exception {
        User farmer = new User();
        farmer.setPhone("9876543210");
        farmer.setFullName("Murugan S");
        farmer.setRole(Role.FARMER);
        farmer.setPreferredLanguage("ta");
        UserPrincipal principal = new UserPrincipal(farmer);

        mockMvc.perform(get("/api/assistant/farmers")
                        .with(SecurityMockMvcRequestPostProcessors.user(principal)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void assistantRegisterFarmerRequiresConsent() throws Exception {
        User assistant = new User();
        assistant.setPhone("9876543299");
        assistant.setFullName("Karthik K");
        assistant.setRole(Role.VILLAGE_ASSISTANT);
        assistant.setPreferredLanguage("ta");
        UserPrincipal principal = new UserPrincipal(assistant);

        String missingConsent = """
                {
                  "fullName": "Ramasamy P",
                  "phone": "9876500001",
                  "village": "Palani",
                  "district": "Dindigul",
                  "hasSmartphone": false,
                  "consentGiven": false
                }
                """;

        mockMvc.perform(post("/api/assistant/farmers")
                        .with(SecurityMockMvcRequestPostProcessors.user(principal))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(missingConsent))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void assistantCanRegisterFarmerWithConsentAndNoSmartphone() throws Exception {
        User assistant = new User();
        assistant.setPhone("9876543299");
        assistant.setFullName("Karthik K");
        assistant.setRole(Role.VILLAGE_ASSISTANT);
        assistant.setPreferredLanguage("ta");
        UserPrincipal principal = new UserPrincipal(assistant);

        AssistedFarmerResponse created = new AssistedFarmerResponse(
                5L, 12L, "Ramasamy P", "9876500001", "Palani", null, "Dindigul",
                "Banana", false, true, Instant.now(), "Karthik K", "VA-0002", 0L, Instant.now());
        when(assistantService.registerFarmerWithConsent(any(), any())).thenReturn(created);

        String validRequest = """
                {
                  "fullName": "Ramasamy P",
                  "phone": "9876500001",
                  "village": "Palani",
                  "district": "Dindigul",
                  "primaryCrops": "Banana",
                  "hasSmartphone": false,
                  "consentGiven": true
                }
                """;

        mockMvc.perform(post("/api/assistant/farmers")
                        .with(SecurityMockMvcRequestPostProcessors.user(principal))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validRequest))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.hasSmartphone").value(false))
                .andExpect(jsonPath("$.data.consentGiven").value(true))
                .andExpect(jsonPath("$.data.registeredByAssistantCode").value("VA-0002"));
    }

    @Test
    void priceRecommendationAndTransparencyArePublic() throws Exception {
        when(priceRecommendationService.recommend(any(), any(), any(), any()))
                .thenReturn(new PriceRecommendationResponse(
                        "Country Tomato", "Nattu Thakkali", "Dindigul", "kg",
                        new BigDecimal("24.00"), new BigDecimal("28.00"), new BigDecimal("32.00"),
                        "HISTORICAL_BASELINE", "MySQL market_prices", 3,
                        "Oddanchatram Daily Market Bulletin", LocalDate.of(2026, 12, 6),
                        VerificationStatus.VERIFIED, "Advisory only", List.of()));

        mockMvc.perform(get("/api/price-recommendation").param("commodity", "Country Tomato"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.recommendedModal").value(28.00))
                .andExpect(jsonPath("$.data.verificationStatus").value("VERIFIED"));

        when(transparencyService.listObservations(any(), any()))
                .thenReturn(List.of(new PriceObservationResponse(
                        1L, "Country Tomato", "Nattu Thakkali", "Dindigul",
                        LocalDate.of(2026, 12, 7),
                        new BigDecimal("28.00"), new BigDecimal("34.00"), new BigDecimal("44.00"),
                        new BigDecimal("28.00"), "kg",
                        VerificationStatus.VERIFIED, VerificationStatus.VERIFIED,
                        VerificationStatus.VERIFIED, "Oddanchatram Survey", "Includes transport")));

        mockMvc.perform(get("/api/transparency"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].commodityEn").value("Country Tomato"))
                .andExpect(jsonPath("$.data[0].wholesalePriceStatus").value("VERIFIED"));
    }

    @Test
    void consumerCanPlaceOrderAndFarmerCannot() throws Exception {
        User consumer = new User();
        consumer.setPhone("9876543211");
        consumer.setFullName("Anand R");
        consumer.setRole(Role.CONSUMER);
        consumer.setPreferredLanguage("en");
        UserPrincipal consumerPrincipal = new UserPrincipal(consumer);

        OrderResponse mockOrder = new OrderResponse(
                101L, 2L, "Anand R", "9876543211", BuyerType.CONSUMER,
                new BigDecimal("280.00"), "12 Anna Nagar", "Madurai", OrderStatus.PENDING,
                null,
                List.of(new OrderItemResponse(1L, 1L, "Country Tomato", "நாட்டுத் தக்காளி",
                        "kg", 1L, "Murugan S", new BigDecimal("10"),
                        new BigDecimal("28.00"), new BigDecimal("280.00"))),
                Instant.now(), Instant.now());

        when(orderService.placeOrder(any(), any())).thenReturn(mockOrder);

        String orderBody = """
                {
                  "items": [{ "productId": 1, "quantity": 10 }],
                  "deliveryAddress": "12 Anna Nagar",
                  "deliveryDistrict": "Madurai"
                }
                """;

        mockMvc.perform(post("/api/orders")
                        .with(SecurityMockMvcRequestPostProcessors.user(consumerPrincipal))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(orderBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.totalAmount").value(280.00))
                .andExpect(jsonPath("$.data.orderStatus").value("PENDING"));

        User farmer = new User();
        farmer.setPhone("9876543210");
        farmer.setFullName("Murugan S");
        farmer.setRole(Role.FARMER);
        farmer.setPreferredLanguage("ta");
        UserPrincipal farmerPrincipal = new UserPrincipal(farmer);

        mockMvc.perform(post("/api/orders")
                        .with(SecurityMockMvcRequestPostProcessors.user(farmerPrincipal))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(orderBody))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanVerifyVillageAssistant() throws Exception {
        User admin = new User();
        admin.setPhone("9000000001");
        admin.setFullName("Platform Admin");
        admin.setRole(Role.ADMIN);
        admin.setPreferredLanguage("en");
        UserPrincipal adminPrincipal = new UserPrincipal(admin);

        when(adminService.setAssistantVerification(1L, true))
                .thenReturn(new AdminAssistantSummaryResponse(
                        1L, "VA-0001", "Karthik K", "9876543299",
                        "Oddanchatram", "Dindigul", true, 3L, 8L, Instant.now()));

        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .patch("/api/admin/assistants/1/verify")
                        .with(SecurityMockMvcRequestPostProcessors.user(adminPrincipal))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"verified\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.verifiedByAdmin").value(true));
    }
}
