package com.spring.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "promotion_recommendations", 
       uniqueConstraints = @UniqueConstraint(columnNames = {"appraisal_cycle_id", "employee_id"}))
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PromotionRecommendationEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "appraisal_cycle_id", nullable = false)
    private Long appraisalCycleId;

    @Column(name = "employee_id", nullable = false)
    private Long employeeId;

    // System calculated fields
    @Column(name = "rating_value", nullable = false)
    private Integer ratingValue;  // 1-5

    @Column(name = "auto_recommendation", length = 50)
    private String autoRecommendation;  // Strongly Recommended, Eligible, Possible, Not Eligible

    // HR override fields
    @Column(name = "final_recommendation", length = 50)
    private String finalRecommendation;  // HR can override

    @Column(name = "override_reason", columnDefinition = "TEXT")
    private String overrideReason;

    // HR Notes
    @Column(name = "hr_notes", columnDefinition = "TEXT")
    private String hrNotes;

    // Recommended Position/Level
    @Column(name = "recommended_position", length = 100)
    private String recommendedPosition;

    @Column(name = "recommended_level", length = 10)
    private String recommendedLevel;

    // Audit fields
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "created_by")
    private Long createdBy;

    @Column(name = "updated_by")
    private Long updatedBy;
}