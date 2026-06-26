package com.spring.utils;

import com.spring.dto.*;

import net.sf.jasperreports.engine.*;
import net.sf.jasperreports.engine.data.JRBeanCollectionDataSource;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Component
public class PdfReportUtil {

    private static final String REPORT_TEMPLATE = "reports/employee_performance_summary.jrxml";
    private static final String ADMIN_REPORT_TEMPLATE = "reports/admin_performance_report.jrxml";
    
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("MM/dd/yyyy");
    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("MM/dd/yyyy HH:mm:ss");
    
    public byte[] generatePerformanceReportPdf(EmployeePerformanceReportDTO report) {
        try {
            System.out.println("=== PDF GENERATION START ===");
            
            ClassPathResource resource = new ClassPathResource(REPORT_TEMPLATE);
            if (!resource.exists()) {
                throw new RuntimeException("JRXML template not found at: " + REPORT_TEMPLATE);
            }
            
            JasperReport jasperReport = JasperCompileManager.compileReport(resource.getInputStream());
            Map<String, Object> parameters = new HashMap<>();
            
            // Employee Information
            parameters.put("EMPLOYEE_NAME", getDisplayValue(report.getEmployeeInfo().getStaffName()));
            parameters.put("EMPLOYEE_ID", String.valueOf(report.getEmployeeInfo().getEmployeeId()));
            parameters.put("STAFF_NO", getDisplayValue(report.getEmployeeInfo().getStaffNo()));
            parameters.put("POSITION", getDisplayValue(report.getEmployeeInfo().getPosition()));
            parameters.put("DEPARTMENT", getDisplayValue(report.getEmployeeInfo().getDepartment()));
            parameters.put("MANAGER_NAME", getDisplayValue(report.getEmployeeInfo().getManagerName()));
            parameters.put("APPRAISAL_PERIOD", getDisplayValue(report.getEmployeeInfo().getAppraisalPeriod()));
            parameters.put("CYCLE_NAME", getDisplayValue(report.getEmployeeInfo().getCycleName()));
            
            // Total Scores
            parameters.put("TOTAL_KPI_SCORE", report.getKpiSection().getTotalKpiScoreLabel());
            parameters.put("TOTAL_APPRAISAL_SCORE", report.getAppraisalSection().getTotalAppraisalScoreLabel());
            
            // Final Ratings
            parameters.put("FINAL_SCORE", report.getFinalPerformance() != null ? report.getFinalPerformance().getFinalScoreLabel() : "");
            parameters.put("FINAL_RATING", report.getFinalPerformance() != null ? report.getFinalPerformance().getFinalRating() : "");
            parameters.put("PROMOTION_RECOMMENDATION", report.getFinalPerformance() != null ? report.getFinalPerformance().getPromotionRecommendation() : "");
            
            // Format KPI Table with Template Groups
            String kpiTableRows = "";
            if (report.getKpiSection().getTemplateGroups() != null && !report.getKpiSection().getTemplateGroups().isEmpty()) {
                kpiTableRows = formatKpiTableWithTemplateGroups(report.getKpiSection().getTemplateGroups());
            } else {
                kpiTableRows = formatKpiTableWithBoxes(report.getKpiSection().getKpiItems());
            }
            parameters.put("KPI_TABLE_ROWS", kpiTableRows);
            
            // Format Appraisal Table with Boxes for each comment
            parameters.put("APPRAISAL_TABLE_ROWS", formatAppraisalTableWithBoxes(report.getAppraisalSection().getAppraisalItems()));
            parameters.put("PIP_SUMMARY", formatPipSummary(report.getPipSummary()));
            parameters.put("FEEDBACK_SUMMARY", formatFeedbackSummary(report.getFeedbackSummary()));
            parameters.put("RATING_LEGEND", formatRatingLegend(report.getRatingLegend()));
            parameters.put("GENERATED_DATE", report.getGeneratedDateLabel() != null ? report.getGeneratedDateLabel() : LocalDateTime.now().format(DATETIME_FORMATTER));
            
            // 360 Feedback Summary
            Feedback360SummaryDTO f360 = report.getFeedback360Summary();
            if (f360 != null && f360.getProviderCount() != null && f360.getProviderCount() > 0) {
                parameters.put("HAS_360_FEEDBACK", true);
                parameters.put("F360_SUMMARY_TEXT", formatFeedback360Summary(f360));
            } else {
                parameters.put("HAS_360_FEEDBACK", false);
                parameters.put("F360_SUMMARY_TEXT", "No 360 feedback data available");
            }
            
            JasperPrint jasperPrint = JasperFillManager.fillReport(jasperReport, parameters, new JREmptyDataSource());
            byte[] pdfData = JasperExportManager.exportReportToPdf(jasperPrint);
            
            System.out.println("✅ PDF Report generated successfully!");
            return pdfData;
            
        } catch (Exception e) {
            throw new RuntimeException("Error generating PDF report: " + e.getMessage(), e);
        }
    }
    
