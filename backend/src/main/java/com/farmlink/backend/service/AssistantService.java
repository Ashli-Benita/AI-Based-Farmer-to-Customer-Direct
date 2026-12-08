package com.farmlink.backend.service;

import com.farmlink.backend.dto.AssistantActionResponse;
import com.farmlink.backend.dto.AssistedFarmerRequest;
import com.farmlink.backend.dto.AssistedFarmerResponse;
import com.farmlink.backend.dto.ProductRequest;
import com.farmlink.backend.dto.ProductResponse;
import com.farmlink.backend.entity.AssistantAction;
import com.farmlink.backend.entity.AssistantActionType;
import com.farmlink.backend.entity.AssistantProfile;
import com.farmlink.backend.entity.AvailabilityStatus;
import com.farmlink.backend.entity.FarmerProfile;
import com.farmlink.backend.entity.Role;
import com.farmlink.backend.entity.User;
import com.farmlink.backend.exception.ResourceNotFoundException;
import com.farmlink.backend.repository.AssistantActionRepository;
import com.farmlink.backend.repository.AssistantProfileRepository;
import com.farmlink.backend.repository.FarmerProfileRepository;
import com.farmlink.backend.repository.ProductRepository;
import com.farmlink.backend.repository.UserRepository;
import java.time.Instant;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Coordinates Village Assistant workflows: consent-based farmer onboarding,
 * assisted produce listing management, and immutable assistant audit logging.
 */
@Service
public class AssistantService {

    private final AssistantProfileRepository assistantProfileRepository;
    private final FarmerProfileRepository farmerProfileRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final AssistantActionRepository assistantActionRepository;
    private final ProductService productService;

    public AssistantService(
            AssistantProfileRepository assistantProfileRepository,
            FarmerProfileRepository farmerProfileRepository,
            UserRepository userRepository,
            ProductRepository productRepository,
            AssistantActionRepository assistantActionRepository,
            ProductService productService) {
        this.assistantProfileRepository = assistantProfileRepository;
        this.farmerProfileRepository = farmerProfileRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.assistantActionRepository = assistantActionRepository;
        this.productService = productService;
    }

    @Transactional(readOnly = true)
    public List<AssistedFarmerResponse> listFarmers(String district, String search) {
        String cleanDistrict = normalizeBlankToNull(district);
        String cleanSearch = normalizeBlankToNull(search);

        return farmerProfileRepository.searchDetailed(cleanDistrict, cleanSearch)
                .stream()
                .map(fp -> AssistedFarmerResponse.fromEntity(
                        fp, productRepository.countByFarmerId(fp.getId())))
                .toList();
    }

