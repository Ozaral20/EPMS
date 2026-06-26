package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeePerformanceDataDTO {
    private Long employeeId;
    private String staffName;
    private String staffNo;
    private String position;
    private String positionLevel;
    private String department;
    private String managerName;
    private BigDecimal avgScore;
    
    public String getAvgScoreDisplay() {
        return avgScore != null ? avgScore + " %" : "0 %";
    }
 // Add these fields to existing EmployeePerformanceDataDTO
    private Integer ratingValue;      // 1-5
    private String ratingLabel;       // Excellent, Good, etc.
    private String promotionRecommendation;  // Strongly Recommended, Eligible, etc.
 // Add these fields
    private Long departmentId;
    private Long positionId;
    private Long managerId;
}