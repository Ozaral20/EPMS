package com.spring.controller;

import com.spring.dto.*;
import java.util.ArrayList;
import com.spring.model.UserEntity;
import com.spring.model.EmployeePermissionEntity;
import com.spring.service.ReportService;
import com.spring.service.AuditLogService;
import com.spring.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.LinkedHashMap;
@Slf4j
@RestController
@RequestMapping("/api/v1/reports")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Tag(name = "Report Management", description = "APIs for generating and exporting performance reports")
public class ReportController {

    private final ReportService reportService;
    private final AuditLogService auditLogService;
    private final UserRepository userRepository;

    // ==================== HELPER METHODS ====================
    
    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof UserDetails) {
            UserDetails userDetails = (UserDetails) auth.getPrincipal();
            String username = userDetails.getUsername();
            return userRepository.findByEmail(username)
                    .map(UserEntity::getId)
                    .orElse(null);
        }
        return null;
    }
    
    private UserEntity getCurrentUser() {
        Long userId = getCurrentUserId();
        if (userId != null) {
            return userRepository.findById(userId).orElse(null);
        }
        return null;
    }
    
    /**
     * Check if user has ALL permission (Admin or Reporting:CREATE_ALL)
     * Check from employeePermissions collection
     */
    private boolean hasAllPermission(UserEntity user) {
        if (user == null) return false;
        
        // Check if user is ADMIN (via role)
        if (user.getRole() != null && "ADMIN".equals(user.getRole().getName())) {
            return true;
        }
        
        // Check permissions from employeePermissions
        if (user.getEmployeePermissions() != null) {
            for (EmployeePermissionEntity perm : user.getEmployeePermissions()) {
                if (perm.getPermission() != null && perm.getAction() != null && "GRANT".equals(perm.getAction())) {
                    // Check for Reporting:CREATE_ALL
                    if ("Reporting".equals(perm.getPermission().getModule()) && 
                        "CREATE_ALL".equals(perm.getPermission().getAction())) {
                        return true;
                    }
                    // Check if dataScope is 'ALL'
                    if ("Reporting".equals(perm.getPermission().getModule()) && 
                        "ALL".equals(perm.getPermission().getDataScope())) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }
    
    /**
     * Check if user has TEAM permission (Reporting:CREATE_TEAM)
     * Check from employeePermissions collection
     */
    private boolean hasTeamPermission(UserEntity user) {
        if (user == null) return false;
        
        // Check if already has ALL permission (no need to check TEAM)
        if (hasAllPermission(user)) {
            return true;
        }
        
        // Check permissions from employeePermissions
        if (user.getEmployeePermissions() != null) {
            for (EmployeePermissionEntity perm : user.getEmployeePermissions()) {
                if (perm.getPermission() != null && perm.getAction() != null && "GRANT".equals(perm.getAction())) {
                    // Check for Reporting:CREATE_TEAM
                    if ("Reporting".equals(perm.getPermission().getModule()) && 
                        "CREATE_TEAM".equals(perm.getPermission().getAction())) {
                        return true;
                    }
                    // Check if dataScope is 'TEAM'
                    if ("Reporting".equals(perm.getPermission().getModule()) && 
                        "TEAM".equals(perm.getPermission().getDataScope())) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }
    
    private boolean isDateRangeValid(LocalDate startDate, LocalDate endDate) {
        if (startDate == null || endDate == null) return true;
        return !endDate.isBefore(startDate);
    }
    
    private ResponseEntity<Map<String, String>> createDateRangeError() {
        Map<String, String> error = new HashMap<>();
        error.put("error", "INVALID_DATE_RANGE");
        error.put("message", "End date must be after or equal to start date");
        return ResponseEntity.badRequest().body(error);
    }

    // ==================== GET DROPDOWN DATA ====================
    
    @GetMapping("/employees")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Get employees for current user based on permissions")
    public ResponseEntity<List<EmployeeInfoDTO>> getEmployeesForCurrentUser() {
        UserEntity currentUser = getCurrentUser();
        
        if (hasAllPermission(currentUser)) {
            // Admin or Reporting:CREATE_ALL - get all employees
            return ResponseEntity.ok(reportService.getAllEmployees());
        } else if (hasTeamPermission(currentUser)) {
            // Reporting:CREATE_TEAM - get only team members
            return ResponseEntity.ok(reportService.getEmployeesForManager(currentUser.getId()));
        } else {
            // No permission - return empty list
            return ResponseEntity.ok(List.of());
        }
    }
    
    @GetMapping("/employees/all")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL')")
    @Operation(summary = "Get all employees (ADMIN or Reporting:CREATE_ALL only)")
    public ResponseEntity<List<EmployeeInfoDTO>> getAllEmployees() {
        return ResponseEntity.ok(reportService.getAllEmployees());
    }
    
    @GetMapping("/departments")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('Reporting:CREATE_ALL','Reporting:READ')")
    //@Operation(summary = "Get all departments (ADMIN or Reporting:CREATE_ALL only)")
    public ResponseEntity<List<DepartmentDto>> getAllDepartments() {
        return ResponseEntity.ok(reportService.getAllDepartments());
    }
    
    @GetMapping("/positions")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL')")
    @Operation(summary = "Get all positions (ADMIN or Reporting:CREATE_ALL only)")
    public ResponseEntity<List<PositionDto>> getAllPositions() {
        return ResponseEntity.ok(reportService.getAllPositions());
    }
    
    @GetMapping("/positions/by-department/{departmentId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL')")
    @Operation(summary = "Get positions by department (ADMIN or Reporting:CREATE_ALL only)")
    public ResponseEntity<List<PositionDto>> getPositionsByDepartment(@PathVariable Long departmentId) {
        return ResponseEntity.ok(reportService.getPositionsByDepartment(departmentId));
    }
    
    @GetMapping("/employees/by-department/{departmentId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL')")
    @Operation(summary = "Get employees by department (ADMIN or Reporting:CREATE_ALL only)")
    public ResponseEntity<List<EmployeeInfoDTO>> getEmployeesByDepartment(@PathVariable Long departmentId) {
        return ResponseEntity.ok(reportService.getEmployeesByDepartment(departmentId));
    }
    
    @GetMapping("/employees/by-position/{positionId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL')")
    @Operation(summary = "Get employees by position (ADMIN or Reporting:CREATE_ALL only)")
    public ResponseEntity<List<EmployeeInfoDTO>> getEmployeesByPosition(@PathVariable Long positionId) {
        return ResponseEntity.ok(reportService.getEmployeesByPosition(positionId));
    }
    
    @GetMapping("/cycles")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM') or hasAuthority('Reporting:READ_ALL')")
    public ResponseEntity<List<CycleOptionDTO>> getAvailableCycles() {
        return ResponseEntity.ok(reportService.getAvailableCycles());
    }
    @GetMapping("/years")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Get available years for filter")
    public ResponseEntity<List<Integer>> getAvailableYears() {
        return ResponseEntity.ok(reportService.getAvailableYears());
    }
    
    @GetMapping("/period-types")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Get period types")
    public ResponseEntity<List<String>> getPeriodTypes() {
        return ResponseEntity.ok(List.of("ANNUAL", "SEMI_ANNUAL"));
    }

    // ==================== ADMIN REPORT TABLE (DASHBOARD) ====================
    
    @PostMapping("/admin-table")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Get report table with pagination")
    public ResponseEntity<AdminReportTableResponseDTO> getAdminReportTable(
            @Valid @RequestBody AdminReportFilterRequestDTO filter,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            HttpServletRequest request) {
        
        if (!isDateRangeValid(filter.getStartDate(), filter.getEndDate())) {
            throw new IllegalArgumentException("End date must be after or equal to start date");
        }
        
        UserEntity currentUser = getCurrentUser();
        
        // Set managerId if user has TEAM permission (not ALL)
        if (!hasAllPermission(currentUser) && hasTeamPermission(currentUser)) {
            filter.setManagerId(currentUser.getId());
        }
        
        AdminReportTableResponseDTO response = reportService.getAdminReportTable(filter, page, size);
        
        if (currentUser != null) {
            auditLogService.logWithDetailsAndRequest(
                    currentUser,
                    "REPORT",
                    "VIEW_TABLE",
                    null,
                    null,
                    String.format("{\"departmentId\":%d,\"positionId\":%d,\"cycleId\":%d,\"page\":%d,\"size\":%d}",
                            filter.getDepartmentId(), filter.getPositionId(), filter.getCycleId(), page, size),
                    "User viewed performance report table",
                    request
            );
        }
        
        return ResponseEntity.ok(response);
    }
    
    // ==================== ADMIN REPORT EXPORT ====================
    
    @PostMapping("/admin-table/excel")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Export report table to Excel")
    public ResponseEntity<byte[]> exportAdminReportToExcel(
            @Valid @RequestBody AdminReportFilterRequestDTO filter,
            HttpServletRequest request) {
        
        if (!isDateRangeValid(filter.getStartDate(), filter.getEndDate())) {
            throw new IllegalArgumentException("End date must be after or equal to start date");
        }
        
        UserEntity currentUser = getCurrentUser();
        
        if (!hasAllPermission(currentUser) && hasTeamPermission(currentUser)) {
            filter.setManagerId(currentUser.getId());
        }
        
        byte[] excelContent = reportService.exportAdminReportToExcel(filter, currentUser, request);
        
        String fileName = String.format("performance_report_%d.xlsx", System.currentTimeMillis());
        
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + fileName)
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(excelContent);
    }
    
    @PostMapping("/admin-table/pdf")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Export report table to PDF")
    public ResponseEntity<byte[]> exportAdminReportToPdf(
            @Valid @RequestBody AdminReportFilterRequestDTO filter,
            HttpServletRequest request) {
        
        if (!isDateRangeValid(filter.getStartDate(), filter.getEndDate())) {
            throw new IllegalArgumentException("End date must be after or equal to start date");
        }
        
        UserEntity currentUser = getCurrentUser();
        
        if (!hasAllPermission(currentUser) && hasTeamPermission(currentUser)) {
            filter.setManagerId(currentUser.getId());
        }
        
        byte[] pdfContent = reportService.exportAdminReportToPdf(filter, currentUser, request);
        
        String fileName = String.format("performance_report_%d.pdf", System.currentTimeMillis());
        
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + fileName)
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfContent);
    }

    // ==================== EMPLOYEE PREVIEW (VIEW BUTTON) ====================
    
    @GetMapping("/employee-preview/{employeeId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Get employee preview report")
    public ResponseEntity<EmployeeReportPreviewDTO> getEmployeePreview(
            @PathVariable Long employeeId,
            @RequestParam(required = false) Long cycleId,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate,
            HttpServletRequest request) {
        
        UserEntity currentUser = getCurrentUser();
        boolean hasAll = hasAllPermission(currentUser);
        boolean hasTeam = hasTeamPermission(currentUser);
        
        // Check if user can view this employee
        if (!hasAll) {
            if (hasTeam) {
                // Check if employee is in user's team
                boolean isInTeam = reportService.isManagerOf(currentUser.getId(), employeeId);
                if (!isInTeam && !currentUser.getId().equals(employeeId)) {
                    throw new RuntimeException("Access denied: You can only view your team members' reports");
                }
            } else {
                throw new RuntimeException("Access denied: You don't have permission to view reports");
            }
        }
        
        EmployeeReportPreviewDTO preview = reportService.getEmployeePreview(employeeId, cycleId, startDate, endDate);
        
        if (currentUser != null) {
            auditLogService.logWithDetailsAndRequest(
                    currentUser,
                    "REPORT",
                    "VIEW_EMPLOYEE_PREVIEW",
                    employeeId,
                    null,
                    String.format("{\"employeeId\":%d,\"cycleId\":%d}", employeeId, cycleId),
                    "User viewed employee performance preview",
                    request
            );
        }
        
        return ResponseEntity.ok(preview);
    }
    
    @GetMapping("/employee-preview/{employeeId}/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Get employee preview report with cycle")
    public ResponseEntity<EmployeeReportPreviewDTO> getEmployeePreviewWithCycle(
            @PathVariable Long employeeId,
            @PathVariable Long cycleId,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate,
            HttpServletRequest request) {
        return getEmployeePreview(employeeId, cycleId, startDate, endDate, request);
    }

    // ==================== MANAGER TEAM REPORT ====================
    
    @GetMapping("/manager-team/{managerId}/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Get manager's team report")
    public ResponseEntity<AdminReportTableResponseDTO> getManagerTeamReport(
            @PathVariable Long managerId,
            @PathVariable Long cycleId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            HttpServletRequest request) {
        
        UserEntity currentUser = getCurrentUser();
        boolean hasAll = hasAllPermission(currentUser);
        boolean isSelf = currentUser != null && currentUser.getId().equals(managerId);
        
        if (!hasAll && !isSelf) {
            throw new RuntimeException("Access denied: You can only view your own team reports");
        }
        
        AdminReportFilterRequestDTO filter = AdminReportFilterRequestDTO.builder()
                .managerId(managerId)
                .cycleId(cycleId)
                .build();
        
        return ResponseEntity.ok(reportService.getAdminReportTable(filter, page, size));
    }

    // ==================== LEGACY ENDPOINTS (Keep for compatibility) ====================
    
    @PostMapping("/performance-summary/preview")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<?> previewReportLegacy(
            @Valid @RequestBody ReportFilterRequestDTO filter,
            HttpServletRequest request) {
        if (!isDateRangeValid(filter.getStartDate(), filter.getEndDate())) {
            return createDateRangeError();
        }
        UserEntity currentUser = getCurrentUser();
        EmployeePerformanceReportDTO report = reportService.previewReport(filter, currentUser, request);
        return ResponseEntity.ok(report);
    }
    
    @GetMapping("/performance-summary/preview/{employeeId}/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<?> previewReportByCycleLegacy(
            @PathVariable Long employeeId,
            @PathVariable Long cycleId,
            HttpServletRequest request) {
        
        ReportFilterRequestDTO filter = ReportFilterRequestDTO.builder()
                .employeeId(employeeId)
                .cycleId(cycleId)
                .build();
        
        UserEntity currentUser = getCurrentUser();
        EmployeePerformanceReportDTO report = reportService.previewReport(filter, currentUser, request);
        return ResponseEntity.ok(report);
    }
    
    @PostMapping("/performance-summary/excel")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<?> exportToExcelLegacy(
            @Valid @RequestBody ReportFilterRequestDTO filter,
            HttpServletRequest request) {
        if (!isDateRangeValid(filter.getStartDate(), filter.getEndDate())) {
            return createDateRangeError();
        }
        UserEntity currentUser = getCurrentUser();
        byte[] excelContent = reportService.exportToExcel(filter, currentUser, request);
        String fileName = String.format("employee_performance_%d_%d.xlsx", filter.getEmployeeId(), System.currentTimeMillis());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + fileName)
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(excelContent);
    }
    
    @PostMapping("/performance-summary/pdf")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<?> exportToPdfLegacy(
            @Valid @RequestBody ReportFilterRequestDTO filter,
            HttpServletRequest request) {
        if (!isDateRangeValid(filter.getStartDate(), filter.getEndDate())) {
            return createDateRangeError();
        }
        UserEntity currentUser = getCurrentUser();
        byte[] pdfContent = reportService.exportToPdf(filter, currentUser, request);
        String fileName = String.format("employee_performance_%d_%d.pdf", filter.getEmployeeId(), System.currentTimeMillis());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + fileName)
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfContent);
    }
    
    @GetMapping("/performance-summary/excel/{employeeId}/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<?> exportToExcelByCycleLegacy(
            @PathVariable Long employeeId,
            @PathVariable Long cycleId,
            HttpServletRequest request) {
        
        ReportFilterRequestDTO filter = ReportFilterRequestDTO.builder()
                .employeeId(employeeId)
                .cycleId(cycleId)
                .build();
        
        UserEntity currentUser = getCurrentUser();
        byte[] excelContent = reportService.exportToExcel(filter, currentUser, request);
        
        String fileName = String.format("employee_performance_%d_%d.xlsx", employeeId, cycleId);
        
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + fileName)
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(excelContent);
    }
    
    @GetMapping("/performance-summary/pdf/{employeeId}/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<?> exportToPdfByCycleLegacy(
            @PathVariable Long employeeId,
            @PathVariable Long cycleId,
            HttpServletRequest request) {
        
        ReportFilterRequestDTO filter = ReportFilterRequestDTO.builder()
                .employeeId(employeeId)
                .cycleId(cycleId)
                .build();
        
        UserEntity currentUser = getCurrentUser();
        byte[] pdfContent = reportService.exportToPdf(filter, currentUser, request);
        
        String fileName = String.format("employee_performance_%d_%d.pdf", employeeId, cycleId);
        
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + fileName)
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfContent);
    }

    // ==================== BULK EXPORTS (TEAM) - LEGACY ====================
    
    @GetMapping("/team-excel/{managerId}/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Export all team members report to Excel (Bulk)")
    public ResponseEntity<?> exportTeamToExcelLegacy(
            @PathVariable Long managerId,
            @PathVariable Long cycleId,
            HttpServletRequest request) {
        
        UserEntity currentUser = getCurrentUser();
        boolean hasAll = hasAllPermission(currentUser);
        boolean isSelf = currentUser != null && currentUser.getId().equals(managerId);
        
        if (!hasAll && !isSelf) {
            throw new RuntimeException("Access denied: You can only export your own team reports");
        }
        
        byte[] excelContent = reportService.exportTeamToExcel(managerId, cycleId, currentUser, request);
        
        String fileName = String.format("team_performance_manager_%d_cycle_%d.xlsx", managerId, cycleId);
        
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + fileName)
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(excelContent);
    }
    
    @GetMapping("/team-pdf/{managerId}/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Export all team members report to PDF (Bulk)")
    public ResponseEntity<?> exportTeamToPdfLegacy(
            @PathVariable Long managerId,
            @PathVariable Long cycleId,
            HttpServletRequest request) {
        
        UserEntity currentUser = getCurrentUser();
        boolean hasAll = hasAllPermission(currentUser);
        boolean isSelf = currentUser != null && currentUser.getId().equals(managerId);
        
        if (!hasAll && !isSelf) {
            throw new RuntimeException("Access denied: You can only export your own team reports");
        }
        
        byte[] pdfContent = reportService.exportTeamToPdf(managerId, cycleId, currentUser, request);
        
        String fileName = String.format("team_performance_manager_%d_cycle_%d.pdf", managerId, cycleId);
        
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + fileName)
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfContent);
    }
