//// dto/PositionTemplateGroupDTO.java
//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import java.time.LocalDate;
//import java.util.List;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class PositionTemplateGroupDTO {
//    private Long templateId;
//    private String templateName;
//    private Integer templateVersion;
//    private LocalDate effectiveStartDate;
//    private LocalDate effectiveEndDate;
//    private Boolean isEditable;
//    private List<EmployeeKpiDataDTO> employees;
//}

package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PositionTemplateGroupDTO {
    
    // Template info
    private Long templateId;
    private String templateName;
    private Integer templateVersion;
    private LocalDate effectiveStartDate;
    private LocalDate effectiveEndDate;
    private Boolean isEditable;
    private List<EmployeeKpiDataDTO> employees;
    
    // ✅ Template metadata
    private String templateStatus;
    private Boolean isLatestVersion;
    private Integer totalKpiCount;
    private BigDecimal totalWeight;
}