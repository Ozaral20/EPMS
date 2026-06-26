//// service/DepartmentComparisonExcelService.java
//package com.spring.service;
//
//import java.awt.Color;
//import java.io.ByteArrayOutputStream;
//import java.math.BigDecimal;
//import java.time.LocalDateTime;
//import java.time.format.DateTimeFormatter;
//
//import org.apache.poi.ss.usermodel.BorderStyle;
//import org.apache.poi.ss.usermodel.Cell;
//import org.apache.poi.ss.usermodel.CellStyle;
//import org.apache.poi.ss.usermodel.FillPatternType;
//import org.apache.poi.ss.usermodel.Font;
//import org.apache.poi.ss.usermodel.HorizontalAlignment;
//import org.apache.poi.ss.usermodel.IndexedColors;
//import org.apache.poi.ss.usermodel.Row;
//import org.apache.poi.ss.usermodel.Sheet;
//import org.apache.poi.ss.usermodel.VerticalAlignment;
//import org.apache.poi.ss.usermodel.Workbook;
//import org.apache.poi.ss.util.CellRangeAddress;
//import org.apache.poi.ss.util.RegionUtil;
//import org.apache.poi.xssf.usermodel.XSSFCellStyle;
//import org.apache.poi.xssf.usermodel.XSSFColor;
//import org.apache.poi.xssf.usermodel.XSSFWorkbook;
//import org.springframework.stereotype.Service;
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
//public class DepartmentComparisonExcelService {
//
//    private final DepartmentComparisonService comparisonService;
//    private final AuditLogService auditLogService;
//
//    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
//    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");
//
//    public byte[] exportToExcel(DepartmentComparisonRequestDTO request, UserEntity currentUser, HttpServletRequest httpRequest) {
//        
//        log.info("=== Exporting Department Comparison Report to Excel ===");
//        
//        // Get report data
//        DepartmentComparisonResponseDTO reportData = comparisonService.generateDepartmentComparisonReport(request, currentUser, httpRequest);
//        
//        try (Workbook workbook = new XSSFWorkbook()) {
//            Sheet sheet = workbook.createSheet("Department Comparison Report");
//            sheet.setDisplayGridlines(true);
//            
//            // Create styles
//            CellStyle titleStyle = createTitleStyle(workbook);
//            CellStyle sectionHeaderStyle = createSectionHeaderStyle(workbook);
//            CellStyle tableHeaderStyle = createTableHeaderStyle(workbook);
//            CellStyle labelStyle = createLabelStyle(workbook);
//            CellStyle totalStyle = createTotalStyle(workbook);
//            CellStyle dataStyleEven = createDataStyle(workbook, true);
//            CellStyle dataStyleOdd = createDataStyle(workbook, false);
//            CellStyle numberStyleEven = createNumberStyle(workbook, true);
//            CellStyle numberStyleOdd = createNumberStyle(workbook, false);
//            
//            int rowNum = 0;
//            int maxCols = 12;
//            
//            // ==================== TITLE SECTION ====================
//            Row titleRow = sheet.createRow(rowNum++);
//            titleRow.setHeightInPoints(40);
//            Cell titleCell = titleRow.createCell(0);
//            titleCell.setCellValue("DEPARTMENT PERFORMANCE COMPARISON REPORT");
//            titleCell.setCellStyle(titleStyle);
//            addMergedRegionWithBorders(sheet, new CellRangeAddress(0, 0, 0, maxCols - 1), titleStyle);
//            
//            rowNum++; // empty row
//            
//            // ==================== CYCLE INFORMATION ====================
//            Row cycleHeaderRow = sheet.createRow(rowNum++);
//            cycleHeaderRow.setHeightInPoints(24);
//            Cell cycleHeaderCell = cycleHeaderRow.createCell(0);
//            cycleHeaderCell.setCellValue("  CYCLE INFORMATION");
//            cycleHeaderCell.setCellStyle(sectionHeaderStyle);
//            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), sectionHeaderStyle);
//            
//            addDataRow(sheet, rowNum++, "Cycle Name:", reportData.getCycleName(), labelStyle, dataStyleEven, maxCols);
//            addDataRow(sheet, rowNum++, "Period:", reportData.getCycleStartDate().format(DATE_FORMATTER) + " - " + reportData.getCycleEndDate().format(DATE_FORMATTER), labelStyle, dataStyleOdd, maxCols);
//            addDataRow(sheet, rowNum++, "Status:", reportData.getCycleStatus(), labelStyle, dataStyleEven, maxCols);
//            addDataRow(sheet, rowNum++, "Generated:", LocalDateTime.now().format(DATETIME_FORMATTER), labelStyle, dataStyleOdd, maxCols);
//            
//            rowNum++; // empty row
//            
//            // ==================== SUMMARY CARDS ====================
//            Row summaryHeaderRow = sheet.createRow(rowNum++);
//            summaryHeaderRow.setHeightInPoints(24);
//            Cell summaryHeaderCell = summaryHeaderRow.createCell(0);
//            summaryHeaderCell.setCellValue("  SUMMARY STATISTICS");
//            summaryHeaderCell.setCellStyle(sectionHeaderStyle);
//            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), sectionHeaderStyle);
//            
//            // Summary row with 5 cards
//            Row summaryRow = sheet.createRow(rowNum++);
//            summaryRow.setHeightInPoints(40);
//            String[] cardLabels = {"Avg KPI Score", "Avg Appraisal Score", "Avg Combined Score", "Departments with Data", "Total Departments"};
//            String[] cardValues = {
//                formatScore(reportData.getOverallAverageKpiScore()),
//                formatScore(reportData.getOverallAverageAppraisalScore()),
//                formatScore(reportData.getOverallAverageCombinedScore()),
//                reportData.getTotalDepartmentsWithKpi() + " / " + reportData.getTotalDepartments(),
//                String.valueOf(reportData.getTotalDepartments())
//            };
//            
//            for (int i = 0; i < cardLabels.length; i++) {
//                Cell labelCell = summaryRow.createCell(i * 2);
//                labelCell.setCellValue(cardLabels[i]);
//                labelCell.setCellStyle(labelStyle);
//                
//                Cell valueCell = summaryRow.createCell(i * 2 + 1);
//                valueCell.setCellValue(cardValues[i]);
//                valueCell.setCellStyle(totalStyle);
//            }
//            
//            rowNum++; // empty row
//            
//            // ==================== BEST PERFORMERS ====================
//            if (reportData.getChartData() != null) {
//                Row bestRow = sheet.createRow(rowNum++);
//                bestRow.setHeightInPoints(20);
//                addCellWithStyle(bestRow, 0, "🏆 Highest KPI: " + 
//                    (reportData.getChartData().getHighestKpiDepartment() != null ? reportData.getChartData().getHighestKpiDepartment() : "N/A") + 
//                    " (" + formatScore(reportData.getChartData().getHighestKpiScore()) + ")", 
//                    labelStyle);
//                addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), labelStyle);
//                
//                Row bestAppraisalRow = sheet.createRow(rowNum++);
//                addCellWithStyle(bestAppraisalRow, 0, "⭐ Highest Appraisal: " + 
//                    (reportData.getChartData().getHighestAppraisalDepartment() != null ? reportData.getChartData().getHighestAppraisalDepartment() : "N/A") + 
//                    " (" + formatScore(reportData.getChartData().getHighestAppraisalScore()) + ")", 
//                    labelStyle);
//                addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), labelStyle);
//                
//                Row bestCombinedRow = sheet.createRow(rowNum++);
//                addCellWithStyle(bestCombinedRow, 0, "🎯 Highest Combined: " + 
//                    (reportData.getChartData().getHighestCombinedDepartment() != null ? reportData.getChartData().getHighestCombinedDepartment() : "N/A") + 
//                    " (" + formatScore(reportData.getChartData().getHighestCombinedScore()) + ")", 
//                    labelStyle);
//                addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), labelStyle);
//                
//                rowNum++;
//            }
//            
//            // ==================== MAIN TABLE ====================
//            Row tableHeaderRow = sheet.createRow(rowNum++);
//            tableHeaderRow.setHeightInPoints(22);
//            String[] headers = {"No", "Department", "Parent Dept", "KPI Score", "KPI Rating", "KPI Status", 
//                               "Appraisal Score", "Appraisal Rating", "Combined Score", "Combined Rating", 
//                               "Employees", "Coverage"};
//            for (int i = 0; i < headers.length; i++) {
//                Cell cell = tableHeaderRow.createCell(i);
//                cell.setCellValue(headers[i]);
//                cell.setCellStyle(tableHeaderStyle);
//                sheet.setColumnWidth(i, 3500);
//            }
//            
//            // Data rows
//            boolean isEven = true;
//            int rowNumber = 1;
//            for (DepartmentComparisonDTO dept : reportData.getDepartments()) {
//                Row dataRow = sheet.createRow(rowNum++);
//                dataRow.setHeightInPoints(18);
//                CellStyle currentDataStyle = isEven ? dataStyleEven : dataStyleOdd;
//                CellStyle currentNumStyle = isEven ? numberStyleEven : numberStyleOdd;
//                
//                addCellWithStyle(dataRow, 0, String.valueOf(rowNumber++), currentDataStyle);
//                addCellWithStyle(dataRow, 1, dept.getDepartmentName(), currentDataStyle);
//                addCellWithStyle(dataRow, 2, dept.getParentDepartmentName() != null ? dept.getParentDepartmentName() : "-", currentDataStyle);
//                addNumericCellWithStyle(dataRow, 3, dept.getDepartmentKpiScore(), currentNumStyle);
//                addCellWithStyle(dataRow, 4, dept.getDepartmentKpiRating(), currentDataStyle);
//                addCellWithStyle(dataRow, 5, dept.getDepartmentKpiStatus() != null ? dept.getDepartmentKpiStatus() : "NO DATA", currentDataStyle);
//                addNumericCellWithStyle(dataRow, 6, dept.getAverageAppraisalScore(), currentNumStyle);
//                addCellWithStyle(dataRow, 7, dept.getAverageAppraisalRating(), currentDataStyle);
//                addNumericCellWithStyle(dataRow, 8, dept.getCombinedScore(), currentNumStyle);
//                addCellWithStyle(dataRow, 9, dept.getCombinedRating(), currentDataStyle);
//                addCellWithStyle(dataRow, 10, String.valueOf(dept.getTotalEmployeeCount()), currentDataStyle);
//                addCellWithStyle(dataRow, 11, dept.getCoverageRate(), currentDataStyle);
//                
//                isEven = !isEven;
//            }
//            
//            rowNum++; // empty row
//            
//            // ==================== FOOTER ====================
//            Row footerRow = sheet.createRow(rowNum++);
//            Cell footerCell = footerRow.createCell(0);
//            footerCell.setCellValue("Report Generated by ACE Data Systems Ltd. - Employee Performance Management System");
//            footerCell.setCellStyle(dataStyleEven);
//            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), dataStyleEven);
//            
//            // Auto-size columns
//            for (int i = 0; i < headers.length; i++) {
//                sheet.autoSizeColumn(i);
//                int currentWidth = sheet.getColumnWidth(i);
//                sheet.setColumnWidth(i, Math.max(currentWidth + 1200, 4000));
//            }
//            
//            // Log audit
//            auditLogService.logReportAudit(
//                currentUser != null ? currentUser.getId() : null,
//                "REPORT",
//                "EXPORT_DEPARTMENT_COMPARISON_EXCEL",
//                "Cycle: " + request.getCycleId(),
//                httpRequest
//            );
//            
//            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
//            workbook.write(outputStream);
//            log.info("Excel file size: {} bytes", outputStream.size());  // ✅ ထည့်ပါ
//            return outputStream.toByteArray();
//            
//        } catch (Exception e) {
//            log.error("Excel export failed: {}", e.getMessage(), e);
//            throw new RuntimeException("Failed to export Excel: " + e.getMessage(), e);
//        }
//    }
//    
//    // ==================== STYLE METHODS ====================
//    
//    private XSSFColor getDeepOceanBlueColor() {
//        return new XSSFColor(new Color(4, 79, 118), null);
//    }
//    
//    private CellStyle createTitleStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setBold(true);
//        font.setFontHeightInPoints((short) 16);
//        font.setColor(IndexedColors.WHITE.getIndex());
//        style.setFont(font);
//        
//        if (workbook instanceof XSSFWorkbook) {
//            ((XSSFCellStyle) style).setFillForegroundColor(getDeepOceanBlueColor());
//        }
//        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        style.setAlignment(HorizontalAlignment.CENTER);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        setAllBorders(style, BorderStyle.MEDIUM);
//        return style;
//    }
//    
//    private CellStyle createSectionHeaderStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setBold(true);
//        font.setFontHeightInPoints((short) 11);
//        font.setColor(IndexedColors.WHITE.getIndex());
//        style.setFont(font);
//        
//        if (workbook instanceof XSSFWorkbook) {
//            ((XSSFCellStyle) style).setFillForegroundColor(getDeepOceanBlueColor());
//        }
//        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        style.setAlignment(HorizontalAlignment.LEFT);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        setAllBorders(style, BorderStyle.THIN);
//        return style;
//    }
//    
//    private CellStyle createTableHeaderStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setBold(true);
//        font.setFontHeightInPoints((short) 10);
//        style.setFont(font);
//        
//        if (workbook instanceof XSSFWorkbook) {
//            ((XSSFCellStyle) style).setFillForegroundColor(new XSSFColor(new Color(220, 235, 245), null));
//        }
//        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        style.setAlignment(HorizontalAlignment.CENTER);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        setAllBorders(style, BorderStyle.THIN);
//        return style;
//    }
//    
//    private CellStyle createLabelStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setBold(true);
//        style.setFont(font);
//        
//        if (workbook instanceof XSSFWorkbook) {
//            ((XSSFCellStyle) style).setFillForegroundColor(new XSSFColor(new Color(230, 230, 230), null));
//        }
//        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        setAllBorders(style, BorderStyle.THIN);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        return style;
//    }
//    
//    private CellStyle createTotalStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setBold(true);
//        style.setFont(font);
//        style.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
//        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        setAllBorders(style, BorderStyle.THIN);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        style.setAlignment(HorizontalAlignment.CENTER);
//        return style;
//    }
//    
//    private CellStyle createDataStyle(Workbook workbook, boolean isEven) {
//        CellStyle style = workbook.createCellStyle();
//        setAllBorders(style, BorderStyle.THIN);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        style.setAlignment(HorizontalAlignment.LEFT);
//        if (isEven) {
//            style.setFillForegroundColor(IndexedColors.WHITE.getIndex());
//        } else if (workbook instanceof XSSFWorkbook) {
//            ((XSSFCellStyle) style).setFillForegroundColor(new XSSFColor(new Color(245, 245, 245), null));
//        }
//        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        return style;
//    }
//    
//    private CellStyle createNumberStyle(Workbook workbook, boolean isEven) {
//        CellStyle style = workbook.createCellStyle();
//        setAllBorders(style, BorderStyle.THIN);
//        style.setAlignment(HorizontalAlignment.RIGHT);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        if (isEven) {
//            style.setFillForegroundColor(IndexedColors.WHITE.getIndex());
//        } else if (workbook instanceof XSSFWorkbook) {
//            ((XSSFCellStyle) style).setFillForegroundColor(new XSSFColor(new Color(245, 245, 245), null));
//        }
//        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        return style;
//    }
//    
//    private void setAllBorders(CellStyle style, BorderStyle borderStyle) {
//        style.setBorderTop(borderStyle);
//        style.setBorderBottom(borderStyle);
//        style.setBorderLeft(borderStyle);
//        style.setBorderRight(borderStyle);
//    }
//    
//    private void addMergedRegionWithBorders(Sheet sheet, CellRangeAddress region, CellStyle style) {
//        sheet.addMergedRegion(region);
//        for (int r = region.getFirstRow(); r <= region.getLastRow(); r++) {
//            Row row = sheet.getRow(r);
//            if (row == null) row = sheet.createRow(r);
//            for (int c = region.getFirstColumn(); c <= region.getLastColumn(); c++) {
//                Cell cell = row.getCell(c);
//                if (cell == null) cell = row.createCell(c);
//                cell.setCellStyle(style);
//            }
//        }
//        RegionUtil.setBorderTop(style.getBorderTop(), region, sheet);
//        RegionUtil.setBorderBottom(style.getBorderBottom(), region, sheet);
//        RegionUtil.setBorderLeft(style.getBorderLeft(), region, sheet);
//        RegionUtil.setBorderRight(style.getBorderRight(), region, sheet);
//    }
//    
//    private void addDataRow(Sheet sheet, int rowNum, String label, String value, 
//                            CellStyle labelStyle, CellStyle dataStyle, int maxCols) {
//        Row row = sheet.createRow(rowNum);
//        row.setHeightInPoints(18);
//        addCellWithStyle(row, 0, label, labelStyle);
//        addCellWithStyle(row, 1, value != null ? value : "-", dataStyle);
//        addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum, rowNum, 1, maxCols - 1), dataStyle);
//    }
//    
//    private void addCellWithStyle(Row row, int col, String value, CellStyle style) {
//        Cell cell = row.createCell(col);
//        cell.setCellValue(value != null ? value : "");
//        cell.setCellStyle(style);
//    }
//    
//    private void addNumericCellWithStyle(Row row, int col, Number value, CellStyle style) {
//        Cell cell = row.createCell(col);
//        if (value != null) {
//            cell.setCellValue(value.doubleValue());
//        } else {
//            cell.setCellValue(0);
//        }
//        cell.setCellStyle(style);
//    }
//    
//    private String formatScore(BigDecimal score) {
//        if (score == null) return "0%";
//        return String.format("%.1f%%", score);
//    }
//}
//
//package com.spring.service;
//
//import java.io.ByteArrayOutputStream;
//import java.math.BigDecimal;
//import java.time.LocalDateTime;
//import java.time.format.DateTimeFormatter;
//
//import org.apache.poi.ss.usermodel.*;
//import org.apache.poi.ss.util.CellRangeAddress;
//import org.apache.poi.ss.util.RegionUtil;
//import org.apache.poi.xssf.usermodel.XSSFCellStyle;
//import org.apache.poi.xssf.usermodel.XSSFColor;
//import org.apache.poi.xssf.usermodel.XSSFWorkbook;
//import org.springframework.stereotype.Service;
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
//public class DepartmentComparisonExcelService {
//
//    private final DepartmentComparisonService comparisonService;
//    private final AuditLogService auditLogService;
//
//    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
//    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");
//
//    // ==================== STYLE METHODS ====================
//    
//    private XSSFColor getDeepOceanBlueColor() {
//        return new XSSFColor(new java.awt.Color(4, 79, 118), null);
//    }
//    
//    private CellStyle getTitleStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setBold(true);
//        font.setFontHeightInPoints((short) 16);
//        font.setColor(IndexedColors.WHITE.getIndex());
//        style.setFont(font);
//        
//        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
//        xssfStyle.setFillForegroundColor(getDeepOceanBlueColor());
//        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        
//        style.setAlignment(HorizontalAlignment.CENTER);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        setAllBorders(style, BorderStyle.MEDIUM);
//        return style;
//    }
//    
//    private CellStyle getSectionHeaderStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setBold(true);
//        font.setFontHeightInPoints((short) 11);
//        font.setColor(IndexedColors.WHITE.getIndex());
//        style.setFont(font);
//        
//        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
//        xssfStyle.setFillForegroundColor(getDeepOceanBlueColor());
//        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        
//        style.setAlignment(HorizontalAlignment.LEFT);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        setAllBorders(style, BorderStyle.THIN);
//        return style;
//    }
//    
//    private CellStyle getTableHeaderStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setBold(true);
//        font.setFontHeightInPoints((short) 10);
//        style.setFont(font);
//        
//        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
//        xssfStyle.setFillForegroundColor(new XSSFColor(new java.awt.Color(220, 235, 245), null));
//        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        
//        style.setAlignment(HorizontalAlignment.CENTER);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        setAllBorders(style, BorderStyle.THIN);
//        return style;
//    }
//    
//    private CellStyle getLabelStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setBold(true);
//        font.setFontHeightInPoints((short) 10);
//        style.setFont(font);
//        
//        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
//        xssfStyle.setFillForegroundColor(new XSSFColor(new java.awt.Color(230, 230, 230), null));
//        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        
//        setAllBorders(style, BorderStyle.THIN);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        return style;
//    }
//    
//    private CellStyle getDataStyle(Workbook workbook, boolean isEven) {
//        CellStyle style = workbook.createCellStyle();
//        setAllBorders(style, BorderStyle.THIN);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        style.setAlignment(HorizontalAlignment.LEFT);
//        
//        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
//        if (!isEven) {
//            xssfStyle.setFillForegroundColor(new XSSFColor(new java.awt.Color(245, 245, 245), null));
//            xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        }
//        return style;
//    }
//    
//    private CellStyle getNumberStyle(Workbook workbook, boolean isEven) {
//        CellStyle style = workbook.createCellStyle();
//        setAllBorders(style, BorderStyle.THIN);
//        style.setAlignment(HorizontalAlignment.RIGHT);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        
//        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
//        if (!isEven) {
//            xssfStyle.setFillForegroundColor(new XSSFColor(new java.awt.Color(245, 245, 245), null));
//            xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        }
//        return style;
//    }
//    
//    private CellStyle getTotalStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setBold(true);
//        style.setFont(font);
//        style.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
//        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        setAllBorders(style, BorderStyle.THIN);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        style.setAlignment(HorizontalAlignment.CENTER);
//        return style;
//    }
//    
//    private void setAllBorders(CellStyle style, BorderStyle borderStyle) {
//        style.setBorderTop(borderStyle);
//        style.setBorderBottom(borderStyle);
//        style.setBorderLeft(borderStyle);
//        style.setBorderRight(borderStyle);
//    }
//    
//    private String getDisplayValue(String value) {
//        if (value == null || value.equals("N/A") || value.trim().isEmpty()) {
//            return "-";
//        }
//        return value;
//    }
//    
//    private String formatScore(BigDecimal score) {
//        if (score == null) return "0%";
//        return String.format("%.1f%%", score);
//    }
//    
//    // ==================== MAIN EXPORT METHOD ====================
//    
//    public byte[] exportToExcel(DepartmentComparisonRequestDTO request, 
//                                UserEntity currentUser, 
//                                HttpServletRequest httpRequest) {
//        
//        log.info("=== Exporting Department Comparison Report to Excel ===");
//        log.info("Cycle ID: {}", request.getCycleId());
//        
//        try (Workbook workbook = new XSSFWorkbook();
//             ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
//            
//            // Get report data
//            DepartmentComparisonResponseDTO reportData = comparisonService
//                .generateDepartmentComparisonReport(request, currentUser, httpRequest);
//            
//            if (reportData == null) {
//                throw new RuntimeException("No report data available");
//            }
//            
//            log.info("Report data - Departments count: {}", 
//                reportData.getDepartments() != null ? reportData.getDepartments().size() : 0);
//            log.info("Report data - Cycle name: {}", reportData.getCycleName());
//            
//            Sheet sheet = workbook.createSheet("Department Comparison Report");
//            sheet.setDisplayGridlines(true);
//            
//            // Create styles
//            CellStyle titleStyle = getTitleStyle(workbook);
//            CellStyle sectionHeaderStyle = getSectionHeaderStyle(workbook);
//            CellStyle tableHeaderStyle = getTableHeaderStyle(workbook);
//            CellStyle labelStyle = getLabelStyle(workbook);
//            CellStyle totalStyle = getTotalStyle(workbook);
//            CellStyle dataStyleEven = getDataStyle(workbook, true);
//            CellStyle dataStyleOdd = getDataStyle(workbook, false);
//            CellStyle numberStyleEven = getNumberStyle(workbook, true);
//            CellStyle numberStyleOdd = getNumberStyle(workbook, false);
//            
//            int rowNum = 0;
//            int maxCols = 12;
//            
//            // ==================== TITLE SECTION ====================
//            Row titleRow = sheet.createRow(rowNum++);
//            titleRow.setHeightInPoints(40);
//            Cell titleCell = titleRow.createCell(0);
//            titleCell.setCellValue("DEPARTMENT PERFORMANCE COMPARISON REPORT");
//            titleCell.setCellStyle(titleStyle);
//            addMergedRegionWithBorders(sheet, new CellRangeAddress(0, 0, 0, maxCols - 1), titleStyle);
//            
//            rowNum++; // empty row
//            
//            // ==================== CYCLE INFORMATION ====================
//            Row cycleHeaderRow = sheet.createRow(rowNum++);
//            cycleHeaderRow.setHeightInPoints(24);
//            Cell cycleHeaderCell = cycleHeaderRow.createCell(0);
//            cycleHeaderCell.setCellValue("CYCLE INFORMATION");
//            cycleHeaderCell.setCellStyle(sectionHeaderStyle);
//            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), sectionHeaderStyle);
//            
//            // Cycle data rows
//            Row cycleNameRow = sheet.createRow(rowNum++);
//            addCellWithStyle(cycleNameRow, 0, "Cycle Name:", labelStyle);
//            addCellWithStyle(cycleNameRow, 1, getDisplayValue(reportData.getCycleName()), dataStyleEven);
//            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 1, maxCols - 1), dataStyleEven);
//            
//            Row periodRow = sheet.createRow(rowNum++);
//            addCellWithStyle(periodRow, 0, "Period:", labelStyle);
//            String period = "";
//            if (reportData.getCycleStartDate() != null && reportData.getCycleEndDate() != null) {
//                period = reportData.getCycleStartDate().format(DATE_FORMATTER) + " - " + 
//                         reportData.getCycleEndDate().format(DATE_FORMATTER);
//            }
//            addCellWithStyle(periodRow, 1, period, dataStyleOdd);
//            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 1, maxCols - 1), dataStyleOdd);
//            
//            Row statusRow = sheet.createRow(rowNum++);
//            addCellWithStyle(statusRow, 0, "Status:", labelStyle);
//            addCellWithStyle(statusRow, 1, getDisplayValue(reportData.getCycleStatus()), dataStyleEven);
//            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 1, maxCols - 1), dataStyleEven);
//            
//            Row generatedRow = sheet.createRow(rowNum++);
//            addCellWithStyle(generatedRow, 0, "Generated:", labelStyle);
//            addCellWithStyle(generatedRow, 1, LocalDateTime.now().format(DATETIME_FORMATTER), dataStyleOdd);
//            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 1, maxCols - 1), dataStyleOdd);
//            
//            rowNum++; // empty row
//            
//            // ==================== SUMMARY STATISTICS ====================
//            Row summaryHeaderRow = sheet.createRow(rowNum++);
//            summaryHeaderRow.setHeightInPoints(24);
//            Cell summaryHeaderCell = summaryHeaderRow.createCell(0);
//            summaryHeaderCell.setCellValue("SUMMARY STATISTICS");
//            summaryHeaderCell.setCellStyle(sectionHeaderStyle);
//            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), sectionHeaderStyle);
//            
//            // Summary stats row
//            Row summaryRow = sheet.createRow(rowNum++);
//            summaryRow.setHeightInPoints(40);
//            
//            String[] cardLabels = {"Avg KPI Score", "Avg Appraisal Score", "Avg Combined Score", 
//                                   "Depts with Data", "Total Depts"};
//            String[] cardValues = {
//                formatScore(reportData.getOverallAverageKpiScore()),
//                formatScore(reportData.getOverallAverageAppraisalScore()),
//                formatScore(reportData.getOverallAverageCombinedScore()),
//                reportData.getTotalDepartmentsWithKpi() + " / " + reportData.getTotalDepartments(),
//                String.valueOf(reportData.getTotalDepartments())
//            };
//            
//            for (int i = 0; i < cardLabels.length; i++) {
//                Cell labelCell = summaryRow.createCell(i * 2);
//                labelCell.setCellValue(cardLabels[i]);
//                labelCell.setCellStyle(labelStyle);
//                
//                Cell valueCell = summaryRow.createCell(i * 2 + 1);
//                valueCell.setCellValue(cardValues[i]);
//                valueCell.setCellStyle(totalStyle);
//            }
//            
//            rowNum++; // empty row
//            
//            // ==================== MAIN TABLE ====================
//            Row tableHeaderRow = sheet.createRow(rowNum++);
//            tableHeaderRow.setHeightInPoints(22);
//            
//            String[] headers = {"No", "Department", "Parent Dept", "KPI Score", "KPI Rating", 
//                               "Appraisal Score", "Appraisal Rating", "Combined Score", 
//                               "Combined Rating", "Employees", "Coverage"};
//            
//            for (int i = 0; i < headers.length; i++) {
//                Cell cell = tableHeaderRow.createCell(i);
//                cell.setCellValue(headers[i]);
//                cell.setCellStyle(tableHeaderStyle);
//                sheet.setColumnWidth(i, 4500);
//            }
//            
//            // Data rows
//            boolean isEven = true;
//            int serialNo = 1;
//            
//            if (reportData.getDepartments() != null && !reportData.getDepartments().isEmpty()) {
//                for (DepartmentComparisonDTO dept : reportData.getDepartments()) {
//                    Row dataRow = sheet.createRow(rowNum++);
//                    dataRow.setHeightInPoints(18);
//                    CellStyle currentDataStyle = isEven ? dataStyleEven : dataStyleOdd;
//                    CellStyle currentNumStyle = isEven ? numberStyleEven : numberStyleOdd;
//                    
//                    addCellWithStyle(dataRow, 0, String.valueOf(serialNo++), currentDataStyle);
//                    addCellWithStyle(dataRow, 1, getDisplayValue(dept.getDepartmentName()), currentDataStyle);
//                    addCellWithStyle(dataRow, 2, getDisplayValue(dept.getParentDepartmentName()), currentDataStyle);
//                    addNumericCellWithStyle(dataRow, 3, dept.getDepartmentKpiScore(), currentNumStyle);
//                    addCellWithStyle(dataRow, 4, getDisplayValue(dept.getDepartmentKpiRating()), currentDataStyle);
//                    addNumericCellWithStyle(dataRow, 5, dept.getAverageAppraisalScore(), currentNumStyle);
//                    addCellWithStyle(dataRow, 6, getDisplayValue(dept.getAverageAppraisalRating()), currentDataStyle);
//                    addNumericCellWithStyle(dataRow, 7, dept.getCombinedScore(), currentNumStyle);
//                    addCellWithStyle(dataRow, 8, getDisplayValue(dept.getCombinedRating()), currentDataStyle);
//                    addCellWithStyle(dataRow, 9, String.valueOf(dept.getTotalEmployeeCount()), currentDataStyle);
//                    addCellWithStyle(dataRow, 10, dept.getCoverageRate() != null ? dept.getCoverageRate() : "0%", currentDataStyle);
//                    
//                    isEven = !isEven;
//                }
//            } else {
//                Row emptyRow = sheet.createRow(rowNum++);
//                Cell emptyCell = emptyRow.createCell(0);
//                emptyCell.setCellValue("No data available for the selected criteria");
//                emptyCell.setCellStyle(dataStyleEven);
//                addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), dataStyleEven);
//            }
//            
//            rowNum++; // empty row
//            
//            // ==================== FOOTER ====================
//            Row footerRow = sheet.createRow(rowNum++);
//            Cell footerCell = footerRow.createCell(0);
//            footerCell.setCellValue("Report Generated by ACE Data Systems Ltd. - Employee Performance Management System");
//            footerCell.setCellStyle(dataStyleEven);
//            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), dataStyleEven);
//            
//            // Auto-size columns
//            for (int i = 0; i < headers.length; i++) {
//                sheet.autoSizeColumn(i);
//                int currentWidth = sheet.getColumnWidth(i);
//                sheet.setColumnWidth(i, Math.min(Math.max(currentWidth + 1024, 4500), 20000));
//            }
//            
//            // Log audit
//            if (auditLogService != null && currentUser != null) {
//                auditLogService.logReportAudit(
//                    currentUser.getId(),
//                    "REPORT",
//                    "EXPORT_DEPARTMENT_COMPARISON_EXCEL",
//                    "Cycle: " + request.getCycleId(),
//                    httpRequest
//                );
//            }
//            
//            workbook.write(outputStream);
//            byte[] excelBytes = outputStream.toByteArray();
//            
//            log.info("Excel file generated successfully. Size: {} bytes", excelBytes.length);
//            
//            if (excelBytes.length == 0) {
//                throw new RuntimeException("Generated Excel file is empty");
//            }
//            
//            return excelBytes;
//            
//        } catch (Exception e) {
//            log.error("Excel export failed: {}", e.getMessage(), e);
//            throw new RuntimeException("Failed to export Excel: " + e.getMessage(), e);
//        }
//    }
//    
//    // ==================== HELPER METHODS ====================
//    
//    private void addMergedRegionWithBorders(Sheet sheet, CellRangeAddress region, CellStyle style) {
//        sheet.addMergedRegion(region);
//        
//        for (int r = region.getFirstRow(); r <= region.getLastRow(); r++) {
//            Row row = sheet.getRow(r);
//            if (row == null) row = sheet.createRow(r);
//            for (int c = region.getFirstColumn(); c <= region.getLastColumn(); c++) {
//                Cell cell = row.getCell(c);
//                if (cell == null) cell = row.createCell(c);
//                cell.setCellStyle(style);
//            }
//        }
//        
//        RegionUtil.setBorderTop(style.getBorderTop(), region, sheet);
//        RegionUtil.setBorderBottom(style.getBorderBottom(), region, sheet);
//        RegionUtil.setBorderLeft(style.getBorderLeft(), region, sheet);
//        RegionUtil.setBorderRight(style.getBorderRight(), region, sheet);
//    }
//    
//    private void addCellWithStyle(Row row, int col, String value, CellStyle style) {
//        Cell cell = row.createCell(col);
//        cell.setCellValue(value != null ? value : "");
//        cell.setCellStyle(style);
//    }
//    
//    private void addNumericCellWithStyle(Row row, int col, Number value, CellStyle style) {
//        Cell cell = row.createCell(col);
//        if (value != null) {
//            cell.setCellValue(value.doubleValue());
//        } else {
//            cell.setCellValue(0);
//        }
//        cell.setCellStyle(style);
//    }
//}






