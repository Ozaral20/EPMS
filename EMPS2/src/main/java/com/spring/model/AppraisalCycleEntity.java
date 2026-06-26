
package com.spring.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

@Entity
@Table(name = "appraisal_cycles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppraisalCycleEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String name;
    
    @Column(nullable = false)
    @Builder.Default
    private Integer version = 1;
    
    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;
    
    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;
    
    @Column(name = "period_days")
    private Integer periodDays;
    
    @Column(name = "is_custom")
    private Boolean isCustom = false;
    
    @Column(length = 20)
    private String status = "DRAFT";
    
    @Column(name = "manually_closed")
    private Boolean manuallyClosed = false;
    
    @Column(name = "closed_at")
    private LocalDateTime closedAt;
    
    @Column(name = "reopened_at")
    private LocalDateTime reopenedAt;
    
    @Column(name = "close_reason", columnDefinition = "TEXT")
    private String closeReason;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "closed_by_admin_id")
    private UserEntity closedByAdmin;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reopened_by_admin_id")
    private UserEntity reopenedByAdmin;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_admin_id")
    private UserEntity createdByAdmin;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;
    
    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "deleted_by_admin_id")
    private UserEntity deletedByAdmin;
    
    @Column(name = "restored_at")
    private LocalDateTime restoredAt;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "restored_by_admin_id")
    private UserEntity restoredByAdmin;
    // ✅ UPDATED: Flexible range detection
    public String getPeriodType() {
        if (periodDays == null) return "CUSTOM";
        
        // Annual: 350-366 days (flexible for 364 days issue)
        if (periodDays >= 350 && periodDays <= 366) return "ANNUAL";
        // Semi-Annual: 175-184 days
        if (periodDays >= 175 && periodDays <= 184) return "SEMI_ANNUAL";
        // Quarter: 85-92 days
        if (periodDays >= 85 && periodDays <= 92) return "QUARTER";
        return "CUSTOM";
    }
    
    // ✅ UPDATED: Use same range for isCustom detection
    public void calculatePeriodDays() {
        if (startDate != null && endDate != null) {
            this.periodDays = (int) ChronoUnit.DAYS.between(startDate, endDate)+1;
            
            // Auto-detect if custom using same ranges
            int days = this.periodDays;
            this.isCustom = !((days >= 350 && days <= 366) || 
                             (days >= 175 && days <= 184) || 
                             (days >= 85 && days <= 92));
        }
    }
}