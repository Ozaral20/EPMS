package com.spring.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.Map;

@Entity
@Table(name = "self_assessment_templates")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SelfAssessmentTemplateEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String name;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    private Integer version;
    
    @Column(nullable = false, columnDefinition = "json")
    private String questions;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rating_scale_id")
    private RatingScaleEntity ratingScaleEntity;
    
    
    @Column(columnDefinition = "json")
    @JdbcTypeCode(SqlTypes.JSON)
    private Map<String, Object> ratingScale;
    
    @Column(columnDefinition = "TEXT")
    private String instructions;
    
    @Column(name = "is_active")
    private Boolean isActive;
    
    @Column(name = "include_yes_no_column")
    private Boolean includeYesNoColumn = false;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_admin_id")
    private UserEntity createdByAdmin;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;	
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "formula_config_id")
    private FormulaConfigEntity formulaConfig;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_template_id")
    private SelfAssessmentTemplateEntity parentTemplate;//add for version
}