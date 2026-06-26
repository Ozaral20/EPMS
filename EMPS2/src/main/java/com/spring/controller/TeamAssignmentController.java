//
//package com.spring.controller;
//
//import java.time.LocalDate;
//import java.util.ArrayList;
//import java.util.HashMap;
//import java.util.List;
//import java.util.Map;
//
//import org.springframework.data.domain.Page;
//import org.springframework.data.domain.Pageable;
//import org.springframework.data.domain.Sort;
//import org.springframework.data.web.PageableDefault;
//import org.springframework.format.annotation.DateTimeFormat;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.access.prepost.PreAuthorize;
//import org.springframework.security.core.Authentication;
//import org.springframework.web.bind.annotation.DeleteMapping;
//import org.springframework.web.bind.annotation.GetMapping;
//import org.springframework.web.bind.annotation.PatchMapping;
//import org.springframework.web.bind.annotation.PathVariable;
//import org.springframework.web.bind.annotation.PostMapping;
//import org.springframework.web.bind.annotation.PutMapping;
//import org.springframework.web.bind.annotation.RequestBody;
//import org.springframework.web.bind.annotation.RequestMapping;
//import org.springframework.web.bind.annotation.RequestParam;
//import org.springframework.web.bind.annotation.RestController;
//
//import com.spring.dto.CreateTeamAssignmentRequest;
//import com.spring.dto.EmployeeTeamSearchDTO;
//import com.spring.dto.TeamAssignmentResponse;
//import com.spring.dto.TeamManagerStatsDTO;
//import com.spring.dto.UpdateTeamAssignmentRequest;
//import com.spring.dto.UserListDTO;
//import com.spring.model.UserPrincipal;
//import com.spring.service.TeamAssignmentService;
//
//import jakarta.validation.Valid;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//
//@Slf4j
//@RestController
//@RequestMapping("/api/v1/team-assignments")
//@RequiredArgsConstructor
//public class TeamAssignmentController {
//
//    private final TeamAssignmentService teamAssignmentService;
//
//    // ==================== CREATE ====================
//    
//    @PostMapping
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('TeamAssignment:CREATE')")
//    public ResponseEntity<Map<String, Object>> createTeamAssignment(
//            @Valid @RequestBody CreateTeamAssignmentRequest request,
//            Authentication authentication) {
//        
//        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
//        Long currentUserId = userPrincipal.getId();
//        
//        TeamAssignmentResponse response = teamAssignmentService.createTeamAssignment(request, currentUserId);
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("message", "Team assignment created successfully");
//        result.put("data", response);
//        
//        return ResponseEntity.status(HttpStatus.CREATED).body(result);
//    }
//
//    // ==================== UPDATE ====================
//    
//    @PutMapping("/{id}")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('TeamAssignment:EDIT')")
//    public ResponseEntity<Map<String, Object>> updateTeamAssignment(
//            @PathVariable Long id,
//            @Valid @RequestBody UpdateTeamAssignmentRequest request,
//            Authentication authentication) {
//        
//        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
//        Long currentUserId = userPrincipal.getId();
//        
//        TeamAssignmentResponse response = teamAssignmentService.updateTeamAssignment(id, request, currentUserId);
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("message", "Team assignment updated successfully");
//        result.put("data", response);
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== GET FILTERED (MUST BE BEFORE /{id}) ====================
//
//    @GetMapping("/filtered")
//    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
//    public ResponseEntity<Map<String, Object>> getFilteredTeamAssignments(
//            @PageableDefault(size = 10, sort = "assignedAt", direction = Sort.Direction.DESC) Pageable pageable,
//            @RequestParam(required = false) String teamName,
//            @RequestParam(required = false) String departmentName,
//            @RequestParam(required = false) Long managerId,
//            @RequestParam(required = false) String status,
//            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
//            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate) {
//        
//        log.info("GET /api/v1/team-assignments/filtered");
//        
//        Page<TeamAssignmentResponse> responses = teamAssignmentService.getFilteredTeamAssignments(
//            pageable, teamName, departmentName, managerId, status, fromDate, toDate);
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("data", responses.getContent());
//        result.put("currentPage", responses.getNumber());
//        result.put("totalItems", responses.getTotalElements());
//        result.put("totalPages", responses.getTotalPages());
//        result.put("pageSize", responses.getSize());
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== GET MANAGER STATS ====================
//    
//    @GetMapping("/manager-stats")
//    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
//    public ResponseEntity<Map<String, Object>> getTeamManagersStats() {
//        log.info("GET /api/v1/team-assignments/manager-stats");
//        
//        long totalTeams = teamAssignmentService.countByStatus("ACTIVE");
//        List<TeamManagerStatsDTO> stats = teamAssignmentService.getTeamManagersStats();
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("data", stats);
//        result.put("totalTeams", totalTeams);
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== SEARCH EMPLOYEE ====================
//    
//    @GetMapping("/search-employee")
//    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
//    public ResponseEntity<Map<String, Object>> searchEmployeeInTeams(@RequestParam String term) {
//        log.info("GET /api/v1/team-assignments/search-employee - term: {}", term);
//        
//        List<EmployeeTeamSearchDTO> results = teamAssignmentService.searchEmployeeInTeams(term);
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("data", results);
//        result.put("count", results.size());
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== DASHBOARD SUMMARY ====================
//    
//    @GetMapping("/dashboard/summary")
//    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
//    public ResponseEntity<Map<String, Object>> getDashboardSummary() {
//        log.info("GET /api/v1/team-assignments/dashboard/summary");
//        
//        long totalActive = teamAssignmentService.countByStatus("ACTIVE");
//        long totalInactive = teamAssignmentService.countByStatus("INACTIVE");
//        long totalDeleted = teamAssignmentService.countDeletedTeamAssignments();
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("totalActive", totalActive);
//        result.put("totalInactive", totalInactive);
//        result.put("totalDeleted", totalDeleted);
//        result.put("total", totalActive + totalInactive);
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== STATS ====================
//    
//    @GetMapping("/stats")
//    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW', 'TeamAssignment:CREATE', 'TeamAssignment:EDIT', 'TeamAssignment:DELETE')")
//    public ResponseEntity<Map<String, Object>> getTeamAssignmentStats() {
//        log.info("GET /api/v1/team-assignments/stats");
//        
//        long totalActive = teamAssignmentService.countByStatus("ACTIVE");
//        long totalInactive = teamAssignmentService.countByStatus("INACTIVE");
//        long total = totalActive + totalInactive;
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("totalActive", totalActive);
//        result.put("totalInactive", totalInactive);
//        result.put("total", total);
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== EXPIRED COUNT ====================
//    
//    @GetMapping("/expired-count")
//    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
//    public ResponseEntity<Map<String, Object>> getExpiredTeamAssignmentsCount() {
//        log.info("GET /api/v1/team-assignments/expired-count");
//        
//        long expiredCount = teamAssignmentService.getExpiredActiveCount();
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("expiredCount", expiredCount);
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== GET TRASH (DELETED) ====================
//    
//    @GetMapping("/trash")
//    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
//    public ResponseEntity<Map<String, Object>> getDeletedTeamAssignments(
//            @PageableDefault(size = 10) Pageable pageable,
//            @RequestParam(required = false) String teamName,
//            @RequestParam(required = false) String departmentName,
//            @RequestParam(required = false) Long managerId) {
//        
//        log.info("GET /api/v1/team-assignments/trash");
//        log.info("Page: {}, Size: {}", pageable.getPageNumber(), pageable.getPageSize());
//        
//        Page<TeamAssignmentResponse> responses = teamAssignmentService.getDeletedTeamAssignments(
//                pageable, teamName, departmentName, managerId);
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("data", responses.getContent());
//        result.put("currentPage", responses.getNumber());
//        result.put("totalItems", responses.getTotalElements());
//        result.put("totalPages", responses.getTotalPages());
//        result.put("pageSize", responses.getSize());
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== GET AVAILABLE EMPLOYEES ====================
//    
//    @GetMapping("/available-employees")
//    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
//    public ResponseEntity<Map<String, Object>> getAvailableEmployeesForTeamAssignment() {
//        log.info("GET /api/v1/team-assignments/available-employees");
//        
//        List<UserListDTO> allActiveEmployees = teamAssignmentService.getAllActiveEmployeesForTeamAssignment();
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("data", allActiveEmployees);
//        result.put("count", allActiveEmployees.size());
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== GET ALL EMPLOYEES ====================
//    
//    @GetMapping("/all-employees")
//    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
//    public ResponseEntity<Map<String, Object>> getAllEmployeesForTeamAssignment() {
//        log.info("GET /api/v1/team-assignments/all-employees");
//        
//        List<UserListDTO> allEmployees = teamAssignmentService.getAllActiveEmployeesForTeamAssignment();
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("data", allEmployees);
//        result.put("count", allEmployees.size());
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== CHECK TEAM NAME EXISTS ====================
//    
//    @GetMapping("/exists")
//    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
//    public ResponseEntity<Map<String, Object>> checkTeamExists(@RequestParam String teamName) {
//        log.info("GET /api/v1/team-assignments/exists - teamName: {}", teamName);
//        
//        boolean exists = teamAssignmentService.existsByTeamName(teamName);
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("exists", exists);
//        result.put("teamName", teamName);
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== COUNT BY STATUS ====================
//    
//    @GetMapping("/count/status/{status}")
//    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
//    public ResponseEntity<Map<String, Object>> countByStatus(@PathVariable String status) {
//        log.info("GET /api/v1/team-assignments/count/status/{}", status);
//        
//        long count = teamAssignmentService.countByStatus(status);
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("status", status);
//        result.put("count", count);
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== DEACTIVATE EXPIRED TEAMS ====================
//    
//    @PostMapping("/deactivate-expired")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('TeamAssignment:EDIT')")
//    public ResponseEntity<Map<String, Object>> deactivateExpiredTeamAssignments() {
//        log.info("POST /api/v1/team-assignments/deactivate-expired");
//        
//        long expiredCount = teamAssignmentService.getExpiredActiveCount();
//        int deactivatedCount = teamAssignmentService.deactivateExpiredTeamAssignments();
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("message", "Deactivated " + deactivatedCount + " expired team assignments");
//        result.put("expiredCount", expiredCount);
//        result.put("deactivatedCount", deactivatedCount);
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== GET BY ID (MUST BE LAST) ====================
//    
//    @GetMapping("/{id}")
//    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
//    public ResponseEntity<Map<String, Object>> getTeamAssignmentById(@PathVariable Long id) {
//        log.info("GET /api/v1/team-assignments/{}", id);
//        
//        TeamAssignmentResponse response = teamAssignmentService.getTeamAssignmentById(id);
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("data", response);
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== GET TEAM MEMBERS ====================
//    
//    @GetMapping("/{id}/members")
//    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
//    public ResponseEntity<Map<String, Object>> getTeamMembers(@PathVariable Long id) {
//        log.info("GET /api/v1/team-assignments/{}/members", id);
//        
//        List<UserListDTO> members = teamAssignmentService.getTeamMembers(id);
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("data", members);
//        result.put("count", members.size());
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== CHANGE STATUS ====================
//    
//    @PatchMapping("/{id}/status")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('TeamAssignment:EDIT')")
//    public ResponseEntity<Map<String, Object>> changeTeamAssignmentStatus(
//            @PathVariable Long id,
//            @RequestParam String status,
//            @RequestParam String reason,
//            Authentication authentication) {
//        
//        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
//        Long currentUserId = userPrincipal.getId();
//        
//        teamAssignmentService.changeTeamAssignmentStatus(id, status, currentUserId, reason);
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("message", "Team assignment status changed to " + status + " successfully");
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== ACTIVATE TEAM ====================
//    
//    @PostMapping("/{id}/activate")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('TeamAssignment:EDIT')")
//    public ResponseEntity<Map<String, Object>> activateTeamAssignment(
//            @PathVariable Long id,
//            @RequestParam(required = false, defaultValue = "Manual activation") String reason,
//            Authentication authentication) {
//        
//        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
//        Long currentUserId = userPrincipal.getId();
//        
//        teamAssignmentService.activateTeamAssignment(id, currentUserId, reason);
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("message", "Team assignment activated successfully");
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== DEACTIVATE TEAM ====================
//    
//    @PostMapping("/{id}/deactivate")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('TeamAssignment:EDIT')")
//    public ResponseEntity<Map<String, Object>> deactivateTeamAssignment(
//            @PathVariable Long id,
//            @RequestParam(required = false, defaultValue = "Manual deactivation") String reason,
//            Authentication authentication) {
//        
//        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
//        Long currentUserId = userPrincipal.getId();
//        
//        teamAssignmentService.deactivateTeamAssignment(id, currentUserId, reason);
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("message", "Team assignment deactivated successfully");
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== SOFT DELETE (MOVE TO TRASH) ====================
//    
//    @DeleteMapping("/{id}")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('TeamAssignment:DELETE')")
//    public ResponseEntity<Map<String, Object>> softDeleteTeamAssignment(
//            @PathVariable Long id,
//            @RequestParam String reason,
//            Authentication authentication) {
//        
//        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
//        Long currentUserId = userPrincipal.getId();
//        
//        teamAssignmentService.softDeleteTeamAssignment(id, currentUserId, reason);
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("message", "Team assignment moved to trash successfully");
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== RESTORE FROM TRASH ====================
//    
//    @PatchMapping("/{id}/restore")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('TeamAssignment:EDIT')")
//    public ResponseEntity<Map<String, Object>> restoreTeamAssignment(
//            @PathVariable Long id,
//            @RequestParam String reason,
//            Authentication authentication) {
//        
//        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
//        Long currentUserId = userPrincipal.getId();
//        
//        teamAssignmentService.restoreTeamAssignment(id, currentUserId, reason);
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("message", "Team assignment restored successfully");
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== CHECK PRIMARY MANAGERS ====================
//    
//    @PostMapping("/check-primary-managers")
//    public ResponseEntity<Map<String, Object>> checkPrimaryManagers(@RequestBody Map<String, Object> request) {
//        log.info("POST /api/v1/team-assignments/check-primary-managers");
//        
//        List<Long> memberIds = new ArrayList<>();
//        Object memberIdsObj = request.get("memberIds");
//        if (memberIdsObj instanceof List) {
//            for (Object id : (List<?>) memberIdsObj) {
//                if (id instanceof Integer) {
//                    memberIds.add(((Integer) id).longValue());
//                } else if (id instanceof Long) {
//                    memberIds.add((Long) id);
//                }
//            }
//        }
//        
//        Long managerId = null;
//        Object managerIdObj = request.get("managerId");
//        if (managerIdObj instanceof Integer) {
//            managerId = ((Integer) managerIdObj).longValue();
//        } else if (managerIdObj instanceof Long) {
//            managerId = (Long) managerIdObj;
//        }
//        
//        if (memberIds == null || memberIds.isEmpty()) {
//            Map<String, Object> result = new HashMap<>();
//            result.put("success", true);
//            result.put("membersWithPrimary", List.of());
//            return ResponseEntity.ok(result);
//        }
//        
//        List<Map<String, Object>> membersWithPrimary = teamAssignmentService
//                .checkMembersWithPrimaryManagers(memberIds, managerId);
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("membersWithPrimary", membersWithPrimary);
//        
//        return ResponseEntity.ok(result);
//    }
//
//    // ==================== GET ALL (PAGINATED) - MUST BE LAST ====================
//    
//    @GetMapping
//    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
//    public ResponseEntity<Map<String, Object>> getAllTeamAssignments(
//            @PageableDefault(size = 10, sort = "assignedAt", direction = Sort.Direction.DESC) Pageable pageable,
//            @RequestParam(required = false) String teamName,
//            @RequestParam(required = false) String departmentName,
//            @RequestParam(required = false) Long managerId,
//            @RequestParam(required = false) String status,
//            @RequestParam(required = false) Boolean isActive) {
//        
//        log.info("GET /api/v1/team-assignments");
//        
//        Page<TeamAssignmentResponse> responses = teamAssignmentService.getAllTeamAssignments(
//                pageable, teamName, departmentName, managerId, status, isActive);
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("success", true);
//        result.put("data", responses.getContent());
//        result.put("currentPage", responses.getNumber());
//        result.put("totalItems", responses.getTotalElements());
//        result.put("totalPages", responses.getTotalPages());
//        result.put("pageSize", responses.getSize());
//        
//        return ResponseEntity.ok(result);
//    }
//}