    private String getDisplayValue(String value) {
        if (value == null || value.equals("N/A") || value.trim().isEmpty() || value.equals("null")) {
            return "";
        }
        return value;
    }
    
    /**
     * Format KPI Table with Template Groups - Clean box layout with Template Name on top
     */
    private String formatKpiTableWithTemplateGroups(List<KPITemplateGroupDTO> templateGroups) {
        if (templateGroups == null || templateGroups.isEmpty()) {
            return "No KPI data available";
        }
        
        StringBuilder sb = new StringBuilder();
        
        for (KPITemplateGroupDTO group : templateGroups) {
            // Box width 100 characters (fits 545px nicely)
            sb.append("┌────────────────────────────────────────────────────────────────────────────────────────────────┐\n");
            sb.append(String.format("│ %-94s │\n", "📊 " + group.getTemplateName()));
            sb.append("├───────────────┬────────────────┬──────────┬──────────┬──────────┬──────────┬──────────┬───────────┤\n");
            sb.append("│ KPI Name      │ Category       │ Unit     │ Target   │ Actual   │ Score%   │ Weight%  │ Weighted% │\n");
            sb.append("├───────────────┼────────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼───────────┤\n");
            
            for (KPIItemDTO kpi : group.getKpiItems()) {
                if (kpi.getActual() != null && kpi.getActual().compareTo(BigDecimal.ZERO) == 0) {
                    boolean hasNonZero = group.getKpiItems().stream()
                        .filter(item -> item.getKpiName().equals(kpi.getKpiName()))
                        .anyMatch(item -> item.getActual() != null && item.getActual().compareTo(BigDecimal.ZERO) > 0);
                    if (hasNonZero) continue;
                }
                
                sb.append(String.format("│ %-13s │ %-14s │ %-8s │ %8.2f │ %8.2f │ %8.2f │ %8.2f │ %9.2f │\n",
                    truncate(kpi.getKpiName(), 13),
                    truncate(kpi.getCategory(), 14),
                    truncate(kpi.getUnit() != null ? kpi.getUnit() : "N/A", 8),
                    kpi.getTarget() != null ? kpi.getTarget().doubleValue() : 0.0,
                    kpi.getActual() != null ? kpi.getActual().doubleValue() : 0.0,
                    kpi.getScorePercent() != null ? kpi.getScorePercent().doubleValue() : 0.0,
                    kpi.getWeightPercent() != null ? kpi.getWeightPercent().doubleValue() : 0.0,
                    kpi.getWeightedScore() != null ? kpi.getWeightedScore().doubleValue() : 0.0));
            }
            
            sb.append("└───────────────┴────────────────┴──────────┴──────────┴──────────┴──────────┴──────────┴───────────┘\n");
        }
        
        return sb.toString();
    }
    /**
     * Format KPI Table with Boxes (when no template groups)
     */
    private String formatKpiTableWithBoxes(List<KPIItemDTO> kpiItems) {
        if (kpiItems == null || kpiItems.isEmpty()) {
            return "No KPI data available";
        }
        
        Map<String, List<KPIItemDTO>> groupedByTemplate = kpiItems.stream()
                .filter(kpi -> kpi.getTemplateName() != null && !kpi.getTemplateName().isEmpty())
                .collect(Collectors.groupingBy(KPIItemDTO::getTemplateName, LinkedHashMap::new, Collectors.toList()));
        
        if (groupedByTemplate.isEmpty()) {
            groupedByTemplate.put("KPI Performance", kpiItems);
        }
        
        StringBuilder sb = new StringBuilder();
        
        for (Map.Entry<String, List<KPIItemDTO>> entry : groupedByTemplate.entrySet()) {
            String templateName = entry.getKey();
            List<KPIItemDTO> templateKpis = entry.getValue();
            
            // Top border
            sb.append("┌─────────────────────────────────────────────────────────────────────────────────────────────────┐\n");
            
            // Template Name Header
            sb.append(String.format("│ %-97s │\n", "📊 " + templateName));
            
            // Separator
            sb.append("├──────────────┬───────────────┬──────────┬──────────┬──────────┬──────────┬──────────┬───────────┤\n");
            
            // Column Headers
            sb.append("│ KPI Name     │ Category      │ Unit     │ Target   │ Actual   │ Score%   │ Weight%  │ Weighted% │\n");
            sb.append("├──────────────┼───────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼───────────┤\n");
            
            // KPI Items - Skip zero duplicates
            for (KPIItemDTO kpi : templateKpis) {
                if (kpi.getActual() != null && kpi.getActual().compareTo(BigDecimal.ZERO) == 0) {
                    boolean hasNonZero = templateKpis.stream()
                        .filter(item -> item.getKpiName().equals(kpi.getKpiName()))
                        .anyMatch(item -> item.getActual() != null && item.getActual().compareTo(BigDecimal.ZERO) > 0);
                    if (hasNonZero) {
                        continue;
                    }
                }
                
                sb.append(String.format("│ %-12s │ %-13s │ %-8s │ %8.2f │ %8.2f │ %8.2f │ %8.2f │ %9.2f │\n",
                    getSafeString(kpi.getKpiName(), 12),
                    getSafeString(kpi.getCategory(), 13),
                    getSafeString(kpi.getUnit() != null ? kpi.getUnit() : "N/A", 8),
                    kpi.getTarget() != null ? kpi.getTarget().doubleValue() : 0.0,
                    kpi.getActual() != null ? kpi.getActual().doubleValue() : 0.0,
                    kpi.getScorePercent() != null ? kpi.getScorePercent().doubleValue() : 0.0,
                    kpi.getWeightPercent() != null ? kpi.getWeightPercent().doubleValue() : 0.0,
                    kpi.getWeightedScore() != null ? kpi.getWeightedScore().doubleValue() : 0.0));
            }
            
            // Bottom border
            sb.append("└──────────────┴───────────────┴──────────┴──────────┴──────────┴──────────┴──────────┴───────────┘\n");
        }
        
        return sb.toString();
    }
    
