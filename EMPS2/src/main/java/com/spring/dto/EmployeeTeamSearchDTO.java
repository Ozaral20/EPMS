// EmployeeTeamSearchDTO.java
package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeTeamSearchDTO {
    private Long employeeId;
    private String employeeName;
    private String employeeStaffNo;
    private Long teamId;
    private String teamName;
    private String teamStatus;
    private Long managerId;
    private String managerName;
    private String managerStaffNo;
    private String departmentName;
}