package com.spring.controller;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.CreateTeamAssignmentRequest;
import com.spring.dto.EmployeeTeamSearchDTO;
import com.spring.dto.TeamAssignmentResponse;
import com.spring.dto.TeamManagerStatsDTO;
import com.spring.dto.UpdateTeamAssignmentRequest;
import com.spring.dto.UserListDTO;
import com.spring.model.UserPrincipal;
import com.spring.service.TeamAssignmentService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/team-assignments")
@RequiredArgsConstructor
public class TeamAssignmentController {

    private final TeamAssignmentService teamAssignmentService;

    // ==================== CREATE ====================
    
    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('TeamAssignment:CREATE')")
    public ResponseEntity<Map<String, Object>> createTeamAssignment(
            @Valid @RequestBody CreateTeamAssignmentRequest request,
            Authentication authentication) {
        
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        Long currentUserId = userPrincipal.getId();
        
        TeamAssignmentResponse response = teamAssignmentService.createTeamAssignment(request, currentUserId);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Team assignment created successfully");
        result.put("data", response);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }

    // ==================== UPDATE ====================
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('TeamAssignment:EDIT')")
    public ResponseEntity<Map<String, Object>> updateTeamAssignment(
            @PathVariable Long id,
            @Valid @RequestBody UpdateTeamAssignmentRequest request,
            Authentication authentication) {
        
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        Long currentUserId = userPrincipal.getId();
        
        TeamAssignmentResponse response = teamAssignmentService.updateTeamAssignment(id, request, currentUserId);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Team assignment updated successfully");
        result.put("data", response);
        
        return ResponseEntity.ok(result);
    }

