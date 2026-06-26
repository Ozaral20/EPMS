
package com.spring.controller;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.EmployeePerformanceDTO;
import com.spring.dto.MyPerformanceDTO;
import com.spring.dto.PerformanceHistoryDTO;
import com.spring.model.UserPrincipal;
import com.spring.service.PerformanceResultService;
import com.spring.service.PermissionService;

import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/performance")
@RequiredArgsConstructor
public class PerformanceResultController {

    private final PerformanceResultService performanceService;
    private final PermissionService permissionService;

    // ==================== MY PERFORMANCE (ADMIN + VIEW_RESULT) ====================
    
    @GetMapping("/my")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:VIEW_RESULT')")
    @Operation(summary = "Get my own performance results")
    public ResponseEntity<MyPerformanceDTO> getMyPerformance() {
        log.info("📊 Getting my performance results");
        try {
            MyPerformanceDTO result = performanceService.getMyPerformance();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("❌ Error getting my performance: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to get performance data: " + e.getMessage());
        }
    }

    // ==================== TEAM PERFORMANCE (ADMIN + VIEW_RESULT + TEAM dataScope) ====================
    
    @GetMapping("/team")
    @PreAuthorize("hasRole('ADMIN') or (hasAuthority('Appraisal:VIEW_RESULT') and @permissionService.hasDataScope('TEAM'))")
    @Operation(summary = "Get team performance results")
    public ResponseEntity<List<EmployeePerformanceDTO>> getTeamPerformance(
            @RequestParam(required = false) Long cycleId) {
        log.info("👥 Getting team performance results for cycle: {}", cycleId);
        try {
            List<EmployeePerformanceDTO> result = performanceService.getTeamPerformance(cycleId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("❌ Error getting team performance: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to get team performance data: " + e.getMessage());
        }
    }

    // ==================== ALL PERFORMANCE (ADMIN + VIEW_RESULT + ALL dataScope) ====================
    
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN') or (hasAuthority('Appraisal:VIEW_RESULT') and @permissionService.hasDataScope('ALL'))")
    @Operation(summary = "Get all employees performance results")
    public ResponseEntity<List<EmployeePerformanceDTO>> getAllPerformance(
            @RequestParam(required = false) Long cycleId,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long positionId) {
        log.info("🏢 Getting all performance results - cycle: {}, dept: {}, pos: {}", 
                cycleId, departmentId, positionId);
        try {
            List<EmployeePerformanceDTO> result = performanceService.getAllPerformance(cycleId, departmentId, positionId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("❌ Error getting all performance: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to get all performance data: " + e.getMessage());
        }
    }

    // ==================== SINGLE EMPLOYEE DETAIL ====================
    
    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:VIEW_RESULT')")
    @Operation(summary = "Get single employee performance detail")
    public ResponseEntity<EmployeePerformanceDTO> getEmployeePerformance(
            @PathVariable Long employeeId,
            @RequestParam(required = false) Long cycleId) {
        log.info("🔍 Getting performance for employee: {}", employeeId);
        try {
            EmployeePerformanceDTO result = performanceService.getEmployeePerformance(employeeId, cycleId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("❌ Error getting employee performance: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to get employee performance data: " + e.getMessage());
        }
    }
    
    // ==================== PERFORMANCE HISTORY ====================
    
    @GetMapping("/history/{employeeId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:VIEW_RESULT')")
    @Operation(summary = "Get performance history for an employee")
    public ResponseEntity<List<PerformanceHistoryDTO>> getPerformanceHistory(
            @PathVariable Long employeeId) {
        log.info("📜 Getting performance history for employee: {}", employeeId);
        try {
            List<PerformanceHistoryDTO> result = performanceService.getPerformanceHistory(employeeId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("❌ Error getting performance history: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to get performance history: " + e.getMessage());
        }
    }
    
    // ==================== DEBUG ENDPOINT (For testing permissions) ====================
    
    @GetMapping("/debug/data-scope")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:VIEW_RESULT')")
    @Operation(summary = "Debug data scope and permissions")
    public ResponseEntity<Map<String, Object>> debugDataScope() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        
        String userScope = "UNKNOWN";
        try {
            userScope = permissionService.getUserDataScopeFromDatabase(principal.getId());
        } catch (Exception e) {
            log.warn("Failed to get data scope: {}", e.getMessage());
        }
        
        Map<String, Object> result = Map.of(
            "userId", principal.getId(),
            "email", principal.getUsername(),
            "staffName", principal.getStaffName(),
            "staffNo", principal.getStaffNo(),
            "databaseDataScope", userScope,
            "hasOWN", permissionService.hasDataScope("OWN"),
            "hasTEAM", permissionService.hasDataScope("TEAM"),
            "hasALL", permissionService.hasDataScope("ALL"),
            "isAdmin", principal.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN")),
            "authorities", principal.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .collect(Collectors.toList())
        );
        
        log.info("🔍 Debug data scope: {}", result);
        return ResponseEntity.ok(result);
    }
}