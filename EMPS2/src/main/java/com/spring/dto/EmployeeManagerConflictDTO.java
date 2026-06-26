// com/spring/dto/EmployeeManagerConflictDTO.java
package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeManagerConflictDTO {
    private Long employeeId;
    private String employeeName;
    private String employeeStaffNo;
    private Long currentManagerId;
    private String currentManagerName;
    private String currentManagerStaffNo;
    private Long currentTeamId;
    private String currentTeamName;
}