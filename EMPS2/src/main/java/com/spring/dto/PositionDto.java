//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//
//import java.util.List;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class PositionDto {
//    private Long id;
//    private String name;
//    private String levelCode;
//    private String description;
//    private Boolean isSystem;
//    
//    // ✅ Add permissions field (optional - for permission data)
//    private List<PermissionAssignmentInfoDto> permissions;
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class PermissionAssignmentInfoDto {
//        private Long permissionId;
//        private String module;
//        private String action;
//        private String dataScope;
//        private Boolean isGranted;
//    }
//}

package com.spring.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PositionDto {
    private Long id;
    private String name;
    private String description;
    private String levelCode;
    private Boolean isSystem;
    private Boolean isActive; // ✅ Add for soft delete
    private Integer employeeCount;
    private Boolean isInUse;
    private String createdAt;
    private String updatedAt;
    
    // ✅ Add permissions field (optional - for permission data)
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
      private Boolean isGranted;
  }
}