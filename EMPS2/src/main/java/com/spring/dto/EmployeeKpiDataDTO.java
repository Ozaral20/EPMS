//// dto/EmployeeKpiDataDTO.java
//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import java.util.List;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class EmployeeKpiDataDTO {
//    private Long employeeId;
//    private String employeeName;
//    private String positionName;
//    private Boolean hasActualValues;
//    private List<EmployeeKpiDTO> kpis;
//}

package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeKpiDataDTO {
    
    // Basic employee info
    private Long employeeId;
    private String employeeName;
    private String positionName;
    private Boolean hasActualValues;
    private List<EmployeeKpiDTO> kpis;
    
    // ✅ Department info
    private String employeeDepartment;
    private String employeeEmail;
    
    // ✅ Measurement info
    private Integer measurementNumber;
    private Boolean isLocked;
    private String assignmentType;
    
    // ✅ Score info
    private BigDecimal totalScore;
    private String ratingLabel;
    
    // Helper method for display
    public String getDisplayTitle() {
        StringBuilder sb = new StringBuilder();
        if (employeeName != null) {
            sb.append(employeeName);
        }
        if (assignmentType != null && !assignmentType.equals("POSITION")) {
            sb.append(" (").append(assignmentType).append(")");
        }
        if (measurementNumber != null) {
            sb.append(" - Measurement #").append(measurementNumber);
            if (isLocked != null && isLocked) {
                sb.append(" (Locked)");
            }
        }
        if (employeeDepartment != null) {
            sb.append(" - ").append(employeeDepartment);
        }
        return sb.toString();
    }
}