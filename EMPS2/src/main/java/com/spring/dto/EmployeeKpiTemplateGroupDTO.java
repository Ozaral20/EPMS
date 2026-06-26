//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import java.math.BigDecimal;
//import java.time.LocalDate;
//import java.util.List;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class EmployeeKpiTemplateGroupDTO {
//    
//    // Template Information
//    private Long templateId;
//    private Long resultId;  
//    private String templateName;
//    private Integer templateVersion;
//    private String templateStatus;
//    
//    // Template Date Range
//    private LocalDate effectiveStartDate;
//    private LocalDate effectiveEndDate;
//    
//    // Status flags
//    private Boolean hasActualValues;      // ထည့်ပြီးသားလား
//    private Boolean isEditable;           // cycle မပြီးသေးရင် true
//    private Boolean isLatestVersion;      // နောက်ဆုံး version လား
//    
//    // Scores (if any actual values exist)
//    private BigDecimal totalScore;
//    private Integer ratingValue;
//    private String ratingLabel;
//    
//    // Last update info
//    private String lastUpdatedBy;
//    private LocalDate lastUpdatedDate;
//    
//    // The actual KPIs in this template
//    private List<EmployeeKpiDTO> kpis;
//    
//    // Template metadata
//    private Integer totalKpiCount;
//    private BigDecimal totalWeight;
//    private String createdBy;
//    private String createdAt;
//    
//    // Helper method to check if template is currently active based on date
//    public boolean isCurrentlyActive() {
//        LocalDate today = LocalDate.now();
//        if (effectiveStartDate != null && effectiveStartDate.isAfter(today)) {
//            return false;
//        }
//        if (effectiveEndDate != null && effectiveEndDate.isBefore(today)) {
//            return false;
//        }
//        return true;
//    }
//    
//    // Helper method to check if any actual values exist
//    public boolean getHasActualValues() {
//        if (hasActualValues != null) {
//            return hasActualValues;
//        }
//        if (kpis == null || kpis.isEmpty()) {
//            return false;
//        }
//        return kpis.stream().anyMatch(kpi -> 
//            kpi.getActualValue() != null && kpi.getActualValue().compareTo(BigDecimal.ZERO) > 0);
//    }
//}

package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeKpiTemplateGroupDTO {
    
    // ==================== TEMPLATE INFORMATION ====================
    private Long templateId;
    private Long resultId;  
    private String templateName;
    private Integer templateVersion;
    private String templateStatus;
    
    // ==================== TEMPLATE DATE RANGE ====================
    private LocalDate effectiveStartDate;
    private LocalDate effectiveEndDate;
    
    // ==================== STATUS FLAGS ====================
    private Boolean hasActualValues;
    private Boolean isEditable;
    private Boolean isLatestVersion;
    
    // ==================== SCORES ====================
    private BigDecimal totalScore;
    private Integer ratingValue;
    private String ratingLabel;
    
    // ==================== LAST UPDATE INFO ====================
    private String lastUpdatedBy;
    private LocalDate lastUpdatedDate;
    
    // ==================== THE ACTUAL KPIs ====================
    private List<EmployeeKpiDTO> kpis;
    
    // ==================== TEMPLATE METADATA ====================
    private Integer totalKpiCount;
    private BigDecimal totalWeight;
    private String createdBy;
    private String createdAt;
    
    // ==================== MEASUREMENT TRACKING ====================
    private Integer measurementNumber;
    private Integer measurementCount;
    private LocalDateTime measurementStartedAt;
    private LocalDateTime measurementCompletedAt;
    
    // ==================== LOCK FIELDS ====================
    private Boolean isLocked;
    private String lockReason;
    private LocalDateTime lockedAt;
    private String lockedBy;
    private Boolean canEdit;
    private Boolean canUnlock;
    
    // ==================== ASSIGNMENT TYPE ====================
    private String assignmentType;  // INDIVIDUAL, POSITION, DEPARTMENT
    
    // ==================== EMPLOYEE INFO (for Position View) ====================
    private Long employeeId;
    private String employeeName;
    private String employeePosition;
    private String employeeDepartment;  // ✅ ADD DEPARTMENT NAME
    private String employeeEmail;        // ✅ ADD EMAIL for contact
    
    // ==================== NO DATA FLAG ====================
    private Boolean hasNoData;  // ✅ True if no KPI data exists for this employee
    
    // ==================== HELPER METHODS ====================
    private Boolean hasCustomDetails;
    private Integer customKpiCount;
    
    public boolean isLocked() {
        return isLocked != null && isLocked;
    }
    
    public boolean canEdit() {
        return canEdit != null && canEdit && !isLocked();
    }
    
    public boolean canUnlock() {
        return canUnlock != null && canUnlock && isLocked();
    }
    
    public String getMeasurementDisplay() {
        if (measurementNumber == null) {
            return "Not started";
        }
        if (isLocked()) {
            return String.format("Measurement #%d (Completed)", measurementNumber);
        }
        return String.format("Measurement #%d (In Progress)", measurementNumber);
    }
    
    // ✅ Get status message for no data
    public String getNoDataMessage() {
        if (hasNoData != null && hasNoData) {
            if (measurementNumber == null || measurementNumber == 0) {
                return "No KPI data available yet. This employee hasn't started any measurement.";
            }
            return "No KPI data found for this measurement.";
        }
        return null;
    }
    
    // ✅ Get display name for position view
    public String getDisplayName() {
        if (employeeName != null && !employeeName.isEmpty()) {
            String assignmentLabel = "";
            if (assignmentType != null && !assignmentType.equals("POSITION")) {
                assignmentLabel = " (" + assignmentType + ")";
            }
            return employeeName + assignmentLabel;
        }
        return templateName;
    }
    
    // ✅ Get employee info summary
    public String getEmployeeSummary() {
        if (employeeName == null) return "";
        StringBuilder sb = new StringBuilder(employeeName);
        if (employeePosition != null) {
            sb.append(" - ").append(employeePosition);
        }
        if (employeeDepartment != null) {
            sb.append(" (").append(employeeDepartment).append(")");
        }
        return sb.toString();
    }
    
    // ✅ Check if this is empty (no actual values)
    public boolean isEmpty() {
        if (kpis == null || kpis.isEmpty()) return true;
        return kpis.stream().noneMatch(k -> k.getActualValue() != null && k.getActualValue().compareTo(BigDecimal.ZERO) > 0);
    }
}