    // ==================== GET FILTERED (MUST BE BEFORE /{id}) ====================

    @GetMapping("/filtered")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> getFilteredTeamAssignments(
            @PageableDefault(size = 10, sort = "assignedAt", direction = Sort.Direction.DESC) Pageable pageable,
            @RequestParam(required = false) String teamName,
            @RequestParam(required = false) String departmentName,
            @RequestParam(required = false) Long managerId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate) {
        
        log.info("GET /api/v1/team-assignments/filtered");
        
        Page<TeamAssignmentResponse> responses = teamAssignmentService.getFilteredTeamAssignments(
            pageable, teamName, departmentName, managerId, status, fromDate, toDate);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", responses.getContent());
        result.put("currentPage", responses.getNumber());
        result.put("totalItems", responses.getTotalElements());
        result.put("totalPages", responses.getTotalPages());
        result.put("pageSize", responses.getSize());
        
        return ResponseEntity.ok(result);
    }

    // ==================== GET MANAGER STATS ====================
    
    @GetMapping("/manager-stats")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> getTeamManagersStats() {
        log.info("GET /api/v1/team-assignments/manager-stats");
        
        long totalTeams = teamAssignmentService.countByStatus("ACTIVE");
        List<TeamManagerStatsDTO> stats = teamAssignmentService.getTeamManagersStats();
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", stats);
        result.put("totalTeams", totalTeams);
        
        return ResponseEntity.ok(result);
    }