    /**
     * Format Appraisal Table with Boxes - Each comment in its own box
     */
    private String formatAppraisalTableWithBoxes(List<AppraisalItemDTO> appraisalItems) {
        if (appraisalItems == null || appraisalItems.isEmpty()) {
            return "No appraisal data available";
        }
        
        StringBuilder sb = new StringBuilder();
        
        for (int i = 0; i < appraisalItems.size(); i++) {
            AppraisalItemDTO item = appraisalItems.get(i);
            
            // Top border
            sb.append("┌─────────────────────────────────────────────────────────────────────────────────────────────────┐\n");
            
            // Criteria/Manager Name Header
            sb.append(String.format("│ 📝 %-97s │\n", getSafeString(item.getCriteriaName(), 97)));
            sb.append("├─────────────────────────────────────────────────────────────────────────────────────────────────┤\n");
            
            // Comment content - wrapped to fit
            String comment = item.getManagerComment() != null ? item.getManagerComment() : "No comment available";
            List<String> wrappedLines = wrapTextForBox(comment, 97);
            
            for (String line : wrappedLines) {
                sb.append(String.format("│ %-97s │\n", line));
            }
            
            // Bottom border
            sb.append("└─────────────────────────────────────────────────────────────────────────────────────────────────┘\n");
            
            if (i < appraisalItems.size() - 1) {
                sb.append("\n");
            }
        }
        
        return sb.toString();
    }
    
