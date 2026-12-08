package com.farmlink.backend.service;

import com.farmlink.backend.dto.AuthResponse;
import com.farmlink.backend.dto.LoginRequest;
import com.farmlink.backend.dto.RegisterRequest;
import com.farmlink.backend.dto.UserSummaryResponse;
import com.farmlink.backend.entity.AssistantProfile;
import com.farmlink.backend.entity.FarmerProfile;
import com.farmlink.backend.entity.Role;
import com.farmlink.backend.entity.User;
import com.farmlink.backend.exception.ResourceNotFoundException;
import com.farmlink.backend.repository.AssistantProfileRepository;
import com.farmlink.backend.repository.FarmerProfileRepository;
import com.farmlink.backend.repository.UserRepository;
import com.farmlink.backend.security.JwtService;
import com.farmlink.backend.security.UserPrincipal;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final FarmerProfileRepository farmerProfileRepository;
    private final AssistantProfileRepository assistantProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(
            UserRepository userRepository,
            FarmerProfileRepository farmerProfileRepository,
            AssistantProfileRepository assistantProfileRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.farmerProfileRepository = farmerProfileRepository;
        this.assistantProfileRepository = assistantProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (request.role() == Role.ADMIN) {
            throw new IllegalArgumentException(
                    "Administrator accounts cannot be created via public registration.");
        }

        String phone = request.phone().trim();
        if (userRepository.existsByPhone(phone)) {
            throw new IllegalArgumentException("An account with this phone number already exists.");
        }

        String email = normalizeBlankToNull(request.email());
        if (email != null && userRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("An account with this email address already exists.");
        }

        validateRoleFields(request);

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setPhone(phone);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(request.role());
        user.setPreferredLanguage(resolveLanguage(request.preferredLanguage(), request.role()));
        user.setActive(true);

        User savedUser = userRepository.save(user);
        createRoleProfile(savedUser, request);

        UserPrincipal principal = new UserPrincipal(savedUser);
        String token = jwtService.generateToken(principal);
        return new AuthResponse(token, buildUserSummary(savedUser));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.identifier().trim(), request.password()));

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User account not found"));

        String token = jwtService.generateToken(principal);
        return new AuthResponse(token, buildUserSummary(user));
    }

    @Transactional(readOnly = true)
    public UserSummaryResponse getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found"));
        return buildUserSummary(user);
    }

    public UserSummaryResponse buildUserSummary(User user) {
        Map<String, Object> profile = new LinkedHashMap<>();

        if (user.getRole() == Role.FARMER) {
            farmerProfileRepository.findByUserId(user.getId()).ifPresent(fp -> {
                profile.put("farmerProfileId", fp.getId());
                profile.put("village", fp.getVillage());
                profile.put("taluk", fp.getTaluk());
                profile.put("district", fp.getDistrict());
                profile.put("state", fp.getState());
                profile.put("primaryCrops", fp.getPrimaryCrops());
                profile.put("hasSmartphone", fp.isHasSmartphone());
                profile.put("consentGiven", fp.isConsentGiven());
            });
        } else if (user.getRole() == Role.VILLAGE_ASSISTANT) {
            assistantProfileRepository.findByUserId(user.getId()).ifPresent(ap -> {
                profile.put("assistantProfileId", ap.getId());
                profile.put("assistantCode", ap.getAssistantCode());
                profile.put("assignedVillage", ap.getAssignedVillage());
                profile.put("assignedDistrict", ap.getAssignedDistrict());
                profile.put("verifiedByAdmin", ap.isVerifiedByAdmin());
            });
        }

        return new UserSummaryResponse(
                user.getId(),
                user.getFullName(),
                user.getPhone(),
                user.getEmail(),
                user.getRole(),
                user.getPreferredLanguage(),
                profile
        );
    }

    private void validateRoleFields(RegisterRequest request) {
        if (request.role() == Role.FARMER) {
            if (isBlank(request.village()) || isBlank(request.district())) {
                throw new IllegalArgumentException(
                        "Village and district are required when registering as a Farmer.");
            }
        } else if (request.role() == Role.VILLAGE_ASSISTANT) {
            if (isBlank(request.assignedVillage()) || isBlank(request.assignedDistrict())) {
                throw new IllegalArgumentException(
                        "Assigned village and district are required for a Village Assistant.");
            }
        }
    }

    private void createRoleProfile(User savedUser, RegisterRequest request) {
        if (savedUser.getRole() == Role.FARMER) {
            FarmerProfile fp = new FarmerProfile();
            fp.setUser(savedUser);
            fp.setVillage(request.village().trim());
            fp.setTaluk(normalizeBlankToNull(request.taluk()));
            fp.setDistrict(request.district().trim());
            fp.setPrimaryCrops(normalizeBlankToNull(request.primaryCrops()));
            fp.setHasSmartphone(request.hasSmartphone() != null ? request.hasSmartphone() : true);
            fp.setConsentGiven(true);
            fp.setConsentRecordedAt(Instant.now());
            farmerProfileRepository.save(fp);
        } else if (savedUser.getRole() == Role.VILLAGE_ASSISTANT) {
            AssistantProfile ap = new AssistantProfile();
            ap.setUser(savedUser);
            ap.setAssistantCode(String.format("VA-%04d", savedUser.getId()));
            ap.setAssignedVillage(request.assignedVillage().trim());
            ap.setAssignedDistrict(request.assignedDistrict().trim());
            ap.setVerifiedByAdmin(false);
            assistantProfileRepository.save(ap);
        }
    }

    private String resolveLanguage(String requested, Role role) {
        if (!isBlank(requested)) {
            return requested.trim();
        }
        return (role == Role.FARMER || role == Role.VILLAGE_ASSISTANT) ? "ta" : "en";
    }

    private String normalizeBlankToNull(String value) {
        return isBlank(value) ? null : value.trim();
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