//
//package com.spring.service;
//
//import java.io.ByteArrayOutputStream;
//import java.math.BigDecimal;
//import java.time.LocalDateTime;
//import java.time.format.DateTimeFormatter;
//
//import org.apache.poi.ss.usermodel.*;
//import org.apache.poi.ss.util.CellRangeAddress;
//import org.apache.poi.ss.util.RegionUtil;
//import org.apache.poi.xssf.usermodel.XSSFCellStyle;
//import org.apache.poi.xssf.usermodel.XSSFColor;
//import org.apache.poi.xssf.usermodel.XSSFFont;
//import org.apache.poi.xssf.usermodel.XSSFWorkbook;
//import org.springframework.stereotype.Service;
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
//public class DepartmentComparisonExcelService {
//
//    private final DepartmentComparisonService comparisonService;
//    private final AuditLogService auditLogService;
//
//    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd-MM-yyyy");
//    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm:ss");
//    private static final String COMPANY_NAME = "ACE Data Systems Ltd.";
//    private static final String REPORT_NAME = "Department Performance Comparison Report";
//
//    // ==================== COLOR DEFINITIONS ====================
//    private static final XSSFColor COLOR_PRIMARY = new XSSFColor(new java.awt.Color(4, 79, 118), null);
//    private static final XSSFColor COLOR_HEADER = new XSSFColor(new java.awt.Color(220, 235, 245), null);
//    private static final XSSFColor COLOR_ROW_ODD = new XSSFColor(new java.awt.Color(255, 255, 255), null);
//    private static final XSSFColor COLOR_ROW_EVEN = new XSSFColor(new java.awt.Color(248, 249, 250), null);
//    private static final XSSFColor COLOR_LABEL = new XSSFColor(new java.awt.Color(240, 242, 245), null);
//    private static final XSSFColor COLOR_FOOTER = new XSSFColor(new java.awt.Color(240, 242, 245), null);
//
//    // ==================== STYLE METHODS ====================
//    
//    private CellStyle getTitleStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        XSSFFont font = (XSSFFont) workbook.createFont();
//        font.setBold(true);
//        font.setFontHeightInPoints((short) 18);
//        font.setFontName("Calibri");
//        font.setColor(IndexedColors.WHITE.getIndex());
//        style.setFont(font);
//        
//        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
//        xssfStyle.setFillForegroundColor(COLOR_PRIMARY);
//        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        
//        style.setAlignment(HorizontalAlignment.CENTER);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        setAllBorders(style, BorderStyle.THIN);
//        return style;
//    }
//    
//    private CellStyle getSubtitleStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setBold(true);
//        font.setFontHeightInPoints((short) 10);
//        font.setFontName("Calibri");
//        font.setColor(IndexedColors.WHITE.getIndex());
//        style.setFont(font);
//        
//        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
//        xssfStyle.setFillForegroundColor(COLOR_PRIMARY);
//        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        
//        style.setAlignment(HorizontalAlignment.LEFT);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        setAllBorders(style, BorderStyle.THIN);
//        return style;
//    }
//    
//    private CellStyle getSectionHeaderStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setBold(true);
//        font.setFontHeightInPoints((short) 12);
//        font.setFontName("Calibri");
//        font.setColor(IndexedColors.WHITE.getIndex());
//        style.setFont(font);
//        
//        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
//        xssfStyle.setFillForegroundColor(COLOR_PRIMARY);
//        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        
//        style.setAlignment(HorizontalAlignment.LEFT);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        setAllBorders(style, BorderStyle.THIN);
//        return style;
//    }
//    
//    private CellStyle getTableHeaderStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setBold(true);
//        font.setFontHeightInPoints((short) 11);
//        font.setFontName("Calibri");
//        font.setColor(IndexedColors.BLACK.getIndex());
//        style.setFont(font);
//        
//        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
//        xssfStyle.setFillForegroundColor(COLOR_HEADER);
//        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        
//        style.setAlignment(HorizontalAlignment.CENTER);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        setAllBorders(style, BorderStyle.THIN);
//        return style;
//    }
//    
//    private CellStyle getLabelStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setBold(true);
//        font.setFontHeightInPoints((short) 10);
//        font.setFontName("Calibri");
//        style.setFont(font);
//        
//        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
//        xssfStyle.setFillForegroundColor(COLOR_LABEL);
//        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        
//        style.setAlignment(HorizontalAlignment.RIGHT);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        setAllBorders(style, BorderStyle.THIN);
//        return style;
//    }
//    
//    private CellStyle getLabelLeftStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setBold(true);
//        font.setFontHeightInPoints((short) 10);
//        font.setFontName("Calibri");
//        style.setFont(font);
//        
//        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
//        xssfStyle.setFillForegroundColor(COLOR_LABEL);
//        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        
//        style.setAlignment(HorizontalAlignment.LEFT);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        setAllBorders(style, BorderStyle.THIN);
//        return style;
//    }
//    
//    private CellStyle getDataLeftStyle(Workbook workbook, boolean isEven) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setFontHeightInPoints((short) 10);
//        font.setFontName("Calibri");
//        style.setFont(font);
//        
//        setAllBorders(style, BorderStyle.THIN);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        style.setAlignment(HorizontalAlignment.LEFT);
//        
//        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
//        if (isEven) {
//            xssfStyle.setFillForegroundColor(COLOR_ROW_EVEN);
//        } else {
//            xssfStyle.setFillForegroundColor(COLOR_ROW_ODD);
//        }
//        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        return style;
//    }
//    
//    private CellStyle getDataRightStyle(Workbook workbook, boolean isEven) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setFontHeightInPoints((short) 10);
//        font.setFontName("Calibri");
//        style.setFont(font);
//        
//        setAllBorders(style, BorderStyle.THIN);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        style.setAlignment(HorizontalAlignment.RIGHT);
//        
//        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
//        if (isEven) {
//            xssfStyle.setFillForegroundColor(COLOR_ROW_EVEN);
//        } else {
//            xssfStyle.setFillForegroundColor(COLOR_ROW_ODD);
//        }
//        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        return style;
//    }
//    
//    private CellStyle getDataCenterStyle(Workbook workbook, boolean isEven) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setFontHeightInPoints((short) 10);
//        font.setFontName("Calibri");
//        style.setFont(font);
//        
//        setAllBorders(style, BorderStyle.THIN);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        style.setAlignment(HorizontalAlignment.CENTER);
//        
//        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
//        if (isEven) {
//            xssfStyle.setFillForegroundColor(COLOR_ROW_EVEN);
//        } else {
//            xssfStyle.setFillForegroundColor(COLOR_ROW_ODD);
//        }
//        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        return style;
//    }
//    
//    private CellStyle getFooterStyle(Workbook workbook) {
//        CellStyle style = workbook.createCellStyle();
//        Font font = workbook.createFont();
//        font.setItalic(true);
//        font.setFontHeightInPoints((short) 9);
//        font.setFontName("Calibri");
//        font.setColor(IndexedColors.GREY_50_PERCENT.getIndex());
//        style.setFont(font);
//        
//        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
//        xssfStyle.setFillForegroundColor(COLOR_FOOTER);
//        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
//        
//        style.setAlignment(HorizontalAlignment.CENTER);
//        style.setVerticalAlignment(VerticalAlignment.CENTER);
//        setAllBorders(style, BorderStyle.THIN);
//        return style;
//    }
//    
//    private void setAllBorders(CellStyle style, BorderStyle borderStyle) {
//        style.setBorderTop(borderStyle);
//        style.setBorderBottom(borderStyle);
//        style.setBorderLeft(borderStyle);
//        style.setBorderRight(borderStyle);
//    }
//    
//    private String getDisplayValue(String value) {
//        if (value == null || value.equals("N/A") || value.trim().isEmpty()) {
//            return "-";
//        }
//        return value;
//    }
//    
//    private String formatScore(BigDecimal score) {
//        if (score == null) return "0%";
//        return String.format("%.1f%%", score);
//    }
//    
//    // ==================== MAIN EXPORT METHOD ====================
//    
//    public byte[] exportToExcel(DepartmentComparisonRequestDTO request, 
//                                UserEntity currentUser, 
//                                HttpServletRequest httpRequest) {
//        
//        log.info("=== Exporting Department Comparison Report to Excel ===");
//        log.info("Cycle ID: {}", request.getCycleId());
//        
//        try (Workbook workbook = new XSSFWorkbook();
//             ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
//            
//            DepartmentComparisonResponseDTO reportData = comparisonService
//                .generateDepartmentComparisonReport(request, currentUser, httpRequest);
//            
//            if (reportData == null) {
//                throw new RuntimeException("No report data available");
//            }
//            
//            Sheet sheet = workbook.createSheet("Department Performance Report");
//            sheet.setDisplayGridlines(false);
//            sheet.setFitToPage(true);
//            
//            // Create styles
//            CellStyle titleStyle = getTitleStyle(workbook);
//            CellStyle subtitleStyle = getSubtitleStyle(workbook);
//            CellStyle sectionHeaderStyle = getSectionHeaderStyle(workbook);
//            CellStyle tableHeaderStyle = getTableHeaderStyle(workbook);
//            CellStyle labelStyle = getLabelStyle(workbook);
//            CellStyle labelLeftStyle = getLabelLeftStyle(workbook);
//            CellStyle footerStyle = getFooterStyle(workbook);
//            
//            int rowNum = 0;
//            int maxCols = 7;
//            
//            // ==================== HEADER SECTION ====================
//            
//            // Company Name
//            Row companyRow = sheet.createRow(rowNum++);
//            companyRow.setHeightInPoints(25);
//            Cell companyCell = companyRow.createCell(0);
//            companyCell.setCellValue(COMPANY_NAME);
//            companyCell.setCellStyle(subtitleStyle);
//            sheet.addMergedRegion(new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1));
//            applyBorderToMergedRegion(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), subtitleStyle);
//            
//            // Report Title
//            Row titleRow = sheet.createRow(rowNum++);
//            titleRow.setHeightInPoints(45);
//            Cell titleCell = titleRow.createCell(0);
//            titleCell.setCellValue(REPORT_NAME);
//            titleCell.setCellStyle(titleStyle);
//            sheet.addMergedRegion(new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1));
//            applyBorderToMergedRegion(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), titleStyle);
//            
//            rowNum++; // empty row
//            
//            // ==================== REPORT INFORMATION SECTION ====================
//            Row infoHeaderRow = sheet.createRow(rowNum++);
//            infoHeaderRow.setHeightInPoints(22);
//            Cell infoHeaderCell = infoHeaderRow.createCell(0);
//            infoHeaderCell.setCellValue("REPORT INFORMATION");
//            infoHeaderCell.setCellStyle(sectionHeaderStyle);
//            sheet.addMergedRegion(new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1));
//            applyBorderToMergedRegion(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), sectionHeaderStyle);
//            
//            // Info rows
//            String[][] infoData = {
//                {"Appraisal Cycle:", getDisplayValue(reportData.getCycleName())},
//                {"Period:", getDisplayValue(reportData.getCycleStartDate() != null && reportData.getCycleEndDate() != null ? 
//                    reportData.getCycleStartDate().format(DATE_FORMATTER) + " - " + reportData.getCycleEndDate().format(DATE_FORMATTER) : "-")},
//                {"Report Date:", LocalDateTime.now().format(DATETIME_FORMATTER)},
//                {"Generated By:", currentUser != null ? currentUser.getStaffName() : "System"}
//            };
//            
//            for (String[] rowData : infoData) {
//                Row row = sheet.createRow(rowNum++);
//                row.setHeightInPoints(18);
//                addCellWithStyle(row, 0, rowData[0], labelStyle);
//                addCellWithStyle(row, 1, rowData[1], getDataLeftStyle(workbook, true));
//                sheet.addMergedRegion(new CellRangeAddress(rowNum-1, rowNum-1, 1, maxCols - 1));
//                applyBorderToMergedRegion(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 1, maxCols - 1), getDataLeftStyle(workbook, true));
//            }
//            
//            rowNum++; // empty row
//            
//            // ==================== MAIN TABLE SECTION ====================
//            // Table Headers: No. | Department | KPI Score | Appraisal Score | Combined Score | Staff Count | Rating
//            String[] headers = {"No.", "Department", "KPI Score", "Appraisal Score", "Combined Score", "Staff Count", "Rating"};
//            
//            Row tableHeaderRow = sheet.createRow(rowNum++);
//            tableHeaderRow.setHeightInPoints(25);
//            
//            for (int i = 0; i < headers.length; i++) {
//                Cell cell = tableHeaderRow.createCell(i);
//                cell.setCellValue(headers[i]);
//                cell.setCellStyle(tableHeaderStyle);
//                // Set column widths
//                if (i == 0) sheet.setColumnWidth(i, 3500);      // No.
//                if (i == 1) sheet.setColumnWidth(i, 8000);      // Department
//                if (i == 2) sheet.setColumnWidth(i, 5000);      // KPI Score
//                if (i == 3) sheet.setColumnWidth(i, 5500);      // Appraisal Score
//                if (i == 4) sheet.setColumnWidth(i, 5500);      // Combined Score
//                if (i == 5) sheet.setColumnWidth(i, 4500);      // Staff Count
//                if (i == 6) sheet.setColumnWidth(i, 5000);      // Rating
//            }
//            
//            // Data rows
//            boolean isEven = true;
//            int serialNo = 1;
//            int dataStartRow = rowNum;
//            
//            if (reportData.getDepartments() != null && !reportData.getDepartments().isEmpty()) {
//                for (DepartmentComparisonDTO dept : reportData.getDepartments()) {
//                    Row dataRow = sheet.createRow(rowNum++);
//                    dataRow.setHeightInPoints(18);
//                    
//                    addCellWithStyle(dataRow, 0, String.valueOf(serialNo++), getDataCenterStyle(workbook, isEven));
//                    addCellWithStyle(dataRow, 1, getDisplayValue(dept.getDepartmentName()), getDataLeftStyle(workbook, isEven));
//                    addNumericCellWithStyle(dataRow, 2, dept.getDepartmentKpiScore(), getDataRightStyle(workbook, isEven));
//                    addNumericCellWithStyle(dataRow, 3, dept.getAverageAppraisalScore(), getDataRightStyle(workbook, isEven));
//                    addNumericCellWithStyle(dataRow, 4, dept.getCombinedScore(), getDataRightStyle(workbook, isEven));
//                    addCellWithStyle(dataRow, 5, String.valueOf(dept.getTotalEmployeeCount()), getDataCenterStyle(workbook, isEven));
//                    addCellWithStyle(dataRow, 6, getDisplayValue(dept.getCombinedRating()), getDataCenterStyle(workbook, isEven));
//                    
//                    isEven = !isEven;
//                }
//            } else {
//                Row emptyRow = sheet.createRow(rowNum++);
//                Cell emptyCell = emptyRow.createCell(0);
//                emptyCell.setCellValue("No data available for the selected criteria");
//                emptyCell.setCellStyle(getDataCenterStyle(workbook, true));
//                sheet.addMergedRegion(new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1));
//                applyBorderToMergedRegion(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), getDataCenterStyle(workbook, true));
//            }
//            
//            // ==================== FOOTER SECTION ====================
//            rowNum++; // empty row
//            
//            Row footerRow = sheet.createRow(rowNum++);
//            footerRow.setHeightInPoints(20);
//            Cell footerCell = footerRow.createCell(0);
//            footerCell.setCellValue("This report is system-generated and does not require signature. For inquiries, please contact HR Department.");
//            footerCell.setCellStyle(footerStyle);
//            sheet.addMergedRegion(new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1));
//            applyBorderToMergedRegion(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), footerStyle);
//            
//            // ==================== PAGE SETUP FOR PRINTING ====================
//            PrintSetup printSetup = sheet.getPrintSetup();
//            printSetup.setLandscape(true);
//            printSetup.setFitWidth((short) 1);
//            printSetup.setFitHeight((short) 0);
//            
//            // Set rows to repeat on each page
//            sheet.setRepeatingRows(new CellRangeAddress(0, dataStartRow - 1, -1, -1));
//            
//            // Header for printed pages
//            Header header = sheet.getHeader();
//            header.setLeft(COMPANY_NAME);
//            header.setCenter(REPORT_NAME);
//            header.setRight("Confidential");
//            
//            // Footer with page number for printed pages
//            Footer footer = sheet.getFooter();
//            footer.setLeft("Generated: " + LocalDateTime.now().format(DATE_FORMATTER));
//            footer.setCenter("Page &P of &N");
//            footer.setRight(COMPANY_NAME);
//            
//            // Set margins
//            sheet.setMargin(Sheet.TopMargin, 0.75);
//            sheet.setMargin(Sheet.BottomMargin, 0.75);
//            sheet.setMargin(Sheet.LeftMargin, 0.5);
//            sheet.setMargin(Sheet.RightMargin, 0.5);
//            
//            // Auto-size columns (additional adjustment)
//            for (int i = 0; i < headers.length; i++) {
//                sheet.autoSizeColumn(i);
//                int currentWidth = sheet.getColumnWidth(i);
//                sheet.setColumnWidth(i, Math.min(Math.max(currentWidth + 512, 4500), 20000));
//            }
//            
//            // Log audit
//            if (auditLogService != null && currentUser != null) {
//                auditLogService.logReportAudit(
//                    currentUser.getId(),
//                    "REPORT",
//                    "EXPORT_DEPARTMENT_COMPARISON_EXCEL",
//                    "Cycle: " + request.getCycleId(),
//                    httpRequest
//                );
//            }
//            
//            workbook.write(outputStream);
//            byte[] excelBytes = outputStream.toByteArray();
//            
//            log.info("Excel file generated successfully. Size: {} bytes", excelBytes.length);
//            
//            if (excelBytes.length == 0) {
//                throw new RuntimeException("Generated Excel file is empty");
//            }
//            
//            return excelBytes;
//            
//        } catch (Exception e) {
//            log.error("Excel export failed: {}", e.getMessage(), e);
//            throw new RuntimeException("Failed to export Excel: " + e.getMessage(), e);
//        }
//    }
//    
//    // ==================== HELPER METHODS ====================
//    
//    private void applyBorderToMergedRegion(Sheet sheet, CellRangeAddress region, CellStyle style) {
//        RegionUtil.setBorderTop(style.getBorderTop(), region, sheet);
//        RegionUtil.setBorderBottom(style.getBorderBottom(), region, sheet);
//        RegionUtil.setBorderLeft(style.getBorderLeft(), region, sheet);
//        RegionUtil.setBorderRight(style.getBorderRight(), region, sheet);
//    }
//    
//    private void addCellWithStyle(Row row, int col, String value, CellStyle style) {
//        Cell cell = row.createCell(col);
//        cell.setCellValue(value != null ? value : "");
//        cell.setCellStyle(style);
//    }
//    
//    private void addNumericCellWithStyle(Row row, int col, Number value, CellStyle style) {
//        Cell cell = row.createCell(col);
//        if (value != null) {
//            cell.setCellValue(value.doubleValue());
//        } else {
//            cell.setCellValue(0);
//        }
//        cell.setCellStyle(style);
//    }
//}


