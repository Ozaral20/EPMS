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
//import org.hibernate.annotations.JdbcTypeCode;
//import org.hibernate.type.SqlTypes;
//import java.time.LocalDateTime;
//import java.util.Map;
//
//@Entity
//@Table(name = "appraisal_form_templates")
//@Getter
//@Setter
//@NoArgsConstructor
//@AllArgsConstructor
//public class AppraisalFormTemplateEntity {
//    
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
//    @Column(nullable = false, columnDefinition = "json")
//    private String sections;
//    
//    @Column(columnDefinition = "json")
//    @JdbcTypeCode(SqlTypes.JSON)
//    private Map<String, Object> ratingScale;
//    
//    // ✅ NEW: Reference to rating_scales table
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "rating_scale_id")
//    private RatingScaleEntity ratingScaleEntity;
//    
//    // ✅ Link to formula configuration
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "formula_config_id")
//    private FormulaConfigEntity formulaConfig;
//    
//    @Column(name = "is_active")
//    private Boolean isActive = true;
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
//} before version


package com.spring.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.LocalDateTime;
import java.util.Map;

@Entity
@Table(name = "appraisal_form_templates")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AppraisalFormTemplateEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String name;
    
    @Column(nullable = false)
    private Integer version = 1;
    
    @Column(nullable = false, columnDefinition = "json")
    private String sections;
    
    @Column(columnDefinition = "json")
    @JdbcTypeCode(SqlTypes.JSON)
    private Map<String, Object> ratingScale;
    
    // ✅ NEW: Reference to rating_scales table
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rating_scale_id")
    private RatingScaleEntity ratingScaleEntity;
    
    // ✅ Link to formula configuration
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "formula_config_id")
    private FormulaConfigEntity formulaConfig;
    
    // ✅ NEW: Parent template reference for version tracking
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_template_id")
    private AppraisalFormTemplateEntity parentTemplate;  //new add
    
    @Column(name = "is_active")
    private Boolean isActive = true;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_admin_id")
    private UserEntity createdByAdmin;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}

