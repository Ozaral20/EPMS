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
public class CycleAssignmentDto {
    private Long id;
    private Long cycleId;
    private Long positionId;
    private String positionName;
    private Long templateId;
    private String templateName;
    private Integer templateVersion;
    private String formType;  // "APPRAISAL" or "SELF_ASSESSMENT"
    private String assignmentType;
    private Boolean activeStatus;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    private String selfAssessmentStatus; // "NOT_STARTED", "DRAFT", "SUBMITTED"
 // ✅ ဒီ field ကို ထည့်ပါ
    private Long selfAssessmentResponseId;  // response id (32)
    
 // ✅✅✅ ADD: Appraisal fields for Department Review
    private String appraisalStatus;      // "DRAFT", "SUBMITTED", "LOCKED", "REVIEWED"
    private Long appraisalResponseId;    // Response ID
    private Long employeeId;             // Employee ID
    private String employeeName;         // Employee Name
    private String employeeStaffNo;      // Employee Staff No
    private String departmentName;  // ✅ ADD THIS

}