package com.spring.service;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.ss.util.RegionUtil;
import org.apache.poi.xssf.usermodel.XSSFCellStyle;
import org.apache.poi.xssf.usermodel.XSSFColor;
import org.apache.poi.xssf.usermodel.XSSFFont;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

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
public class DepartmentComparisonExcelService {

    private final DepartmentComparisonService comparisonService;
    private final AuditLogService auditLogService;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd-MM-yyyy");
    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm:ss");
    private static final String COMPANY_NAME = "ACE Data Systems Ltd.";
    private static final String REPORT_NAME = "Department Performance Comparison Report";

    // ==================== COLOR DEFINITIONS ====================
    private static final XSSFColor COLOR_PRIMARY = new XSSFColor(new java.awt.Color(4, 79, 118), null);
    private static final XSSFColor COLOR_HEADER = new XSSFColor(new java.awt.Color(220, 235, 245), null);
    private static final XSSFColor COLOR_ROW_ODD = new XSSFColor(new java.awt.Color(255, 255, 255), null);
    private static final XSSFColor COLOR_ROW_EVEN = new XSSFColor(new java.awt.Color(248, 249, 250), null);
    private static final XSSFColor COLOR_LABEL = new XSSFColor(new java.awt.Color(240, 242, 245), null);
    private static final XSSFColor COLOR_FOOTER = new XSSFColor(new java.awt.Color(240, 242, 245), null);

