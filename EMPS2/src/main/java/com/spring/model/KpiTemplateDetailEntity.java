package com.spring.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.fasterxml.jackson.annotation.JsonIgnore;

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
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "kpi_template_detail")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class KpiTemplateDetailEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "template_id", nullable = false)
    @JsonIgnore
    private KpiTemplateEntity template;
    
    @Column(name = "kpi_name", nullable = false, length = 100)
    private String kpiName;
    
    @Column(name = "weight_percent", nullable = false, precision = 5, scale = 2)
    private BigDecimal weightPercent;
    
    @Column(name = "target_value", nullable = false, precision = 10, scale = 2)
    private BigDecimal targetValue;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category")
    private KpiCategoryEntity category;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "unit")
    private KpiUnitEntity unit;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    @Column(name = "category_name", length = 100)
    private String categoryName;  // denormalized

    @Column(name = "unit_name", length = 100)
    private String unitName;  // denormalized

    @Column(name = "calculation_formula", length = 50)
    private String calculationFormula;

    @Column(name = "kpi_description", columnDefinition = "TEXT")
    private String kpiDescription;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority_level")
    private PriorityLevel priorityLevel;  // CRITICAL, HIGH, MEDIUM, LOWER

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 0;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}