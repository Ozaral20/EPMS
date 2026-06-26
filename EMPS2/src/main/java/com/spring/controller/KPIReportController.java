package com.spring.controller;

import com.spring.dto.*;
import com.spring.model.UserEntity;
import com.spring.service.KPIReportService;
import com.spring.service.UserService;
import com.spring.utils.KPIReportExcelUtil;
import com.spring.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.ArrayList;

@Slf4j
@RestController
@RequestMapping("/api/v1/reports/kpi")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class KPIReportController {

    private static final DateTimeFormatter FILE_DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss");

    private final KPIReportService kpiReportService;
    private final UserService userService;
    private final AuditLogService auditLogService;
    private final KPIReportExcelUtil kpiReportExcelUtil;

    // ==================== MAIN REPORT ====================

    @PostMapping("/report")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:READ_ALL') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<KPIReportResponseDTO> getKpiReport(
            @Valid @RequestBody KPIReportFilterRequestDTO filter,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {

        log.info("=== Get KPI Report ===");
        log.info("Filter: cycleId={}, employeeId={}, positionId={}, departmentId={}",
                filter.getCycleId(), filter.getEmployeeId(), filter.getPositionId(), filter.getDepartmentId());

        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());

        KPIReportResponseDTO report = kpiReportService.getKpiReport(filter, currentUser.getId());

        if (currentUser != null) {
            auditLogService.logWithDetailsAndRequest(
                    currentUser,
                    "KPI_REPORT",
                    "VIEW",
                    null,
                    null,
                    String.format("{\"cycleId\":%d,\"filters\":%s}", filter.getCycleId(), filter.toString()),
                    "User viewed KPI performance report",
                    request
            );
        }

        return ResponseEntity.ok(report);
    }

    // ==================== AGGREGATED REPORTS ====================

    @GetMapping("/aggregated/position/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:READ_ALL') or hasAuthority('Reporting:CREATE_ALL')")
    public ResponseEntity<List<KPIAggregatedDataDTO>> getAggregatedByPosition(
            @PathVariable Long cycleId,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {

        log.info("=== Get Aggregated KPI Data by Position for cycle: {} ===", cycleId);

        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());
        List<KPIAggregatedDataDTO> data = kpiReportService.getAggregatedByPosition(cycleId);

        if (currentUser != null) {
            auditLogService.logWithDetailsAndRequest(
                    currentUser,
                    "KPI_REPORT",
                    "AGGREGATED_POSITION",
                    null,
                    null,
                    String.format("{\"cycleId\":%d}", cycleId),
                    "User viewed aggregated KPI data by position",
                    request
            );
        }

        return ResponseEntity.ok(data);
    }

    @GetMapping("/aggregated/department/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:READ_ALL') or hasAuthority('Reporting:CREATE_ALL')")
    public ResponseEntity<List<KPIAggregatedDataDTO>> getAggregatedByDepartment(
            @PathVariable Long cycleId,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {

        log.info("=== Get Aggregated KPI Data by Department for cycle: {} ===", cycleId);

        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());
        List<KPIAggregatedDataDTO> data = kpiReportService.getAggregatedByDepartment(cycleId);

        if (currentUser != null) {
            auditLogService.logWithDetailsAndRequest(
                    currentUser,
                    "KPI_REPORT",
                    "AGGREGATED_DEPARTMENT",
                    null,
                    null,
                    String.format("{\"cycleId\":%d}", cycleId),
                    "User viewed aggregated KPI data by department",
                    request
            );
        }

        return ResponseEntity.ok(data);
    }

    @GetMapping("/aggregated/level/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:READ_ALL') or hasAuthority('Reporting:CREATE_ALL')")
    public ResponseEntity<List<KPIAggregatedDataDTO>> getAggregatedByLevel(
            @PathVariable Long cycleId,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {

        log.info("=== Get Aggregated KPI Data by Level for cycle: {} ===", cycleId);

        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());
        List<KPIAggregatedDataDTO> data = kpiReportService.getAggregatedByLevel(cycleId);

        if (currentUser != null) {
            auditLogService.logWithDetailsAndRequest(
                    currentUser,
                    "KPI_REPORT",
                    "AGGREGATED_LEVEL",
                    null,
                    null,
                    String.format("{\"cycleId\":%d}", cycleId),
                    "User viewed aggregated KPI data by level",
                    request
            );
        }

        return ResponseEntity.ok(data);
    }

    // ==================== SUMMARY STATS ====================

    @GetMapping("/summary/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:READ_ALL') or hasAuthority('Reporting:CREATE_ALL')")
    public ResponseEntity<Map<String, Object>> getSummaryStats(
            @PathVariable Long cycleId,
            @AuthenticationPrincipal UserDetails userDetails) {

        log.info("=== Get Summary Stats for Cycle: {} ===", cycleId);

        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());

        KPIReportFilterRequestDTO filter = KPIReportFilterRequestDTO.builder()
                .cycleId(cycleId)
                .build();

        KPIReportResponseDTO report = kpiReportService.getKpiReport(filter, currentUser.getId());

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalEmployees", report.getSummary().getTotalEmployees());
        stats.put("totalEmployeesWithKpi", report.getSummary().getTotalEmployeesWithKpi());
        stats.put("overallAverageScore", report.getSummary().getOverallAverageScore());
        stats.put("ratingDistribution", report.getSummary().getRatingDistribution());
        stats.put("ratingPercentage", report.getSummary().getRatingPercentage());

        return ResponseEntity.ok(stats);
    }

    // ==================== FILTER OPTIONS (Original) ====================

    @GetMapping("/levels")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:READ_ALL') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<List<String>> getAvailableLevels() {
        log.info("=== Get Available Level Codes ===");
        List<String> levels = kpiReportService.getAvailableLevels();
        return ResponseEntity.ok(levels);
    }

    @GetMapping("/positions")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:READ_ALL') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<List<PositionDto>> getAvailablePositions() {
        log.info("=== Get Available Positions ===");
        List<PositionDto> positions = kpiReportService.getAvailablePositions();
        return ResponseEntity.ok(positions);
    }

    @GetMapping("/departments")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:READ_ALL') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<List<DepartmentDto>> getAvailableDepartments() {
        log.info("=== Get Available Departments ===");
        List<DepartmentDto> departments = kpiReportService.getAvailableDepartments();
        return ResponseEntity.ok(departments);
    }

    @GetMapping("/team-members")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<List<EmployeeInfoDTO>> getTeamMembers(
            @AuthenticationPrincipal UserDetails userDetails) {

        log.info("=== Get Team Members for Manager ===");
        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());
        List<EmployeeInfoDTO> teamMembers = kpiReportService.getTeamMembers(currentUser.getId());
        return ResponseEntity.ok(teamMembers);
    }

    @GetMapping("/cycles")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:READ_ALL') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<List<CycleOptionDTO>> getAvailableCycles() {
        log.info("=== Get Available Cycles ===");
        List<CycleOptionDTO> cycles = kpiReportService.getAvailableCycles();
        if (cycles == null) {
            cycles = new ArrayList<>();
        }
        log.info("Returning {} cycles", cycles.size());
        return ResponseEntity.ok(cycles);
    }

    @PostMapping("/export/excel")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL')")
    public ResponseEntity<ByteArrayResource> exportToExcel(
            @Valid @RequestBody KPIReportFilterRequestDTO filter,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {

        log.info("=== Export KPI Report to Excel ===");
        log.info("Filter: cycleId={}", filter.getCycleId());

        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());

        filter.setExport(true);
        filter.setPage(null);
        filter.setSize(null);

        KPIReportResponseDTO report = kpiReportService.getKpiReport(filter, currentUser.getId());

        byte[] excelData = kpiReportExcelUtil.generateKPIReportExcel(
                report.getRows(),
                report.getSummary(),
                report.getCycleName(),
                filter
        );

        if (currentUser != null) {
            auditLogService.logWithDetailsAndRequest(
                    currentUser,
                    "KPI_REPORT",
                    "EXPORT_EXCEL",
                    null,
                    null,
                    String.format("{\"cycleId\":%d,\"recordCount\":%d}", filter.getCycleId(), report.getTotalRecords()),
                    "User exported KPI report to Excel",
                    request
            );
        }

        String filename = String.format("KPI_Report_Cycle_%d_%s.xlsx",
                filter.getCycleId(), LocalDateTime.now().format(FILE_DATE_FORMATTER));

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(new ByteArrayResource(excelData));
    }

    // ==================== ✅ NEW: CASCADING FILTER ENDPOINTS ====================

    /**
     * Get departments for KPI report (with "All Departments" option)
     * Only departments that have employees with KPI data in the selected cycle
     */
    @GetMapping("/departments/for-report")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:READ_ALL') or hasAuthority('Reporting:CREATE_ALL')")
    public ResponseEntity<List<DepartmentDto>> getDepartmentsForKpiReport(
            @RequestParam(required = false) Long cycleId) {
        
        log.info("=== Get Departments for KPI Report with cycle: {} ===", cycleId);
        List<DepartmentDto> departments = kpiReportService.getDepartmentsForKpiReport(cycleId);
        return ResponseEntity.ok(departments);
    }

    /**
     * Get positions by department (cascading filter)
     * - If departmentId is NULL: returns positions from ALL departments
     * - If departmentId is specified: returns positions only from that department
     */
    @GetMapping("/positions/by-department")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:READ_ALL') or hasAuthority('Reporting:CREATE_ALL')")
    public ResponseEntity<List<PositionDto>> getPositionsByDepartmentForKpi(
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long cycleId) {
        
        log.info("=== Get Positions by Department - departmentId: {}, cycleId: {} ===", departmentId, cycleId);
        List<PositionDto> positions = kpiReportService.getPositionsByDepartmentForKpi(departmentId, cycleId);
        return ResponseEntity.ok(positions);
    }

    /**
     * Get employees by department and position (cascading filter)
     * Rules:
     * 1. If NO department AND NO position: returns all employees
     * 2. If department ONLY: returns employees in that department
     * 3. If position ONLY: returns employees with that position (from ALL departments!)
     * 4. If BOTH department AND position: returns employees in that department with that position
     */
    @GetMapping("/employees/by-filters")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:READ_ALL') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<List<EmployeeInfoDTO>> getEmployeesByDepartmentAndPositionForKpi(
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long positionId,
            @RequestParam(required = false) Long cycleId) {
        
        log.info("=== Get Employees by Filters - dept: {}, pos: {}, cycle: {} ===", departmentId, positionId, cycleId);
        List<EmployeeInfoDTO> employees = kpiReportService.getEmployeesByDepartmentAndPositionForKpi(
                departmentId, positionId, cycleId);
        return ResponseEntity.ok(employees);
    }
}