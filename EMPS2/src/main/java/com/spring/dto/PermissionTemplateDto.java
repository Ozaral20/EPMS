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
public class PermissionTemplateDto {
    private Long positionId;
    private String positionName;
    private String levelCode;
    private List<PermissionDetailDto> permissions;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PermissionDetailDto {
        private Long permissionId;
        private String module;
        private String action;
        private String dataScope;
        private String description;
        private Boolean isGranted;
    }
}