    /**
     * Wrap text for box display
     */
    private List<String> wrapTextForBox(String text, int maxWidth) {
        List<String> lines = new ArrayList<>();
        if (text == null || text.isEmpty()) {
            lines.add("");
            return lines;
        }
        
        String[] words = text.split(" ");
        StringBuilder currentLine = new StringBuilder();
        
        for (String word : words) {
            if (currentLine.length() + word.length() + 1 <= maxWidth) {
                if (currentLine.length() > 0) {
                    currentLine.append(" ");
                }
                currentLine.append(word);
            } else {
                lines.add(currentLine.toString());
                currentLine = new StringBuilder(word);
            }
        }
        
        if (currentLine.length() > 0) {
            lines.add(currentLine.toString());
        }
        
        return lines;
    }
    
    /**
     * Helper method to get string with safe length
     */
    private String getSafeString(String value, int maxLength) {
        if (value == null) return "";
        if (value.length() > maxLength) {
            return value.substring(0, maxLength - 3) + "...";
        }
        return value;
    }
    
    /**
     * Legacy method - kept for backward compatibility
     */
    private String formatKpiTableGroupedByTemplate(List<KPIItemDTO> kpiItems) {
        return formatKpiTableWithBoxes(kpiItems);
    }
    
    /**
     * Legacy method - kept for backward compatibility
     */
    private String formatAppraisalTable(List<AppraisalItemDTO> appraisalItems) {
        return formatAppraisalTableWithBoxes(appraisalItems);
    }
    
    private BigDecimal calculateTemplateTotal(List<KPIItemDTO> kpis) {
        BigDecimal totalWeighted = BigDecimal.ZERO;
        BigDecimal totalWeight = BigDecimal.ZERO;
        for (KPIItemDTO kpi : kpis) {
            if (kpi.getWeightedScore() != null && kpi.getWeightPercent() != null) {
                totalWeighted = totalWeighted.add(kpi.getWeightedScore());
                totalWeight = totalWeight.add(kpi.getWeightPercent());
            }
        }
        if (totalWeight.compareTo(BigDecimal.ZERO) > 0) {
            return totalWeighted.multiply(BigDecimal.valueOf(100))
                    .divide(totalWeight, 2, RoundingMode.HALF_UP);
        }
        return BigDecimal.ZERO;
    }
    
    private String formatPipSummary(PIPSummaryDTO pip) {
        if (pip == null || !pip.getHasActivePIP()) {
            return "No active Performance Improvement Plan (PIP)";
        }
        
        StringBuilder sb = new StringBuilder();
        sb.append("┌─────────────────────────────────────────────────────────────────────────────────────────────────┐\n");
        sb.append("│ ⚠️ PERFORMANCE IMPROVEMENT PLAN (PIP)                                                          │\n");
        sb.append("├─────────────────────────────────────────────────────────────────────────────────────────────────┤\n");
        sb.append(String.format("│ %-15s : %-79s │\n", "Title", getDisplayValue(pip.getPipTitle())));
        sb.append(String.format("│ %-15s : %-79s │\n", "Status", getDisplayValue(pip.getPipStatus())));
        sb.append(String.format("│ %-15s : %-79s │\n", "Period", pip.getPipStartDate() + " to " + pip.getPipEndDate()));
        sb.append(String.format("│ %-15s : %-79s │\n", "Summary", getSafeString(getDisplayValue(pip.getSummaryText()), 79)));
        sb.append("└─────────────────────────────────────────────────────────────────────────────────────────────────┘\n");
        
        return sb.toString();
    }
    
