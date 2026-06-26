// com.spring.dto.AppraisalAssignmentDto.java
//
//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//
//import java.time.LocalDateTime;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class AppraisalAssignmentDto {
//    private Long id;
//    private String assignmentType;
//    private Long positionId;
//    private String positionName;
//    private String positionLevelCode;
//    private Long cycleId;
//    private String cycleName;
//    private String cycleType;
//    private Long templateId;
//    private String templateName;
//    private Integer templateVersion;
//    private Boolean activeStatus;
//    private LocalDateTime createdAt;
//    private String createdByName;
//} I change


// com.spring.dto.AppraisalAssignmentDto.java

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
public class AppraisalAssignmentDto {
    private Long id;
    private String assignmentType;
    
    // Position fields
    private Long positionId;
    private String positionName;
    private String positionLevelCode;
    
    // Cycle fields
    private Long cycleId;
    private String cycleName;
    private String cycleType;  // ANNUAL, SEMI_ANNUAL, QUARTER, CUSTOM
    private String formType;
    // Template fields
    private Long templateId;
    private String templateName;
    private Integer templateVersion;
    
    // Status fields
    private Boolean activeStatus;
    private LocalDateTime createdAt;
    private String createdByName;
    // ✅ NEW: Self Assessment fields (for manager review)
    private Long selfAssessmentResponseId;
    private String selfAssessmentStatus;
    
    private Long employeeId;       // ✅ ADD THIS
    private String employeeName;   // ✅ ADD THIS
    private String employeeStaffNo; // ✅ ADD THIS
    
    private String employeePositionName;
    private String employeeDepartmentName;
    private String departmentName;
}