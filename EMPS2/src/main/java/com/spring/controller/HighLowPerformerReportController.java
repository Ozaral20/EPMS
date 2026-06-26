package com.spring.controller;

import com.spring.dto.CycleOptionDTO;
import com.spring.dto.HighLowPerformerFilterRequestDTO;
import com.spring.dto.HighLowPerformerReportDTO;
import com.spring.model.UserEntity;
import com.spring.model.EmployeePermissionEntity;
import com.spring.service.HighLowPerformerReportService;
import com.spring.service.UserService;
import com.spring.service.AuditLogService;
import com.spring.utils.HighLowPerformerExcelUtil;
import com.spring.utils.HighLowPerformerPdfUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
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
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/v1/reports/high-low-performer")
@CrossOrigin(origins = "*")
public class HighLowPerformerReportController {
                                                  
    private static final DateTimeFormatter FILE_DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss");

    @Autowired
    private HighLowPerformerReportService reportService;

    @Autowired
    private UserService userService;

    @Autowired
    private AuditLogService auditLogService;

    @Autowired
    private HighLowPerformerExcelUtil excelUtil;

    @Autowired
    private HighLowPerformerPdfUtil pdfUtil;

    // ==================== HELPER METHODS ====================
    
    /**
     * Check if user has ALL permission (Admin or Reporting:CREATE_ALL)
     */
    private boolean hasAllPermission(UserEntity user) {
        if (user == null) return false;
        
        // Check if user is ADMIN (via role)
        if (user.getRole() != null && "ADMIN".equalsIgnoreCase(user.getRole().getName())) {
            return true;
        }
        
        // Check permissions from employeePermissions
        if (user.getEmployeePermissions() != null) {
            for (EmployeePermissionEntity perm : user.getEmployeePermissions()) {
                if (perm.getPermission() != null && perm.getAction() != null && "GRANT".equals(perm.getAction())) {
                    if ("Reporting".equals(perm.getPermission().getModule()) && 
                        "CREATE_ALL".equals(perm.getPermission().getAction())) {
                        return true;
                    }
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
     */
    private boolean hasTeamPermission(UserEntity user) {
        if (user == null) return false;
        
        if (hasAllPermission(user)) {
            return true;
        }
        
        if (user.getEmployeePermissions() != null) {
            for (EmployeePermissionEntity perm : user.getEmployeePermissions()) {
                if (perm.getPermission() != null && perm.getAction() != null && "GRANT".equals(perm.getAction())) {
                    if ("Reporting".equals(perm.getPermission().getModule()) && 
                        "CREATE_TEAM".equals(perm.getPermission().getAction())) {
                        return true;
                    }
                    if ("Reporting".equals(perm.getPermission().getModule()) && 
                        "TEAM".equals(perm.getPermission().getDataScope())) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }
    
    /**
     * Check if user has any report permission
     */
    private boolean hasReportPermission(UserEntity user) {
        return hasAllPermission(user) || hasTeamPermission(user);
    }

    // ==================== MAIN API - GET REPORT DATA (JSON for frontend) ====================
    
    /**
     * Get High Low Performer Report Data as JSON for frontend rendering
     * Frontend will use this data to display HTML table and use browser print
     */
    @PostMapping("/data")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM') or hasAuthority('Reporting:READ')")
    public ResponseEntity<HighLowPerformerReportDTO> getReportData(
            @Valid @RequestBody HighLowPerformerFilterRequestDTO filter,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {
        
        log.info("=== Get High Low Performer Report Data ===");
        log.info("Filter: cycleId={}, departmentId={}, positionId={}, managerId={}, employeeId={}",
                filter.getCycleId(), filter.getDepartmentId(), filter.getPositionId(), 
                filter.getManagerId(), filter.getEmployeeId());
        
        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());
        
        // Apply role-based restrictions
        if (!hasAllPermission(currentUser)) {
            if (hasTeamPermission(currentUser)) {
                // Manager can only see their own team
                log.info("User has TEAM permission, setting managerId to: {}", currentUser.getId());
                filter.setManagerId(currentUser.getId());
                filter.setDepartmentId(null);
                filter.setPositionId(null);
            } else {
                log.warn("User has no permission to view reports");
                throw new RuntimeException("Access denied: You don't have permission to view reports");
            }
        }
        
        HighLowPerformerReportDTO report = reportService.getHighLowPerformerReport(filter);
        
        // Log audit
        logAudit(currentUser, "VIEW_DATA", filter, request);
        
        return ResponseEntity.ok(report);
    }

    // ==================== VIEW REPORT (for frontend display) ====================
    
    /**
     * View High Low Performer Report (alternative endpoint)
     */
    @PostMapping("/view")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<HighLowPerformerReportDTO> viewReport(
            @Valid @RequestBody HighLowPerformerFilterRequestDTO filter,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {
        
        log.info("=== View High Low Performer Report Request ===");
        log.info("Filter: cycleId={}, departmentId={}, positionId={}, managerId={}, employeeId={}",
                filter.getCycleId(), filter.getDepartmentId(), filter.getPositionId(), 
                filter.getManagerId(), filter.getEmployeeId());
        
        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());
        
        // Apply role-based restrictions
        if (!hasAllPermission(currentUser)) {
            if (hasTeamPermission(currentUser)) {
                // Manager can only see their own team
                if (filter.getManagerId() == null) {
                    filter.setManagerId(currentUser.getId());
                }
                // Remove department/position filters for non-admin
                filter.setDepartmentId(null);
                filter.setPositionId(null);
            } else {
                throw new RuntimeException("Access denied: You don't have permission to view reports");
            }
        }
        
        HighLowPerformerReportDTO report = reportService.getHighLowPerformerReport(filter);
        
        // Log audit
        logAudit(currentUser, "VIEW", filter, request);
        
        return ResponseEntity.ok(report);
    }

    // ==================== EXPORT TO EXCEL ONLY ====================
    
    /**
     * Export High Low Performer Report to Excel
     * (PDF will be handled by frontend browser print)
     */
    @PostMapping("/export/excel")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<ByteArrayResource> exportToExcel(
            @Valid @RequestBody HighLowPerformerFilterRequestDTO filter,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {
        
        log.info("=== Export High Low Performer Report to Excel ===");
        
        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());
        
        // Apply role-based restrictions
        if (!hasAllPermission(currentUser)) {
            if (hasTeamPermission(currentUser)) {
                filter.setManagerId(currentUser.getId());
                filter.setDepartmentId(null);
                filter.setPositionId(null);
            } else {
                throw new RuntimeException("Access denied: You don't have permission to export reports");
            }
        }
        
        HighLowPerformerReportDTO report = reportService.getHighLowPerformerReport(filter);
        byte[] excelData = excelUtil.generateHighLowPerformerReportExcel(report);
        
        // Log audit
        logAudit(currentUser, "EXPORT_EXCEL", filter, request);
        
        String filename = String.format("High_Low_Performer_Report_%s.xlsx", 
                LocalDateTime.now().format(FILE_DATE_FORMATTER));
        
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(new ByteArrayResource(excelData));
    }

    // ==================== SIMPLE REPORT DATA FOR QUICK VIEW ====================
    
    /**
     * Get simplified report data (less data, faster response)
     */
    @PostMapping("/data/simple")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<Map<String, Object>> getSimpleReportData(
            @Valid @RequestBody HighLowPerformerFilterRequestDTO filter,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {
        
        log.info("=== Get Simple High Low Performer Report Data ===");
        
        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());
        
        if (!hasAllPermission(currentUser)) {
            if (hasTeamPermission(currentUser)) {
                filter.setManagerId(currentUser.getId());
                filter.setDepartmentId(null);
                filter.setPositionId(null);
            } else {
                throw new RuntimeException("Access denied");
            }
        }
        
        HighLowPerformerReportDTO report = reportService.getHighLowPerformerReport(filter);
        
        // Create simplified response for faster frontend rendering
        Map<String, Object> simpleResponse = new HashMap<>();
        simpleResponse.put("reportTitle", report.getReportTitle());
        simpleResponse.put("cycleName", report.getCycleName());
        simpleResponse.put("cyclePeriod", report.getCyclePeriod());
        simpleResponse.put("generatedDateLabel", report.getGeneratedDateLabel());
        simpleResponse.put("totalEmployeesInCycle", report.getTotalEmployeesInCycle());
        simpleResponse.put("highPerformerCount", report.getHighPerformerCount());
        simpleResponse.put("highPerformerPercentage", report.getHighPerformerPercentage());
        simpleResponse.put("lowPerformerCount", report.getLowPerformerCount());
        simpleResponse.put("lowPerformerPercentage", report.getLowPerformerPercentage());
        simpleResponse.put("highPerformers", report.getHighPerformers());
        simpleResponse.put("lowPerformers", report.getLowPerformers());
        
        // Rating Scale Definition (without promotion recommendation)
        if (report.getRatingScaleDefinition() != null && report.getRatingScaleDefinition().getRanges() != null) {
            simpleResponse.put("ratingScale", report.getRatingScaleDefinition().getRanges());
        }
        
        // Log audit
        logAudit(currentUser, "VIEW_SIMPLE_DATA", filter, request);
        
        return ResponseEntity.ok(simpleResponse);
    }
    
    // ==================== FILTER DROPDOWNS ====================
    
    /**
     * Get available appraisal cycles for filter
     */
    @GetMapping("/cycles")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<java.util.List<CycleOptionDTO>> getAvailableCycles() {
        return ResponseEntity.ok(reportService.getAvailableCycles());
    }
    
    // ==================== HELPER - CHECK PERMISSION ====================
    
    /**
     * Check if user has permission to access High Low Performer Report
     */
    @GetMapping("/check-permission")
    public ResponseEntity<Map<String, Boolean>> checkPermission(
            @AuthenticationPrincipal UserDetails userDetails) {
        
        UserEntity currentUser = null;
        if (userDetails != null) {
            currentUser = userService.getUserByEmail(userDetails.getUsername());
        }
        
        Map<String, Boolean> response = new HashMap<>();
        response.put("hasAllPermission", hasAllPermission(currentUser));
        response.put("hasTeamPermission", hasTeamPermission(currentUser));
        response.put("hasReportPermission", hasReportPermission(currentUser));
        response.put("isLoggedIn", currentUser != null);
        
        return ResponseEntity.ok(response);
    }
    
    // ==================== AUDIT LOG METHOD ====================
    
    private void logAudit(UserEntity user, String action, HighLowPerformerFilterRequestDTO filter, HttpServletRequest request) {
        if (user == null) return;
        
        try {
            String details = String.format("{\"action\":\"%s\",\"cycleId\":%d,\"departmentId\":%d,\"positionId\":%d,\"managerId\":%d,\"employeeId\":%d}",
                    action,
                    filter.getCycleId() != null ? filter.getCycleId() : 0,
                    filter.getDepartmentId() != null ? filter.getDepartmentId() : 0,
                    filter.getPositionId() != null ? filter.getPositionId() : 0,
                    filter.getManagerId() != null ? filter.getManagerId() : 0,
                    filter.getEmployeeId() != null ? filter.getEmployeeId() : 0);
            
            // Use auditLogService if available
            if (auditLogService != null) {
                auditLogService.logWithDetailsAndRequest(
                        user,
                        "HIGH_LOW_REPORT",
                        action,
                        null,
                        null,
                        details,
                        "User accessed High Low Performer Report",
                        request
                );
            } else {
                log.info("AUDIT: User={}, Action={}, Details={}, IP={}", 
                        user.getEmail(), action, details, request != null ? request.getRemoteAddr() : "unknown");
            }
        } catch (Exception e) {
            log.error("Failed to log audit: {}", e.getMessage());
        }
    }
}