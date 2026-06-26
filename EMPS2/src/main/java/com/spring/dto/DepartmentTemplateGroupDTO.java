// dto/DepartmentTemplateGroupDTO.java
package com.spring.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentTemplateGroupDTO {
    private Long templateId;
    private String templateName;
    private Integer templateVersion;
    private LocalDate effectiveStartDate;
    private LocalDate effectiveEndDate;
    private Boolean isEditable;
    private List<EmployeeKpiDTO> kpis;
    // Department result fields
    private Long resultId;
    private BigDecimal totalScore;
    private String ratingLabel;
    private Integer ratingValue;
    private Boolean isLocked;
    private Boolean hasActualValues;
    private LocalDateTime lastUpdatedAt;
    
    private Boolean hasCustomDetails;
    private Integer customKpiCount;
    
}