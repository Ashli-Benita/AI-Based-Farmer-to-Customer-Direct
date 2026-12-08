package com.farmlink.backend.controller;

import com.farmlink.backend.dto.ApiResponse;
import com.farmlink.backend.dto.ProductAvailabilityRequest;
import com.farmlink.backend.dto.ProductRequest;
import com.farmlink.backend.dto.ProductResponse;
import com.farmlink.backend.security.UserPrincipal;
import com.farmlink.backend.service.ProductService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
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
 * REST endpoints for browsing public marketplace listings and managing a farmer's own produce.
 */
@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public ApiResponse<List<ProductResponse>> listMarketplaceProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String search) {
        return ApiResponse.ok(
                "Marketplace listings fetched successfully",
                productService.listPublicMarketplace(categoryId, district, search));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('FARMER')")
    public ApiResponse<List<ProductResponse>> listMyProducts(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(
                "Farmer listings fetched successfully",
                productService.listMyFarmerProducts(principal.getId()));
    }

    @GetMapping("/{id}")
    public ApiResponse<ProductResponse> getProductDetails(@PathVariable Long id) {
        return ApiResponse.ok(
                "Product details fetched successfully",
                productService.getProductById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<ApiResponse<ProductResponse>> createProduct(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ProductRequest request) {
        ProductResponse created = productService.createProductForFarmer(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Product listing created successfully", created));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('FARMER')")
    public ApiResponse<ProductResponse> updateProduct(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody ProductRequest request) {
        ProductResponse updated = productService.updateProductForFarmer(principal.getId(), id, request);
        return ApiResponse.ok("Product listing updated successfully", updated);
    }

    @PatchMapping("/{id}/availability")
    @PreAuthorize("hasRole('FARMER')")
    public ApiResponse<ProductResponse> updateAvailability(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody ProductAvailabilityRequest request) {
        ProductResponse updated = productService.updateAvailabilityForFarmer(
                principal.getId(), id, request.availabilityStatus());
        return ApiResponse.ok("Product availability updated successfully", updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('FARMER')")
    public ApiResponse<Void> deactivateProduct(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        productService.deactivateProductForFarmer(principal.getId(), id);
        return ApiResponse.ok("Product listing marked as inactive", null);
    }
}
