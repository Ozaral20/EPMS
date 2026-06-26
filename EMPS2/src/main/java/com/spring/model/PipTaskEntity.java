package com.spring.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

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

@Entity
@Table(name = "pip_tasks")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PipTaskEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "objective_id", nullable = false)
    private PipObjectiveEntity objective;
    
    @Column(name = "action_item", nullable = false)
    private String actionItem;
    
    @Column(name = "due_date")
    private LocalDate dueDate;
    
    // ✅ NEW EXTENSION FIELDS
    @Column(name = "original_due_date")
    private LocalDate originalDueDate;
    
    @Column(name = "extended_due_date")
    private LocalDate extendedDueDate;
    
    @Column(name = "extension_count")
    private Integer extensionCount;
    
    @Column(name = "extension_reason")
    private String extensionReason;
    
    private String status;
    
    @Column(name = "manager_notes")
    private String managerNotes;
    
    @Column(name = "progress_percentage")
    private BigDecimal progressPercentage;
    
    @Column(name = "completed_at")
    private LocalDateTime completedAt;
    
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
    public LocalDate getEffectiveDueDate() {
        return extendedDueDate != null ? extendedDueDate : dueDate;
    }
    
    // Helper to check if task was extended
    public boolean isExtended() {
        return (extensionCount != null && extensionCount > 0) || extendedDueDate != null;
    }
}