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
public class CreateUserDto {
    // User Basic Info
    private String staffNo;
    private String staffName;
    private String email;
    private String gender;
    private String phoneNo;
    private String contactAddress;
    private String permanentAddress;
    private String nrcNo;
    private String maritalStatus;
    private String nationality;
    private String staffType;
    
    // References
    private Long positionId;
    private Long departmentId;
    
    // Dates
    private String dateOfAppointment;
    private String dateOfConfirmation;
    
    // ✅ Permission Management (from frontend)
    private List<PermissionAssignmentDto> permissions;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PermissionAssignmentDto {
        private Long permissionId;
        private String action;  // GRANT or DENY
    }
    
    private Long roleId;
}