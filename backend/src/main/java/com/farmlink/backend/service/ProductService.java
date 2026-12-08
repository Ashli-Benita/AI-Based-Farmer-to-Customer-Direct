package com.farmlink.backend.service;

import com.farmlink.backend.dto.ProductRequest;
import com.farmlink.backend.dto.ProductResponse;
import com.farmlink.backend.entity.AssistantProfile;
import com.farmlink.backend.entity.AvailabilityStatus;
import com.farmlink.backend.entity.Category;
import com.farmlink.backend.entity.FarmerProfile;
import com.farmlink.backend.entity.ListingSource;
import com.farmlink.backend.entity.Product;
import com.farmlink.backend.exception.ResourceNotFoundException;
import com.farmlink.backend.repository.CategoryRepository;
import com.farmlink.backend.repository.FarmerProfileRepository;
import com.farmlink.backend.repository.ProductRepository;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {

    private static final List<AvailabilityStatus> PUBLIC_STATUSES =
            List.of(AvailabilityStatus.AVAILABLE, AvailabilityStatus.LOW_STOCK);

    private final ProductRepository productRepository;
    private final FarmerProfileRepository farmerProfileRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(
            ProductRepository productRepository,
            FarmerProfileRepository farmerProfileRepository,
            CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.farmerProfileRepository = farmerProfileRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> listPublicMarketplace(
            Long categoryId, String district, String search) {
        String cleanDistrict = normalizeBlankToNull(district);
        String cleanSearch = normalizeBlankToNull(search);

        return productRepository
                .searchMarketplace(PUBLIC_STATUSES, categoryId, cleanDistrict, cleanSearch)
                .stream()
                .map(ProductResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return ProductResponse.fromEntity(product);
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> listMyFarmerProducts(Long userId) {
        FarmerProfile farmer = getFarmerProfileByUserId(userId);
        return productRepository.findDetailedByFarmerId(farmer.getId())
                .stream()
                .map(ProductResponse::fromEntity)
                .toList();
    }

    @Transactional
    public ProductResponse createProductForFarmer(Long userId, ProductRequest request) {
        return createProductWithSource(userId, request, ListingSource.FARMER_WEB);
    }

    @Transactional
    public ProductResponse createProductFromVoice(Long userId, ProductRequest request) {
        return createProductWithSource(userId, request, ListingSource.TAMIL_VOICE);
    }

    @Transactional
    public ProductResponse createProductForAssistant(
            FarmerProfile farmer, AssistantProfile assistant, ProductRequest request) {
        Category category = getCategoryById(request.categoryId());

        Product product = new Product();
        product.setFarmer(farmer);
        product.setCategory(category);
        product.setListingSource(ListingSource.VILLAGE_ASSISTANT);
        product.setCreatedByAssistant(assistant);
        product.setUpdatedByAssistant(assistant);
        applyRequestFields(product, request, farmer);

        Product saved = productRepository.save(product);
        return getProductById(saved.getId());
    }

    @Transactional
    public ProductResponse updateProductForAssistant(
            Long productId, AssistantProfile assistant, ProductRequest request) {
        Product product = productRepository.findDetailedById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));
        Category category = getCategoryById(request.categoryId());

        product.setCategory(category);
        product.setUpdatedByAssistant(assistant);
        applyRequestFields(product, request, product.getFarmer());
        productRepository.save(product);

        return getProductById(productId);
    }

    @Transactional
    public ProductResponse updateAvailabilityForAssistant(
            Long productId, AssistantProfile assistant, AvailabilityStatus status) {
        Product product = productRepository.findDetailedById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));
        product.setAvailabilityStatus(status);
        product.setUpdatedByAssistant(assistant);
        productRepository.save(product);

        return getProductById(productId);
    }

    private ProductResponse createProductWithSource(
            Long userId, ProductRequest request, ListingSource source) {
        FarmerProfile farmer = getFarmerProfileByUserId(userId);
        Category category = getCategoryById(request.categoryId());

        Product product = new Product();
        product.setFarmer(farmer);
        product.setCategory(category);
        product.setListingSource(source);
        applyRequestFields(product, request, farmer);

        Product saved = productRepository.save(product);
        return getProductById(saved.getId());
    }

    @Transactional
    public ProductResponse updateProductForFarmer(
            Long userId, Long productId, ProductRequest request) {
        FarmerProfile farmer = getFarmerProfileByUserId(userId);
        Product product = getOwnedProduct(productId, farmer.getId());
        Category category = getCategoryById(request.categoryId());

        product.setCategory(category);
        applyRequestFields(product, request, farmer);
        productRepository.save(product);

        return getProductById(productId);
    }

    @Transactional
    public ProductResponse updateAvailabilityForFarmer(
            Long userId, Long productId, AvailabilityStatus status) {
        FarmerProfile farmer = getFarmerProfileByUserId(userId);
        Product product = getOwnedProduct(productId, farmer.getId());
        product.setAvailabilityStatus(status);
        productRepository.save(product);

        return getProductById(productId);
    }

    @Transactional
    public void deactivateProductForFarmer(Long userId, Long productId) {
        FarmerProfile farmer = getFarmerProfileByUserId(userId);
        Product product = getOwnedProduct(productId, farmer.getId());
        product.setAvailabilityStatus(AvailabilityStatus.INACTIVE);
        productRepository.save(product);
    }

    private FarmerProfile getFarmerProfileByUserId(Long userId) {
        return farmerProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Farmer profile not found for the logged-in user."));
    }

    private Category getCategoryById(Long categoryId) {
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Category not found with id: " + categoryId));
    }

    private Product getOwnedProduct(Long productId, Long farmerProfileId) {
        Product product = productRepository.findDetailedById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        if (!product.getFarmer().getId().equals(farmerProfileId)) {
            throw new AccessDeniedException("You can only modify your own farm listings.");
        }
        return product;
    }

    private void applyRequestFields(Product product, ProductRequest req, FarmerProfile farmer) {
        product.setNameEn(req.nameEn().trim());
        product.setNameTa(normalizeBlankToNull(req.nameTa()));
        product.setVariety(normalizeBlankToNull(req.variety()));
        product.setQuantity(req.quantity());
        product.setUnit(req.unit().trim());
        product.setExpectedPricePerUnit(req.expectedPricePerUnit());

        String village = normalizeBlankToNull(req.locationVillage());
        String district = normalizeBlankToNull(req.locationDistrict());
        product.setLocationVillage(village != null ? village : farmer.getVillage());
        product.setLocationDistrict(district != null ? district : farmer.getDistrict());

        if (req.availabilityStatus() != null) {
            product.setAvailabilityStatus(req.availabilityStatus());
        } else if (product.getAvailabilityStatus() == null) {
            product.setAvailabilityStatus(AvailabilityStatus.AVAILABLE);
        }
    }

    private String normalizeBlankToNull(String value) {
        return (value == null || value.trim().isEmpty()) ? null : value.trim();
    }
}
