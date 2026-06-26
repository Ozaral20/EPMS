package com.spring.utils;

import com.spring.dto.*;
import net.sf.jasperreports.engine.*;
import net.sf.jasperreports.engine.data.JRBeanCollectionDataSource;
import net.sf.jasperreports.engine.fonts.FontUtil;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Component
public class HighLowPerformerPdfUtil {

    private static final String REPORT_TEMPLATE = "reports/high_low_performer_report.jrxml";
    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("MM/dd/yyyy HH:mm:ss");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("MM/dd/yyyy");

    /**
     * Generate PDF report for High Low Performer Report
     * 
     * @param report HighLowPerformerReportDTO containing all report data
     * @return byte array of PDF
     */
    public byte[] generateHighLowPerformerReportPdf(HighLowPerformerReportDTO report) {
        try {
            System.out.println("=== HIGH LOW PERFORMER PDF GENERATION START ===");
            
            // Check if template exists
            ClassPathResource resource = new ClassPathResource(REPORT_TEMPLATE);
            if (!resource.exists()) {
                System.out.println("Template not found, using fallback text PDF generation");
                return generateSimpleTextPdf(report);
            }
            
            // Compile report
            JasperReport jasperReport = JasperCompileManager.compileReport(resource.getInputStream());
            
            // Prepare parameters
            Map<String, Object> parameters = new HashMap<>();
            parameters.put("REPORT_TITLE", report.getReportTitle());
            parameters.put("CYCLE_NAME", getDisplayValue(report.getCycleName()));
            parameters.put("CYCLE_PERIOD", getDisplayValue(report.getCyclePeriod()));
            parameters.put("GENERATED_DATE", report.getGeneratedDateLabel() != null ? 
                    report.getGeneratedDateLabel() : LocalDateTime.now().format(DATETIME_FORMATTER));
            parameters.put("TOTAL_EMPLOYEES", String.valueOf(report.getTotalEmployeesInCycle()));
            parameters.put("HIGH_PERFORMER_COUNT", String.valueOf(report.getHighPerformerCount()));
            parameters.put("HIGH_PERFORMER_PERCENTAGE", formatPercentage(report.getHighPerformerPercentage()));
            parameters.put("LOW_PERFORMER_COUNT", String.valueOf(report.getLowPerformerCount()));
            parameters.put("LOW_PERFORMER_PERCENTAGE", formatPercentage(report.getLowPerformerPercentage()));
            
            // High Performers Data
            List<Map<String, Object>> highPerformerData = convertHighPerformersToMap(report.getHighPerformers());
            parameters.put("HIGH_PERFORMERS_DATASOURCE", new JRBeanCollectionDataSource(highPerformerData));
            parameters.put("HAS_HIGH_PERFORMERS", report.hasHighPerformers());
            parameters.put("HIGH_PERFORMERS_SIZE", report.getHighPerformers().size());
            
            // Low Performers Data
            List<Map<String, Object>> lowPerformerData = convertLowPerformersToMap(report.getLowPerformers());
            parameters.put("LOW_PERFORMERS_DATASOURCE", new JRBeanCollectionDataSource(lowPerformerData));
            parameters.put("HAS_LOW_PERFORMERS", report.hasLowPerformers());
            parameters.put("LOW_PERFORMERS_SIZE", report.getLowPerformers().size());
            
            // Rating Scale Definition
            List<Map<String, Object>> ratingScaleData = convertRatingScaleToMap(report.getRatingScaleDefinition());
            parameters.put("RATING_SCALE_DATASOURCE", new JRBeanCollectionDataSource(ratingScaleData));
            parameters.put("HAS_RATING_SCALE", report.hasRatingScaleDefinition());
            
            // Fill report
            JasperPrint jasperPrint = JasperFillManager.fillReport(jasperReport, parameters, new JREmptyDataSource());
            
            // Export to PDF
            byte[] pdfData = JasperExportManager.exportReportToPdf(jasperPrint);
            
            System.out.println("✅ High Low Performer PDF Report generated successfully!");
            return pdfData;
            
        } catch (Exception e) {
            System.out.println("⚠️ Error generating PDF with template: " + e.getMessage());
            return generateSimpleTextPdf(report);
        }
    }
    
