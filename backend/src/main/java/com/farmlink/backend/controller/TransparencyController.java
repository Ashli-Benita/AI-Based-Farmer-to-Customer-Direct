package com.farmlink.backend.controller;

import com.farmlink.backend.dto.ApiResponse;
import com.farmlink.backend.dto.PriceObservationRequest;
import com.farmlink.backend.dto.PriceObservationResponse;
import com.farmlink.backend.service.TransparencyService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/transparency")
public class TransparencyController {

    private final TransparencyService transparencyService;

    public TransparencyController(TransparencyService transparencyService) {
        this.transparencyService = transparencyService;
    }

    @GetMapping
    public ApiResponse<List<PriceObservationResponse>> listObservations(
            @RequestParam(required = false) String commodity,
            @RequestParam(required = false) String district) {
        return ApiResponse.ok(
                "Supply chain price observations fetched",
                transparencyService.listObservations(commodity, district));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PriceObservationResponse>> addObservation(
            @Valid @RequestBody PriceObservationRequest request) {
        PriceObservationResponse created = transparencyService.addObservation(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Price observation recorded", created));
    }
}
