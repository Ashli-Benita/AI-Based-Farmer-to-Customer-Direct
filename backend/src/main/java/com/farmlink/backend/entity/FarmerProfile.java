package com.farmlink.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;

/**
 * Stores village/district details and consent status for each farmer.
 */
@Entity
@Table(name = "farmer_profiles")
public class FarmerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "village", nullable = false, length = 120)
    private String village;

    @Column(name = "taluk", length = 120)
    private String taluk;

    @Column(name = "district", nullable = false, length = 120)
    private String district;

    @Column(name = "state", nullable = false, length = 80)
    private String state = "Tamil Nadu";

    @Column(name = "primary_crops", length = 255)
    private String primaryCrops;

    @Column(name = "has_smartphone", nullable = false)
    private boolean hasSmartphone = false;

    @Column(name = "consent_given", nullable = false)
    private boolean consentGiven = false;

    @Column(name = "consent_recorded_at")
    private Instant consentRecordedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "registered_by_assistant_id")
    private AssistantProfile registeredByAssistant;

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

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getVillage() {
        return village;
    }

    public void setVillage(String village) {
        this.village = village;
    }

    public String getTaluk() {
        return taluk;
    }

    public void setTaluk(String taluk) {
        this.taluk = taluk;
    }

    public String getDistrict() {
        return district;
    }

    public void setDistrict(String district) {
        this.district = district;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getPrimaryCrops() {
        return primaryCrops;
    }

    public void setPrimaryCrops(String primaryCrops) {
        this.primaryCrops = primaryCrops;
    }

    public boolean isHasSmartphone() {
        return hasSmartphone;
    }

    public void setHasSmartphone(boolean hasSmartphone) {
        this.hasSmartphone = hasSmartphone;
    }

    public boolean isConsentGiven() {
        return consentGiven;
    }

    public void setConsentGiven(boolean consentGiven) {
        this.consentGiven = consentGiven;
    }

    public Instant getConsentRecordedAt() {
        return consentRecordedAt;
    }

    public void setConsentRecordedAt(Instant consentRecordedAt) {
        this.consentRecordedAt = consentRecordedAt;
    }

    public AssistantProfile getRegisteredByAssistant() {
        return registeredByAssistant;
    }

    public void setRegisteredByAssistant(AssistantProfile registeredByAssistant) {
        this.registeredByAssistant = registeredByAssistant;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
