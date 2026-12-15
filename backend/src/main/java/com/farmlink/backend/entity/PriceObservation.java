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
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "price_observations")
public class PriceObservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(name = "commodity_en", nullable = false, length = 120)
    private String commodityEn;

    @Column(name = "variety", length = 120)
    private String variety;

    @Column(name = "district", nullable = false, length = 120)
    private String district;

    @Column(name = "observation_date", nullable = false)
    private LocalDate observationDate;

    @Column(name = "farmer_selling_price", precision = 10, scale = 2)
    private BigDecimal farmerSellingPrice;

    @Column(name = "wholesale_price", precision = 10, scale = 2)
    private BigDecimal wholesalePrice;

    @Column(name = "retail_price", precision = 10, scale = 2)
    private BigDecimal retailPrice;

    @Column(name = "unit", nullable = false, length = 30)
    private String unit = "kg";

    @Enumerated(EnumType.STRING)
    @Column(
            name = "farmer_price_status",
            nullable = false,
            columnDefinition = "ENUM('VERIFIED','ESTIMATED','UNAVAILABLE')"
    )
    private VerificationStatus farmerPriceStatus = VerificationStatus.UNAVAILABLE;

    @Enumerated(EnumType.STRING)
    @Column(
            name = "wholesale_price_status",
            nullable = false,
            columnDefinition = "ENUM('VERIFIED','ESTIMATED','UNAVAILABLE')"
    )
    private VerificationStatus wholesalePriceStatus = VerificationStatus.UNAVAILABLE;

    @Enumerated(EnumType.STRING)
    @Column(
            name = "retail_price_status",
            nullable = false,
            columnDefinition = "ENUM('VERIFIED','ESTIMATED','UNAVAILABLE')"
    )
    private VerificationStatus retailPriceStatus = VerificationStatus.UNAVAILABLE;

    @Column(name = "source_name", nullable = false, length = 150)
    private String sourceName;

    @Column(name = "notes", length = 300)
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        this.createdAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public String getCommodityEn() {
        return commodityEn;
    }

    public void setCommodityEn(String commodityEn) {
        this.commodityEn = commodityEn;
    }

    public String getVariety() {
        return variety;
    }

    public void setVariety(String variety) {
        this.variety = variety;
    }

    public String getDistrict() {
        return district;
    }

    public void setDistrict(String district) {
        this.district = district;
    }

    public LocalDate getObservationDate() {
        return observationDate;
    }

    public void setObservationDate(LocalDate observationDate) {
        this.observationDate = observationDate;
    }

    public BigDecimal getFarmerSellingPrice() {
        return farmerSellingPrice;
    }

    public void setFarmerSellingPrice(BigDecimal farmerSellingPrice) {
        this.farmerSellingPrice = farmerSellingPrice;
    }

    public BigDecimal getWholesalePrice() {
        return wholesalePrice;
    }

    public void setWholesalePrice(BigDecimal wholesalePrice) {
        this.wholesalePrice = wholesalePrice;
    }

    public BigDecimal getRetailPrice() {
        return retailPrice;
    }

    public void setRetailPrice(BigDecimal retailPrice) {
        this.retailPrice = retailPrice;
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    public VerificationStatus getFarmerPriceStatus() {
        return farmerPriceStatus;
    }

    public void setFarmerPriceStatus(VerificationStatus farmerPriceStatus) {
        this.farmerPriceStatus = farmerPriceStatus;
    }

    public VerificationStatus getWholesalePriceStatus() {
        return wholesalePriceStatus;
    }

    public void setWholesalePriceStatus(VerificationStatus wholesalePriceStatus) {
        this.wholesalePriceStatus = wholesalePriceStatus;
    }

    public VerificationStatus getRetailPriceStatus() {
        return retailPriceStatus;
    }

    public void setRetailPriceStatus(VerificationStatus retailPriceStatus) {
        this.retailPriceStatus = retailPriceStatus;
    }

    public String getSourceName() {
        return sourceName;
    }

    public void setSourceName(String sourceName) {
        this.sourceName = sourceName;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
