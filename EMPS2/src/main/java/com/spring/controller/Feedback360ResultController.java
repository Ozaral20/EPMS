
package com.spring.controller;

import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.Feedback360ResultDTO;
import com.spring.dto.Feedback360ResultDetailDTO;
import com.spring.service.Feedback360ResultService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/feedback-360/results")
@RequiredArgsConstructor
public class Feedback360ResultController {

    private final Feedback360ResultService resultService;

    // ==================== RESULTS LIST ====================
 
    	
    @GetMapping
    @PreAuthorize("hasAnyAuthority('360Feedback:VIEW_OWN_SUMMARY', '360Feedback:VIEW_TEAM_SUMMARY', '360Feedback:VIEW_DEPARTMENT_SUMMARY', '360Feedback:VIEW_ALL_SUMMARY') or hasRole('ADMIN')")
    public ResponseEntity<Page<Feedback360ResultDTO>> getResults(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long cycleId,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) String scope) {
        
        int validSize = Math.min(size, 50);
        Pageable pageable = PageRequest.of(page, validSize, Sort.by(Sort.Direction.DESC, "submittedAt"));
        
        return ResponseEntity.ok(resultService.getResults(pageable, search, cycleId, departmentId, scope));
    }
    /**
     * ✅ Get my own results (requires any VIEW permission)
     */
    @GetMapping("/my")
    @PreAuthorize("hasAnyAuthority('360Feedback:VIEW_OWN_SUMMARY', '360Feedback:VIEW_TEAM_SUMMARY','360Feedback:VIEW_DEPARTMENT_SUMMARY', '360Feedback:VIEW_ALL_SUMMARY') or hasRole('ADMIN')")
    public ResponseEntity<List<Feedback360ResultDTO>> getMyResults() {
        return ResponseEntity.ok(resultService.getMyResults());
    }

    /**
     * ✅ Get my results with pagination
     */
    @GetMapping("/my/paginated")
    @PreAuthorize("hasAnyAuthority('360Feedback:VIEW_OWN_SUMMARY', '360Feedback:VIEW_TEAM_SUMMARY','360Feedback:VIEW_DEPARTMENT_SUMMARY', '360Feedback:VIEW_ALL_SUMMARY') or hasRole('ADMIN')")
    public ResponseEntity<Page<Feedback360ResultDTO>> getMyResultsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search) {
        
        Pageable pageable = PageRequest.of(page, Math.min(size, 50), Sort.by(Sort.Direction.DESC, "submittedAt"));
        return ResponseEntity.ok(resultService.getMyResultsWithPagination(pageable, search));
    }

    /**
     * ✅ Get team results (requires VIEW_TEAM_SUMMARY or VIEW_ALL_SUMMARY)
     */
    @GetMapping("/team")
    @PreAuthorize("hasAnyAuthority('360Feedback:VIEW_TEAM_SUMMARY','360Feedback:VIEW_DEPARTMENT_SUMMARY', '360Feedback:VIEW_ALL_SUMMARY') or hasRole('ADMIN')")
    public ResponseEntity<Page<Feedback360ResultDTO>> getTeamResults(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long cycleId) {
        
        Pageable pageable = PageRequest.of(page, Math.min(size, 50), Sort.by(Sort.Direction.DESC, "submittedAt"));
        return ResponseEntity.ok(resultService.getTeamResults(pageable, search, cycleId));
    }

    // ==================== RESULT DETAIL ====================
    
    /**
     * ✅ Get result detail (requires any VIEW permission)
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('360Feedback:VIEW_OWN_SUMMARY', '360Feedback:VIEW_TEAM_SUMMARY','360Feedback:VIEW_DEPARTMENT_SUMMARY', '360Feedback:VIEW_ALL_SUMMARY') or hasRole('ADMIN')")
    public ResponseEntity<Feedback360ResultDetailDTO> getResultDetail(@PathVariable Long id) {
        return ResponseEntity.ok(resultService.getResultDetail(id));
    }

    /**
     * ✅ Get result by employee and cycle
     */
    @GetMapping("/employee/{employeeId}/cycle/{cycleId}")
    @PreAuthorize("hasAnyAuthority('360Feedback:VIEW_OWN_SUMMARY', '360Feedback:VIEW_TEAM_SUMMARY', '360Feedback:VIEW_DEPARTMENT_SUMMARY','360Feedback:VIEW_ALL_SUMMARY') or hasRole('ADMIN')")
    public ResponseEntity<Feedback360ResultDetailDTO> getResultByEmployeeAndCycle(
            @PathVariable Long employeeId,
            @PathVariable Long cycleId) {
        return ResponseEntity.ok(resultService.getResultByEmployeeAndCycle(employeeId, cycleId));
    }

    // ==================== SUMMARY & ANALYTICS ====================
    
    /**
     * ✅ Get summary (any VIEW permission can see own, team needs TEAM, all needs ALL)
     */
    @GetMapping("/summary")
    @PreAuthorize("hasAnyAuthority('360Feedback:VIEW_OWN_SUMMARY', '360Feedback:VIEW_TEAM_SUMMARY','360Feedback:VIEW_DEPARTMENT_SUMMARY', '360Feedback:VIEW_ALL_SUMMARY') or hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getResultSummary(
            @RequestParam(required = false) Long cycleId,
            @RequestParam(required = false) String scope) {
        
        if ("OWN".equalsIgnoreCase(scope)) {
            return ResponseEntity.ok(resultService.getMyResultSummary());
        } else if ("TEAM".equalsIgnoreCase(scope)) {
            return ResponseEntity.ok(resultService.getTeamResultSummary(cycleId));
        } else {
            return ResponseEntity.ok(resultService.getResultSummary(cycleId));
        }
    }

    /**
     * ✅ Get cycles list (any VIEW permission)
     */
    @GetMapping("/cycles")
    @PreAuthorize("hasAnyAuthority('360Feedback:VIEW_OWN_SUMMARY', '360Feedback:VIEW_TEAM_SUMMARY','360Feedback:VIEW_DEPARTMENT_SUMMARY', '360Feedback:VIEW_ALL_SUMMARY') or hasRole('ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getResultCycles() {
        return ResponseEntity.ok(resultService.getResultCycles());
    }

    // ==================== EXPORT ====================
    
    /**
     * ✅ Export results (requires EXPORT permission OR VIEW_TEAM_SUMMARY OR VIEW_ALL_SUMMARY)
     */
    @GetMapping("/export")
    @PreAuthorize("hasAnyAuthority('360Feedback:EXPORT', '360Feedback:VIEW_TEAM_SUMMARY','360Feedback:VIEW_DEPARTMENT_SUMMARY', '360Feedback:VIEW_ALL_SUMMARY') or hasRole('ADMIN')")
    public ResponseEntity<byte[]> exportResults(
            @RequestParam(required = false) Long cycleId,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) String scope) {
        byte[] excelData = resultService.exportResults(cycleId, departmentId, scope);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=360-feedback-results.xlsx")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(excelData);
    }

    // ==================== REPORT GENERATION ====================
    
    /**
     * ✅ Generate report (any VIEW permission or GENERATE_REPORT permission)
     */
    @PostMapping("/{employeeId}/cycle/{cycleId}/report")
    public ResponseEntity<byte[]> generateReport(
            @PathVariable Long employeeId,
            @PathVariable Long cycleId) {
        byte[] pdfData = resultService.generateReport(employeeId, cycleId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, 
                        "attachment; filename=360-report-" + employeeId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfData);
    }
    
    
}