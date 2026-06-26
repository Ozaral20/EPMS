package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class KPIAggregatedDataDTO {
    
    private String groupBy;                  // POSITION, DEPARTMENT, LEVEL
    private String groupName;                // Position name, Department name, Level code
    
    // Aggregated data
    private Integer employeeCount;
    private BigDecimal averageScore;
    private BigDecimal maxScore;
    private BigDecimal minScore;
    private String bestRating;
    private String worstRating;
    
    // Rating distribution
    private Integer excellentCount;
    private Integer goodCount;
    private Integer meetRequirementCount;
    private Integer needsImprovementCount;
    private Integer unsatisfactoryCount;
    
    // Individual employees in this group
    private List<KPIReportRowDTO> employees;
}