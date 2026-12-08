package com.farmlink.backend;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.farmlink.backend.controller.CategoryController;
import com.farmlink.backend.controller.HealthController;
import com.farmlink.backend.dto.CategoryResponse;
import com.farmlink.backend.dto.HealthStatusResponse;
import com.farmlink.backend.exception.ResourceNotFoundException;
import com.farmlink.backend.service.CategoryService;
import com.farmlink.backend.service.HealthService;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest({HealthController.class, CategoryController.class})
class FarmLinkApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private HealthService healthService;

    @MockitoBean
    private CategoryService categoryService;

    @Test
    void healthEndpointReturnsConnectedStatus() throws Exception {
        when(healthService.checkHealth())
                .thenReturn(new HealthStatusResponse("FarmLink Backend", "UP", "CONNECTED", 5L));

        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("UP"))
                .andExpect(jsonPath("$.data.databaseStatus").value("CONNECTED"))
                .andExpect(jsonPath("$.data.categoryCount").value(5));
    }

    @Test
    void categoriesEndpointReturnsTamilAndEnglishNames() throws Exception {
        when(categoryService.getAllCategories())
                .thenReturn(List.of(new CategoryResponse(1L, "Vegetables", "காய்கறிகள்", "Fresh veggies")));

        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].nameEn").value("Vegetables"))
                .andExpect(jsonPath("$.data[0].nameTa").value("காய்கறிகள்"));
    }

    @Test
    void missingCategoryReturnsNotFoundJson() throws Exception {
        when(categoryService.getCategoryById(999L))
                .thenThrow(new ResourceNotFoundException("Category not found with id: 999"));

        mockMvc.perform(get("/api/categories/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Category not found with id: 999"));
    }
}
