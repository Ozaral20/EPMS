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

@Entity
@Table(name = "kpi_result_detail")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class KpiResultDetailEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "result_id", nullable = false)
    private KpiResultEntity result;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "template_detail_id")
    private KpiTemplateDetailEntity templateDetail;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "custom_detail_id")
    private KpiCustomDetailEntity customDetail;
    
    @Column(name = "actual_value", precision = 10, scale = 2)
    private BigDecimal actualValue;
    
    @Column(name = "score_percent", precision = 5, scale = 2)
    private BigDecimal scorePercent;
    
    @Column(name = "weighted_score", precision = 6, scale = 2)
    private BigDecimal weightedScore;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // ==================== HELPER METHODS ====================
    
    public BigDecimal getWeightPercent() {
        if (templateDetail != null) {
            return templateDetail.getWeightPercent();
        } else if (customDetail != null) {
            return customDetail.getWeightPercent();
        }
        return BigDecimal.ZERO;
    }
    
    public BigDecimal getTargetValue() {
        if (templateDetail != null) {
            return templateDetail.getTargetValue();
        } else if (customDetail != null) {
            return customDetail.getTargetValue();
        }
        return BigDecimal.ZERO;
    }
    
    public String getKpiName() {
        if (templateDetail != null) {
            return templateDetail.getKpiName();
        } else if (customDetail != null) {
            return customDetail.getKpiName();
        }
        return "Unknown KPI";
    }
    
    public String getCategoryName() {
        if (templateDetail != null && templateDetail.getCategory() != null) {
            return templateDetail.getCategory().getName();
        } else if (customDetail != null) {
            return customDetail.getCategory();
        }
        return "Uncategorized";
    }
    
    public String getUnitName() {
        if (templateDetail != null && templateDetail.getUnit() != null) {
            return templateDetail.getUnit().getName();
        } else if (customDetail != null) {
            return customDetail.getUnit();
        }
        return "N/A";
    }
    
    public boolean isFromTemplate() {
        return templateDetail != null;
    }
    
    public boolean isCustom() {
        return customDetail != null;
    }
    
    public void calculateScorePercent() {
        BigDecimal target = getTargetValue();
        if (actualValue == null || target == null || target.compareTo(BigDecimal.ZERO) == 0) {
            this.scorePercent = BigDecimal.ZERO;
            return;
        }
        
        BigDecimal calculated = actualValue.multiply(new BigDecimal("100"))
                .divide(target, 2, BigDecimal.ROUND_HALF_UP);
        
        // Cap at 100%
        if (calculated.compareTo(new BigDecimal("100")) > 0) {
            calculated = new BigDecimal("100");
        }
        
        this.scorePercent = calculated;
    }
    
    public void calculateWeightedScore() {
        BigDecimal weightPercent = getWeightPercent();
        if (scorePercent == null || weightPercent == null) {
            this.weightedScore = BigDecimal.ZERO;
            return;
        }
        
        this.weightedScore = scorePercent.multiply(weightPercent)
                .divide(new BigDecimal("100"), 2, BigDecimal.ROUND_HALF_UP);
    }
    
    public void updateActualValue(BigDecimal newActualValue) {
        this.actualValue = newActualValue;
        calculateScorePercent();
        calculateWeightedScore();
        this.updatedAt = LocalDateTime.now();
    }
}