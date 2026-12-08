package com.farmlink.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * JPA Entity mapped to the `products` table in MySQL `farmlink_db`.
 */
@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "farmer_id", nullable = false)
    private FarmerProfile farmer;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(name = "name_en", nullable = false, length = 120)
    private String nameEn;

    @Column(name = "name_ta", length = 120)
    private String nameTa;

    @Column(name = "variety", length = 120)
    private String variety;

    @Column(name = "quantity", nullable = false, precision = 12, scale = 2)
    private BigDecimal quantity;

    @Column(name = "unit", nullable = false, length = 30)
    private String unit = "kg";

    @Column(name = "expected_price_per_unit", nullable = false, precision = 10, scale = 2)
    private BigDecimal expectedPricePerUnit;

    @Column(name = "location_village", length = 120)
    private String locationVillage;

    @Column(name = "location_district", nullable = false, length = 120)
    private String locationDistrict;

    @Enumerated(EnumType.STRING)
    @Column(
            name = "availability_status",
            nullable = false,
            columnDefinition = "ENUM('AVAILABLE','LOW_STOCK','SOLD_OUT','INACTIVE')"
    )
    private AvailabilityStatus availabilityStatus = AvailabilityStatus.AVAILABLE;

    @Enumerated(EnumType.STRING)
    @Column(
            name = "listing_source",
            nullable = false,
            columnDefinition = "ENUM('FARMER_WEB','TAMIL_VOICE','VILLAGE_ASSISTANT')"
    )
    private ListingSource listingSource = ListingSource.FARMER_WEB;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_assistant_id")
    private AssistantProfile createdByAssistant;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "updated_by_assistant_id")
    private AssistantProfile updatedByAssistant;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public FarmerProfile getFarmer() {
        return farmer;
    }

    public void setFarmer(FarmerProfile farmer) {
        this.farmer = farmer;
    }

    public Category getCategory() {
        return category;
    }

    public void setCategory(Category category) {
        this.category = category;
    }

    public String getNameEn() {
        return nameEn;
    }

    public void setNameEn(String nameEn) {
        this.nameEn = nameEn;
    }

    public String getNameTa() {
        return nameTa;
    }

    public void setNameTa(String nameTa) {
        this.nameTa = nameTa;
    }

    public String getVariety() {
        return variety;
    }

    public void setVariety(String variety) {
        this.variety = variety;
    }

    public BigDecimal getQuantity() {
        return quantity;
    }

    public void setQuantity(BigDecimal quantity) {
        this.quantity = quantity;
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    public BigDecimal getExpectedPricePerUnit() {
        return expectedPricePerUnit;
    }

    public void setExpectedPricePerUnit(BigDecimal expectedPricePerUnit) {
        this.expectedPricePerUnit = expectedPricePerUnit;
    }

    public String getLocationVillage() {
        return locationVillage;
    }

    public void setLocationVillage(String locationVillage) {
        this.locationVillage = locationVillage;
    }

    public String getLocationDistrict() {
        return locationDistrict;
    }

    public void setLocationDistrict(String locationDistrict) {
        this.locationDistrict = locationDistrict;
    }

    public AvailabilityStatus getAvailabilityStatus() {
        return availabilityStatus;
    }

    public void setAvailabilityStatus(AvailabilityStatus availabilityStatus) {
        this.availabilityStatus = availabilityStatus;
    }

    public ListingSource getListingSource() {
        return listingSource;
    }

    public void setListingSource(ListingSource listingSource) {
        this.listingSource = listingSource;
    }

    public AssistantProfile getCreatedByAssistant() {
        return createdByAssistant;
    }

    public void setCreatedByAssistant(AssistantProfile createdByAssistant) {
        this.createdByAssistant = createdByAssistant;
    }

    public AssistantProfile getUpdatedByAssistant() {
        return updatedByAssistant;
    }

    public void setUpdatedByAssistant(AssistantProfile updatedByAssistant) {
        this.updatedByAssistant = updatedByAssistant;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
