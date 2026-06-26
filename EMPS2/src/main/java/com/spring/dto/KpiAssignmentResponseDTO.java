package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class KpiAssignmentResponseDTO {
    private Long id;
    private String assignmentType;
    private Long positionId;
    private String positionName;
    private Long departmentId;
    private String departmentName;
    private Long employeeId;
    private String employeeName;      // ✅ နာမည်တစ်ခုတည်း သိမ်းထားပြီးသား
    private String employeeStaffNo;
    private Long templateId;
    private String templateName;
    private Integer templateVersion;
    private LocalDateTime createdAt;
    private Boolean isActive;
    private Long cycleId;
    private String cycleName;
    private Boolean hasCustomDetails;
    private Integer customKpiCount;
    private String createdByName;
    private Boolean hasResult;
    // ✅ Helper method for displaying assigned to name (employee only)
    public String getAssignedToDisplayName() {
        if ("INDIVIDUAL".equals(assignmentType)) {
            return employeeName != null ? employeeName : "Employee ID: " + employeeId;
        } else if ("POSITION".equals(assignmentType)) {
            return positionName != null ? positionName : "Position ID: " + positionId;
        } else if ("DEPARTMENT".equals(assignmentType)) {
            return departmentName != null ? departmentName : "Department ID: " + departmentId;
        }
        return "Unknown";
    }
}