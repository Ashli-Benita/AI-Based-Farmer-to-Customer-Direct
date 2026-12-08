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

/**
 * Stores Tamil/English voice transcripts, parsed intents, and confirmation state.
 * Raw audio recordings are NEVER stored.
 */
@Entity
@Table(name = "voice_sessions")
public class VoiceSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "language_code", nullable = false, length = 15)
    private String languageCode = "ta-IN";

    @Column(name = "transcript_text", nullable = false, columnDefinition = "TEXT")
    private String transcriptText;

    @Column(name = "detected_intent", length = 60)
    private String detectedIntent;

    @Column(name = "extracted_commodity", length = 120)
    private String extractedCommodity;

    @Column(name = "extracted_quantity", precision = 12, scale = 2)
    private BigDecimal extractedQuantity;

    @Column(name = "extracted_unit", length = 30)
    private String extractedUnit;

    @Column(name = "extracted_price", precision = 10, scale = 2)
    private BigDecimal extractedPrice;

    @Enumerated(EnumType.STRING)
    @Column(
            name = "action_status",
            nullable = false,
            columnDefinition = "ENUM('PARSED','AWAITING_CONFIRMATION','CONFIRMED_SAVED','CANCELLED','FAILED')"
    )
    private VoiceActionStatus actionStatus = VoiceActionStatus.PARSED;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_product_id")
    private Product createdProduct;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        this.createdAt = Instant.now();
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

    public String getLanguageCode() {
        return languageCode;
    }

    public void setLanguageCode(String languageCode) {
        this.languageCode = languageCode;
    }

    public String getTranscriptText() {
        return transcriptText;
    }

    public void setTranscriptText(String transcriptText) {
        this.transcriptText = transcriptText;
    }

    public String getDetectedIntent() {
        return detectedIntent;
    }

    public void setDetectedIntent(String detectedIntent) {
        this.detectedIntent = detectedIntent;
    }

    public String getExtractedCommodity() {
        return extractedCommodity;
    }

    public void setExtractedCommodity(String extractedCommodity) {
        this.extractedCommodity = extractedCommodity;
    }

    public BigDecimal getExtractedQuantity() {
        return extractedQuantity;
    }

    public void setExtractedQuantity(BigDecimal extractedQuantity) {
        this.extractedQuantity = extractedQuantity;
    }

    public String getExtractedUnit() {
        return extractedUnit;
    }

    public void setExtractedUnit(String extractedUnit) {
        this.extractedUnit = extractedUnit;
    }

    public BigDecimal getExtractedPrice() {
        return extractedPrice;
    }

    public void setExtractedPrice(BigDecimal extractedPrice) {
        this.extractedPrice = extractedPrice;
    }

    public VoiceActionStatus getActionStatus() {
        return actionStatus;
    }

    public void setActionStatus(VoiceActionStatus actionStatus) {
        this.actionStatus = actionStatus;
    }

    public Product getCreatedProduct() {
        return createdProduct;
    }

    public void setCreatedProduct(Product createdProduct) {
        this.createdProduct = createdProduct;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
