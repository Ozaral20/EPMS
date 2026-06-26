// model/FormulaConfigEntity.java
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
@Table(name = "formula_configs", 
       uniqueConstraints = @UniqueConstraint(columnNames = {"module_type", "name"}))
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FormulaConfigEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 50)
    private String moduleType;  // 'FEEDBACK_360', 'KPI', 'APPRAISAL', 'SURVEY'
    
    @Column(nullable = false, length = 100)
    private String name;
    
    @Column(nullable = false, columnDefinition = "TEXT")
    private String formula;  // e.g., "(totalPoints / (totalQuestions * maxRating)) * 100"
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(name = "variables", columnDefinition = "JSON")
    private String variables;  // JSON: {"totalPoints": "Sum of all ratings", "totalQuestions": "Number of criteria"}
    
    @Column(name = "is_default")
    private Boolean isDefault = false;
    
    @Column(name = "is_active")
    private Boolean isActive = true;
    
    @Column(name = "max_rating")
    private Integer maxRating;
    
    @Column(name = "min_score")
    private Integer minScore = 0;
    
    @Column(name = "max_score")
    private Integer maxScore = 100;
    
    @Column(name = "clamp_min")
    private Integer clampMin = 0;
    
    @Column(name = "clamp_max")
    private Integer clampMax = 100;
    
    @Column(name = "decimal_places")
    private Integer decimalPlaces = 1;
    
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