// ==================== FRONTEND REPORT VIEW (HTML PREVIEW) ====================
    
    /**
     * Get report data as JSON for frontend rendering
     * This method returns pure JSON data for frontend to render with HTML/CSS
     */
    @GetMapping("/performance-data")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Get performance report data as JSON for frontend rendering")
    public ResponseEntity<EmployeePerformanceReportDTO> getPerformanceReportData(
            @RequestParam Long employeeId,
            @RequestParam(required = false) Long cycleId,
            HttpServletRequest request) {
        
        log.info("=== getPerformanceReportData called ===");
        log.info("employeeId: {}, cycleId: {}", employeeId, cycleId);
        
        UserEntity currentUser = getCurrentUser();
        boolean hasAll = hasAllPermission(currentUser);
        boolean hasTeam = hasTeamPermission(currentUser);
        
        // Check permission
        if (!hasAll && !hasTeam) {
            throw new RuntimeException("Access denied: You don't have permission to view reports");
        }
        
        // Check if user can view this employee (for TEAM permission)
        if (!hasAll && hasTeam) {
            boolean isInTeam = reportService.isManagerOf(currentUser.getId(), employeeId);
            boolean isSelf = currentUser.getId().equals(employeeId);
            if (!isInTeam && !isSelf) {
                throw new RuntimeException("Access denied: You can only view your team members' reports");
            }
        }
        
        ReportFilterRequestDTO filter = ReportFilterRequestDTO.builder()
                .employeeId(employeeId)
                .cycleId(cycleId)
                .build();
        
        EmployeePerformanceReportDTO report = reportService.generatePerformanceReport(filter);
        
        if (currentUser != null) {
            auditLogService.logWithDetailsAndRequest(
                    currentUser,
                    "REPORT",
                    "VIEW_JSON_DATA",
                    employeeId,
                    null,
                    String.format("{\"employeeId\":%d,\"cycleId\":%d}", employeeId, cycleId),
                    "User fetched performance report data for frontend",
                    request
            );
        }
        
        return ResponseEntity.ok(report);
    }
    
    /**
     * Get report data as JSON with date range support
     */
    @GetMapping("/performance-data/range")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Get performance report data with date range")
    public ResponseEntity<EmployeePerformanceReportDTO> getPerformanceReportDataWithDateRange(
            @RequestParam Long employeeId,
            @RequestParam(required = false) Long cycleId,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate,
            HttpServletRequest request) {
        
        log.info("=== getPerformanceReportDataWithDateRange called ===");
        log.info("employeeId: {}, cycleId: {}, startDate: {}, endDate: {}", employeeId, cycleId, startDate, endDate);
        
        UserEntity currentUser = getCurrentUser();
        boolean hasAll = hasAllPermission(currentUser);
        boolean hasTeam = hasTeamPermission(currentUser);
        
        if (!hasAll && !hasTeam) {
            throw new RuntimeException("Access denied: You don't have permission to view reports");
        }
        
        if (!hasAll && hasTeam) {
            boolean isInTeam = reportService.isManagerOf(currentUser.getId(), employeeId);
            boolean isSelf = currentUser.getId().equals(employeeId);
            if (!isInTeam && !isSelf) {
                throw new RuntimeException("Access denied: You can only view your team members' reports");
            }
        }
        
        ReportFilterRequestDTO filter = ReportFilterRequestDTO.builder()
                .employeeId(employeeId)
                .cycleId(cycleId)
                .startDate(startDate)
                .endDate(endDate)
                .build();
        
        EmployeePerformanceReportDTO report = reportService.generatePerformanceReport(filter);
        
        if (currentUser != null) {
            auditLogService.logWithDetailsAndRequest(
                    currentUser,
                    "REPORT",
                    "VIEW_JSON_DATA_RANGE",
                    employeeId,
                    null,
                    String.format("{\"employeeId\":%d,\"cycleId\":%d,\"startDate\":\"%s\",\"endDate\":\"%s\"}", 
                            employeeId, cycleId, startDate, endDate),
                    "User fetched performance report data with date range",
                    request
            );
        }
        
        return ResponseEntity.ok(report);
    }
    
    // ==================== FRONTEND REPORT PAGE (HTML VIEW) ====================
    
    /**
     * Render report preview page for frontend
     * This returns the HTML page that will fetch and render the report
     */
    @GetMapping("/preview-page")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Render report preview page")
    public String renderReportPreviewPage(
            @RequestParam Long employeeId,
            @RequestParam(required = false) Long cycleId,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate,
            org.springframework.ui.Model model) {
        
        model.addAttribute("employeeId", employeeId);
        model.addAttribute("cycleId", cycleId);
        model.addAttribute("startDate", startDate);
        model.addAttribute("endDate", endDate);
        
        // Return Thymeleaf template name (we will create this)
        return "report-preview";
    }
    
    // ==================== SIMPLE REPORT DATA FOR QUICK VIEW ====================
    
    /**
     * Get simplified report data (less data, faster response)
     */
    @GetMapping("/performance-data/simple")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Get simplified performance report data")
    public ResponseEntity<Map<String, Object>> getSimplePerformanceReportData(
            @RequestParam Long employeeId,
            @RequestParam(required = false) Long cycleId,
            HttpServletRequest request) {
        
        UserEntity currentUser = getCurrentUser();
        
        ReportFilterRequestDTO filter = ReportFilterRequestDTO.builder()
                .employeeId(employeeId)
                .cycleId(cycleId)
                .build();
        
        EmployeePerformanceReportDTO report = reportService.generatePerformanceReport(filter);
        
        // Create simplified response
        Map<String, Object> simpleResponse = new HashMap<>();
        simpleResponse.put("employeeName", report.getEmployeeInfo().getStaffName());
        simpleResponse.put("employeeId", report.getEmployeeInfo().getEmployeeId());
        simpleResponse.put("department", report.getEmployeeInfo().getDepartment());
        simpleResponse.put("position", report.getEmployeeInfo().getPosition());
        simpleResponse.put("totalKpiScore", report.getKpiSection().getTotalKpiScoreLabel());
        simpleResponse.put("totalAppraisalScore", report.getAppraisalSection().getTotalAppraisalScoreLabel());
        simpleResponse.put("hasActivePip", report.getPipSummary() != null && report.getPipSummary().getHasActivePIP());
        
        // Simplified KPI data
        List<Map<String, Object>> kpiList = new ArrayList<>();
        if (report.getKpiSection().getTemplateGroups() != null) {
            for (KPITemplateGroupDTO group : report.getKpiSection().getTemplateGroups()) {
                for (KPIItemDTO kpi : group.getKpiItems()) {
                    // Skip zero duplicates
                    if (kpi.getActual() != null && kpi.getActual().doubleValue() == 0) {
                        continue;
                    }
                    Map<String, Object> kpiMap = new HashMap<>();
                    kpiMap.put("templateName", group.getTemplateName());
                    kpiMap.put("kpiName", kpi.getKpiName());
                    kpiMap.put("category", kpi.getCategory());
                    kpiMap.put("actual", kpi.getActual());
                    kpiMap.put("target", kpi.getTarget());
                    kpiMap.put("scorePercent", kpi.getScorePercent());
                    kpiList.add(kpiMap);
                }
            }
        }
        simpleResponse.put("kpis", kpiList);
        
        return ResponseEntity.ok(simpleResponse);
    }
    
}