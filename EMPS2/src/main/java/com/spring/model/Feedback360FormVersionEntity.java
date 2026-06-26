//package com.spring.model;
//
//import jakarta.persistence.*;
//import lombok.AllArgsConstructor;
//import lombok.Getter;
//import lombok.NoArgsConstructor;
//import lombok.Setter;
//import org.hibernate.annotations.CreationTimestamp;
//import java.time.LocalDateTime;
//
//@Entity
//@Table(name = "feedback_360_form_versions")
//@Getter
//@Setter
//@NoArgsConstructor
//@AllArgsConstructor
//public class Feedback360FormVersionEntity {
//    @Id
//    @GeneratedValue(strategy = GenerationType.IDENTITY)
//    private Long id;
//    
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "form_id", nullable = false)
//    private Feedback360FormEntity form;
//    
//    private Integer version;
//    
//    @Column(nullable = false, length = 100)
//    private String name;
//    
//    @Column(columnDefinition = "TEXT")
//    private String description;
//    
//    @Column(nullable = false, columnDefinition = "json")
//    private String criteria;
//    
//    @Column(name = "rating_scale", columnDefinition = "json")
//    private String ratingScale;
//    
//    @Column(name = "include_comments")
//    private Boolean includeComments = true;
//    
//    @Column(name = "is_editable")
//    private Boolean isEditable = true;
//    
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "changed_by_admin_id")
//    private UserEntity changedByAdmin;
//    
//    @Column(name = "change_reason", columnDefinition = "TEXT")
//    private String changeReason;
//    
//    @CreationTimestamp
//    @Column(name = "changed_at", updatable = false)
//    private LocalDateTime changedAt;
//}

package com.spring.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "feedback_360_form_versions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Feedback360FormVersionEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "form_id", nullable = false)
    private Feedback360FormEntity form;
    
    private Integer version;
    
    @Column(nullable = false, length = 100)
    private String name;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(nullable = false, columnDefinition = "json")
    private String criteria;
    
    @Column(name = "rating_scale", columnDefinition = "json")
    private String ratingScale;
    
    // ✅ ADD THESE: Track which formula and rating scale were used
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "formula_id")
    private FormulaConfigEntity formula;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rating_scale_id")
    private RatingScaleEntity ratingScaleEntity;
    
    @Column(name = "include_comments")
    private Boolean includeComments = true;
    
    @Column(name = "is_editable")
    private Boolean isEditable = true;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "changed_by_admin_id")
    private UserEntity changedByAdmin;
    
    @Column(name = "change_reason", columnDefinition = "TEXT")
    private String changeReason;
    
    @CreationTimestamp
    @Column(name = "changed_at", updatable = false)
    private LocalDateTime changedAt;
}