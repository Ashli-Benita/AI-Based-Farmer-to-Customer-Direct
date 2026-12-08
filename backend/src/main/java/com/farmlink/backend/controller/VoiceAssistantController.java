package com.farmlink.backend.controller;

import com.farmlink.backend.dto.ApiResponse;
import com.farmlink.backend.dto.VoiceConfirmRequest;
import com.farmlink.backend.dto.VoiceParseRequest;
import com.farmlink.backend.dto.VoiceSessionResponse;
import com.farmlink.backend.security.UserPrincipal;
import com.farmlink.backend.service.VoiceAssistantService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST endpoints for Tamil voice command parsing (`ta-IN`) and confirmed listing creation.
 */
@RestController
@RequestMapping("/api/voice")
public class VoiceAssistantController {

    private final VoiceAssistantService voiceAssistantService;

    public VoiceAssistantController(VoiceAssistantService voiceAssistantService) {
        this.voiceAssistantService = voiceAssistantService;
    }

    @PostMapping("/parse")
    public ApiResponse<VoiceSessionResponse> parseCommand(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody VoiceParseRequest request) {
        Long userId = principal != null ? principal.getId() : null;
        return ApiResponse.ok(
                "Voice command parsed successfully",
                voiceAssistantService.parseTranscript(userId, request));
    }

    @PostMapping("/sessions/{id}/confirm")
    @PreAuthorize("hasRole('FARMER')")
    public ApiResponse<VoiceSessionResponse> confirmListing(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody VoiceConfirmRequest request) {
        return ApiResponse.ok(
                "Voice listing confirmed and saved to marketplace",
                voiceAssistantService.confirmSessionAndCreateListing(principal.getId(), id, request));
    }

    @PostMapping("/sessions/{id}/cancel")
    public ApiResponse<VoiceSessionResponse> cancelSession(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ApiResponse.ok(
                "Voice session cancelled",
                voiceAssistantService.cancelSession(principal.getId(), id));
    }

    @GetMapping("/sessions/my")
    public ApiResponse<List<VoiceSessionResponse>> mySessions(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(
                "Recent voice sessions fetched",
                voiceAssistantService.getRecentSessions(principal.getId()));
    }
}
