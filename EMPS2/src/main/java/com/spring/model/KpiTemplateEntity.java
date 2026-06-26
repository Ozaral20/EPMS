package com.spring.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "kpi_template")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class KpiTemplateEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String name;
    
    @Column(nullable = false)
    private Integer version = 1;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TemplateStatus status = TemplateStatus.INACTIVE;
    
    @Column(name = "is_latest", nullable = false)
    private Boolean isLatest = true;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_template_id")
    private KpiTemplateEntity parentTemplate;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_admin_id")
    private UserEntity createdByAdmin;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @Column(length = 50)
    private String category;

    @Column(name = "usage_count")
    private Integer usageCount = 0;
    
    // ✅ ADD THIS - Effective date range for template activation
    @Column(name = "effective_start_date")
    private LocalDate effectiveStartDate;
    
    @Column(name = "effective_end_date")
    private LocalDate effectiveEndDate;
    
    @OneToMany(mappedBy = "template", cascade = CascadeType.ALL, fetch = FetchType.LAZY, orphanRemoval = true)
    private List<KpiTemplateDetailEntity> kpiDetails = new ArrayList<>();
    
    // ==================== HELPER METHODS ====================
    
    /**
     * Check if template is currently active based on date range
     */
    public boolean isCurrentlyActive() {
        if (status != TemplateStatus.ACTIVE) {
            return false;
        }
        LocalDate today = LocalDate.now();
        if (effectiveStartDate != null && effectiveStartDate.isAfter(today)) {
            return false;
        }
        if (effectiveEndDate != null && effectiveEndDate.isBefore(today)) {
            return false;
        }
        return true;
    }
    
    /**
     * Get total weight of all KPIs in this template
     */
    public java.math.BigDecimal getTotalWeight() {
        if (kpiDetails == null || kpiDetails.isEmpty()) {
            return java.math.BigDecimal.ZERO;
        }
        return kpiDetails.stream()
                .map(KpiTemplateDetailEntity::getWeightPercent)
                .filter(w -> w != null)
                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);
    }
    
    /**
     * Helper method to add a KPI detail
     */
    public void addKpiDetail(KpiTemplateDetailEntity detail) {
        kpiDetails.add(detail);
        detail.setTemplate(this);
    }
    
    /**
     * Helper method to remove a KPI detail
     */
    public void removeKpiDetail(KpiTemplateDetailEntity detail) {
        kpiDetails.remove(detail);
        detail.setTemplate(null);
    }
    
    /**
     * Helper method to clear all KPI details
     */
    public void clearKpiDetails() {
        kpiDetails.clear();
    }
}
//
//package com.spring.model;
//
//import jakarta.persistence.*;
//import lombok.AllArgsConstructor;
//import lombok.Getter;
//import lombok.NoArgsConstructor;
//import lombok.Setter;
//import org.hibernate.annotations.CreationTimestamp;
//import org.hibernate.annotations.UpdateTimestamp;
//import java.time.LocalDateTime;
//
//@Entity
//@Table(name = "kpi_template")
//@Getter
//@Setter
//@NoArgsConstructor
//@AllArgsConstructor
//public class KpiTemplateEntity {
//    @Id
//    @GeneratedValue(strategy = GenerationType.IDENTITY)
//    private Long id;
//    
//    @Column(nullable = false, length = 100)
//    private String name;
//    
//    @Column(nullable = false)
//    private Integer version = 1;
//    
//    @Enumerated(EnumType.STRING)
//    @Column(nullable = false)
//    private TemplateStatus status = TemplateStatus.ACTIVE;
//    
//    @Column(name = "is_latest", nullable = false)
//    private Boolean isLatest = true;
//    
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "parent_template_id")
//    private KpiTemplateEntity parentTemplate;
//    
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "created_by_admin_id")
//    private UserEntity createdByAdmin;
//    
//    @CreationTimestamp
//    @Column(name = "created_at", updatable = false)
//    private LocalDateTime createdAt;
//    
//    @UpdateTimestamp
//    @Column(name = "updated_at")
//    private LocalDateTime updatedAt;
//}
