package com.farmlink.backend.service;

import com.farmlink.backend.dto.ProductRequest;
import com.farmlink.backend.dto.ProductResponse;
import com.farmlink.backend.dto.VoiceConfirmRequest;
import com.farmlink.backend.dto.VoiceParseRequest;
import com.farmlink.backend.dto.VoiceSessionResponse;
import com.farmlink.backend.entity.AvailabilityStatus;
import com.farmlink.backend.entity.Category;
import com.farmlink.backend.entity.Role;
import com.farmlink.backend.entity.User;
import com.farmlink.backend.entity.VoiceActionStatus;
import com.farmlink.backend.entity.VoiceSession;
import com.farmlink.backend.exception.ResourceNotFoundException;
import com.farmlink.backend.repository.CategoryRepository;
import com.farmlink.backend.repository.FarmerProfileRepository;
import com.farmlink.backend.repository.ProductRepository;
import com.farmlink.backend.repository.UserRepository;
import com.farmlink.backend.repository.VoiceSessionRepository;
import com.farmlink.backend.service.TamilVoiceParserService.CommodityMatch;
import com.farmlink.backend.service.TamilVoiceParserService.ParsedVoiceResult;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Coordinates Tamil voice command parsing, confirmation workflow, and voice-driven listing creation.
 * Stores only transcripts, intents, and action statuses — never raw audio.
 */
@Service
public class VoiceAssistantService {

    private final TamilVoiceParserService parserService;
    private final VoiceSessionRepository voiceSessionRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final FarmerProfileRepository farmerProfileRepository;
    private final ProductRepository productRepository;
    private final ProductService productService;

    public VoiceAssistantService(
            TamilVoiceParserService parserService,
            VoiceSessionRepository voiceSessionRepository,
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            FarmerProfileRepository farmerProfileRepository,
            ProductRepository productRepository,
            ProductService productService) {
        this.parserService = parserService;
        this.voiceSessionRepository = voiceSessionRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.farmerProfileRepository = farmerProfileRepository;
        this.productRepository = productRepository;
        this.productService = productService;
    }

    @Transactional
    public VoiceSessionResponse parseTranscript(Long optionalUserId, VoiceParseRequest request) {
        String langCode = (request.languageCode() == null || request.languageCode().isBlank())
                ? "ta-IN"
                : request.languageCode().trim();

        User user = optionalUserId != null
                ? userRepository.findById(optionalUserId).orElse(null)
                : null;

        ParsedVoiceResult parsed = parserService.parse(request.transcriptText());
        Category suggestedCategory = resolveCategory(parsed.commodity());

        VoiceActionStatus initialStatus = switch (parsed.detectedIntent()) {
            case "CREATE_LISTING" -> VoiceActionStatus.AWAITING_CONFIRMATION;
            case "UNKNOWN" -> VoiceActionStatus.FAILED;
            default -> VoiceActionStatus.PARSED;
        };

        String spokenTa = parsed.spokenResponseTa();
        String promptTa = parsed.confirmationPromptTa();
        if ("VIEW_MY_LISTINGS".equals(parsed.detectedIntent()) && user != null && user.getRole() == Role.FARMER) {
            long count = farmerProfileRepository.findByUserId(user.getId())
                    .map(fp -> productRepository.countByFarmerId(fp.getId()))
                    .orElse(0L);
            spokenTa = String.format("உங்களிடம் தற்போது %d விளைபொருள் பட்டியல்கள் உள்ளன.", count);
            promptTa = spokenTa;
        }

        VoiceSession session = new VoiceSession();
        session.setUser(user);
        session.setLanguageCode(langCode);
        session.setTranscriptText(request.transcriptText().trim());
        session.setDetectedIntent(parsed.detectedIntent());
        session.setExtractedCommodity(parsed.commodity() != null ? parsed.commodity().nameEn() : null);
        session.setExtractedQuantity(parsed.quantity());
        session.setExtractedUnit(parsed.unit());
        session.setExtractedPrice(parsed.price());
        session.setActionStatus(initialStatus);

        VoiceSession saved = voiceSessionRepository.save(session);

        return new VoiceSessionResponse(
                saved.getId(),
                saved.getLanguageCode(),
                saved.getTranscriptText(),
                saved.getDetectedIntent(),
                parsed.commodity() != null ? parsed.commodity().nameEn() : null,
                parsed.commodity() != null ? parsed.commodity().nameTa() : null,
                suggestedCategory != null ? suggestedCategory.getId() : null,
                suggestedCategory != null ? suggestedCategory.getNameEn() : null,
                saved.getExtractedQuantity(),
                saved.getExtractedUnit(),
                saved.getExtractedPrice(),
                saved.getActionStatus(),
                parsed.requiresPriceInput(),
                promptTa,
                parsed.confirmationPromptEn(),
                spokenTa,
                null,
                saved.getCreatedAt()
        );
    }