    private String formatFeedback360Summary(Feedback360SummaryDTO f360) {
        if (f360 == null || f360.getProviderCount() == null || f360.getProviderCount() == 0) {
            return "No 360 feedback data available";
        }
        
        StringBuilder sb = new StringBuilder();
        sb.append("┌─────────────────────────────────────────────────────────────────────────────────────────────────┐\n");
        sb.append("│ 🔄 360 FEEDBACK SUMMARY                                                                         │\n");
        sb.append("├─────────────────────────────────────────────────────────────────────────────────────────────────┤\n");
        sb.append(String.format("│ %-15s : %-79s │\n", "Average Rating", getDisplayValue(f360.getAverageRating() + " / 5")));
        sb.append(String.format("│ %-15s : %-79s │\n", "Average Score", getDisplayValue(f360.getAverageScore() + " %")));
        sb.append(String.format("│ %-15s : %-79s │\n", "Providers", String.valueOf(f360.getProviderCount())));
        sb.append(String.format("│ %-15s : %-79s │\n", "Summary", getSafeString(getDisplayValue(f360.getSummaryText()), 79)));
        sb.append("└─────────────────────────────────────────────────────────────────────────────────────────────────┘\n");
        
        return sb.toString();
    }
    
    private String formatFeedbackSummary(FeedbackSummaryDTO feedback) {
        if (feedback == null || feedback.getTotalFeedbacksReceived() == 0) {
            return "";
        }
        
        StringBuilder sb = new StringBuilder();
        sb.append("\n");
        sb.append("┌─────────────────────────────────────────────────────────────────────────────────────────────────┐\n");
        sb.append("│ 💬 CONTINUOUS FEEDBACK SUMMARY                                                                 │\n");
        sb.append("├─────────────────────────────────────────────────────────────────────────────────────────────────┤\n");
        sb.append(String.format("│ %-20s : %-75s │\n", "Total Feedback", feedback.getTotalFeedbacksReceived()));
        sb.append(String.format("│ %-20s : %-75s │\n", "Description", getSafeString(getDisplayValue(feedback.getSummaryText()), 75)));
        
        if (feedback.getRecentFeedbacks() != null && !feedback.getRecentFeedbacks().isEmpty()) {
            sb.append("├─────────────────────────────────────────────────────────────────────────────────────────────────┤\n");
            sb.append("│ Recent Feedbacks:                                                                              │\n");
            for (String fb : feedback.getRecentFeedbacks()) {
                sb.append(String.format("│   • %-93s │\n", getSafeString(getDisplayValue(fb), 93)));
            }
        }
        sb.append("└─────────────────────────────────────────────────────────────────────────────────────────────────┘\n");
        
        return sb.toString();
    }
    
    private String formatRatingLegend(String legend) {
        if (legend == null || legend.isEmpty()) {
            return "";
        }
        return legend;
    }
    
    private String truncate(String str, int maxLength) {
        if (str == null) return "";
        if (str.length() <= maxLength) return str;
        return str.substring(0, maxLength - 3) + "...";
    }
    
    // ==================== ADMIN REPORT METHODS ====================
    