    /**
     * Convert High Performers list to Map list for JasperReports
     */
    private List<Map<String, Object>> convertHighPerformersToMap(List<HighPerformerRowDTO> performers) {
        if (performers == null || performers.isEmpty()) {
            return new ArrayList<>();
        }
        
        return performers.stream().map(p -> {
            Map<String, Object> map = new HashMap<>();
            map.put("staffName", getDisplayValue(p.getStaffName()));
            map.put("staffNo", getDisplayValue(p.getStaffNo()));
            map.put("position", getDisplayValue(p.getPosition()));
            map.put("positionLevel", getDisplayValue(p.getPositionLevel()));
            map.put("department", getDisplayValue(p.getDepartment()));
            map.put("managerName", getDisplayValue(p.getManagerName()));
            map.put("avgScore", p.getAvgScore() != null ? p.getAvgScore().doubleValue() : 0.0);
            map.put("avgScoreDisplay", p.getAvgScoreDisplay());
            map.put("ratingLabel", getDisplayValue(p.getRatingLabel()));
            map.put("promotionRecommendation", getDisplayValue(p.getPromotionRecommendation()));
            return map;
        }).collect(Collectors.toList());
    }
    
    /**
     * Convert Low Performers list to Map list for JasperReports
     */
    private List<Map<String, Object>> convertLowPerformersToMap(List<LowPerformerRowDTO> performers) {
        if (performers == null || performers.isEmpty()) {
            return new ArrayList<>();
        }
        
        return performers.stream().map(p -> {
            Map<String, Object> map = new HashMap<>();
            map.put("staffName", getDisplayValue(p.getStaffName()));
            map.put("staffNo", getDisplayValue(p.getStaffNo()));
            map.put("position", getDisplayValue(p.getPosition()));
            map.put("positionLevel", getDisplayValue(p.getPositionLevel()));
            map.put("department", getDisplayValue(p.getDepartment()));
            map.put("managerName", getDisplayValue(p.getManagerName()));
            map.put("avgScore", p.getAvgScore() != null ? p.getAvgScore().doubleValue() : 0.0);
            map.put("avgScoreDisplay", p.getAvgScoreDisplay());
            map.put("ratingLabel", getDisplayValue(p.getRatingLabel()));
            map.put("promotionRecommendation", getDisplayValue(p.getPromotionRecommendation()));
            return map;
        }).collect(Collectors.toList());
    }
    
    /**
     * Convert Rating Scale Definition to Map list for JasperReports
     */
    private List<Map<String, Object>> convertRatingScaleToMap(RatingScaleDefinitionDTO ratingScale) {
        if (ratingScale == null || ratingScale.getRanges() == null || ratingScale.getRanges().isEmpty()) {
            return new ArrayList<>();
        }
        
        return ratingScale.getRanges().stream().map(range -> {
            Map<String, Object> map = new HashMap<>();
            map.put("ratingLabel", getDisplayValue(range.getLabel()));
            map.put("scoreRange", range.getRangeDisplay());
            map.put("promotionRecommendation", getDisplayValue(range.getPromotion()));
            return map;
        }).collect(Collectors.toList());
    }
    
    /**
     * Format percentage for display
     */
    private String formatPercentage(BigDecimal percentage) {
        if (percentage == null) {
            return "0%";
        }
        return percentage + "%";
    }
    
    /**
     * Get display value (handle null and N/A)
     */
    private String getDisplayValue(String value) {
        if (value == null || value.equals("N/A") || value.trim().isEmpty() || value.equals("null")) {
            return "";
        }
        return value;
    }
    
