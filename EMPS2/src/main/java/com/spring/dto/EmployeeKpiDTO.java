//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import java.math.BigDecimal;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class EmployeeKpiDTO {
//    
//    private Long detailId;
//    private String kpiName;
//    private String categoryName;
//    private BigDecimal targetValue;
//    private String unitName;
//    private BigDecimal actualValue;
//    private BigDecimal weightPercent;
//    private BigDecimal scorePercent;
//    private BigDecimal weightedScore;
//    
//    // ✅ NEW: Template info for grouping
//    private Long templateId;
//    private Integer templateVersion;
//    private String templateName;
//    
//    // ✅ NEW: For editability check
//    private Boolean isEditable;
//    private Boolean hasActualValue;
//    private Long employeeId;
//    private String employeeName;
//    private String employeePosition;
//    
//}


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
public class EmployeeKpiDTO {
    
    // ==================== KPI INFORMATION ====================
    private Long detailId;
    private String kpiName;
    private String categoryName;
    private BigDecimal targetValue;
    private String unitName;
    
    // ==================== ACTUAL VALUES ====================
    private BigDecimal actualValue;
    private BigDecimal weightPercent;
    private BigDecimal scorePercent;
    private BigDecimal weightedScore;
    
    // ==================== TEMPLATE REFERENCE ====================
    private Long templateId;
    private Integer templateVersion;
    private String templateName;
    
    // ==================== EDIT PERMISSIONS ====================
    private Boolean isEditable;
    private Boolean hasActualValue;
    private Boolean isCustom;
    
    // ==================== ✅ EMPLOYEE INFO (for Position View) ====================
    private Long employeeId;
    private String employeeName;
    private String employeePosition;
    private String employeeDepartment;  // ✅ ADD THIS
    private String employeeEmail;        // ✅ ADD THIS
    
    // ==================== ✅ MEASUREMENT INFO ====================
    private Integer measurementNumber;
    private Boolean measurementLocked;
    
    // ==================== HELPER METHODS ====================
    
    public boolean hasActualValue() {
        return hasActualValue != null && hasActualValue;
    }
    
    public boolean isEditable() {
        return isEditable != null && isEditable;
    }
    
    public String getEmployeeDisplayName() {
        if (employeeName != null && !employeeName.isEmpty()) {
            return employeeName + (employeePosition != null ? " (" + employeePosition + ")" : "");
        }
        return "Unknown Employee";
    }
}