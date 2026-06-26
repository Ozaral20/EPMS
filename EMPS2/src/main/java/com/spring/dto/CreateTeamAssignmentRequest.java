//package com.spring.dto;
//
//import jakarta.validation.constraints.NotBlank;
//import jakarta.validation.constraints.NotNull;
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//
//import java.time.LocalDateTime;
//import java.util.ArrayList;
//import java.util.List;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class CreateTeamAssignmentRequest {
//    
//    @NotBlank(message = "Team name is required")
//    private String teamName;
//    
//    private String departmentName;
//    
//    @NotNull(message = "Manager ID is required")
//    private Long managerId;
//    
//    @Builder.Default
//    private String status = "ACTIVE";
//    
//    private LocalDateTime effectiveFrom;
//    
//    private LocalDateTime effectiveTo;
//    
//    private String description;
//    
//    @Builder.Default
//    private List<Long> memberIds = new ArrayList<>();
//}

package com.spring.dto;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateTeamAssignmentRequest {
    
    @NotBlank(message = "Team name is required")
    private String teamName;
    
    private String departmentName;
    
    // ✅ ADD THIS - Frontend sends departmentId
    private Long departmentId;
    
    @NotNull(message = "Manager ID is required")
    private Long managerId;
    
    @Builder.Default
    private String status = "ACTIVE";
    
    private LocalDate effectiveFrom;
    
    private LocalDate effectiveTo;
    
    private String description;
    
    @Builder.Default
    private List<Long> memberIds = new ArrayList<>();
    
    // ✅ ADD THIS
    private Boolean isPrimaryManager;
    private Boolean forceReplacePrimary;
    private Boolean confirmReplace = false;  
    private List<Long> replaceMemberIds;   // Members to REPLACE existing primary manager
    private List<Long> memberIdsToAssign;  // Members to ASSIGN as primary (no existing)
    private List<Long> memberIdsToSkip;  
}