    // ==================== SEARCH EMPLOYEE ====================
    
    @GetMapping("/search-employee")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> searchEmployeeInTeams(@RequestParam String term) {
        log.info("GET /api/v1/team-assignments/search-employee - term: {}", term);
        
        List<EmployeeTeamSearchDTO> results = teamAssignmentService.searchEmployeeInTeams(term);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", results);
        result.put("count", results.size());
        
        return ResponseEntity.ok(result);
    }

    // ==================== DASHBOARD SUMMARY ====================
    
    @GetMapping("/dashboard/summary")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> getDashboardSummary() {
        log.info("GET /api/v1/team-assignments/dashboard/summary");
        
        long totalActive = teamAssignmentService.countByStatus("ACTIVE");
        long totalInactive = teamAssignmentService.countByStatus("INACTIVE");
        long totalDeleted = teamAssignmentService.countDeletedTeamAssignments();
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("totalActive", totalActive);
        result.put("totalInactive", totalInactive);
        result.put("totalDeleted", totalDeleted);
        result.put("total", totalActive + totalInactive);
        
        return ResponseEntity.ok(result);
    }

    // ==================== STATS ====================
    
    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW', 'TeamAssignment:CREATE', 'TeamAssignment:EDIT', 'TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> getTeamAssignmentStats() {
        log.info("GET /api/v1/team-assignments/stats");
        
        long totalActive = teamAssignmentService.countByStatus("ACTIVE");
        long totalInactive = teamAssignmentService.countByStatus("INACTIVE");
        long total = totalActive + totalInactive;
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("totalActive", totalActive);
        result.put("totalInactive", totalInactive);
        result.put("total", total);
        
        return ResponseEntity.ok(result);
    }

