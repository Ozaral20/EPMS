//package com.spring.dto;
//
//import com.spring.model.TeamAssignmentStatus;
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//
//import java.time.LocalDateTime;
//import java.util.List;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class TeamAssignmentResponse {
//
//    private Long id;
//    private String teamName;
//    private String departmentName;
//    private TeamManagerDto manager;
//    private TeamAssignedByDto assignedBy;
//    private TeamAssignmentStatus status;
//    private Boolean isActive;
//    private LocalDateTime assignedAt;
//    private LocalDateTime updatedAt;
//    private LocalDateTime effectiveFrom;
//    private LocalDateTime effectiveTo;
//    private String description;
//    private List<UserListDTO> members;
//    private Integer memberCount;
//    
//    // ✅ ADD THIS FIELD
//    private Boolean isDeleted;
//
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class TeamManagerDto {
//        private Long id;
//        private String staffNo;
//        private String staffName;
//        private String email;
//    }
//
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class TeamAssignedByDto {
//        private Long id;
//        private String staffNo;
//        private String staffName;
//        private String email;
//    }
//}

package com.spring.dto;

import com.spring.model.TeamAssignmentStatus;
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
public class TeamAssignmentResponse {

    private Long id;
    private String teamName;
    private String departmentName;
    
    // ✅ ADD THIS
    private Long departmentId;
    
    private TeamManagerDto manager;
    private TeamAssignedByDto assignedBy;
    private TeamAssignmentStatus status;
    private Boolean isActive;
    private LocalDateTime assignedAt;
    private LocalDateTime updatedAt;
    private LocalDateTime effectiveFrom;
    private LocalDateTime effectiveTo;
    private String description;
    private List<UserListDTO> members;
    private Integer memberCount;
    private Boolean isDeleted;
    
    // ✅ ADD THIS
    private Boolean isPrimaryManager;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TeamManagerDto {
        private Long id;
        private String staffNo;
        private String staffName;
        private String email;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TeamAssignedByDto {
        private Long id;
        private String staffNo;
        private String staffName;
        private String email;
    }
}