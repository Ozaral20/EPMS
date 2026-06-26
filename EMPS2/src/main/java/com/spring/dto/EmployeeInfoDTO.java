package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeInfoDTO {
    private Long employeeId;
    private String staffName;
    private String staffNo;
    private String position;
    private String positionLevel;
    private String department;
    private String managerName;
    private Long managerId;
    private String cycleName;
    private String appraisalPeriod;
    private Long positionId;
    private Long departmentId;
}