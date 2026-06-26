package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateFeedback360FormDTO {
    private Long id;
    private String name;
    private String description;
    private String criteria;
    private String ratingScale;
    private Boolean includeComments;
    private Boolean isEditable;
    private Long formulaId;
    private Long ratingScaleId;  // ✅ ADD THIS
    private Boolean createNewVersion;
    private String changeReason;
}