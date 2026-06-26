package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class DepartmentKpiYearDTO {
    private int year;
    private List<DepartmentKpiDataDTO> departments;
    
    @Data
    @Builder
    public static class DepartmentKpiDataDTO {
        private String departmentName;
        private Double averageScore;
        private Integer employeeCount;
        private String performanceLevel;
    }
}