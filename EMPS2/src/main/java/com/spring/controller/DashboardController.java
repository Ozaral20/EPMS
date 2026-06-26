package com.spring.controller;

import com.spring.dto.DashboardDataDTO.*;
import com.spring.model.UserEntity;
import com.spring.repository.UserRepository;
import com.spring.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Tag(name = "Dashboard Management", description = "APIs for dashboard data and charts")
public class DashboardController {

    private final DashboardService dashboardService;
    private final UserRepository userRepository;

    private UserEntity getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof UserDetails) {
            UserDetails userDetails = (UserDetails) auth.getPrincipal();
            String username = userDetails.getUsername();
            return userRepository.findByEmail(username).orElse(null);
        }
        return null;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get dashboard data for current user")
    public ResponseEntity<UserDashboardResponseDTO> getDashboard(
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Long departmentId) {
        
        UserEntity currentUser = getCurrentUser();
        if (currentUser == null) {
            return ResponseEntity.status(401).build();
        }
        
        UserDashboardResponseDTO response = dashboardService.getUserDashboard(currentUser, year, departmentId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/department-comparison")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL')")
    @Operation(summary = "Get department comparison data (Admin/ALL only)")
    public ResponseEntity<DepartmentComparisonDTO> getDepartmentComparison(
            @RequestParam(required = false) Integer year) {
        
        DepartmentComparisonDTO response = dashboardService.getDepartmentComparisonData(year);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/monthly-kpi/{departmentId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get monthly KPI data by department")
    public ResponseEntity<MonthlyKpiDTO> getMonthlyKpiByDepartment(
            @PathVariable Long departmentId,
            @RequestParam(required = false) Integer year) {
        
        MonthlyKpiDTO response = dashboardService.getMonthlyKpiByDepartment(departmentId, year);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/performers")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get high and low performers")
    public ResponseEntity<PerformersDTO> getPerformers(
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Long departmentId) {
        
        UserEntity currentUser = getCurrentUser();
        if (currentUser == null) {
            return ResponseEntity.status(401).build();
        }
        
        boolean canViewAll = dashboardService.hasAllReportingPermission(currentUser);
        boolean canViewTeam = dashboardService.hasTeamReportingPermission(currentUser);
        
        PerformersDTO response = dashboardService.getPerformers(currentUser, canViewAll, canViewTeam, year, departmentId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/summary-cards")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get summary cards data")
    public ResponseEntity<SummaryCardsDTO> getSummaryCards(
            @RequestParam(required = false) Integer year) {
        
        SummaryCardsDTO response = dashboardService.getSummaryCards(year);
        return ResponseEntity.ok(response);
    }
    
 // Add this endpoint to DashboardController.java
    @GetMapping("/department-yearly-performance/{departmentId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get department performance distribution across years")
    public ResponseEntity<Map<String, Object>> getDepartmentYearlyPerformance(
            @PathVariable Long departmentId) {
        
        Map<String, Object> response = dashboardService.getDepartmentYearlyPerformance(departmentId);
        return ResponseEntity.ok(response);
    }
}