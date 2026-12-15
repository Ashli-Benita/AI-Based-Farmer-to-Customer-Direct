package com.farmlink.backend.service;

import com.farmlink.backend.dto.AdminAssistantSummaryResponse;
import com.farmlink.backend.dto.UserSummaryResponse;
import com.farmlink.backend.entity.AssistantProfile;
import com.farmlink.backend.exception.ResourceNotFoundException;
import com.farmlink.backend.repository.AssistantActionRepository;
import com.farmlink.backend.repository.AssistantProfileRepository;
import com.farmlink.backend.repository.FarmerProfileRepository;
import com.farmlink.backend.repository.UserRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminService {

    private final AssistantProfileRepository assistantProfileRepository;
    private final FarmerProfileRepository farmerProfileRepository;
    private final AssistantActionRepository assistantActionRepository;
    private final UserRepository userRepository;
    private final AuthService authService;

    public AdminService(
            AssistantProfileRepository assistantProfileRepository,
            FarmerProfileRepository farmerProfileRepository,
            AssistantActionRepository assistantActionRepository,
            UserRepository userRepository,
            AuthService authService) {
        this.assistantProfileRepository = assistantProfileRepository;
        this.farmerProfileRepository = farmerProfileRepository;
        this.assistantActionRepository = assistantActionRepository;
        this.userRepository = userRepository;
        this.authService = authService;
    }

    @Transactional(readOnly = true)
    public List<AdminAssistantSummaryResponse> listAssistants() {
        return assistantProfileRepository.findAllWithUser()
                .stream()
                .map(ap -> AdminAssistantSummaryResponse.fromEntity(
                        ap,
                        farmerProfileRepository.countByRegisteredByAssistantId(ap.getId()),
                        assistantActionRepository.countByAssistantId(ap.getId())))
                .toList();
    }

    @Transactional
    public AdminAssistantSummaryResponse setAssistantVerification(Long assistantId, boolean verified) {
        AssistantProfile ap = assistantProfileRepository.findById(assistantId)
                .orElseThrow(() -> new ResourceNotFoundException("Assistant not found with id: " + assistantId));
        ap.setVerifiedByAdmin(verified);
        AssistantProfile saved = assistantProfileRepository.save(ap);
        return AdminAssistantSummaryResponse.fromEntity(
                saved,
                farmerProfileRepository.countByRegisteredByAssistantId(saved.getId()),
                assistantActionRepository.countByAssistantId(saved.getId()));
    }

    @Transactional(readOnly = true)
    public List<UserSummaryResponse> listRecentUsers() {
        return userRepository.findAll()
                .stream()
                .map(authService::buildUserSummary)
                .toList();
    }
}
