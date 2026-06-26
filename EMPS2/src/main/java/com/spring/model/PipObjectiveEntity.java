package com.spring.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "pip_objectives")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PipObjectiveEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pip_id", nullable = false)
    private PerformanceImprovementPlanEntity pip;
    
    @Column(nullable = false)
    private String description;
    
    @Column(name = "target_completion_date")
    private LocalDate targetCompletionDate;
    
    // ✅ NEW EXTENSION FIELDS
    @Column(name = "original_target_completion_date")
    private LocalDate originalTargetCompletionDate;
    
    @Column(name = "extended_target_completion_date")
    private LocalDate extendedTargetCompletionDate;
    
    @Column(name = "extension_count")
    private Integer extensionCount;
    
    @Column(name = "extension_reason")
    private String extensionReason;
    
    @Column(nullable = false)
    private String status;
    
    @Column(name = "progress_percentage")
    private BigDecimal progressPercentage;
    
    @Column(name = "order_index")
    private Integer orderIndex;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (extensionCount == null) extensionCount = 0;
        if (progressPercentage == null) progressPercentage = BigDecimal.ZERO;
        if (status == null) status = "NOT_STARTED";
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    // Helper method to get effective due date
    public LocalDate getEffectiveCompletionDate() {
        return extendedTargetCompletionDate != null ? extendedTargetCompletionDate : targetCompletionDate;
    }
    
    // Helper to check if objective was extended
    public boolean isExtended() {
        return (extensionCount != null && extensionCount > 0) || extendedTargetCompletionDate != null;
    }
}