    @Transactional
    public VoiceSessionResponse confirmSessionAndCreateListing(
            Long farmerUserId, Long sessionId, VoiceConfirmRequest request) {
        VoiceSession session = voiceSessionRepository.findDetailedById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Voice session not found with id: " + sessionId));

        if (session.getUser() != null && !session.getUser().getId().equals(farmerUserId)) {
            throw new AccessDeniedException("You can only confirm your own voice sessions.");
        }
        if (session.getActionStatus() == VoiceActionStatus.CONFIRMED_SAVED) {
            throw new IllegalArgumentException("This voice command has already been confirmed and saved.");
        }

        Long categoryId = request.categoryId();
        if (categoryId == null) {
            categoryId = categoryRepository.findAllByOrderByIdAsc()
                    .stream()
                    .findFirst()
                    .map(Category::getId)
                    .orElseThrow(() -> new ResourceNotFoundException("No product categories found."));
        }

        ProductRequest productRequest = new ProductRequest(
                categoryId,
                request.nameEn(),
                request.nameTa(),
                request.variety(),
                request.quantity(),
                request.unit(),
                request.expectedPricePerUnit(),
                request.locationVillage(),
                request.locationDistrict(),
                AvailabilityStatus.AVAILABLE
        );

        ProductResponse createdProduct = productService.createProductFromVoice(farmerUserId, productRequest);

        if (session.getUser() == null) {
            userRepository.findById(farmerUserId).ifPresent(session::setUser);
        }
        session.setExtractedCommodity(createdProduct.nameEn());
        session.setExtractedQuantity(createdProduct.quantity());
        session.setExtractedUnit(createdProduct.unit());
        session.setExtractedPrice(createdProduct.expectedPricePerUnit());
        session.setActionStatus(VoiceActionStatus.CONFIRMED_SAVED);
        session.setCreatedProduct(productRepository.getReferenceById(createdProduct.id()));
        voiceSessionRepository.save(session);

        String displayTa = (createdProduct.nameTa() != null && !createdProduct.nameTa().isBlank())
                ? createdProduct.nameTa()
                : createdProduct.nameEn();
        String spokenTa = String.format(
                "உங்கள் %s %s %s, கிலோ/அலகு ₹%s விலையில் வெற்றிகரமாக சந்தையில் சேர்க்கப்பட்டது.",
                createdProduct.quantity().stripTrailingZeros().toPlainString(),
                createdProduct.unit(),
                displayTa,
                createdProduct.expectedPricePerUnit().stripTrailingZeros().toPlainString());

        return new VoiceSessionResponse(
                session.getId(),
                session.getLanguageCode(),
                session.getTranscriptText(),
                session.getDetectedIntent(),
                createdProduct.nameEn(),
                createdProduct.nameTa(),
                createdProduct.categoryId(),
                createdProduct.categoryNameEn(),
                createdProduct.quantity(),
                createdProduct.unit(),
                createdProduct.expectedPricePerUnit(),
                VoiceActionStatus.CONFIRMED_SAVED,
                false,
                spokenTa,
                "Listing confirmed and published to the live marketplace!",
                spokenTa,
                createdProduct.id(),
                session.getCreatedAt()
        );
    }

    @Transactional
    public VoiceSessionResponse cancelSession(Long userId, Long sessionId) {
        VoiceSession session = voiceSessionRepository.findDetailedById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Voice session not found with id: " + sessionId));

        if (session.getUser() != null && !session.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("You can only cancel your own voice sessions.");
        }

        session.setActionStatus(VoiceActionStatus.CANCELLED);
        voiceSessionRepository.save(session);

        return new VoiceSessionResponse(
                session.getId(),
                session.getLanguageCode(),
                session.getTranscriptText(),
                session.getDetectedIntent(),
                session.getExtractedCommodity(),
                null,
                null,
                null,
                session.getExtractedQuantity(),
                session.getExtractedUnit(),
                session.getExtractedPrice(),
                VoiceActionStatus.CANCELLED,
                false,
                "இந்தக் குரல் கட்டளை ரத்து செய்யப்பட்டது.",
                "Voice listing action cancelled. Nothing was saved.",
                "பட்டியல் சேமிப்பு ரத்து செய்யப்பட்டது.",
                null,
                session.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<VoiceSessionResponse> getRecentSessions(Long userId) {
        return voiceSessionRepository.findRecentByUserId(userId)
                .stream()
                .limit(15)
                .map(VoiceSessionResponse::fromHistoryEntity)
                .toList();
    }

    private Category resolveCategory(CommodityMatch commodity) {
        if (commodity != null) {
            return categoryRepository.findByNameEnIgnoreCase(commodity.categoryNameEn())
                    .orElseGet(() -> categoryRepository.findAllByOrderByIdAsc().stream().findFirst().orElse(null));
        }
        return null;
    }
}
