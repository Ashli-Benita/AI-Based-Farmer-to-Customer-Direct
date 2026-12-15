package com.farmlink.backend.controller;

import com.farmlink.backend.dto.ApiResponse;
import com.farmlink.backend.dto.OrderCreateRequest;
import com.farmlink.backend.dto.OrderResponse;
import com.farmlink.backend.dto.OrderStatusRequest;
import com.farmlink.backend.security.UserPrincipal;
import com.farmlink.backend.service.OrderService;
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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('CONSUMER','RETAILER')")
    public ResponseEntity<ApiResponse<OrderResponse>> placeOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody OrderCreateRequest request) {
        OrderResponse created = orderService.placeOrder(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Order placed successfully", created));
    }

    @GetMapping("/my")
    @PreAuthorize("hasAnyRole('CONSUMER','RETAILER')")
    public ApiResponse<List<OrderResponse>> myBuyerOrders(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(
                "Your orders fetched successfully",
                orderService.listMyBuyerOrders(principal.getId()));
    }

    @GetMapping("/farmer")
    @PreAuthorize("hasRole('FARMER')")
    public ApiResponse<List<OrderResponse>> farmerOrders(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(
                "Incoming farm orders fetched successfully",
                orderService.listFarmerOrders(principal.getId()));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<OrderResponse>> allOrders() {
        return ApiResponse.ok(
                "All marketplace orders fetched",
                orderService.listAllOrders());
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<OrderResponse> updateOrderStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody OrderStatusRequest request) {
        return ApiResponse.ok(
                "Order status updated",
                orderService.updateOrderStatus(
                        principal.getId(), principal.getRole(), id, request.orderStatus()));
    }
}
