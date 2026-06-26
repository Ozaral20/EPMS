//package com.spring.model;
//
//import jakarta.persistence.*;
//import lombok.AllArgsConstructor;
//import lombok.Getter;
//import lombok.NoArgsConstructor;
//import lombok.Setter;
//import org.hibernate.annotations.CreationTimestamp;
//import org.hibernate.annotations.UpdateTimestamp;
//import java.math.BigDecimal;
//import java.time.LocalDateTime;
//import java.util.ArrayList;
//import java.util.List;
//
//@Entity
//@Table(name = "kpi_result")
//@Getter
//@Setter
//@NoArgsConstructor
//@AllArgsConstructor
//public class KpiResultEntity {
//    
//    @Id
//    @GeneratedValue(strategy = GenerationType.IDENTITY)
//    private Long id;
//    
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "assignment_id", nullable = false)
//    private KpiAssignmentEntity assignment;
//    
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "employee_id")
//    private UserEntity employee;
//    
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "appraisal_cycle_id")
//    private AppraisalCycleEntity appraisalCycle;
//    
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "template_id")
//    private KpiTemplateEntity template;
//    
//    @Column(name = "template_version", nullable = false)
//    private Integer templateVersion = 1;
//    
//    @Column(name = "total_score", precision = 6, scale = 2)
//    private BigDecimal totalScore;
//    
//    @Column(name = "rating_value")
//    private Integer ratingValue;
//    
//    @Column(name = "rating_label", length = 50)
//    private String ratingLabel;
//    
//    // ==================== LOCK FIELDS ====================
//    
//    @Column(name = "is_locked")
//    private Boolean isLocked = false;
//    
//    @Column(name = "locked_at")
//    private LocalDateTime lockedAt;
//    
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "locked_by_id")
//    private UserEntity lockedBy;
//    
//    @Column(name = "lock_reason", length = 500)
//    private String lockReason;
//    
//    @Column(name = "unlocked_at")
//    private LocalDateTime unlockedAt;
//    
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "unlocked_by_id")
//    private UserEntity unlockedBy;
//    
//    @Column(name = "unlock_reason", length = 500)
//    private String unlockReason;
//    
//    @CreationTimestamp
//    @Column(name = "created_at", updatable = false)
//    private LocalDateTime createdAt;
//    
//    @UpdateTimestamp
//    @Column(name = "updated_at")
//    private LocalDateTime updatedAt;
//    
//    @OneToMany(mappedBy = "result", cascade = CascadeType.ALL, fetch = FetchType.LAZY, orphanRemoval = true)
//    private List<KpiResultDetailEntity> resultDetails = new ArrayList<>();
//    
//    // ==================== HELPER METHODS ====================
//    
//    public void calculateTotalScore() {
//        if (resultDetails == null || resultDetails.isEmpty()) {
//            this.totalScore = BigDecimal.ZERO;
//            return;
//        }
//        
//        this.totalScore = resultDetails.stream()
//                .map(KpiResultDetailEntity::getWeightedScore)
//                .filter(ws -> ws != null)
//                .reduce(BigDecimal.ZERO, BigDecimal::add);
//        
//        // Auto-update rating when total score changes
//        updateRatingFromScore();
//    }
//    
//    public void updateRatingFromScore() {
//        if (totalScore == null) {
//            this.ratingValue = 0;
//            this.ratingLabel = "No Data";
//            return;
//        }
//        
//        int score = totalScore.intValue();
//        if (score >= 86) {
//            this.ratingValue = 5;
//            this.ratingLabel = "Outstanding";
//        } else if (score >= 71) {
//            this.ratingValue = 4;
//            this.ratingLabel = "Good";
//        } else if (score >= 60) {
//            this.ratingValue = 3;
//            this.ratingLabel = "Meet Requirement";
//        } else if (score >= 40) {
//            this.ratingValue = 2;
//            this.ratingLabel = "Needs Improvement";
//        } else {
//            this.ratingValue = 1;
//            this.ratingLabel = "Unsatisfactory";
//        }
//    }
//    
//    public int getRatingValue() {
//        if (ratingValue != null) return ratingValue;
//        updateRatingFromScore();
//        return ratingValue != null ? ratingValue : 0;
//    }
//    
//    public String getRatingLabel() {
//        if (ratingLabel != null) return ratingLabel;
//        updateRatingFromScore();
//        return ratingLabel != null ? ratingLabel : "No Data";
//    }
//    
//    // ==================== LOCK HELPER METHODS ====================
//    
//    public boolean isLocked() {
//        return isLocked != null && isLocked;
//    }
//    
//    public void lock(UserEntity lockedBy, String reason) {
//        this.isLocked = true;
//        this.lockedAt = LocalDateTime.now();
//        this.lockedBy = lockedBy;
//        this.lockReason = reason;
//        this.updatedAt = LocalDateTime.now();
//    }
//    
//    public void unlock(UserEntity unlockedBy, String reason) {
//        this.isLocked = false;
//        this.unlockedAt = LocalDateTime.now();
//        this.unlockedBy = unlockedBy;
//        this.unlockReason = reason;
//        this.updatedAt = LocalDateTime.now();
//    }
//    
//    public boolean canEdit() {
//        // Can edit if NOT locked AND cycle is ACTIVE
//        boolean notLocked = (isLocked == null || !isLocked);
//        boolean cycleActive = appraisalCycle != null && "ACTIVE".equals(appraisalCycle.getStatus());
//        return notLocked && cycleActive;
//    }
//    
//    public boolean canUnlockByAdmin() {
//        // Only admin can unlock, and result must be locked
//        return isLocked != null && isLocked;
//    }
//}


