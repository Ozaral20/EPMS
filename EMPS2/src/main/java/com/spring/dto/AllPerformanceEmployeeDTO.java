package com.spring.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AllPerformanceEmployeeDTO {
    private Long employeeId;
    private String employeeName;
    private String employeeStaffNo;
    private String positionName;
    private Long positionId;
    private String departmentName;
    
    // Self Assessment
    private BigDecimal selfAssessmentScore;
    private Long selfAssessmentResponseId;
    private String selfAssessmentStatus;
    private Long selfAssessmentTemplateId;
    
    // Appraisal
    private BigDecimal appraisalScore;
    private Long appraisalResponseId;
    private String appraisalStatus;
    private String managerComment;
    
    // ✅ ADD THIS - Manager Info
    private String managerName;
    private Long managerId;// ဒီမှာ
    
    // Cycle Info
    private Long cycleId;
    private String cycleName;
    
    // Assignment Info
    private Long assignmentId;
    private Long templateId;
    private String templateName;
}