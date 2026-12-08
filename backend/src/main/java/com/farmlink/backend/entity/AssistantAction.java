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
import java.time.Instant;

/**
 * Audit trail recording every registration or listing action performed by a Village Assistant.
 */
@Entity
@Table(name = "assistant_actions")
public class AssistantAction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "assistant_id", nullable = false)
    private AssistantProfile assistant;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "farmer_id", nullable = false)
    private FarmerProfile farmer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    private Product product;

    @Enumerated(EnumType.STRING)
    @Column(
            name = "action_type",
            nullable = false,
            columnDefinition = "ENUM('REGISTER_FARMER','CREATE_LISTING','UPDATE_LISTING','UPDATE_AVAILABILITY')"
    )
    private AssistantActionType actionType;

    @Column(name = "action_summary", nullable = false, length = 300)
    private String actionSummary;

    @Column(name = "performed_at", nullable = false, updatable = false)
    private Instant performedAt;

    @PrePersist
    void onCreate() {
        this.performedAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public AssistantProfile getAssistant() {
        return assistant;
    }

    public void setAssistant(AssistantProfile assistant) {
        this.assistant = assistant;
    }

    public FarmerProfile getFarmer() {
        return farmer;
    }

    public void setFarmer(FarmerProfile farmer) {
        this.farmer = farmer;
    }

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public AssistantActionType getActionType() {
        return actionType;
    }

    public void setActionType(AssistantActionType actionType) {
        this.actionType = actionType;
    }

    public String getActionSummary() {
        return actionSummary;
    }

    public void setActionSummary(String actionSummary) {
        this.actionSummary = actionSummary;
    }

    public Instant getPerformedAt() {
        return performedAt;
    }
}
