package com.spring.utils;

import com.spring.dto.AdminReportRowDTO;
import com.spring.dto.AdminReportTableResponseDTO;
import com.spring.dto.EmployeePerformanceReportDTO;
import com.spring.dto.Feedback360SummaryDTO;
import com.spring.dto.KPIItemDTO;
import com.spring.dto.AppraisalItemDTO;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.ss.util.RegionUtil;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Component;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;
import org.apache.poi.xssf.usermodel.XSSFCellStyle;
import org.apache.poi.xssf.usermodel.XSSFColor;

@Component
public class ExcelReportUtil {

    // Date Format: MM/dd/yyyy
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("MM/dd/yyyy");
    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("MM/dd/yyyy HH:mm:ss");

    // ==================== STYLE METHODS ====================
    
    // Deep Ocean Blue (#044F76) Custom Color ဖန်တီးရန် Helper Method
    private XSSFColor getDeepOceanBlueColor() {
        return new XSSFColor(new java.awt.Color(4, 79, 118), null); // Hex: #044F76
    }
    
    private CellStyle getTitleStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 16);
        font.setColor(IndexedColors.WHITE.getIndex());
        style.setFont(font);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        xssfStyle.setFillForegroundColor(getDeepOceanBlueColor());
        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.MEDIUM);
        return style;
    }
    
    private CellStyle getSectionHeaderStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 11);
        font.setColor(IndexedColors.WHITE.getIndex());
        style.setFont(font);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        xssfStyle.setFillForegroundColor(getDeepOceanBlueColor());
        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        
        style.setAlignment(HorizontalAlignment.LEFT);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.THIN);
        return style;
    }
    
    private CellStyle getTableHeaderStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 10);
        style.setFont(font);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        xssfStyle.setFillForegroundColor(new XSSFColor(new java.awt.Color(220, 235, 245), null));
        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.THIN);
        return style;
    }
    
    private CellStyle getLabelStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 10);
        style.setFont(font);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        xssfStyle.setFillForegroundColor(new XSSFColor(new java.awt.Color(230, 230, 230), null));
        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        
        setAllBorders(style, BorderStyle.THIN);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        return style;
    }
    
    private CellStyle getDataStyle(Workbook workbook, boolean isEven) {
        CellStyle style = workbook.createCellStyle();
        setAllBorders(style, BorderStyle.THIN);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setAlignment(HorizontalAlignment.LEFT);
        if (isEven) {
            style.setFillForegroundColor(IndexedColors.WHITE.getIndex());
        } else {
            XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
            xssfStyle.setFillForegroundColor(new XSSFColor(new java.awt.Color(245, 245, 245), null));
        }
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        return style;
    }
    
    private CellStyle getNumberStyle(Workbook workbook, boolean isEven) {
        CellStyle style = workbook.createCellStyle();
        setAllBorders(style, BorderStyle.THIN);
        style.setAlignment(HorizontalAlignment.RIGHT);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        if (isEven) {
            style.setFillForegroundColor(IndexedColors.WHITE.getIndex());
        } else {
            XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
            xssfStyle.setFillForegroundColor(new XSSFColor(new java.awt.Color(245, 245, 245), null));
        }
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        return style;
    }
    
    private CellStyle getTotalStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        setAllBorders(style, BorderStyle.THIN);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setAlignment(HorizontalAlignment.RIGHT);
        return style;
    }
    
    private CellStyle getAdminHeaderStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 12);
        font.setColor(IndexedColors.WHITE.getIndex());
        style.setFont(font);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        xssfStyle.setFillForegroundColor(getDeepOceanBlueColor());
        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.THIN);
        return style;
    }

    private void setAllBorders(CellStyle style, BorderStyle borderStyle) {
        style.setBorderTop(borderStyle);
        style.setBorderBottom(borderStyle);
        style.setBorderLeft(borderStyle);
        style.setBorderRight(borderStyle);
    }
    
    // ==================== ADMIN REPORT EXCEL ====================
    
    public byte[] generateAdminReportExcel(AdminReportTableResponseDTO tableData) {
        Workbook workbook = new XSSFWorkbook();
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        
        try {
            CellStyle titleStyle = getTitleStyle(workbook);
            CellStyle adminHeaderStyle = getAdminHeaderStyle(workbook);
            CellStyle tableHeaderStyle = getTableHeaderStyle(workbook);
            CellStyle dataStyleEven = getDataStyle(workbook, true);
            CellStyle dataStyleOdd = getDataStyle(workbook, false);
            CellStyle numberStyleEven = getNumberStyle(workbook, true);
            CellStyle numberStyleOdd = getNumberStyle(workbook, false);
            
            Sheet sheet = workbook.createSheet("Admin Performance Report");
            sheet.setDisplayGridlines(true);
            
            int rowNum = 0;
            int maxCols = 9;
            
            // Title
            Row titleRow = sheet.createRow(rowNum++);
            titleRow.setHeightInPoints(40);
            Cell titleCell = titleRow.createCell(0);
            titleCell.setCellValue("ADMIN PERFORMANCE REPORT");
            titleCell.setCellStyle(titleStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(0, 0, 0, maxCols - 1), titleStyle);
            
            rowNum++; // empty row
            
            // Generation info
            Row dateRow = sheet.createRow(rowNum++);
            addCellWithStyle(dateRow, 0, "Generated Date:", getLabelStyle(workbook));
            addCellWithStyle(dateRow, 1, LocalDateTime.now().format(DATETIME_FORMATTER), dataStyleEven);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 1, maxCols - 1), dataStyleEven);
            
            Row totalRow = sheet.createRow(rowNum++);
            addCellWithStyle(totalRow, 0, "Total Records:", getLabelStyle(workbook));
            addCellWithStyle(totalRow, 1, String.valueOf(tableData.getTotalRecords()), dataStyleOdd);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 1, maxCols - 1), dataStyleOdd);
            
            rowNum++; // empty row
            
            // Table Header
            Row headerRow = sheet.createRow(rowNum++);
            headerRow.setHeightInPoints(22);
            String[] headers = {"Employee ID", "Staff Name", "Department", "Position", "KPI %", "Appraisal %", "360 %", "PIP", "Avg Score %"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(tableHeaderStyle);
            }
            
            // Table Data
            boolean isEven = true;
            for (AdminReportRowDTO row : tableData.getRows()) {
                Row dataRow = sheet.createRow(rowNum++);
                dataRow.setHeightInPoints(18);
                CellStyle currentDataStyle = isEven ? dataStyleEven : dataStyleOdd;
                CellStyle currentNumStyle = isEven ? numberStyleEven : numberStyleOdd;
                
                addCellWithStyle(dataRow, 0, String.valueOf(row.getEmployeeId()), currentDataStyle);
                addCellWithStyle(dataRow, 1, getDisplayValue(row.getStaffName()), currentDataStyle);
                addCellWithStyle(dataRow, 2, getDisplayValue(row.getDepartment()), currentDataStyle);
                addCellWithStyle(dataRow, 3, getDisplayValue(row.getPosition()), currentDataStyle);
                addNumericCellWithStyle(dataRow, 4, row.getKpiScore(), currentNumStyle);
                addNumericCellWithStyle(dataRow, 5, row.getAppraisalScore(), currentNumStyle);
                addNumericCellWithStyle(dataRow, 6, row.getFeedback360Score(), currentNumStyle);
                addCellWithStyle(dataRow, 7, row.getPipDisplay() != null ? row.getPipDisplay() : "-", currentDataStyle);
                addNumericCellWithStyle(dataRow, 8, row.getAvgScore(), currentNumStyle);
                
                isEven = !isEven;
            }
            
            rowNum++; // empty row
            
            // Footer
            Row footerRow = sheet.createRow(rowNum++);
            Cell footerCell = footerRow.createCell(0);
            footerCell.setCellValue("Report Generated by ACE Data Systems Ltd. - Employee Performance Management System");
            footerCell.setCellStyle(dataStyleEven);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), dataStyleEven);
            
            // Auto-size columns
            for (int i = 0; i < maxCols; i++) {
                sheet.autoSizeColumn(i);
                int currentWidth = sheet.getColumnWidth(i);
                sheet.setColumnWidth(i, Math.max(currentWidth + 1200, 4000));
            }
            
            workbook.write(outputStream);
            return outputStream.toByteArray();
            
        } catch (Exception e) {
            throw new RuntimeException("Error generating Admin Excel report: " + e.getMessage(), e);
        } finally {
            try {
                workbook.close();
                outputStream.close();
            } catch (Exception e) {
                // ignore
            }
        }
    }
    
    // ==================== MAIN METHOD ====================
    
    public byte[] generatePerformanceReportExcel(EmployeePerformanceReportDTO report) {
        Workbook workbook = new XSSFWorkbook();
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        
        try {
            CellStyle titleStyle = getTitleStyle(workbook);
            CellStyle sectionHeaderStyle = getSectionHeaderStyle(workbook);
            CellStyle tableHeaderStyle = getTableHeaderStyle(workbook);
            CellStyle labelStyle = getLabelStyle(workbook);
            CellStyle totalStyle = getTotalStyle(workbook);
            
            Sheet summarySheet = workbook.createSheet("Performance Summary");
            summarySheet.setDisplayGridlines(true);
            
            createSummarySheet(summarySheet, workbook, report, titleStyle, sectionHeaderStyle, tableHeaderStyle, 
                               labelStyle, totalStyle);
            
            workbook.write(outputStream);
            return outputStream.toByteArray();
            
        } catch (Exception e) {
            throw new RuntimeException("Error generating Excel report: " + e.getMessage(), e);
        } finally {
            try {
                workbook.close();
                outputStream.close();
            } catch (Exception e) {
                // ignore
            }
        }
    }
    
    // ==================== SUMMARY SHEET ====================
    
    private void createSummarySheet(Sheet sheet, Workbook workbook, EmployeePerformanceReportDTO report,
                                     CellStyle titleStyle, CellStyle sectionHeaderStyle, CellStyle tableHeaderStyle,
                                     CellStyle labelStyle, CellStyle totalStyle) {
        int rowNum = 0;
        int maxCols = 8;
        
        CellStyle dataStyleEven = getDataStyle(workbook, true);
        CellStyle dataStyleOdd = getDataStyle(workbook, false);
        CellStyle numStyleEven = getNumberStyle(workbook, true);
        CellStyle numStyleOdd = getNumberStyle(workbook, false);
        
        java.util.function.Function<String, String> displayValue = (val) -> (val == null || val.equals("N/A") || val.trim().isEmpty()) ? "" : val;
        
        // Title
        Row titleRow = sheet.createRow(rowNum++);
        titleRow.setHeightInPoints(40);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("EMPLOYEE PERFORMANCE SUMMARY REPORT");
        titleCell.setCellStyle(titleStyle);
        addMergedRegionWithBorders(sheet, new CellRangeAddress(0, 0, 0, maxCols - 1), titleStyle);
        
        rowNum++; // empty row
        
        // Employee Information - Removed Manager and Appraisal Period
        Row empHeaderRow = sheet.createRow(rowNum++);
        empHeaderRow.setHeightInPoints(24);
        Cell empHeaderCell = empHeaderRow.createCell(0);
        empHeaderCell.setCellValue("  EMPLOYEE INFORMATION");
        empHeaderCell.setCellStyle(sectionHeaderStyle);
        addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), sectionHeaderStyle);
        
        addDataRowWithBorder(sheet, rowNum++, "Employee Name:", displayValue.apply(report.getEmployeeInfo().getStaffName()), labelStyle, dataStyleEven, maxCols);
        addDataRowWithBorder(sheet, rowNum++, "Staff No:", displayValue.apply(report.getEmployeeInfo().getStaffNo()), labelStyle, dataStyleOdd, maxCols);
        addDataRowWithBorder(sheet, rowNum++, "Employee ID:", String.valueOf(report.getEmployeeInfo().getEmployeeId()), labelStyle, dataStyleEven, maxCols);
        addDataRowWithBorder(sheet, rowNum++, "Position:", displayValue.apply(report.getEmployeeInfo().getPosition()), labelStyle, dataStyleOdd, maxCols);
        addDataRowWithBorder(sheet, rowNum++, "Department:", displayValue.apply(report.getEmployeeInfo().getDepartment()), labelStyle, dataStyleEven, maxCols);
        
        rowNum++; // empty row
        
        // ==================== KPI SECTION - GROUP BY TEMPLATE ====================
     // ==================== KPI SECTION - GROUP BY TEMPLATE ====================
        boolean hasKpiData = report.getKpiSection() != null && 
                             report.getKpiSection().getKpiItems() != null && 
                             !report.getKpiSection().getKpiItems().isEmpty();

        if (hasKpiData) {
            // Group KPI items by templateName
            Map<String, List<KPIItemDTO>> groupedByTemplate = report.getKpiSection().getKpiItems()
                    .stream()
                    .filter(kpi -> kpi.getTemplateName() != null && !kpi.getTemplateName().isEmpty())
                    .collect(Collectors.groupingBy(KPIItemDTO::getTemplateName, LinkedHashMap::new, Collectors.toList()));
            
            if (groupedByTemplate.isEmpty()) {
                groupedByTemplate.put("KPI Performance", report.getKpiSection().getKpiItems());
            }
            
            // Section header
            Row kpiHeaderRow = sheet.createRow(rowNum++);
            kpiHeaderRow.setHeightInPoints(24);
            Cell kpiHeaderCell = kpiHeaderRow.createCell(0);
            kpiHeaderCell.setCellValue("  KPI PERFORMANCE SUMMARY");
            kpiHeaderCell.setCellStyle(sectionHeaderStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), sectionHeaderStyle);
            
            // Draw each template as a separate card with its own headers
            boolean isFirstTemplate = true;
            for (Map.Entry<String, List<KPIItemDTO>> entry : groupedByTemplate.entrySet()) {
                String templateName = entry.getKey();
                List<KPIItemDTO> templateKpis = entry.getValue();
                
                // Add empty row between templates (except before first template)
                if (!isFirstTemplate) {
                    rowNum++; // empty row between templates
                }
                isFirstTemplate = false;
                
                // Template name row
                Row templateNameRow = sheet.createRow(rowNum++);
                templateNameRow.setHeightInPoints(18);
                Cell templateNameCell = templateNameRow.createCell(0);
                templateNameCell.setCellValue("Template: " + templateName);
                templateNameCell.setCellStyle(getLabelStyle(workbook));
                addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), getLabelStyle(workbook));
                
                // Column headers for this template
                Row headerRow = sheet.createRow(rowNum++);
                headerRow.setHeightInPoints(20);
                String[] headers = {"KPI Name", "Category", "Unit", "Target", "Actual", "Score (%)", "Weight (%)", "Weighted Score"};
                for (int i = 0; i < headers.length; i++) {
                    Cell cell = headerRow.createCell(i);
                    cell.setCellValue(headers[i]);
                    cell.setCellStyle(tableHeaderStyle);
                }
                
                // Data rows for this template
                boolean isEven = true;
                for (KPIItemDTO kpi : templateKpis) {
                    Row row = sheet.createRow(rowNum++);
                    row.setHeightInPoints(18);
                    CellStyle currentDataStyle = isEven ? dataStyleEven : dataStyleOdd;
                    CellStyle currentNumStyle = isEven ? numStyleEven : numStyleOdd;
                    
                    String unit = kpi.getUnit() != null ? kpi.getUnit() : "-";
                    
                    addCellWithStyle(row, 0, kpi.getKpiName(), currentDataStyle);
                    addCellWithStyle(row, 1, kpi.getCategory(), currentDataStyle);
                    addCellWithStyle(row, 2, unit, currentDataStyle);
                    addNumericCellWithStyle(row, 3, kpi.getTarget(), currentNumStyle);
                    addNumericCellWithStyle(row, 4, kpi.getActual(), currentNumStyle);
                    addNumericCellWithStyle(row, 5, kpi.getScorePercent(), currentNumStyle);
                    addNumericCellWithStyle(row, 6, kpi.getWeightPercent(), currentNumStyle);
                    addNumericCellWithStyle(row, 7, kpi.getWeightedScore(), currentNumStyle);
                    
                    isEven = !isEven;
                }
                
                // Template total
                Row templateTotalRow = sheet.createRow(rowNum++);
                templateTotalRow.setHeightInPoints(18);
                BigDecimal templateTotal = calculateTemplateTotal(templateKpis);
                addCellWithStyle(templateTotalRow, 0, "Total for " + templateName + ":", getTotalStyle(workbook));
                addCellWithStyle(templateTotalRow, 1, templateTotal + " %", getTotalStyle(workbook));
                addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 1, maxCols - 1), getTotalStyle(workbook));
            }
            
            rowNum++; // empty row after KPI section
        } else {
            // No KPI data - show message
            Row kpiHeaderRow = sheet.createRow(rowNum++);
            kpiHeaderRow.setHeightInPoints(24);
            Cell kpiHeaderCell = kpiHeaderRow.createCell(0);
            kpiHeaderCell.setCellValue("  KPI PERFORMANCE SUMMARY");
            kpiHeaderCell.setCellStyle(sectionHeaderStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), sectionHeaderStyle);
            
            Row noDataRow = sheet.createRow(rowNum++);
            Cell noDataCell = noDataRow.createCell(0);
            noDataCell.setCellValue("No KPI data available");
            noDataCell.setCellStyle(dataStyleEven);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), dataStyleEven);
            
            rowNum++; // empty row
        }
        
        // ==================== APPRAISAL SECTION ====================
        boolean hasAppraisalData = report.getAppraisalSection() != null && 
                                   report.getAppraisalSection().getAppraisalItems() != null && 
                                   !report.getAppraisalSection().getAppraisalItems().isEmpty();
        
        if (hasAppraisalData) {
            Row appraisalHeaderRow = sheet.createRow(rowNum++);
            appraisalHeaderRow.setHeightInPoints(24);
            Cell appraisalHeaderCell = appraisalHeaderRow.createCell(0);
            appraisalHeaderCell.setCellValue("  APPRAISAL SUMMARY");
            appraisalHeaderCell.setCellStyle(sectionHeaderStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), sectionHeaderStyle);
            
            // Updated headers - Removed Rating column
            Row appraisalHeader = sheet.createRow(rowNum++);
            appraisalHeader.setHeightInPoints(20);
            String[] appraisalHeaders = {"Criteria Name", "Manager Comment"};
            for (int i = 0; i < appraisalHeaders.length; i++) {
                Cell cell = appraisalHeader.createCell(i);
                cell.setCellValue(appraisalHeaders[i]);
                cell.setCellStyle(tableHeaderStyle);
            }
            // Merge remaining columns
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 1, maxCols - 1), tableHeaderStyle);
            
            boolean isEven = true;
            for (AppraisalItemDTO item : report.getAppraisalSection().getAppraisalItems()) {
                Row row = sheet.createRow(rowNum++);
                row.setHeightInPoints(18);
                CellStyle currentDataStyle = isEven ? dataStyleEven : dataStyleOdd;
                
                addCellWithStyle(row, 0, item.getCriteriaName(), currentDataStyle);
                addCellWithStyle(row, 1, item.getManagerComment() != null ? item.getManagerComment() : "", currentDataStyle);
                addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 1, maxCols - 1), currentDataStyle);
                isEven = !isEven;
            }
            
            Row totalAppraisalRow = sheet.createRow(rowNum++);
            totalAppraisalRow.setHeightInPoints(20);
            addCellWithStyle(totalAppraisalRow, 0, "TOTAL APPRAISAL SCORE:", totalStyle);
            addCellWithStyle(totalAppraisalRow, 1, report.getAppraisalSection().getTotalAppraisalScoreLabel(), totalStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 1, maxCols - 1), totalStyle);
            
            rowNum++; // empty row
        } else {
            // No Appraisal data - show message
            Row appraisalHeaderRow = sheet.createRow(rowNum++);
            appraisalHeaderRow.setHeightInPoints(24);
            Cell appraisalHeaderCell = appraisalHeaderRow.createCell(0);
            appraisalHeaderCell.setCellValue("  APPRAISAL SUMMARY");
            appraisalHeaderCell.setCellStyle(sectionHeaderStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), sectionHeaderStyle);
            
            Row noDataRow = sheet.createRow(rowNum++);
            Cell noDataCell = noDataRow.createCell(0);
            noDataCell.setCellValue("No appraisal data available");
            noDataCell.setCellStyle(dataStyleEven);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), dataStyleEven);
            
            rowNum++; // empty row
        }
        
        // ==================== 360 FEEDBACK SECTION ====================
        Feedback360SummaryDTO f360 = report.getFeedback360Summary();
        boolean has360Data = f360 != null && f360.getProviderCount() != null && f360.getProviderCount() > 0;
        
        if (has360Data) {
            Row f360HeaderRow = sheet.createRow(rowNum++);
            f360HeaderRow.setHeightInPoints(24);
            Cell f360HeaderCell = f360HeaderRow.createCell(0);
            f360HeaderCell.setCellValue("  360 FEEDBACK SUMMARY");
            f360HeaderCell.setCellStyle(sectionHeaderStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), sectionHeaderStyle);
            
            addDataRowWithBorder(sheet, rowNum++, "Average Score:", f360.getAverageScore() + " %", labelStyle, dataStyleEven, maxCols);
            addDataRowWithBorder(sheet, rowNum++, "Providers Count:", String.valueOf(f360.getProviderCount()), labelStyle, dataStyleOdd, maxCols);
            addDataRowWithBorder(sheet, rowNum++, "Summary:", f360.getSummaryText(), labelStyle, dataStyleEven, maxCols);
            
            rowNum++; // empty row
        } else {
            // No 360 data - show message
            Row f360HeaderRow = sheet.createRow(rowNum++);
            f360HeaderRow.setHeightInPoints(24);
            Cell f360HeaderCell = f360HeaderRow.createCell(0);
            f360HeaderCell.setCellValue("  360 FEEDBACK SUMMARY");
            f360HeaderCell.setCellStyle(sectionHeaderStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), sectionHeaderStyle);
            
            Row noDataRow = sheet.createRow(rowNum++);
            Cell noDataCell = noDataRow.createCell(0);
            noDataCell.setCellValue("No 360 feedback data available");
            noDataCell.setCellStyle(dataStyleEven);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), dataStyleEven);
            
            rowNum++; // empty row
        }
        
        // ==================== PIP SECTION ====================
        boolean hasActivePip = report.getPipSummary() != null && report.getPipSummary().getHasActivePIP();
        
        if (hasActivePip) {
            Row pipHeaderRow = sheet.createRow(rowNum++);
            pipHeaderRow.setHeightInPoints(24);
            Cell pipHeaderCell = pipHeaderRow.createCell(0);
            pipHeaderCell.setCellValue("  PERFORMANCE IMPROVEMENT PLAN (PIP)");
            pipHeaderCell.setCellStyle(sectionHeaderStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), sectionHeaderStyle);
            
            addDataRowWithBorder(sheet, rowNum++, "Title:", report.getPipSummary().getPipTitle(), labelStyle, dataStyleEven, maxCols);
            addDataRowWithBorder(sheet, rowNum++, "Status:", report.getPipSummary().getPipStatus(), labelStyle, dataStyleOdd, maxCols);
            addDataRowWithBorder(sheet, rowNum++, "Period:", report.getPipSummary().getPipStartDate() + " - " + report.getPipSummary().getPipEndDate(), labelStyle, dataStyleEven, maxCols);
            addDataRowWithBorder(sheet, rowNum++, "Summary:", report.getPipSummary().getSummaryText(), labelStyle, dataStyleOdd, maxCols);
            
            rowNum++; // empty row
        } else {
            // No PIP data - show message
            Row pipHeaderRow = sheet.createRow(rowNum++);
            pipHeaderRow.setHeightInPoints(24);
            Cell pipHeaderCell = pipHeaderRow.createCell(0);
            pipHeaderCell.setCellValue("  PERFORMANCE IMPROVEMENT PLAN (PIP)");
            pipHeaderCell.setCellStyle(sectionHeaderStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), sectionHeaderStyle);
            
            Row noDataRow = sheet.createRow(rowNum++);
            Cell noDataCell = noDataRow.createCell(0);
            noDataCell.setCellValue("No active Performance Improvement Plan (PIP)");
            noDataCell.setCellStyle(dataStyleEven);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), dataStyleEven);
            
            rowNum++; // empty row
        }
        
        // Footer
        Row footerRow = sheet.createRow(rowNum++);
        Cell footerCell = footerRow.createCell(0);
        footerCell.setCellValue("Report Generated: " + report.getGeneratedDateLabel());
        footerCell.setCellStyle(dataStyleEven);
        addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), dataStyleEven);
        
        for (int i = 0; i < maxCols; i++) {
            sheet.autoSizeColumn(i);
            int currentWidth = sheet.getColumnWidth(i);
            sheet.setColumnWidth(i, Math.max(currentWidth + 1200, 4000));
        }
    }
    
    // ==================== HELPER METHODS ====================
    
    /**
     * Helper method to display empty string for null or N/A values
     */
    private String getDisplayValue(String value) {
        if (value == null || value.equals("N/A") || value.trim().isEmpty()) {
            return "";
        }
        return value;
    }
    
    /**
     * Calculate total score for a template's KPI items
     */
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
    
    private void addDataRowWithBorder(Sheet sheet, int rowNum, String label, String value, 
                                       CellStyle labelStyle, CellStyle dataStyle, int maxCols) {
        Row row = sheet.createRow(rowNum);
        row.setHeightInPoints(18);
        addCellWithStyle(row, 0, label, labelStyle);
        addCellWithStyle(row, 1, getDisplayValue(value), dataStyle);
        addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum, rowNum, 1, maxCols - 1), dataStyle);
    }
    
    private void addCellWithStyle(Row row, int col, String value, CellStyle style) {
        Cell cell = row.createCell(col);
        cell.setCellValue(value != null ? value : "");
        cell.setCellStyle(style);
    }
    
    private void addNumericCellWithStyle(Row row, int col, Number value, CellStyle style) {
        Cell cell = row.createCell(col);
        if (value != null) {
            cell.setCellValue(value.doubleValue());
        } else {
            cell.setCellValue(0);
        }
        cell.setCellStyle(style);
    }

    private void addMergedRegionWithBorders(Sheet sheet, CellRangeAddress region, CellStyle style) {
        sheet.addMergedRegion(region);
        
        for (int r = region.getFirstRow(); r <= region.getLastRow(); r++) {
            Row row = sheet.getRow(r);
            if (row == null) row = sheet.createRow(r);
            for (int c = region.getFirstColumn(); c <= region.getLastColumn(); c++) {
                Cell cell = row.getCell(c);
                if (cell == null) cell = row.createCell(c);
                cell.setCellStyle(style);
            }
        }
        
        RegionUtil.setBorderTop(style.getBorderTop(), region, sheet);
        RegionUtil.setBorderBottom(style.getBorderBottom(), region, sheet);
        RegionUtil.setBorderLeft(style.getBorderLeft(), region, sheet);
        RegionUtil.setBorderRight(style.getBorderRight(), region, sheet);
    }
}