    /**
     * Fallback simple text PDF generation when JRXML template is not available
     */
    private byte[] generateSimpleTextPdf(HighLowPerformerReportDTO report) {
        StringBuilder content = new StringBuilder();
        
        content.append("=".repeat(80)).append("\n");
        content.append(String.format("%58s\n", report.getReportTitle()));
        content.append("=".repeat(80)).append("\n\n");
        
        content.append("Appraisal Cycle: ").append(report.getCycleName()).append("\n");
        content.append("Period: ").append(report.getCyclePeriod()).append("\n");
        content.append("Generated Date: ").append(report.getGeneratedDateLabel()).append("\n");
        content.append("Total Employees: ").append(report.getTotalEmployeesInCycle()).append("\n");
        content.append("High Performers: ").append(report.getHighPerformerCount())
               .append(" (").append(formatPercentage(report.getHighPerformerPercentage())).append(")\n");
        content.append("Low Performers: ").append(report.getLowPerformerCount())
               .append(" (").append(formatPercentage(report.getLowPerformerPercentage())).append(")\n\n");
        
        // High Performers
        content.append("-".repeat(80)).append("\n");
        content.append("🟢 HIGH PERFORMERS (Rating 5 & 4)\n");
        content.append("-".repeat(80)).append("\n");
        
        if (report.hasHighPerformers()) {
            content.append(String.format("%-25s %-12s %-20s %-8s %-15s %-15s %-10s %-12s %-15s\n",
                    "Staff Name", "Staff No", "Position", "Level", "Department", "Manager", "Avg Score", "Rating", "Promotion"));
            content.append("-".repeat(80)).append("\n");
            
            for (HighPerformerRowDTO p : report.getHighPerformers()) {
                content.append(String.format("%-25s %-12s %-20s %-8s %-15s %-15s %-10s %-12s %-15s\n",
                        truncate(getDisplayValue(p.getStaffName()), 23),
                        truncate(getDisplayValue(p.getStaffNo()), 10),
                        truncate(getDisplayValue(p.getPosition()), 18),
                        truncate(getDisplayValue(p.getPositionLevel()), 6),
                        truncate(getDisplayValue(p.getDepartment()), 13),
                        truncate(getDisplayValue(p.getManagerName()), 13),
                        p.getAvgScoreDisplay(),
                        getDisplayValue(p.getRatingLabel()),
                        truncate(getDisplayValue(p.getPromotionRecommendation()), 13)));
            }
        } else {
            content.append("No High Performers found for this cycle.\n");
        }
        
        content.append("\n");
        
        // Low Performers
        content.append("-".repeat(80)).append("\n");
        content.append("🔴 LOW PERFORMERS (Rating 2 & 1)\n");
        content.append("-".repeat(80)).append("\n");
        
        if (report.hasLowPerformers()) {
            content.append(String.format("%-25s %-12s %-20s %-8s %-15s %-15s %-10s %-12s %-15s\n",
                    "Staff Name", "Staff No", "Position", "Level", "Department", "Manager", "Avg Score", "Rating", "Promotion"));
            content.append("-".repeat(80)).append("\n");
            
            for (LowPerformerRowDTO p : report.getLowPerformers()) {
                content.append(String.format("%-25s %-12s %-20s %-8s %-15s %-15s %-10s %-12s %-15s\n",
                        truncate(getDisplayValue(p.getStaffName()), 23),
                        truncate(getDisplayValue(p.getStaffNo()), 10),
                        truncate(getDisplayValue(p.getPosition()), 18),
                        truncate(getDisplayValue(p.getPositionLevel()), 6),
                        truncate(getDisplayValue(p.getDepartment()), 13),
                        truncate(getDisplayValue(p.getManagerName()), 13),
                        p.getAvgScoreDisplay(),
                        getDisplayValue(p.getRatingLabel()),
                        truncate(getDisplayValue(p.getPromotionRecommendation()), 13)));
            }
        } else {
            content.append("No Low Performers found for this cycle.\n");
        }
        
        content.append("\n");
        
        // Rating Scale Definition
        if (report.hasRatingScaleDefinition()) {
            content.append("-".repeat(80)).append("\n");
            content.append("📊 RATING SCALE DEFINITION\n");
            content.append("-".repeat(80)).append("\n");
            content.append(String.format("%-25s %-15s %-30s\n", "Rating Level", "Score Range", "Promotion Recommendation"));
            content.append("-".repeat(80)).append("\n");
            
            for (RatingRangeDTO range : report.getRatingScaleDefinition().getRanges()) {
                content.append(String.format("%-25s %-15s %-30s\n",
                        getDisplayValue(range.getLabel()),
                        range.getRangeDisplay(),
                        getDisplayValue(range.getPromotion())));
            }
        }
        
        content.append("\n");
        content.append("=".repeat(80)).append("\n");
        content.append("Confidential - ACE Data Systems Ltd.\n");
        content.append("=".repeat(80)).append("\n");
        
        return content.toString().getBytes();
    }
    
    /**
     * Truncate string to max length
     */
    private String truncate(String str, int maxLength) {
        if (str == null || str.isEmpty()) {
            return "";
        }
        if (str.length() <= maxLength) {
            return str;
        }
        return str.substring(0, maxLength - 3) + "...";
    }
}