    // ==================== EXPIRED COUNT ====================
    
    @GetMapping("/expired-count")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> getExpiredTeamAssignmentsCount() {
        log.info("GET /api/v1/team-assignments/expired-count");
        
        long expiredCount = teamAssignmentService.getExpiredActiveCount();
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("expiredCount", expiredCount);
        
        return ResponseEntity.ok(result);
    }

    // ==================== GET TRASH (DELETED) ====================
    
    @GetMapping("/trash")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> getDeletedTeamAssignments(
            @PageableDefault(size = 10) Pageable pageable,
            @RequestParam(required = false) String teamName,
            @RequestParam(required = false) String departmentName,
            @RequestParam(required = false) Long managerId) {
        
        log.info("GET /api/v1/team-assignments/trash");
        log.info("Page: {}, Size: {}", pageable.getPageNumber(), pageable.getPageSize());
        
        Page<TeamAssignmentResponse> responses = teamAssignmentService.getDeletedTeamAssignments(
                pageable, teamName, departmentName, managerId);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", responses.getContent());
        result.put("currentPage", responses.getNumber());
        result.put("totalItems", responses.getTotalElements());
        result.put("totalPages", responses.getTotalPages());
        result.put("pageSize", responses.getSize());
        
        return ResponseEntity.ok(result);
    }

