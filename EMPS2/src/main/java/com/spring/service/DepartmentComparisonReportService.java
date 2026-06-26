//// service/DepartmentComparisonReportService.java
//package com.spring.service;
//
//import java.io.ByteArrayOutputStream;
//import java.io.IOException;
//import java.io.InputStream;
//import java.math.BigDecimal;
//import java.time.LocalDate;
//import java.time.LocalDateTime;
//import java.time.format.DateTimeFormatter;
//import java.util.ArrayList;
//import java.util.HashMap;
//import java.util.List;
//import java.util.Map;
//
//import org.springframework.core.io.ClassPathResource;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import com.spring.dto.DepartmentComparisonReportDTO;
//import com.spring.dto.DepartmentComparisonRequestDTO;
//import com.spring.dto.DepartmentComparisonResponseDTO;
//import com.spring.dto.DepartmentComparisonRowDTO;
//import com.spring.dto.RatingRangeDTO;
//import com.spring.model.UserEntity;
//
//import jakarta.servlet.http.HttpServletRequest;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//import net.sf.jasperreports.engine.JRException;
//import net.sf.jasperreports.engine.JasperCompileManager;
//import net.sf.jasperreports.engine.JasperFillManager;
//import net.sf.jasperreports.engine.JasperPrint;
//import net.sf.jasperreports.engine.JasperReport;
//import net.sf.jasperreports.engine.data.JRBeanCollectionDataSource;
//import net.sf.jasperreports.engine.export.ooxml.JRXlsxExporter;
//import net.sf.jasperreports.export.SimpleExporterInput;
//import net.sf.jasperreports.export.SimpleOutputStreamExporterOutput;
//import net.sf.jasperreports.export.SimpleXlsxReportConfiguration;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class DepartmentComparisonReportService {
//
//    private final DepartmentComparisonService comparisonService;
//    private final AuditLogService auditLogService;
//    private final RatingScaleService ratingScaleService;
//
//    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
//    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm:ss");
//    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");
//
//    @Transactional(readOnly = true)
//    public byte[] exportDepartmentComparisonToExcel(
//            DepartmentComparisonRequestDTO request,
//            UserEntity currentUser,
//            HttpServletRequest httpRequest) throws JRException, IOException {
//        
//        log.info("=== Exporting Department Comparison Report to Excel ===");
//        
//        // 1. Get report data
//        var reportData = comparisonService.generateDepartmentComparisonReport(request, currentUser, httpRequest);
//        
//        // 2. Convert to report DTO format
//        DepartmentComparisonReportDTO reportDTO = convertToReportDTO(reportData, request, currentUser);
//        
//        // 3. Load JasperReport template
//        InputStream reportStream = new ClassPathResource("reports/department_comparison_report.jrxml").getInputStream();
//        JasperReport jasperReport = JasperCompileManager.compileReport(reportStream);
//        
//        // 4. Set parameters
//        Map<String, Object> parameters = new HashMap<>();
//        parameters.put("COMPANY_NAME", reportDTO.getCompanyName());
//        parameters.put("REPORT_TITLE", reportDTO.getReportTitle());
//        parameters.put("REPORT_SUBTITLE", reportDTO.getReportSubtitle());
//        parameters.put("GENERATED_BY", reportDTO.getGeneratedBy());
//        parameters.put("GENERATED_DATE", reportDTO.getGeneratedDate());
//        parameters.put("GENERATED_TIME", reportDTO.getGeneratedTime());
//        parameters.put("CYCLE_NAME", reportDTO.getCycleName());
//        parameters.put("CYCLE_PERIOD", reportDTO.getCyclePeriod());
//        parameters.put("CYCLE_STATUS", reportDTO.getCycleStatus());
//        parameters.put("OVERALL_AVG_KPI", reportDTO.getOverallAvgKpiScore());
//        parameters.put("OVERALL_AVG_APPRAISAL", reportDTO.getOverallAvgAppraisalScore());
//        parameters.put("OVERALL_AVG_COMBINED", reportDTO.getOverallAvgCombinedScore());
//        parameters.put("TOTAL_DEPTS_WITH_KPI", reportDTO.getTotalDepartmentsWithKpi());
//        parameters.put("TOTAL_DEPTS_WITH_APPRAISAL", reportDTO.getTotalDepartmentsWithAppraisal());
//        parameters.put("TOTAL_DEPARTMENTS", reportDTO.getTotalDepartments());
//        parameters.put("HIGHEST_KPI_DEPT", reportDTO.getHighestKpiDepartment());
//        parameters.put("HIGHEST_KPI_SCORE", reportDTO.getHighestKpiScore());
//        parameters.put("HIGHEST_APPRAISAL_DEPT", reportDTO.getHighestAppraisalDepartment());
//        parameters.put("HIGHEST_APPRAISAL_SCORE", reportDTO.getHighestAppraisalScore());
//        parameters.put("HIGHEST_COMBINED_DEPT", reportDTO.getHighestCombinedDepartment());
//        parameters.put("HIGHEST_COMBINED_SCORE", reportDTO.getHighestCombinedScore());
//        
//        // Rating scale data for footer
//        parameters.put("RATING_RANGES", reportDTO.getRatingRanges());
//        
//        // 5. Set data source
//        JRBeanCollectionDataSource dataSource = new JRBeanCollectionDataSource(reportDTO.getDepartmentRows());
//        parameters.put("DEPARTMENT_DATA_SOURCE", dataSource);
//        
//        // 6. Fill report
//        JasperPrint jasperPrint = JasperFillManager.fillReport(jasperReport, parameters, dataSource);
//        
//        // 7. Export to Excel
//        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
//        JRXlsxExporter exporter = new JRXlsxExporter();
//        exporter.setExporterInput(new SimpleExporterInput(jasperPrint));
//        exporter.setExporterOutput(new SimpleOutputStreamExporterOutput(outputStream));
//        
//        SimpleXlsxReportConfiguration configuration = new SimpleXlsxReportConfiguration();
//        configuration.setOnePagePerSheet(false);
//        configuration.setDetectCellType(true);
//        configuration.setCollapseRowSpan(false);
//        configuration.setIgnorePageMargins(true);
//        configuration.setWhitePageBackground(false);
//        configuration.setRemoveEmptySpaceBetweenRows(true);
//        configuration.setRemoveEmptySpaceBetweenColumns(true);
//        configuration.setFormatPatternsMap(getFormatPatterns());
//        exporter.setConfiguration(configuration);
//        
//        exporter.exportReport();
//        
//        // 8. Log audit
//        logAudit(currentUser, request, reportDTO.getDepartmentRows().size(), httpRequest);
//        
//        log.info("=== Excel Export Completed: {} departments ===", reportDTO.getDepartmentRows().size());
//        
//        return outputStream.toByteArray();
//    }
//    
//    private Map<String, String> getFormatPatterns() {
//        Map<String, String> patterns = new HashMap<>();
//        patterns.put("java.math.BigDecimal", "#,##0.00");
//        patterns.put("java.lang.Double", "#,##0.00");
//        patterns.put("java.lang.Integer", "#,##0");
//        return patterns;
//    }
//    
//    private DepartmentComparisonReportDTO convertToReportDTO(
//            DepartmentComparisonResponseDTO response,
//            DepartmentComparisonRequestDTO request,
//            UserEntity currentUser) {
//        
//        List<DepartmentComparisonRowDTO> rows = new ArrayList<>();
//        int rowNumber = 1;
//        
//        // Calculate overall averages for comparison
//        BigDecimal overallAvgKpi = response.getOverallAverageKpiScore();
//        BigDecimal overallAvgAppraisal = response.getOverallAverageAppraisalScore();
//        BigDecimal overallAvgCombined = response.getOverallAverageCombinedScore();
//        
//        for (var dept : response.getDepartments()) {
//            // Calculate coverage rate
//            String coverageRate = "0%";
//            if (dept.getTotalEmployeeCount() != null && dept.getTotalEmployeeCount() > 0 && dept.getAppraisalCount() != null) {
//                double rate = (dept.getAppraisalCount().doubleValue() / dept.getTotalEmployeeCount().doubleValue()) * 100;
//                coverageRate = String.format("%.1f%%", rate);
//            }
//            
//            // Calculate vs average
//            String vsAverage = calculateVsAverage(dept.getCombinedScore(), overallAvgCombined);
//            
//            DepartmentComparisonRowDTO row = DepartmentComparisonRowDTO.builder()
//                    .rowNumber(rowNumber++)
//                    .departmentName(dept.getDepartmentName())
//                    .parentDepartment(dept.getParentDepartmentName() != null ? dept.getParentDepartmentName() : "-")
//                    .kpiScore(dept.getDepartmentKpiScore())
//                    .kpiRating(dept.getDepartmentKpiRating())
//                    .kpiStatus(dept.getDepartmentKpiStatus())
//                    .kpiTemplate(dept.getDepartmentKpiTemplateName() != null ? dept.getDepartmentKpiTemplateName() : "-")
//                    .appraisalScore(dept.getAverageAppraisalScore())
//                    .appraisalRating(dept.getAverageAppraisalRating())
//                    .appraisalCount(dept.getAppraisalCount())
//                    .totalEmployees(dept.getTotalEmployeeCount())
//                    .coverageRate(coverageRate)
//                    .combinedScore(dept.getCombinedScore())
//                    .combinedRating(dept.getCombinedRating())
//                    .vsAverage(vsAverage)
//                    .build();
//            rows.add(row);
//        }
//        
//        // Get rating ranges for footer
//        List<RatingRangeDTO> ratingRanges = getRatingRanges();
//        
//        return DepartmentComparisonReportDTO.builder()
//                .companyName("ACE Data Systems Ltd.")
//                .reportTitle("Department Performance Comparison Report")
//                .reportSubtitle("KPI vs Appraisal Score Analysis by Department")
//                .generatedBy(currentUser != null ? currentUser.getStaffName() : "System")
//                .generatedDate(LocalDateTime.now().format(DATE_FORMATTER))
//                .generatedTime(LocalDateTime.now().format(TIME_FORMATTER))
//                .cycleName(response.getCycleName())
//                .cyclePeriod(formatDateRange(response.getCycleStartDate(), response.getCycleEndDate()))
//                .cycleStatus(response.getCycleStatus())
//                .overallAvgKpiScore(response.getOverallAverageKpiScore())
//                .overallAvgAppraisalScore(response.getOverallAverageAppraisalScore())
//                .overallAvgCombinedScore(response.getOverallAverageCombinedScore())
//                .totalDepartmentsWithKpi(response.getTotalDepartmentsWithKpi())
//                .totalDepartmentsWithAppraisal(response.getTotalDepartmentsWithAppraisal())
//                .totalDepartments(response.getTotalDepartments())
//                .highestKpiDepartment(response.getChartData() != null ? response.getChartData().getHighestKpiDepartment() : null)
//                .highestKpiScore(formatScore(response.getChartData() != null ? response.getChartData().getHighestKpiScore() : null))
//                .highestAppraisalDepartment(response.getChartData() != null ? response.getChartData().getHighestAppraisalDepartment() : null)
//                .highestAppraisalScore(formatScore(response.getChartData() != null ? response.getChartData().getHighestAppraisalScore() : null))
//                .highestCombinedDepartment(response.getChartData() != null ? response.getChartData().getHighestCombinedDepartment() : null)
//                .highestCombinedScore(formatScore(response.getChartData() != null ? response.getChartData().getHighestCombinedScore() : null))
//                .departmentRows(rows)
//                .ratingRanges(ratingRanges)
//                .build();
//    }
//    private List<RatingRangeDTO> getRatingRanges() {
//        List<RatingRangeDTO> ranges = new ArrayList<>();
//        try {
//            // ✅ Use existing method from RatingScaleService
//            List<Map<String, Object>> rangesFromService = ratingScaleService.getRangesByType("FINAL_REPORT");
//            
//            if (rangesFromService != null && !rangesFromService.isEmpty()) {
//                for (Map<String, Object> range : rangesFromService) {
//                    Integer min = null;
//                    Integer max = null;
//                    String label = null;
//                    String description = null;
//                    
//                    if (range.get("min") instanceof Number) {
//                        min = ((Number) range.get("min")).intValue();
//                    }
//                    if (range.get("max") instanceof Number) {
//                        max = ((Number) range.get("max")).intValue();
//                    }
//                    if (range.get("label") instanceof String) {
//                        label = (String) range.get("label");
//                    }
//                    if (range.get("description") instanceof String) {
//                        description = (String) range.get("description");
//                    }
//                    
//                    if (min != null && max != null && label != null) {
//                        ranges.add(RatingRangeDTO.builder()
//                                .minScore(min)
//                                .maxScore(max)
//                                .label(label)
//                                .description(description != null ? description : "")
//                                .build());
//                    }
//                }
//            }
//        } catch (Exception e) {
//            log.warn("Failed to load rating ranges: {}", e.getMessage());
//        }
//        
//        // Fallback default ranges
//        if (ranges.isEmpty()) {
//            ranges.add(RatingRangeDTO.builder().minScore(86).maxScore(100).label("Outstanding").description("Exceptional performance").build());
//            ranges.add(RatingRangeDTO.builder().minScore(71).maxScore(85).label("Good").description("Consistent performance").build());
//            ranges.add(RatingRangeDTO.builder().minScore(60).maxScore(70).label("Meet Requirement").description("Satisfactory performance").build());
//            ranges.add(RatingRangeDTO.builder().minScore(40).maxScore(59).label("Need Improvement").description("Inconsistent performance").build());
//            ranges.add(RatingRangeDTO.builder().minScore(0).maxScore(39).label("Unsatisfactory").description("Does not meet requirements").build());
//        }
//        
//        return ranges;
//    }
//    
//    private String formatScore(BigDecimal score) {
//        if (score == null) return "N/A";
//        return String.format("%.1f%%", score);
//    }
//    
//    private String formatDateRange(LocalDate startDate, LocalDate endDate) {
//        if (startDate == null || endDate == null) return "N/A";
//        return startDate.format(DATE_FORMATTER) + " - " + endDate.format(DATE_FORMATTER);
//    }
//    
//    private String calculateVsAverage(BigDecimal score, BigDecimal average) {
//        if (score == null || average == null || average.compareTo(BigDecimal.ZERO) == 0) {
//            return "-";
//        }
//        BigDecimal diff = score.subtract(average);
//        if (diff.compareTo(BigDecimal.ZERO) > 0) {
//            return String.format("▲ +%.1f%%", diff);
//        } else if (diff.compareTo(BigDecimal.ZERO) < 0) {
//            return String.format("▼ %.1f%%", diff.abs());
//        }
//        return "● 0%";
//    }
//    
//    private void logAudit(UserEntity currentUser, DepartmentComparisonRequestDTO request, 
//                          int departmentCount, HttpServletRequest httpRequest) {
//        if (currentUser == null) return;
//        
//        String details = String.format(
//            "{\"cycleId\":%d,\"departmentId\":%d,\"includeInactive\":%b,\"sortBy\":\"%s\",\"departmentsCount\":%d,\"format\":\"EXCEL\"}",
//            request.getCycleId(),
//            request.getDepartmentId() != null ? request.getDepartmentId() : 0,
//            request.getIncludeInactiveDepartments() != null ? request.getIncludeInactiveDepartments() : false,
//            request.getSortBy() != null ? request.getSortBy() : "departmentName",
//            departmentCount
//        );
//        
//        auditLogService.logReportAudit(
//                currentUser.getId(),
//                "REPORT",
//                "EXPORT_DEPARTMENT_COMPARISON",
//                details,
//                httpRequest
//        );
//    }
//}