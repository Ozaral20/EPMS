package com.spring.dto;

import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReportingLineDto {
    private Long id;
    private Long managerId;
    private String managerName;
    private String managerEmail;
    private String managerStaffNo;
 // ✅ Subordinate info (for /my-subordinates endpoint)
    private Long subordinateId;
    private String subordinateName;
    private String subordinateEmail;
    private String subordinateStaffNo;
    private String subordinatePositionName;
    private String subordinateDepartmentName;
    
    private Boolean isPrimary;
    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
}