    // ==================== GET AVAILABLE EMPLOYEES ====================
    
    @GetMapping("/available-employees")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> getAvailableEmployeesForTeamAssignment() {
        log.info("GET /api/v1/team-assignments/available-employees");
        
        List<UserListDTO> allActiveEmployees = teamAssignmentService.getAllActiveEmployeesForTeamAssignment();
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", allActiveEmployees);
        result.put("count", allActiveEmployees.size());
        
        return ResponseEntity.ok(result);
    }

    // ==================== GET ALL EMPLOYEES ====================
    
    @GetMapping("/all-employees")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> getAllEmployeesForTeamAssignment() {
        log.info("GET /api/v1/team-assignments/all-employees");
        
        List<UserListDTO> allEmployees = teamAssignmentService.getAllActiveEmployeesForTeamAssignment();
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", allEmployees);
        result.put("count", allEmployees.size());
        
        return ResponseEntity.ok(result);
    }

    // ==================== CHECK TEAM NAME EXISTS ====================
    
    @GetMapping("/exists")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> checkTeamExists(@RequestParam String teamName) {
        log.info("GET /api/v1/team-assignments/exists - teamName: {}", teamName);
        
        boolean exists = teamAssignmentService.existsByTeamName(teamName);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("exists", exists);
        result.put("teamName", teamName);
        
        return ResponseEntity.ok(result);
    }

    // ==================== COUNT BY STATUS ====================
    
