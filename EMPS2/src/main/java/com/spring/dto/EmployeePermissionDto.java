package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeePermissionDto {
    private Long id;
    private String staffNo;
    private String staffName;
    private String email;
    private String positionName;
    private String departmentName;
    private List<PermissionAssignmentInfoDto> permissions;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PermissionAssignmentInfoDto {
        private Long permissionId;
        private String module;
        private String action;
        private String dataScope;
        private String description;
        private Boolean isGranted; 
        private Boolean isOverridden;
        private String overrideAction; // "GRANT", "DENY", or "NEUTRAL"
    }
}