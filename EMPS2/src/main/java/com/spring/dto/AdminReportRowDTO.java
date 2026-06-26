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
public class AdminReportRowDTO {
    private Long employeeId;
    private String staffName;
    private String employeeName; 
    private String staffNo;
    private String department;
    private String position;
    private BigDecimal kpiScore;        // KPI Total Score %
    private BigDecimal appraisalScore; 
 // AdminReportRowDTO.java မှာ
    private BigDecimal feedback360Score;  // calculatedScore ကို ဒီမှာထည့်// Appraisal Total Score %
    private String pipStatus;           // "ACTIVE", "COMPLETED_SUCCESS", "COMPLETED_FAIL", "NO_ACTIVE"
    private String pipDisplay;          // "🟡 Active", "🟢 Completed", "🔴 Unsuccessful", "⚪ No Active PIP"
    private BigDecimal avgScore;        // (kpiScore + appraisalScore) / 2
}