// dto/FormulaConfigDTO.java
package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FormulaConfigDTO {
    private Long id;
    private String moduleType;
    private String name;
    private String formula;
    private String description;
    private Map<String, String> variables;
    private Boolean isDefault;
    private Boolean isActive;
    private Integer maxRating;
    private Integer minScore;
    private Integer maxScore;
    private Integer clampMin;
    private Integer clampMax;
    private Integer decimalPlaces;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long createdBy;
    private Long updatedBy;
    private String createdByName;
    private String updatedByName;
}