    @GetMapping("/count/status/{status}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> countByStatus(@PathVariable String status) {
        log.info("GET /api/v1/team-assignments/count/status/{}", status);
        
        long count = teamAssignmentService.countByStatus(status);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("status", status);
        result.put("count", count);
        
        return ResponseEntity.ok(result);
    }

    // ==================== DEACTIVATE EXPIRED TEAMS ====================
    
    @PostMapping("/deactivate-expired")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('TeamAssignment:EDIT')")
    public ResponseEntity<Map<String, Object>> deactivateExpiredTeamAssignments() {
        log.info("POST /api/v1/team-assignments/deactivate-expired");
        
        long expiredCount = teamAssignmentService.getExpiredActiveCount();
        int deactivatedCount = teamAssignmentService.deactivateExpiredTeamAssignments();
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Deactivated " + deactivatedCount + " expired team assignments");
        result.put("expiredCount", expiredCount);
        result.put("deactivatedCount", deactivatedCount);
        
        return ResponseEntity.ok(result);
    }

    // ==================== GET BY ID (MUST BE LAST) ====================
    
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> getTeamAssignmentById(@PathVariable Long id) {
        log.info("GET /api/v1/team-assignments/{}", id);
        
        TeamAssignmentResponse response = teamAssignmentService.getTeamAssignmentById(id);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", response);
        
        return ResponseEntity.ok(result);
    }

    // ==================== GET TEAM MEMBERS ====================
    
    @GetMapping("/{id}/members")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> getTeamMembers(@PathVariable Long id) {
        log.info("GET /api/v1/team-assignments/{}/members", id);
        
        List<UserListDTO> members = teamAssignmentService.getTeamMembers(id);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", members);
        result.put("count", members.size());
        
        return ResponseEntity.ok(result);
    }