package com.spring.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "kpi_result")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class KpiResultEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assignment_id", nullable = false)
    private KpiAssignmentEntity assignment;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id")
    private UserEntity employee;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private DepartmentEntity department;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appraisal_cycle_id")
    private AppraisalCycleEntity appraisalCycle;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "template_id")
    private KpiTemplateEntity template;
    
    @Column(name = "template_version", nullable = false)
    private Integer templateVersion = 1;
    
    @Column(name = "total_score", precision = 6, scale = 2)
    private BigDecimal totalScore;
    
    @Column(name = "rating_value")
    private Integer ratingValue;
    
    @Column(name = "rating_label", length = 50)
    private String ratingLabel;
    
    // ==================== MEASUREMENT FIELDS ====================
    
    @Column(name = "measurement_number")
    private Integer measurementNumber = 1;
    
    @Column(name = "measurement_started_at")
    private LocalDateTime measurementStartedAt;
    
    @Column(name = "measurement_completed_at")
    private LocalDateTime measurementCompletedAt;
    
    // ==================== LOCK FIELDS ====================
    
    @Column(name = "is_locked")
    private Boolean isLocked = false;
    
    @Column(name = "locked_at")
    private LocalDateTime lockedAt;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "locked_by_id")
    private UserEntity lockedBy;
    
    @Column(name = "lock_reason", length = 500)
    private String lockReason;
    
    // ==================== ✅ UNLOCK FIELDS (ADD THESE) ====================
    
    @Column(name = "unlocked_at")
    private LocalDateTime unlockedAt;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "unlocked_by_id")
    private UserEntity unlockedBy;
    
    @Column(name = "unlock_reason", length = 500)
    private String unlockReason;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @OneToMany(mappedBy = "result", cascade = CascadeType.ALL, fetch = FetchType.LAZY, orphanRemoval = true)
    private List<KpiResultDetailEntity> resultDetails = new ArrayList<>();
    
    // ==================== HELPER METHODS ====================
    
    public void startMeasurement() {
        if (this.measurementStartedAt == null) {
            this.measurementStartedAt = LocalDateTime.now();
        }
        this.measurementNumber = this.measurementNumber != null ? this.measurementNumber : 1;
    }
    
    /**
     * Lock the result (complete measurement)
     */
    public void lock(UserEntity lockedBy, String reason) {
        this.isLocked = true;
        this.lockedAt = LocalDateTime.now();
        this.lockedBy = lockedBy;
        this.lockReason = reason;
        this.measurementCompletedAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
    
    /**
     * Unlock the result (allow editing again)
     */
    public void unlock(UserEntity unlockedBy, String reason) {
        this.isLocked = false;
        this.unlockedAt = LocalDateTime.now();
        this.unlockedBy = unlockedBy;
        this.unlockReason = reason;
        this.measurementCompletedAt = null;  // Clear completion time when unlocked
        this.updatedAt = LocalDateTime.now();
    }
    
    public void calculateTotalScore() {
        if (resultDetails == null || resultDetails.isEmpty()) {
            this.totalScore = BigDecimal.ZERO;
            return;
        }
        
        this.totalScore = resultDetails.stream()
                .map(KpiResultDetailEntity::getWeightedScore)
                .filter(ws -> ws != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        updateRatingFromScore();
    }
    
    public void updateRatingFromScore() {
        if (totalScore == null) {
            this.ratingValue = 0;
            this.ratingLabel = "No Data";
            return;
        }
        
        int score = totalScore.intValue();
        if (score >= 86) {
            this.ratingValue = 5;
            this.ratingLabel = "Outstanding";
        } else if (score >= 71) {
            this.ratingValue = 4;
            this.ratingLabel = "Good";
        } else if (score >= 60) {
            this.ratingValue = 3;
            this.ratingLabel = "Meet Requirement";
        } else if (score >= 40) {
            this.ratingValue = 2;
            this.ratingLabel = "Needs Improvement";
        } else {
            this.ratingValue = 1;
            this.ratingLabel = "Unsatisfactory";
        }
    }
    
    public boolean isLocked() {
        return isLocked != null && isLocked;
    }
    
    public boolean wasEverUnlocked() {
        return unlockedAt != null;
    }
    
    public String getLockDuration() {
        if (lockedAt == null) return null;
        LocalDateTime endTime = unlockedAt != null ? unlockedAt : LocalDateTime.now();
        long hours = java.time.Duration.between(lockedAt, endTime).toHours();
        if (hours < 1) {
            long minutes = java.time.Duration.between(lockedAt, endTime).toMinutes();
            return minutes + " minutes";
        }
        return hours + " hours";
    }
}
