package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Builder
public class KPIReportRowDTO {
    
    // Employee Information
    private Long employeeId;
    private String employeeName;
    private String employeeNo;
    private String positionName;
    private String levelCode;
    private String departmentName;
    private String managerName;
    
    // KPI Information
    private String kpiName;
    private String categoryName;
    private String unitName;
    private BigDecimal targetValue;
    private BigDecimal actualValue;
    private BigDecimal scorePercent;
    private BigDecimal weightPercent;
    private BigDecimal weightedScore;
    
    // Summary (only for the first row of each employee)
    private BigDecimal totalScore;
    private String ratingLabel;
    private Integer ratingValue;
}