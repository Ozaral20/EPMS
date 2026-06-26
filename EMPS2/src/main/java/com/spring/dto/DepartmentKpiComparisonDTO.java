package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Builder
public class DepartmentKpiComparisonDTO {
    private Long departmentId;
    private String departmentName;
    private Integer employeeCount;
    private BigDecimal averageKpiScore;
    private String averagePerformanceRating;
    private BigDecimal highestScore;
    private String highestScorerName;
    private BigDecimal lowestScore;
    private String lowestScorerName;
}