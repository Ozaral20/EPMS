// controller/DepartmentComparisonController.java
package com.spring.controller;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.DepartmentComparisonRequestDTO;
import com.spring.dto.DepartmentComparisonResponseDTO;
import com.spring.model.UserEntity;
import com.spring.repository.UserRepository;
import com.spring.service.DepartmentComparisonExcelService;
import com.spring.service.DepartmentComparisonPrintService;
//import com.spring.service.DepartmentComparisonReportService;  // ✅ ADD THIS IMPORT
import com.spring.service.DepartmentComparisonService;

import ch.qos.logback.core.model.Model;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/reports/department-comparison")
@RequiredArgsConstructor
@Tag(name = "Department Comparison Report", description = "APIs for comparing department KPI and appraisal scores")
public class DepartmentComparisonController {

    private final DepartmentComparisonService comparisonService;
    private final UserRepository userRepository;
    //private final DepartmentComparisonReportService reportExportService;  // ✅ ADD THIS LINE
    private final DepartmentComparisonExcelService excelExportService;
    private final DepartmentComparisonPrintService printService;
    

    private UserEntity getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            String email = auth.getName();
            return userRepository.findByEmail(email).orElse(null);
        }
        return null;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Generate Department Comparison Report",
               description = "Compare department KPI scores and average appraisal scores across departments for a specific cycle")
    public ResponseEntity<DepartmentComparisonResponseDTO> generateDepartmentComparisonReport(
            @Valid @RequestBody DepartmentComparisonRequestDTO request,
            HttpServletRequest httpRequest) {
        
        log.info("📊 Department Comparison Report requested for cycle: {}", request.getCycleId());
        
        UserEntity currentUser = getCurrentUser();
        DepartmentComparisonResponseDTO response = comparisonService.generateDepartmentComparisonReport(
                request, currentUser, httpRequest);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/cycle/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    @Operation(summary = "Get Department Comparison Report by Cycle ID (GET method)")
    public ResponseEntity<DepartmentComparisonResponseDTO> getDepartmentComparisonByCycle(
            @PathVariable Long cycleId,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(defaultValue = "false") Boolean includeInactiveDepartments,
            @RequestParam(defaultValue = "false") Boolean includeDepartmentsWithoutData,
            @RequestParam(defaultValue = "departmentName") String sortBy,
            @RequestParam(defaultValue = "ASC") String sortDirection,
            HttpServletRequest httpRequest) {
        
        DepartmentComparisonRequestDTO request = DepartmentComparisonRequestDTO.builder()
                .cycleId(cycleId)
                .departmentId(departmentId)
                .includeInactiveDepartments(includeInactiveDepartments)
                .includeDepartmentsWithoutData(includeDepartmentsWithoutData)
                .sortBy(sortBy)
                .sortDirection(sortDirection)
                .build();
        
        UserEntity currentUser = getCurrentUser();
        DepartmentComparisonResponseDTO response = comparisonService.generateDepartmentComparisonReport(
                request, currentUser, httpRequest);
        
        return ResponseEntity.ok(response);
    }
    
 // Excel Export
//    @GetMapping("/export/excel")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
//    public ResponseEntity<byte[]> exportDepartmentComparisonToExcel(
//            @RequestParam Long cycleId,
//            @RequestParam(required = false) Long departmentId,
//            @RequestParam(defaultValue = "false") Boolean includeInactiveDepartments,
//            @RequestParam(defaultValue = "false") Boolean includeDepartmentsWithoutData,
//            @RequestParam(defaultValue = "departmentName") String sortBy,
//            @RequestParam(defaultValue = "ASC") String sortDirection,
//            HttpServletRequest request) {
//        
//        log.info("📊 Exporting Department Comparison Report to Excel for cycle: {}", cycleId);
//        
//        DepartmentComparisonRequestDTO filter = DepartmentComparisonRequestDTO.builder()
//                .cycleId(cycleId)
//                .departmentId(departmentId)
//                .includeInactiveDepartments(includeInactiveDepartments)
//                .includeDepartmentsWithoutData(includeDepartmentsWithoutData)
//                .sortBy(sortBy)
//                .sortDirection(sortDirection)
//                .build();
//        
//        UserEntity currentUser = getCurrentUser();
//        byte[] excelBytes = excelExportService.exportToExcel(filter, currentUser, request);
//        
//        String fileName = String.format("Department_Comparison_Report_Cycle_%d_%s.xlsx", 
//                cycleId, LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss")));
//        
//        return ResponseEntity.ok()
//                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + fileName)
//                .contentType(MediaType.APPLICATION_OCTET_STREAM)
//                .body(excelBytes);
//    }
//
//    
 // Excel Export
    @GetMapping(value = "/export/excel", produces = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL') or hasAuthority('Reporting:CREATE_TEAM')")
    public ResponseEntity<byte[]> exportDepartmentComparisonToExcel(
            @RequestParam Long cycleId,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(defaultValue = "false") Boolean includeInactiveDepartments,
            @RequestParam(defaultValue = "false") Boolean includeDepartmentsWithoutData,
            @RequestParam(defaultValue = "departmentName") String sortBy,
            @RequestParam(defaultValue = "ASC") String sortDirection,
            HttpServletRequest request) {
        
        log.info("📊 Export Excel - Cycle: {}", cycleId);
        
        try {
            DepartmentComparisonRequestDTO filter = DepartmentComparisonRequestDTO.builder()
                    .cycleId(cycleId)
                    .departmentId(departmentId)
                    .includeInactiveDepartments(includeInactiveDepartments)
                    .includeDepartmentsWithoutData(includeDepartmentsWithoutData)
                    .sortBy(sortBy)
                    .sortDirection(sortDirection)
                    .build();
            
            UserEntity currentUser = getCurrentUser();
            byte[] excelBytes = excelExportService.exportToExcel(filter, currentUser, request);
            
            String fileName = String.format("Department_Comparison_Report_Cycle_%d.xlsx", cycleId);
            
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                    .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                    .body(excelBytes);
                    
        } catch (Exception e) {
            log.error("Export failed: ", e);
            return ResponseEntity.internalServerError().build();
        }
    }
}