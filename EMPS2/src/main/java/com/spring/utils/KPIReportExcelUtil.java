package com.spring.utils;

import com.spring.dto.KPIReportFilterRequestDTO;
import com.spring.dto.KPIReportRowDTO;
import com.spring.dto.KPIReportSummaryDTO;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.ss.util.RegionUtil;
import org.apache.poi.xssf.usermodel.XSSFCellStyle;
import org.apache.poi.xssf.usermodel.XSSFColor;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Component
public class KPIReportExcelUtil {

    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");

    // Colors
    private XSSFColor getHeaderColor() {
        return new XSSFColor(new java.awt.Color(4, 79, 118), null); // Deep Ocean Blue
    }

    private XSSFColor getSubHeaderColor() {
        return new XSSFColor(new java.awt.Color(220, 235, 245), null); // Light Blue
    }

    private XSSFColor getEvenRowColor() {
        return new XSSFColor(new java.awt.Color(245, 245, 245), null); // Light Gray
    }

    // ==================== STYLE METHODS ====================

    private CellStyle getTitleStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 16);
        font.setColor(IndexedColors.WHITE.getIndex());
        style.setFont(font);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        xssfStyle.setFillForegroundColor(getHeaderColor());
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
        font.setFontHeightInPoints((short) 12);
        style.setFont(font);
        style.setAlignment(HorizontalAlignment.LEFT);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.THIN);
        return style;
    }

    private CellStyle getRatingDistributionTitleStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 12);
        font.setColor(IndexedColors.WHITE.getIndex());
        style.setFont(font);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        xssfStyle.setFillForegroundColor(getHeaderColor());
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
        style.setFont(font);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        xssfStyle.setFillForegroundColor(getSubHeaderColor());
        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.THIN);
        return style;
    }

    private CellStyle getDataStyle(Workbook workbook, boolean isEven) {
        CellStyle style = workbook.createCellStyle();
        setAllBorders(style, BorderStyle.THIN);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setAlignment(HorizontalAlignment.LEFT);
        if (isEven) {
            XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
            xssfStyle.setFillForegroundColor(getEvenRowColor());
            xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        }
        return style;
    }

    private CellStyle getNumberStyle(Workbook workbook, boolean isEven) {
        CellStyle style = getDataStyle(workbook, isEven);
        style.setAlignment(HorizontalAlignment.RIGHT);
        return style;
    }

    // ✅ CHANGED: Rating column now LEFT-ALIGNED instead of CENTERED
    private CellStyle getRatingStyle(Workbook workbook, boolean isEven) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(false);
        font.setFontHeightInPoints((short) 10);
        style.setFont(font);
        style.setAlignment(HorizontalAlignment.LEFT);  // Changed from CENTER to LEFT
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.THIN);
        if (isEven) {
            XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
            xssfStyle.setFillForegroundColor(getEvenRowColor());
            xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        }
        return style;
    }

    private CellStyle getFooterStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setItalic(true);
        font.setFontHeightInPoints((short) 9);
        style.setFont(font);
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

    private void addCellWithStyle(Row row, int col, String value, CellStyle style) {
        Cell cell = row.createCell(col);
        cell.setCellValue(value != null ? value : "");
        cell.setCellStyle(style);
    }

    private void addNumberCell(Row row, int col, BigDecimal value, CellStyle style) {
        Cell cell = row.createCell(col);
        if (value != null) {
            cell.setCellValue(value.doubleValue());
        } else {
            cell.setCellValue(0);
        }
        cell.setCellStyle(style);
    }

    // ==================== MAIN METHOD ====================

    public byte[] generateKPIReportExcel(
            List<KPIReportRowDTO> rows,
            KPIReportSummaryDTO summary,
            String cycleName,
            KPIReportFilterRequestDTO filter) {

        Workbook workbook = new XSSFWorkbook();
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

        try {
            CellStyle titleStyle = getTitleStyle(workbook);
            CellStyle sectionHeaderStyle = getSectionHeaderStyle(workbook);
            CellStyle ratingDistributionTitleStyle = getRatingDistributionTitleStyle(workbook);
            CellStyle tableHeaderStyle = getTableHeaderStyle(workbook);
            CellStyle footerStyle = getFooterStyle(workbook);

            Sheet sheet = workbook.createSheet("KPI Performance Report");
            sheet.setDisplayGridlines(true);

            int rowNum = 0;
            int maxCols = 6;

            // ==================== TITLE SECTION ====================
            Row titleRow = sheet.createRow(rowNum++);
            titleRow.setHeightInPoints(45);
            Cell titleCell = titleRow.createCell(0);
            titleCell.setCellValue("KPI PERFORMANCE REPORT");
            titleCell.setCellStyle(titleStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(0, 0, 0, maxCols - 1), titleStyle);

            rowNum++;

            // ==================== REPORT INFO SECTION ====================
            Row cycleRow = sheet.createRow(rowNum++);
            addCellWithStyle(cycleRow, 0, "Appraisal Cycle:", sectionHeaderStyle);
            addCellWithStyle(cycleRow, 1, cycleName != null ? cycleName : "N/A", getDataStyle(workbook, true));
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 1, maxCols - 1), getDataStyle(workbook, true));

            Row dateRow = sheet.createRow(rowNum++);
            addCellWithStyle(dateRow, 0, "Generated Date:", sectionHeaderStyle);
            addCellWithStyle(dateRow, 1, LocalDateTime.now().format(DATETIME_FORMATTER), getDataStyle(workbook, false));
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 1, maxCols - 1), getDataStyle(workbook, false));

            Row totalRow = sheet.createRow(rowNum++);
            addCellWithStyle(totalRow, 0, "Total Employees:", sectionHeaderStyle);
            addCellWithStyle(totalRow, 1, String.valueOf(summary.getTotalEmployees()), getDataStyle(workbook, true));
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 1, maxCols - 1), getDataStyle(workbook, true));

            Row avgRow = sheet.createRow(rowNum++);
            addCellWithStyle(avgRow, 0, "Overall Average Score:", sectionHeaderStyle);
            addNumberCell(avgRow, 1, summary.getOverallAverageScore(), getNumberStyle(workbook, false));
            addCellWithStyle(avgRow, 2, "%", getDataStyle(workbook, false));
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 1, maxCols - 1), getDataStyle(workbook, false));

            rowNum++;

            // ==================== TABLE HEADERS ====================
            Row headerRow = sheet.createRow(rowNum++);
            headerRow.setHeightInPoints(25);
            String[] headers = {"Employee Name", "Employee No", "Position", "Department", "Total Score", "Rating"};
            
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(tableHeaderStyle);
            }

            // ==================== DATA ROWS ====================
            Map<Long, KPIReportRowDTO> employeeMap = new LinkedHashMap<>();
            for (KPIReportRowDTO row : rows) {
                if (!employeeMap.containsKey(row.getEmployeeId())) {
                    employeeMap.put(row.getEmployeeId(), row);
                }
            }
            
            List<KPIReportRowDTO> uniqueEmployees = new ArrayList<>(employeeMap.values());
            boolean isEven = false;
            
            for (KPIReportRowDTO employee : uniqueEmployees) {
                Row dataRow = sheet.createRow(rowNum++);
                dataRow.setHeightInPoints(20);
                
                CellStyle currentDataStyle = getDataStyle(workbook, isEven);
                CellStyle currentNumberStyle = getNumberStyle(workbook, isEven);
                CellStyle currentRatingStyle = getRatingStyle(workbook, isEven);  // ✅ Rating style with left alignment
                
                addCellWithStyle(dataRow, 0, employee.getEmployeeName(), currentDataStyle);
                addCellWithStyle(dataRow, 1, employee.getEmployeeNo(), currentDataStyle);
                addCellWithStyle(dataRow, 2, employee.getPositionName(), currentDataStyle);
                addCellWithStyle(dataRow, 3, employee.getDepartmentName(), currentDataStyle);
                
                Cell totalScoreCell = dataRow.createCell(4);
                BigDecimal totalScore = employee.getTotalScore();
                if (totalScore != null) {
                    totalScoreCell.setCellValue(totalScore.doubleValue());
                } else {
                    totalScoreCell.setCellValue(0);
                }
                totalScoreCell.setCellStyle(currentNumberStyle);
                
                // ✅ Rating cell now uses left-aligned style
                Cell ratingCell = dataRow.createCell(5);
                String rating = employee.getRatingLabel() != null ? employee.getRatingLabel() : "N/A";
                ratingCell.setCellValue(rating);
                ratingCell.setCellStyle(currentRatingStyle);
                
                isEven = !isEven;
            }

            rowNum += 2;

            // ==================== RATING DISTRIBUTION SECTION ====================
            Row ratingDistRow = sheet.createRow(rowNum++);
            Cell ratingDistCell = ratingDistRow.createCell(0);
            ratingDistCell.setCellValue("Rating Distribution:");
            ratingDistCell.setCellStyle(ratingDistributionTitleStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 0, 1), ratingDistributionTitleStyle);

            if (summary.getRatingDistribution() != null) {
                int ratingRowIndex = 0;
                for (Map.Entry<String, Integer> entry : summary.getRatingDistribution().entrySet()) {
                    Row ratingRow = sheet.createRow(rowNum++);
                    addCellWithStyle(ratingRow, 0, entry.getKey() + ":", getDataStyle(workbook, ratingRowIndex % 2 == 0));
                    addCellWithStyle(ratingRow, 1, String.valueOf(entry.getValue()), getNumberStyle(workbook, ratingRowIndex % 2 == 0));
                    ratingRowIndex++;
                }
            }

            rowNum++;

            // ==================== POSITION SUMMARY ====================
            if (summary.getPositionSummaries() != null && !summary.getPositionSummaries().isEmpty()) {
                Row posHeaderRow = sheet.createRow(rowNum++);
                addCellWithStyle(posHeaderRow, 0, "Performance by Position:", sectionHeaderStyle);
                addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 0, maxCols - 1), sectionHeaderStyle);
                
                Row posSubHeader = sheet.createRow(rowNum++);
                addCellWithStyle(posSubHeader, 0, "Position", tableHeaderStyle);
                addCellWithStyle(posSubHeader, 1, "Employee Count", tableHeaderStyle);
                addCellWithStyle(posSubHeader, 2, "Average Score (%)", tableHeaderStyle);
                addCellWithStyle(posSubHeader, 3, "Best Rating", tableHeaderStyle);
                
                int posIndex = 0;
                for (Map.Entry<String, KPIReportSummaryDTO.PositionSummary> entry : summary.getPositionSummaries().entrySet()) {
                    KPIReportSummaryDTO.PositionSummary pos = entry.getValue();
                    Row posRow = sheet.createRow(rowNum++);
                    addCellWithStyle(posRow, 0, pos.getPositionName(), getDataStyle(workbook, posIndex % 2 == 0));
                    addCellWithStyle(posRow, 1, String.valueOf(pos.getEmployeeCount()), getNumberStyle(workbook, posIndex % 2 == 0));
                    addNumberCell(posRow, 2, pos.getAverageScore(), getNumberStyle(workbook, posIndex % 2 == 0));
                    addCellWithStyle(posRow, 3, pos.getBestRating(), getDataStyle(workbook, posIndex % 2 == 0));
                    posIndex++;
                }
                
                rowNum++;
            }

            // ==================== DEPARTMENT SUMMARY ====================
            if (summary.getDepartmentSummaries() != null && !summary.getDepartmentSummaries().isEmpty()) {
                Row deptHeaderRow = sheet.createRow(rowNum++);
                addCellWithStyle(deptHeaderRow, 0, "Performance by Department:", sectionHeaderStyle);
                addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 0, maxCols - 1), sectionHeaderStyle);
                
                Row deptSubHeader = sheet.createRow(rowNum++);
                addCellWithStyle(deptSubHeader, 0, "Department", tableHeaderStyle);
                addCellWithStyle(deptSubHeader, 1, "Employee Count", tableHeaderStyle);
                addCellWithStyle(deptSubHeader, 2, "Average Score (%)", tableHeaderStyle);
                addCellWithStyle(deptSubHeader, 3, "Best Rating", tableHeaderStyle);
                
                int deptIndex = 0;
                for (Map.Entry<String, KPIReportSummaryDTO.DepartmentSummary> entry : summary.getDepartmentSummaries().entrySet()) {
                    KPIReportSummaryDTO.DepartmentSummary dept = entry.getValue();
                    Row deptRow = sheet.createRow(rowNum++);
                    addCellWithStyle(deptRow, 0, dept.getDepartmentName(), getDataStyle(workbook, deptIndex % 2 == 0));
                    addCellWithStyle(deptRow, 1, String.valueOf(dept.getEmployeeCount()), getNumberStyle(workbook, deptIndex % 2 == 0));
                    addNumberCell(deptRow, 2, dept.getAverageScore(), getNumberStyle(workbook, deptIndex % 2 == 0));
                    addCellWithStyle(deptRow, 3, dept.getBestRating(), getDataStyle(workbook, deptIndex % 2 == 0));
                    deptIndex++;
                }
                
                rowNum++;
            }

            // ==================== LEVEL SUMMARY ====================
            if (summary.getLevelSummaries() != null && !summary.getLevelSummaries().isEmpty()) {
                Row levelHeaderRow = sheet.createRow(rowNum++);
                addCellWithStyle(levelHeaderRow, 0, "Performance by Level:", sectionHeaderStyle);
                addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 0, maxCols - 1), sectionHeaderStyle);
                
                Row levelSubHeader = sheet.createRow(rowNum++);
                addCellWithStyle(levelSubHeader, 0, "Level", tableHeaderStyle);
                addCellWithStyle(levelSubHeader, 1, "Employee Count", tableHeaderStyle);
                addCellWithStyle(levelSubHeader, 2, "Average Score (%)", tableHeaderStyle);
                addCellWithStyle(levelSubHeader, 3, "Best Rating", tableHeaderStyle);
                
                int levelIndex = 0;
                for (Map.Entry<String, KPIReportSummaryDTO.LevelSummary> entry : summary.getLevelSummaries().entrySet()) {
                    KPIReportSummaryDTO.LevelSummary level = entry.getValue();
                    Row levelRow = sheet.createRow(rowNum++);
                    addCellWithStyle(levelRow, 0, level.getLevelCode(), getDataStyle(workbook, levelIndex % 2 == 0));
                    addCellWithStyle(levelRow, 1, String.valueOf(level.getEmployeeCount()), getNumberStyle(workbook, levelIndex % 2 == 0));
                    addNumberCell(levelRow, 2, level.getAverageScore(), getNumberStyle(workbook, levelIndex % 2 == 0));
                    addCellWithStyle(levelRow, 3, level.getBestRating(), getDataStyle(workbook, levelIndex % 2 == 0));
                    levelIndex++;
                }
                
                rowNum++;
            }

            // ==================== FOOTER ====================
            Row footerRow = sheet.createRow(rowNum++);
            Cell footerCell = footerRow.createCell(0);
            footerCell.setCellValue("Report Generated by ACE Data Systems Ltd. - Performance Management System");
            footerCell.setCellStyle(footerStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 0, maxCols - 1), footerStyle);

            // ==================== AUTO-SIZE COLUMNS ====================
            for (int i = 0; i <= maxCols - 1; i++) {
                sheet.autoSizeColumn(i);
                int currentWidth = sheet.getColumnWidth(i);
                sheet.setColumnWidth(i, Math.max(currentWidth + 1200, 4000));
            }

            workbook.write(outputStream);
            return outputStream.toByteArray();

        } catch (Exception e) {
            throw new RuntimeException("Error generating KPI Report Excel: " + e.getMessage(), e);
        } finally {
            try {
                workbook.close();
                outputStream.close();
            } catch (Exception e) {
                // ignore
            }
        }
    }
}