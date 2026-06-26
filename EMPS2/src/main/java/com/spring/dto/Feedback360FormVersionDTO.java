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
public class Feedback360FormVersionDTO {
    private Long id;
    private Long formId;
    private Integer version;
    private String name;
    private String description;
    private String criteria;
    private String ratingScale;
    private Boolean includeComments;
    private Boolean isEditable;
    private Long changedByAdminId;
    private String changedByAdminName;
    private String changeReason;
    private LocalDateTime changedAt;
    private Boolean isCurrent;
}