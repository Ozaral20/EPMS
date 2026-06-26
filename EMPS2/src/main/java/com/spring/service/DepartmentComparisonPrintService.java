//// service/DepartmentComparisonPrintService.java
//package com.spring.service;
//
//import java.math.BigDecimal;
//import java.time.LocalDateTime;
//import java.time.format.DateTimeFormatter;
//
//import org.springframework.stereotype.Service;
//import org.springframework.ui.Model;
//
//import com.spring.dto.DepartmentComparisonDTO;
//import com.spring.dto.DepartmentComparisonRequestDTO;
//import com.spring.dto.DepartmentComparisonResponseDTO;
//import com.spring.model.UserEntity;
//
//import jakarta.servlet.http.HttpServletRequest;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class DepartmentComparisonPrintService {
//
//    private final DepartmentComparisonService comparisonService;
//    private final AuditLogService auditLogService;
//
//    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
//    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");
//
//    public void preparePrintModel(Long cycleId, Long departmentId, Boolean includeInactive, 
//                                   Boolean includeNoData, String sortBy, String sortDirection,
//                                   UserEntity currentUser, Model model, HttpServletRequest httpRequest) {
//        
//        DepartmentComparisonRequestDTO request = DepartmentComparisonRequestDTO.builder()
//                .cycleId(cycleId)
//                .departmentId(departmentId)
//                .includeInactiveDepartments(includeInactive)
//                .includeDepartmentsWithoutData(includeNoData)
//                .sortBy(sortBy)
//                .sortDirection(sortDirection)
//                .build();
//        
//        DepartmentComparisonResponseDTO reportData = comparisonService.generateDepartmentComparisonReport(request, currentUser, httpRequest);
//        
//        // Calculate coverage rate and vs average for each department
//        BigDecimal overallAvgCombined = reportData.getOverallAverageCombinedScore();
//        for (DepartmentComparisonDTO dept : reportData.getDepartments()) {
//            // Coverage rate
//            if (dept.getTotalEmployeeCount() != null && dept.getTotalEmployeeCount() > 0 && dept.getAppraisalCount() != null) {
//                double rate = (dept.getAppraisalCount().doubleValue() / dept.getTotalEmployeeCount().doubleValue()) * 100;
//                dept.setCoverageRate(String.format("%.1f%%", rate));
//            } else {
//                dept.setCoverageRate("0%");
//            }
//            
//            // Vs average
//            if (dept.getCombinedScore() != null && overallAvgCombined != null && overallAvgCombined.compareTo(BigDecimal.ZERO) > 0) {
//                BigDecimal diff = dept.getCombinedScore().subtract(overallAvgCombined);
//                if (diff.compareTo(BigDecimal.ZERO) > 0) {
//                    dept.setVsAverage(String.format("▲ +%.1f%%", diff));
//                } else if (diff.compareTo(BigDecimal.ZERO) < 0) {
//                    dept.setVsAverage(String.format("▼ %.1f%%", diff.abs()));
//                } else {
//                    dept.setVsAverage("● 0%");
//                }
//            } else {
//                dept.setVsAverage("-");
//            }
//        }
//        
//        model.addAttribute("reportData", reportData);
//        model.addAttribute("generatedDate", LocalDateTime.now().format(DATETIME_FORMATTER));
//        model.addAttribute("dateFormatter", DATE_FORMATTER);
//        
//        // Log audit
//        auditLogService.logReportAudit(
//            currentUser != null ? currentUser.getId() : null,
//            "REPORT",
//            "PRINT_DEPARTMENT_COMPARISON",
//            "Cycle: " + cycleId,
//            httpRequest
//        );
//    }
//    
//    public String getRatingClass(String rating) {
//        if (rating == null) return "rating-unsat";
//        switch (rating) {
//            case "Outstanding": return "rating-outstanding";
//            case "Good": return "rating-good";
//            case "Meet Requirement": return "rating-meet";
//            case "Needs Improvement": return "rating-need";
//            default: return "rating-unsat";
//        }
//    }
//}

// service/DepartmentComparisonPrintService.java
package com.spring.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

import org.springframework.stereotype.Service;
import org.springframework.ui.Model;

import com.spring.dto.DepartmentComparisonDTO;
import com.spring.dto.DepartmentComparisonRequestDTO;
import com.spring.dto.DepartmentComparisonResponseDTO;
import com.spring.model.UserEntity;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class DepartmentComparisonPrintService {

    private final DepartmentComparisonService comparisonService;
    private final AuditLogService auditLogService;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");

    public void preparePrintModel(Long cycleId, Long departmentId, Boolean includeInactive, 
                                   Boolean includeNoData, String sortBy, String sortDirection,
                                   UserEntity currentUser, Model model, HttpServletRequest httpRequest) {
        
        DepartmentComparisonRequestDTO request = DepartmentComparisonRequestDTO.builder()
                .cycleId(cycleId)
                .departmentId(departmentId)
                .includeInactiveDepartments(includeInactive)
                .includeDepartmentsWithoutData(includeNoData)
                .sortBy(sortBy)
                .sortDirection(sortDirection)
                .build();
        
        DepartmentComparisonResponseDTO reportData = comparisonService.generateDepartmentComparisonReport(request, currentUser, httpRequest);
        
        // Calculate coverage rate and vs average for each department
        BigDecimal overallAvgCombined = reportData.getOverallAverageCombinedScore();
        for (DepartmentComparisonDTO dept : reportData.getDepartments()) {
            // Coverage rate
            if (dept.getTotalEmployeeCount() != null && dept.getTotalEmployeeCount() > 0 && dept.getAppraisalCount() != null) {
                double rate = (dept.getAppraisalCount().doubleValue() / dept.getTotalEmployeeCount().doubleValue()) * 100;
                dept.setCoverageRate(String.format("%.1f%%", rate));
            } else {
                dept.setCoverageRate("0%");
            }
            
            // Vs average
            if (dept.getCombinedScore() != null && overallAvgCombined != null && overallAvgCombined.compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal diff = dept.getCombinedScore().subtract(overallAvgCombined);
                if (diff.compareTo(BigDecimal.ZERO) > 0) {
                    dept.setVsAverage(String.format("▲ +%.1f%%", diff));
                } else if (diff.compareTo(BigDecimal.ZERO) < 0) {
                    dept.setVsAverage(String.format("▼ %.1f%%", diff.abs()));
                } else {
                    dept.setVsAverage("● 0%");
                }
            } else {
                dept.setVsAverage("-");
            }
        }
        
        model.addAttribute("reportData", reportData);
        model.addAttribute("generatedDate", LocalDateTime.now().format(DATETIME_FORMATTER));
        model.addAttribute("dateFormatter", DATE_FORMATTER);
        
        // Log audit
        auditLogService.logReportAudit(
            currentUser != null ? currentUser.getId() : null,
            "REPORT",
            "PRINT_DEPARTMENT_COMPARISON",
            "Cycle: " + cycleId,
            httpRequest
        );
    }
    
    public String getRatingClass(String rating) {
        if (rating == null) return "rating-unsat";
        switch (rating) {
            case "Outstanding": return "rating-outstanding";
            case "Good": return "rating-good";
            case "Meet Requirement": return "rating-meet";
            case "Needs Improvement": return "rating-need";
            default: return "rating-unsat";
        }
    }
}