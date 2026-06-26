package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeSimpleInfoDTO {
    private Long employeeId;
    private String staffName;
    private String staffNo;
    private String position;
    private String positionLevel;
    private String department;
    private String managerName;
    private Long departmentId;
    private Long positionId;
    private Long managerId;
}