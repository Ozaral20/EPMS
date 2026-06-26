package com.spring.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "appraisal_response")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AppraisalResponseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assignment_id", nullable = false)
    private AppraisalAssignmentEntity assignment;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", nullable = false)
    private UserEntity employee;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "manager_id", nullable = false)
    private UserEntity manager;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appraisal_cycle_id", nullable = false)
    private AppraisalCycleEntity appraisalCycle;
    
    @Column(name = "template_version", nullable = false)
    private Integer templateVersion;
    
    @Column(name = "total_points", precision = 8, scale = 2)
    private BigDecimal totalPoints;
    
    @Column(name = "max_points", precision = 8, scale = 2)
    private BigDecimal maxPoints;
    
    @Column(name = "score_percentage", precision = 5, scale = 2)
    private BigDecimal scorePercentage;
    
    @Column(columnDefinition = "TEXT")
    private String comments;
    
    @Column(length = 20)
    private String status = "DRAFT";
    
    @Column(name = "submitted_at")
    private LocalDateTime submittedAt;
    
    @Column(name = "locked_at")
    private LocalDateTime lockedAt;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "locked_by_id")
    private UserEntity lockedBy;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
 // Add these fields to AppraisalResponseEntity
    @Column(name = "review_by", length = 100)
    private String reviewBy;

    @Column(name = "review_date")
    private LocalDate reviewDate;

    @Column(name = "hr_designation", length = 100)
    private String hrDesignation;
}