    // ==================== CHANGE STATUS ====================
    
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('TeamAssignment:EDIT')")
    public ResponseEntity<Map<String, Object>> changeTeamAssignmentStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam String reason,
            Authentication authentication) {
        
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        Long currentUserId = userPrincipal.getId();
        
        teamAssignmentService.changeTeamAssignmentStatus(id, status, currentUserId, reason);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Team assignment status changed to " + status + " successfully");
        
        return ResponseEntity.ok(result);
    }

    // ==================== ACTIVATE TEAM ====================
    
    @PostMapping("/{id}/activate")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('TeamAssignment:EDIT')")
    public ResponseEntity<Map<String, Object>> activateTeamAssignment(
            @PathVariable Long id,
            @RequestParam(required = false, defaultValue = "Manual activation") String reason,
            Authentication authentication) {
        
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        Long currentUserId = userPrincipal.getId();
        
        teamAssignmentService.activateTeamAssignment(id, currentUserId, reason);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Team assignment activated successfully");
        
        return ResponseEntity.ok(result);
    }

    // ==================== DEACTIVATE TEAM ====================
    
    @PostMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('TeamAssignment:EDIT')")
    public ResponseEntity<Map<String, Object>> deactivateTeamAssignment(
            @PathVariable Long id,
            @RequestParam(required = false, defaultValue = "Manual deactivation") String reason,
            Authentication authentication) {
        
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        Long currentUserId = userPrincipal.getId();
        
        teamAssignmentService.deactivateTeamAssignment(id, currentUserId, reason);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Team assignment deactivated successfully");
        
        return ResponseEntity.ok(result);
    }

    // ==================== SOFT DELETE (MOVE TO TRASH) ====================
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> softDeleteTeamAssignment(
            @PathVariable Long id,
            @RequestParam String reason,
            Authentication authentication) {
        
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        Long currentUserId = userPrincipal.getId();
        
        teamAssignmentService.softDeleteTeamAssignment(id, currentUserId, reason);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Team assignment moved to trash successfully");
        
        return ResponseEntity.ok(result);
    }

    // ==================== RESTORE FROM TRASH ====================
    
    @PatchMapping("/{id}/restore")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('TeamAssignment:EDIT')")
    public ResponseEntity<Map<String, Object>> restoreTeamAssignment(
            @PathVariable Long id,
            @RequestParam String reason,
            Authentication authentication) {
        
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        Long currentUserId = userPrincipal.getId();
        
        teamAssignmentService.restoreTeamAssignment(id, currentUserId, reason);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Team assignment restored successfully");
        
        return ResponseEntity.ok(result);
    }

    // ==================== CHECK PRIMARY MANAGERS ====================
    
    @PostMapping("/check-primary-managers")
    public ResponseEntity<Map<String, Object>> checkPrimaryManagers(@RequestBody Map<String, Object> request) {
        log.info("POST /api/v1/team-assignments/check-primary-managers");
        
        List<Long> memberIds = new ArrayList<>();
        Object memberIdsObj = request.get("memberIds");
        if (memberIdsObj instanceof List) {
            for (Object id : (List<?>) memberIdsObj) {
                if (id instanceof Integer) {
                    memberIds.add(((Integer) id).longValue());
                } else if (id instanceof Long) {
                    memberIds.add((Long) id);
                }
            }
        }
        
        Long managerId = null;
        Object managerIdObj = request.get("managerId");
        if (managerIdObj instanceof Integer) {
            managerId = ((Integer) managerIdObj).longValue();
        } else if (managerIdObj instanceof Long) {
            managerId = (Long) managerIdObj;
        }
        
        if (memberIds == null || memberIds.isEmpty()) {
            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("membersWithPrimary", List.of());
            return ResponseEntity.ok(result);
        }
        
        List<Map<String, Object>> membersWithPrimary = teamAssignmentService
                .checkMembersWithPrimaryManagers(memberIds, managerId);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("membersWithPrimary", membersWithPrimary);
        
        return ResponseEntity.ok(result);
    }

    // ==================== GET ALL (PAGINATED) - MUST BE LAST ====================
    
    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> getAllTeamAssignments(
            @PageableDefault(size = 10, sort = "assignedAt", direction = Sort.Direction.DESC) Pageable pageable,
            @RequestParam(required = false) String teamName,
            @RequestParam(required = false) String departmentName,
            @RequestParam(required = false) Long managerId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Boolean isActive) {
        
        log.info("GET /api/v1/team-assignments");
        
        Page<TeamAssignmentResponse> responses = teamAssignmentService.getAllTeamAssignments(
                pageable, teamName, departmentName, managerId, status, isActive);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", responses.getContent());
        result.put("currentPage", responses.getNumber());
        result.put("totalItems", responses.getTotalElements());
        result.put("totalPages", responses.getTotalPages());
        result.put("pageSize", responses.getSize());
        
        return ResponseEntity.ok(result);
    }
   
    //TDS added
 // ✅ Get all managers for filter dropdown
    @GetMapping("/managers")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> getAllManagers() {
        log.info("GET /api/v1/team-assignments/managers");
        
        List<TeamManagerStatsDTO> managers = teamAssignmentService.getAllManagers();
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", managers);
        
        return ResponseEntity.ok(result);
    }

    // ✅ Get managers by department
    @GetMapping("/managers/by-department")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> getManagersByDepartment(@RequestParam(required = false) String departmentName) {
        log.info("GET /api/v1/team-assignments/managers/by-department");
        
        List<TeamManagerStatsDTO> managers = teamAssignmentService.getManagersByDepartment(departmentName);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", managers);
        
        return ResponseEntity.ok(result);
    }
    
 // ✅ Get subordinates under a primary manager
    @GetMapping("/subordinates/{managerId}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('TeamAssignment:VIEW','TeamAssignment:CREATE','TeamAssignment:EDIT','TeamAssignment:DELETE')")
    public ResponseEntity<Map<String, Object>> getSubordinatesByPrimaryManager(@PathVariable Long managerId) {
        log.info("GET /api/v1/team-assignments/subordinates/{}", managerId);
        
        List<UserListDTO> subordinates = teamAssignmentService.getSubordinatesByPrimaryManager(managerId);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", subordinates);
        result.put("count", subordinates.size());
        
        return ResponseEntity.ok(result);
    }
}