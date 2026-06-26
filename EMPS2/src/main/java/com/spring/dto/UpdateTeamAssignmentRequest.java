//package com.spring.dto;
//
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
//public class UpdateTeamAssignmentRequest {
//
//    private String teamName;
//    private String departmentName;
//    private Long managerId;
//    private String status;
//    private LocalDateTime effectiveFrom;
//    private LocalDateTime effectiveTo;
//    private String description;
//    
//    @Builder.Default
//    private List<Long> memberIds = new ArrayList<>();
//}

package com.spring.dto;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateTeamAssignmentRequest {

    private String teamName;
    private String departmentName;
    
    // ✅ ADD THIS
    private Long departmentId;
    
    private Long managerId;
    private String status;
    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
    private String description;
    
    @Builder.Default
    private List<Long> memberIds = new ArrayList<>();
    
    // ✅ ADD THIS
    private Boolean isPrimaryManager;
    private Boolean forceReplacePrimary;
    
    private List<Long> replaceMemberIds;   // Members to REPLACE existing primary manager
    private List<Long> memberIdsToAssign;  // Members to ASSIGN as primary (no existing)
    private List<Long> memberIdsToSkip;
}