    @Transactional
    public AssistedFarmerResponse registerFarmerWithConsent(
            Long assistantUserId, AssistedFarmerRequest request) {
        AssistantProfile assistant = getAssistantByUserId(assistantUserId);

        String phone = request.phone().trim();
        if (userRepository.existsByPhone(phone)) {
            throw new IllegalArgumentException(
                    "A farmer or user account with this phone number already exists.");
        }

        // Farmers without smartphones can participate without setting a password yet.
        User farmerUser = new User();
        farmerUser.setFullName(request.fullName().trim());
        farmerUser.setPhone(phone);
        farmerUser.setPasswordHash(null);
        farmerUser.setRole(Role.FARMER);
        farmerUser.setPreferredLanguage("ta");
        farmerUser.setActive(true);
        User savedUser = userRepository.save(farmerUser);

        FarmerProfile fp = new FarmerProfile();
        fp.setUser(savedUser);
        fp.setVillage(request.village().trim());
        fp.setTaluk(normalizeBlankToNull(request.taluk()));
        fp.setDistrict(request.district().trim());
        fp.setPrimaryCrops(normalizeBlankToNull(request.primaryCrops()));
        fp.setHasSmartphone(request.hasSmartphone());
        fp.setConsentGiven(true);
        fp.setConsentRecordedAt(Instant.now());
        fp.setRegisteredByAssistant(assistant);
        FarmerProfile savedProfile = farmerProfileRepository.save(fp);

        recordAction(
                assistant,
                savedProfile,
                null,
                AssistantActionType.REGISTER_FARMER,
                "Registered farmer " + savedUser.getFullName() + " (" + fp.getVillage()
                        + ", " + fp.getDistrict() + ") with recorded consent.");

        FarmerProfile reloaded = farmerProfileRepository.findDetailedById(savedProfile.getId())
                .orElse(savedProfile);
        return AssistedFarmerResponse.fromEntity(reloaded, 0L);
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> listFarmerProducts(Long farmerProfileId) {
        getFarmerProfile(farmerProfileId);
        return productRepository.findDetailedByFarmerId(farmerProfileId)
                .stream()
                .map(ProductResponse::fromEntity)
                .toList();
    }

    @Transactional
    public ProductResponse createListingForFarmer(
            Long assistantUserId, Long farmerProfileId, ProductRequest request) {
        AssistantProfile assistant = getAssistantByUserId(assistantUserId);
        FarmerProfile farmer = getFarmerProfile(farmerProfileId);

        ProductResponse created = productService.createProductForAssistant(farmer, assistant, request);

        recordAction(
                assistant,
                farmer,
                created.id(),
                AssistantActionType.CREATE_LISTING,
                String.format("Created listing %s (%s %s @ ₹%s) for farmer %s.",
                        created.nameEn(),
                        created.quantity().stripTrailingZeros().toPlainString(),
                        created.unit(),
                        created.expectedPricePerUnit().stripTrailingZeros().toPlainString(),
                        farmer.getUser().getFullName()));

        return created;
    }

    @Transactional
    public ProductResponse updateListingForFarmer(
            Long assistantUserId, Long productId, ProductRequest request) {
        AssistantProfile assistant = getAssistantByUserId(assistantUserId);
        ProductResponse updated = productService.updateProductForAssistant(productId, assistant, request);
        FarmerProfile farmer = getFarmerProfile(updated.farmerProfileId());

        recordAction(
                assistant,
                farmer,
                updated.id(),
                AssistantActionType.UPDATE_LISTING,
                String.format("Updated listing %s (%s %s @ ₹%s) for farmer %s.",
                        updated.nameEn(),
                        updated.quantity().stripTrailingZeros().toPlainString(),
                        updated.unit(),
                        updated.expectedPricePerUnit().stripTrailingZeros().toPlainString(),
                        farmer.getUser().getFullName()));

        return updated;
    }

    @Transactional
    public ProductResponse updateAvailabilityForFarmer(
            Long assistantUserId, Long productId, AvailabilityStatus status) {
        AssistantProfile assistant = getAssistantByUserId(assistantUserId);
        ProductResponse updated = productService.updateAvailabilityForAssistant(productId, assistant, status);
        FarmerProfile farmer = getFarmerProfile(updated.farmerProfileId());

        recordAction(
                assistant,
                farmer,
                updated.id(),
                AssistantActionType.UPDATE_AVAILABILITY,
                String.format("Changed availability of %s to %s for farmer %s.",
                        updated.nameEn(),
                        status.name(),
                        farmer.getUser().getFullName()));

        return updated;
    }

    @Transactional(readOnly = true)
    public List<AssistantActionResponse> getMyActions(Long assistantUserId) {
        AssistantProfile assistant = getAssistantByUserId(assistantUserId);
        return assistantActionRepository.findDetailedByAssistantId(assistant.getId())
                .stream()
                .limit(30)
                .map(AssistantActionResponse::fromEntity)
                .toList();
    }

    private AssistantProfile getAssistantByUserId(Long userId) {
        return assistantProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Village Assistant profile not found for the logged-in user."));
    }

    private FarmerProfile getFarmerProfile(Long farmerProfileId) {
        return farmerProfileRepository.findDetailedById(farmerProfileId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Farmer profile not found with id: " + farmerProfileId));
    }

    private void recordAction(
            AssistantProfile assistant,
            FarmerProfile farmer,
            Long productId,
            AssistantActionType type,
            String summary) {
        AssistantAction action = new AssistantAction();
        action.setAssistant(assistant);
        action.setFarmer(farmer);
        if (productId != null) {
            action.setProduct(productRepository.getReferenceById(productId));
        }
        action.setActionType(type);
        action.setActionSummary(summary.length() > 300 ? summary.substring(0, 300) : summary);
        assistantActionRepository.save(action);
    }

    private String normalizeBlankToNull(String value) {
        return (value == null || value.trim().isEmpty()) ? null : value.trim();
    }
}
