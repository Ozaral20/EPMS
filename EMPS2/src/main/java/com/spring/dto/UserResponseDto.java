package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponseDto {
    private Long id;
    private String staffNo;
    private String staffName;
    private String email;
    private String gender;
    private String phoneNo;
    private String nrcNo;
    private String contactAddress;
    private String permanentAddress;
    private String maritalStatus;
    private String nationality;
    private String staffType;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Role info
    private Long roleId;
    private String roleName;
    
    // Position info
    private Long positionId;
    private String positionName;
    private String positionLevelCode;
    
    // Department info
    private Long departmentId;
    private String departmentName;
    private String departmentCode;
    
    // ✅ Assigned Permissions
    private List<AssignedPermissionDto> permissions;
    
    // For creation response only
    private String message;
    private String temporaryPassword;
    //AMMA
    private String themePreference;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AssignedPermissionDto {
        private Long id;
        private String module;
        private String action;
        private String dataScope;
        private String permissionAction;  // GRANT or DENY
    }
}