package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Feedback360FormDTO {
    private Long id;
    private String name;
    private String description;
    private Integer version;
    private String criteria;
    private String ratingScale;
    private Boolean includeComments;
    private Boolean isEditable;
    private Boolean isActive; 
    private Boolean isDeleted;
    private Long createdByAdminId;
    private String createdByAdminName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime deletedAt;
    private String deletedReason;
    private Long formulaId;         
    private String formulaName;   
    private String formulaExpression;
    private Long ratingScaleId;  
    private String ratingScaleName;
    private String ratingScaleDefinition;
    
    private Boolean canEdit;     // Can edit form
    private Boolean canDelete;   // Can delete form
    private Boolean usedInCycles; // Form is being used
    private String editBlockReason;
    
}