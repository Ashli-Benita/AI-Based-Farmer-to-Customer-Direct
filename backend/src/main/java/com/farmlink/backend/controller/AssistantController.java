package com.farmlink.backend.controller;

import com.farmlink.backend.dto.ApiResponse;
import com.farmlink.backend.dto.AssistantActionResponse;
import com.farmlink.backend.dto.AssistedFarmerRequest;
import com.farmlink.backend.dto.AssistedFarmerResponse;
import com.farmlink.backend.dto.ProductAvailabilityRequest;
import com.farmlink.backend.dto.ProductRequest;
import com.farmlink.backend.dto.ProductResponse;
import com.farmlink.backend.security.UserPrincipal;
import com.farmlink.backend.service.AssistantService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Endpoints for Village Digital Assistants to register farmers with consent,
 * manage listings on their behalf, and view their audit trail.
 */
@RestController
@RequestMapping("/api/assistant")
@PreAuthorize("hasRole('VILLAGE_ASSISTANT')")
public class AssistantController {

    private final AssistantService assistantService;

    public AssistantController(AssistantService assistantService) {
        this.assistantService = assistantService;
    }

    @GetMapping("/farmers")
    public ApiResponse<List<AssistedFarmerResponse>> listFarmers(
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String search) {
        return ApiResponse.ok(
                "Farmers fetched successfully",
                assistantService.listFarmers(district, search));
    }

    @PostMapping("/farmers")
    public ResponseEntity<ApiResponse<AssistedFarmerResponse>> registerFarmer(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AssistedFarmerRequest request) {
        AssistedFarmerResponse created = assistantService.registerFarmerWithConsent(
                principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Farmer registered with consent", created));
    }

    @GetMapping("/farmers/{farmerId}/products")
    public ApiResponse<List<ProductResponse>> listFarmerProducts(@PathVariable Long farmerId) {
        return ApiResponse.ok(
                "Farmer listings fetched successfully",
                assistantService.listFarmerProducts(farmerId));
    }

    @PostMapping("/farmers/{farmerId}/products")
    public ResponseEntity<ApiResponse<ProductResponse>> createListingForFarmer(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long farmerId,
            @Valid @RequestBody ProductRequest request) {
        ProductResponse created = assistantService.createListingForFarmer(
                principal.getId(), farmerId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Assisted listing created successfully", created));
    }

    @PutMapping("/products/{productId}")
    public ApiResponse<ProductResponse> updateListingForFarmer(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long productId,
            @Valid @RequestBody ProductRequest request) {
        return ApiResponse.ok(
                "Assisted listing updated successfully",
                assistantService.updateListingForFarmer(principal.getId(), productId, request));
    }

    @PatchMapping("/products/{productId}/availability")
    public ApiResponse<ProductResponse> updateAvailabilityForFarmer(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long productId,
            @Valid @RequestBody ProductAvailabilityRequest request) {
        return ApiResponse.ok(
                "Assisted listing availability updated",
                assistantService.updateAvailabilityForFarmer(
                        principal.getId(), productId, request.availabilityStatus()));
    }

    @GetMapping("/actions")
    public ApiResponse<List<AssistantActionResponse>> getMyActions(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(
                "Assistant audit actions fetched",
                assistantService.getMyActions(principal.getId()));
    }
}
