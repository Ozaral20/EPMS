//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class DepartmentDto {
//    private Long id;
//    private String code;
//    private String name;
//    private Long parentDepartmentId;
//    private String parentDepartmentName;
//}

package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentDto {
    private Long id;
    private String code;
    private String name;
    private Long parentDepartmentId;
    private String parentDepartmentName;
    private Integer employeeCount;
    private Integer kpiAssignmentCount;
    private Boolean isInUse;
    private Boolean isActive; // ✅ Add this for soft delete
    private String createdAt;
    private String updatedAt;
}