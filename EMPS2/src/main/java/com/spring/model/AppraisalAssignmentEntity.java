// com.spring.model.AppraisalAssignmentEntity.java

package com.spring.model;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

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
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "appraisal_assignment")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppraisalAssignmentEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "assignment_type", nullable = false)
    private AssignmentType assignmentType;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "position_id")
    private PositionEntity position;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cycle_id")
    private AppraisalCycleEntity cycle;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "template_id")
    private AppraisalFormTemplateEntity template;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "self_assessment_template_id")
    private SelfAssessmentTemplateEntity selfAssessmentTemplate;
    
    @Column(name = "template_version", nullable = false)
    private Integer templateVersion;
    
    @Column(name = "active_status")
    private Boolean activeStatus = true;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_admin_id")
    private UserEntity createdByAdmin;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    public enum AssignmentType {
        POSITION, DEPARTMENT, INDIVIDUAL
    }
    @Column(name = "form_type", nullable = false)
    private String formType; // "APPRAISAL" or "SELF_ASSESSMENT"
    
    public String getTemplateName() {
        if (template != null) {
            return template.getName();
        } else if (selfAssessmentTemplate != null) {
            return selfAssessmentTemplate.getName();
        }
        return null;
    }
    
    // ✅ Helper method to get template ID
    public Long getTemplateId() {
        if (template != null) {
            return template.getId();
        } else if (selfAssessmentTemplate != null) {
            return selfAssessmentTemplate.getId();
        }
        return null;
    }
}