    public byte[] generateAdminReportPdf(AdminReportTableResponseDTO tableData) {
        try {
            System.out.println("=== ADMIN REPORT PDF GENERATION START ===");
            System.out.println("Total rows: " + tableData.getTotalRecords());
            
            ClassPathResource resource = new ClassPathResource(ADMIN_REPORT_TEMPLATE);
            if (!resource.exists()) {
                return generateSimpleAdminReportPdf(tableData);
            }
            
            JasperReport jasperReport = JasperCompileManager.compileReport(resource.getInputStream());
            Map<String, Object> parameters = new HashMap<>();
            
            parameters.put("GENERATED_DATE", LocalDateTime.now().format(DATETIME_FORMATTER));
            parameters.put("TOTAL_RECORDS", String.valueOf(tableData.getTotalRecords()));
            
            List<AdminReportRowDTO> rows = tableData.getRows();
            
            List<Map<String, Object>> mappedRows = new ArrayList<>();
            for (AdminReportRowDTO row : rows) {
                Map<String, Object> map = new HashMap<>();
                map.put("employeeId", row.getEmployeeId());
                map.put("employeeName", getDisplayValue(row.getStaffName())); 
                map.put("department", getDisplayValue(row.getDepartment()));
                map.put("position", getDisplayValue(row.getPosition()));
                map.put("kpiScore", row.getKpiScore() != null ? row.getKpiScore() : BigDecimal.ZERO);
                map.put("appraisalScore", row.getAppraisalScore() != null ? row.getAppraisalScore() : BigDecimal.ZERO);
                map.put("feedback360Score", row.getFeedback360Score() != null ? row.getFeedback360Score() : BigDecimal.ZERO);
                map.put("pipDisplay", row.getPipDisplay() != null ? row.getPipDisplay() : "-");
                
                BigDecimal avg = BigDecimal.ZERO;
                int count = 0;
                if (row.getKpiScore() != null) { avg = avg.add(row.getKpiScore()); count++; }
                if (row.getAppraisalScore() != null) { avg = avg.add(row.getAppraisalScore()); count++; }
                if (row.getFeedback360Score() != null) { avg = avg.add(row.getFeedback360Score()); count++; }
                if (count > 0) {
                    map.put("avgScore", avg.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP));
                } else {
                    map.put("avgScore", BigDecimal.ZERO);
                }
                
                mappedRows.add(map);
            }
            
            JRDataSource dataSource = new JRBeanCollectionDataSource(mappedRows);
            JasperPrint jasperPrint = JasperFillManager.fillReport(jasperReport, parameters, dataSource);
            return JasperExportManager.exportReportToPdf(jasperPrint);
            
        } catch (Exception e) {
            System.out.println("⚠️ Using fallback text PDF generation: " + e.getMessage());
            return generateSimpleAdminReportPdf(tableData);
        }
    }
    
    private byte[] generateSimpleAdminReportPdf(AdminReportTableResponseDTO tableData) {
        StringBuilder content = new StringBuilder();
        content.append("PERFORMANCE SUMMARY REPORT\n");
        content.append("==========================\n\n");
        content.append("ACE Data Systems Ltd. - Performance Management System\n");
        content.append("Generated: ").append(LocalDateTime.now().format(DATETIME_FORMATTER)).append("\n");
        content.append("Total Records: ").append(tableData.getTotalRecords()).append("\n\n");
        
        content.append(String.format("%-12s %-22s %-16s %-16s %8s %12s %10s %12s %13s\n",
                "Employee ID", "Employee Name", "Department", "Position", "KPI %", "Appraisal %", "360 %", "PIP Status", "Avg Score %"));
        content.append("------------------------------------------------------------------------------------------------------------------------\n");
        
        for (AdminReportRowDTO row : tableData.getRows()) {
            BigDecimal avg = BigDecimal.ZERO;
            int count = 0;
            if (row.getKpiScore() != null) { avg = avg.add(row.getKpiScore()); count++; }
            if (row.getAppraisalScore() != null) { avg = avg.add(row.getAppraisalScore()); count++; }
            if (row.getFeedback360Score() != null) { avg = avg.add(row.getFeedback360Score()); count++; }
            BigDecimal finalAvg = count > 0 ? avg.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP) : BigDecimal.ZERO;

            content.append(String.format("%-12d %-22s %-16s %-16s %8.2f %12.2f %10.2f %-12s %13.2f\n",
                    row.getEmployeeId(),
                    truncate(getDisplayValue(row.getStaffName()), 20),
                    truncate(getDisplayValue(row.getDepartment()), 14),
                    truncate(getDisplayValue(row.getPosition()), 14),
                    row.getKpiScore() != null ? row.getKpiScore().doubleValue() : 0.0,
                    row.getAppraisalScore() != null ? row.getAppraisalScore().doubleValue() : 0.0,
                    row.getFeedback360Score() != null ? row.getFeedback360Score().doubleValue() : 0.0,
                    truncate(row.getPipDisplay() != null ? row.getPipDisplay() : "-", 10),
                    finalAvg.doubleValue()));
        }
        
        content.append("\n\nConfidential - ACE Data Systems Ltd.");
        return content.toString().getBytes();
    }
}