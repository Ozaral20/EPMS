// TeamManagerStatsDTO.java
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
public class TeamManagerStatsDTO {
    private Long managerId;
    private String managerName;
    private String managerStaffNo;
    private int totalTeams;
    private int totalEmployees;
    private List<TeamSummaryDTO> teams;
}