    // ==================== STYLE METHODS ====================
    
    private CellStyle getTitleStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        XSSFFont font = (XSSFFont) workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 18);
        font.setFontName("Calibri");
        font.setColor(IndexedColors.WHITE.getIndex());
        style.setFont(font);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        xssfStyle.setFillForegroundColor(COLOR_PRIMARY);
        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.THIN);
        return style;
    }
    
    private CellStyle getSubtitleStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 10);
        font.setFontName("Calibri");
        font.setColor(IndexedColors.WHITE.getIndex());
        style.setFont(font);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        xssfStyle.setFillForegroundColor(COLOR_PRIMARY);
        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        
        style.setAlignment(HorizontalAlignment.LEFT);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.THIN);
        return style;
    }
    
    private CellStyle getSectionHeaderStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 12);
        font.setFontName("Calibri");
        font.setColor(IndexedColors.WHITE.getIndex());
        style.setFont(font);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        xssfStyle.setFillForegroundColor(COLOR_PRIMARY);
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
        font.setFontHeightInPoints((short) 11);
        font.setFontName("Calibri");
        font.setColor(IndexedColors.BLACK.getIndex());
        style.setFont(font);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        xssfStyle.setFillForegroundColor(COLOR_HEADER);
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
        font.setFontName("Calibri");
        style.setFont(font);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        xssfStyle.setFillForegroundColor(COLOR_LABEL);
        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        
        style.setAlignment(HorizontalAlignment.RIGHT);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.THIN);
        return style;
    }
    
    private CellStyle getLabelLeftStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 10);
        font.setFontName("Calibri");
        style.setFont(font);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        xssfStyle.setFillForegroundColor(COLOR_LABEL);
        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        
        style.setAlignment(HorizontalAlignment.LEFT);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.THIN);
        return style;
    }
    
    private CellStyle getDataLeftStyle(Workbook workbook, boolean isEven) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setFontHeightInPoints((short) 10);
        font.setFontName("Calibri");
        style.setFont(font);
        
        setAllBorders(style, BorderStyle.THIN);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setAlignment(HorizontalAlignment.LEFT);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        if (isEven) {
            xssfStyle.setFillForegroundColor(COLOR_ROW_EVEN);
        } else {
            xssfStyle.setFillForegroundColor(COLOR_ROW_ODD);
        }
        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        return style;
    }
    
    private CellStyle getDataRightStyle(Workbook workbook, boolean isEven) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setFontHeightInPoints((short) 10);
        font.setFontName("Calibri");
        style.setFont(font);
        
        setAllBorders(style, BorderStyle.THIN);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setAlignment(HorizontalAlignment.RIGHT);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        if (isEven) {
            xssfStyle.setFillForegroundColor(COLOR_ROW_EVEN);
        } else {
            xssfStyle.setFillForegroundColor(COLOR_ROW_ODD);
        }
        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        return style;
    }
    
    private CellStyle getDataCenterStyle(Workbook workbook, boolean isEven) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setFontHeightInPoints((short) 10);
        font.setFontName("Calibri");
        style.setFont(font);
        
        setAllBorders(style, BorderStyle.THIN);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setAlignment(HorizontalAlignment.CENTER);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        if (isEven) {
            xssfStyle.setFillForegroundColor(COLOR_ROW_EVEN);
        } else {
            xssfStyle.setFillForegroundColor(COLOR_ROW_ODD);
        }
        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        return style;
    }
    
    private CellStyle getFooterStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setItalic(true);
        font.setFontHeightInPoints((short) 9);
        font.setFontName("Calibri");
        font.setColor(IndexedColors.GREY_50_PERCENT.getIndex());
        style.setFont(font);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        xssfStyle.setFillForegroundColor(COLOR_FOOTER);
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
    
    private String getDisplayValue(String value) {
        if (value == null || value.equals("N/A") || value.trim().isEmpty()) {
            return "-";
        }
        return value;
    }
    
    private String formatScore(BigDecimal score) {
        if (score == null) return "0%";
        return String.format("%.1f%%", score);
    }
    
    // ==================== MAIN EXPORT METHOD ====================
    
    public byte[] exportToExcel(DepartmentComparisonRequestDTO request, 
                                UserEntity currentUser, 
                                HttpServletRequest httpRequest) {
        
        log.info("=== Exporting Department Comparison Report to Excel ===");
        log.info("Cycle ID: {}", request.getCycleId());
        
        try (Workbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
            
            DepartmentComparisonResponseDTO reportData = comparisonService
                .generateDepartmentComparisonReport(request, currentUser, httpRequest);
            
            if (reportData == null) {
                throw new RuntimeException("No report data available");
            }
            
            Sheet sheet = workbook.createSheet("Department Performance Report");
            sheet.setDisplayGridlines(false);
            sheet.setFitToPage(true);
            
            // Create styles
            CellStyle titleStyle = getTitleStyle(workbook);
            CellStyle subtitleStyle = getSubtitleStyle(workbook);
            CellStyle sectionHeaderStyle = getSectionHeaderStyle(workbook);
            CellStyle tableHeaderStyle = getTableHeaderStyle(workbook);
            CellStyle labelStyle = getLabelStyle(workbook);
            CellStyle labelLeftStyle = getLabelLeftStyle(workbook);
            CellStyle footerStyle = getFooterStyle(workbook);
            
            int rowNum = 0;
            int maxCols = 7;
            
            // ==================== HEADER SECTION ====================
            
            // Company Name
            Row companyRow = sheet.createRow(rowNum++);
            companyRow.setHeightInPoints(25);
            Cell companyCell = companyRow.createCell(0);
            companyCell.setCellValue(COMPANY_NAME);
            companyCell.setCellStyle(subtitleStyle);
            sheet.addMergedRegion(new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1));
            applyBorderToMergedRegion(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), subtitleStyle);
            
            // Report Title
            Row titleRow = sheet.createRow(rowNum++);
            titleRow.setHeightInPoints(45);
            Cell titleCell = titleRow.createCell(0);
            titleCell.setCellValue(REPORT_NAME);
            titleCell.setCellStyle(titleStyle);
            sheet.addMergedRegion(new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1));
            applyBorderToMergedRegion(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), titleStyle);
            
            rowNum++; // empty row
            
            // ==================== REPORT INFORMATION SECTION ====================
            Row infoHeaderRow = sheet.createRow(rowNum++);
            infoHeaderRow.setHeightInPoints(22);
            Cell infoHeaderCell = infoHeaderRow.createCell(0);
            infoHeaderCell.setCellValue("REPORT INFORMATION");
            infoHeaderCell.setCellStyle(sectionHeaderStyle);
            sheet.addMergedRegion(new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1));
            applyBorderToMergedRegion(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), sectionHeaderStyle);
            
            // Info rows
            String[][] infoData = {
                {"Appraisal Cycle:", getDisplayValue(reportData.getCycleName())},
                {"Period:", getDisplayValue(reportData.getCycleStartDate() != null && reportData.getCycleEndDate() != null ? 
                    reportData.getCycleStartDate().format(DATE_FORMATTER) + " - " + reportData.getCycleEndDate().format(DATE_FORMATTER) : "-")},
                {"Report Date:", LocalDateTime.now().format(DATETIME_FORMATTER)},
                {"Generated By:", currentUser != null ? currentUser.getStaffName() : "System"}
            };
            
            for (String[] rowData : infoData) {
                Row row = sheet.createRow(rowNum++);
                row.setHeightInPoints(18);
                addCellWithStyle(row, 0, rowData[0], labelStyle);
                addCellWithStyle(row, 1, rowData[1], getDataLeftStyle(workbook, true));
                sheet.addMergedRegion(new CellRangeAddress(rowNum-1, rowNum-1, 1, maxCols - 1));
                applyBorderToMergedRegion(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 1, maxCols - 1), getDataLeftStyle(workbook, true));
            }
            
            rowNum++; // empty row
            
            // ==================== MAIN TABLE SECTION ====================
            // Table Headers: No. | Department | KPI Score | Appraisal Score | Combined Score | Staff Count | Rating
            String[] headers = {"No.", "Department", "KPI Score", "Appraisal Score", "Combined Score", "Staff Count", "Rating"};
            
            Row tableHeaderRow = sheet.createRow(rowNum++);
            tableHeaderRow.setHeightInPoints(25);
            
            for (int i = 0; i < headers.length; i++) {
                Cell cell = tableHeaderRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(tableHeaderStyle);
                // Set column widths
                if (i == 0) sheet.setColumnWidth(i, 3500);      // No.
                if (i == 1) sheet.setColumnWidth(i, 8000);      // Department
                if (i == 2) sheet.setColumnWidth(i, 5000);      // KPI Score
                if (i == 3) sheet.setColumnWidth(i, 5500);      // Appraisal Score
                if (i == 4) sheet.setColumnWidth(i, 5500);      // Combined Score
                if (i == 5) sheet.setColumnWidth(i, 4500);      // Staff Count
                if (i == 6) sheet.setColumnWidth(i, 5000);      // Rating
            }
            
            // Data rows
            boolean isEven = true;
            int serialNo = 1;
            int dataStartRow = rowNum;
            
            if (reportData.getDepartments() != null && !reportData.getDepartments().isEmpty()) {
                for (DepartmentComparisonDTO dept : reportData.getDepartments()) {
                    Row dataRow = sheet.createRow(rowNum++);
                    dataRow.setHeightInPoints(18);
                    
                    addCellWithStyle(dataRow, 0, String.valueOf(serialNo++), getDataCenterStyle(workbook, isEven));
                    addCellWithStyle(dataRow, 1, getDisplayValue(dept.getDepartmentName()), getDataLeftStyle(workbook, isEven));
                    addNumericCellWithStyle(dataRow, 2, dept.getDepartmentKpiScore(), getDataRightStyle(workbook, isEven));
                    addNumericCellWithStyle(dataRow, 3, dept.getAverageAppraisalScore(), getDataRightStyle(workbook, isEven));
                    addNumericCellWithStyle(dataRow, 4, dept.getCombinedScore(), getDataRightStyle(workbook, isEven));
                    addCellWithStyle(dataRow, 5, String.valueOf(dept.getTotalEmployeeCount()), getDataCenterStyle(workbook, isEven));
                    addCellWithStyle(dataRow, 6, getDisplayValue(dept.getCombinedRating()), getDataCenterStyle(workbook, isEven));
                    
                    isEven = !isEven;
                }
            } else {
                Row emptyRow = sheet.createRow(rowNum++);
                Cell emptyCell = emptyRow.createCell(0);
                emptyCell.setCellValue("No data available for the selected criteria");
                emptyCell.setCellStyle(getDataCenterStyle(workbook, true));
                sheet.addMergedRegion(new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1));
                applyBorderToMergedRegion(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), getDataCenterStyle(workbook, true));
            }
            
            // ==================== FOOTER SECTION ====================
            rowNum++; // empty row
            
            Row footerRow = sheet.createRow(rowNum++);
            footerRow.setHeightInPoints(20);
            Cell footerCell = footerRow.createCell(0);
            footerCell.setCellValue("This report is system-generated and does not require signature. For inquiries, please contact HR Department.");
            footerCell.setCellStyle(footerStyle);
            sheet.addMergedRegion(new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1));
            applyBorderToMergedRegion(sheet, new CellRangeAddress(rowNum-1, rowNum-1, 0, maxCols - 1), footerStyle);
            
            // ==================== PAGE SETUP FOR PRINTING ====================
            PrintSetup printSetup = sheet.getPrintSetup();
            printSetup.setLandscape(true);
            printSetup.setFitWidth((short) 1);
            printSetup.setFitHeight((short) 0);
            
            // Set rows to repeat on each page
            sheet.setRepeatingRows(new CellRangeAddress(0, dataStartRow - 1, -1, -1));
            
            // Header for printed pages
            Header header = sheet.getHeader();
            header.setLeft(COMPANY_NAME);
            header.setCenter(REPORT_NAME);
            header.setRight("Confidential");
            
            // Footer with page number for printed pages
            Footer footer = sheet.getFooter();
            footer.setLeft("Generated: " + LocalDateTime.now().format(DATE_FORMATTER));
            footer.setCenter("Page &P of &N");
            footer.setRight(COMPANY_NAME);
            
            // Set margins
            sheet.setMargin(Sheet.TopMargin, 0.75);
            sheet.setMargin(Sheet.BottomMargin, 0.75);
            sheet.setMargin(Sheet.LeftMargin, 0.5);
            sheet.setMargin(Sheet.RightMargin, 0.5);
            
            // Auto-size columns (additional adjustment)
            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
                int currentWidth = sheet.getColumnWidth(i);
                sheet.setColumnWidth(i, Math.min(Math.max(currentWidth + 512, 4500), 20000));
            }
            
            // Log audit
            if (auditLogService != null && currentUser != null) {
                auditLogService.logReportAudit(
                    currentUser.getId(),
                    "REPORT",
                    "EXPORT_DEPARTMENT_COMPARISON_EXCEL",
                    "Cycle: " + request.getCycleId(),
                    httpRequest
                );
            }
            
            workbook.write(outputStream);
            byte[] excelBytes = outputStream.toByteArray();
            
            log.info("Excel file generated successfully. Size: {} bytes", excelBytes.length);
            
            if (excelBytes.length == 0) {
                throw new RuntimeException("Generated Excel file is empty");
            }
            
            return excelBytes;
            
        } catch (Exception e) {
            log.error("Excel export failed: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to export Excel: " + e.getMessage(), e);
        }
    }
    
    // ==================== HELPER METHODS ====================
    
    private void applyBorderToMergedRegion(Sheet sheet, CellRangeAddress region, CellStyle style) {
        RegionUtil.setBorderTop(style.getBorderTop(), region, sheet);
        RegionUtil.setBorderBottom(style.getBorderBottom(), region, sheet);
        RegionUtil.setBorderLeft(style.getBorderLeft(), region, sheet);
        RegionUtil.setBorderRight(style.getBorderRight(), region, sheet);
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
}