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
public class EmployeePerformanceDTO {
    private Long employeeId;
    private String employeeName;
    private String employeeStaffNo;
    private String positionName;
    private String departmentName;
    private BigDecimal selfAssessmentScore;   // ✅ Must have this field
    private BigDecimal appraisalScore;        // ✅ Must have this field
    private BigDecimal finalScore;            // ✅ Must have this field
    private String performanceLevel;
}