package com.spring.utils;

import com.spring.dto.PromotionRecommendationDTO;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.ss.util.RegionUtil;
import org.apache.poi.xssf.usermodel.XSSFCellStyle;
import org.apache.poi.xssf.usermodel.XSSFColor;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Component
public class PromotionRecommendationExcelUtil {

    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("MM/dd/yyyy HH:mm:ss");

    // Deep Ocean Blue Color (#044F76)
    private XSSFColor getDeepOceanBlueColor() {
        return new XSSFColor(new java.awt.Color(4, 79, 118), null);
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
        xssfStyle.setFillForegroundColor(getDeepOceanBlueColor());
        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.MEDIUM);
        return style;
    }

    // ✅ Plain style for section headers (no background color)
    private CellStyle getSectionHeaderStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 11);
        style.setFont(font);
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

    private CellStyle getRecommendationStyle(Workbook workbook, String recommendation) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 10);
        style.setFont(font);
        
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
        if (!isEven) {
            XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
            xssfStyle.setFillForegroundColor(new XSSFColor(new java.awt.Color(245, 245, 245), null));
            xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        }
        return style;
    }

    private CellStyle getNumberStyle(Workbook workbook, boolean isEven) {
        CellStyle style = getDataStyle(workbook, isEven);
        style.setAlignment(HorizontalAlignment.CENTER);
        return style;
    }

    private CellStyle getNotesStyle(Workbook workbook, boolean isEven) {
        CellStyle style = getDataStyle(workbook, isEven);
        style.setWrapText(true);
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

    private CellStyle getSummaryDataStyle(Workbook workbook, boolean isEven) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        style.setFont(font);
        setAllBorders(style, BorderStyle.THIN);
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        if (!isEven) {
            XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
            xssfStyle.setFillForegroundColor(new XSSFColor(new java.awt.Color(245, 245, 245), null));
            xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        }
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

    private String getDisplayValue(String value) {
        if (value == null || value.equals("N/A") || value.trim().isEmpty()) {
            return "";
        }
        return value;
    }

    // ==================== MAIN METHOD ====================

    public byte[] generatePromotionRecommendationExcel(List<PromotionRecommendationDTO> recommendations, Long cycleId, String cycleName) {
        Workbook workbook = new XSSFWorkbook();
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

        try {
            CellStyle titleStyle = getTitleStyle(workbook);
            CellStyle sectionHeaderStyle = getSectionHeaderStyle(workbook);
            CellStyle tableHeaderStyle = getTableHeaderStyle(workbook);
            CellStyle footerStyle = getFooterStyle(workbook);

            Sheet sheet = workbook.createSheet("Promotion Recommendation Report");
            sheet.setDisplayGridlines(true);

            int rowNum = 0;
            int maxCols = 10;

            // ==================== TITLE SECTION ====================
            Row titleRow = sheet.createRow(rowNum++);
            titleRow.setHeightInPoints(45);
            Cell titleCell = titleRow.createCell(0);
            titleCell.setCellValue("PROMOTION AND INCREMENT RECOMMENDATION REPORT");
            titleCell.setCellStyle(titleStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(0, 0, 0, maxCols - 1), titleStyle);

            rowNum++;

            // ==================== REPORT INFO SECTION ====================
            // ✅ Plain styles - no background colors
            Row dateRow = sheet.createRow(rowNum++);
            addCellWithStyle(dateRow, 0, "Generated Date:", sectionHeaderStyle);
            addCellWithStyle(dateRow, 1, LocalDateTime.now().format(DATETIME_FORMATTER), getDataStyle(workbook, true));
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 1, maxCols - 1), getDataStyle(workbook, true));

            Row cycleRow = sheet.createRow(rowNum++);
            addCellWithStyle(cycleRow, 0, "Cycle Name:", sectionHeaderStyle);
            String cycleDisplayName = (cycleName != null && !cycleName.isEmpty()) ? cycleName : "Cycle " + cycleId;
            addCellWithStyle(cycleRow, 1, cycleDisplayName, getDataStyle(workbook, false));
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 1, maxCols - 1), getDataStyle(workbook, false));

            Row totalRow = sheet.createRow(rowNum++);
            addCellWithStyle(totalRow, 0, "Total Employees:", sectionHeaderStyle);
            addCellWithStyle(totalRow, 1, String.valueOf(recommendations.size()), getDataStyle(workbook, true));
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 1, maxCols - 1), getDataStyle(workbook, true));

            rowNum++;

            // ==================== TABLE HEADERS ====================
            Row headerRow = sheet.createRow(rowNum++);
            headerRow.setHeightInPoints(22);
            String[] headers = {"Employee Name", "Employee No", "Current Position", "Current Level", 
                                "Department", "Rating", "Auto Recommendation", "Final Recommendation", 
                                "Recommended Level", "HR Notes"};
            
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(tableHeaderStyle);
            }

            // ==================== DATA ROWS ====================
            boolean isEven = true;
            for (PromotionRecommendationDTO rec : recommendations) {
                Row dataRow = sheet.createRow(rowNum++);
                dataRow.setHeightInPoints(25);
                
                CellStyle currentDataStyle = getDataStyle(workbook, isEven);
                CellStyle currentNumStyle = getNumberStyle(workbook, isEven);
                CellStyle currentNotesStyle = getNotesStyle(workbook, isEven);
                
                String displayRecommendation = rec.getDisplayRecommendationValue();
                CellStyle recommendationStyle = getRecommendationStyle(workbook, displayRecommendation);

                addCellWithStyle(dataRow, 0, getDisplayValue(rec.getEmployeeName()), currentDataStyle);
                addCellWithStyle(dataRow, 1, getDisplayValue(rec.getEmployeeNo()), currentDataStyle);
                addCellWithStyle(dataRow, 2, getDisplayValue(rec.getCurrentPosition()), currentDataStyle);
                addCellWithStyle(dataRow, 3, getDisplayValue(rec.getCurrentLevel()), currentDataStyle);
                addCellWithStyle(dataRow, 4, getDisplayValue(rec.getDepartment()), currentDataStyle);
                addCellWithStyle(dataRow, 5, getDisplayValue(rec.getRatingLabel()), currentNumStyle);
                addCellWithStyle(dataRow, 6, getDisplayValue(rec.getAutoRecommendation()), currentDataStyle);
                
                Cell recCell = dataRow.createCell(7);
                recCell.setCellValue(displayRecommendation);
                recCell.setCellStyle(recommendationStyle);
                
                addCellWithStyle(dataRow, 8, getDisplayValue(rec.getRecommendedLevel()), currentDataStyle);
                addCellWithStyle(dataRow, 9, rec.getHrNotes() != null ? rec.getHrNotes() : "", currentNotesStyle);
                
                isEven = !isEven;
            }

            rowNum++;

            // ==================== SUMMARY SECTION ====================
            Row summaryHeaderRow = sheet.createRow(rowNum++);
            Cell summaryHeaderCell = summaryHeaderRow.createCell(0);
            summaryHeaderCell.setCellValue("SUMMARY STATISTICS");
            summaryHeaderCell.setCellStyle(sectionHeaderStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 0, 1), sectionHeaderStyle);

            // Summary data
            long stronglyRecommended = recommendations.stream()
                    .filter(r -> "Strongly Recommended".equals(r.getDisplayRecommendationValue())).count();
            long eligible = recommendations.stream()
                    .filter(r -> "Eligible".equals(r.getDisplayRecommendationValue())).count();
            long possible = recommendations.stream()
                    .filter(r -> "Possible".equals(r.getDisplayRecommendationValue())).count();
            long notEligible = recommendations.stream()
                    .filter(r -> "Not Eligible".equals(r.getDisplayRecommendationValue())).count();
            long withNotes = recommendations.stream().filter(r -> r.isHasNotes()).count();
            long overridden = recommendations.stream().filter(r -> r.isOverridden()).count();

            addSummaryRow(sheet, rowNum++, "Strongly Recommended:", String.valueOf(stronglyRecommended), null);
            addSummaryRow(sheet, rowNum++, "Eligible:", String.valueOf(eligible), null);
            addSummaryRow(sheet, rowNum++, "Possible:", String.valueOf(possible), null);
            addSummaryRow(sheet, rowNum++, "Not Eligible:", String.valueOf(notEligible), null);
            addSummaryRow(sheet, rowNum++, "With HR Notes:", String.valueOf(withNotes), null);
            addSummaryRow(sheet, rowNum++, "Overridden:", String.valueOf(overridden), null);

            rowNum++;

            // ==================== FOOTER ====================
            Row footerRow = sheet.createRow(rowNum++);
            Cell footerCell = footerRow.createCell(0);
            footerCell.setCellValue("Report Generated by ACE Data Systems Ltd. - Performance Management System");
            footerCell.setCellStyle(footerStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 0, maxCols - 1), footerStyle);

            // ==================== AUTO-SIZE COLUMNS ====================
            for (int i = 0; i <= 9; i++) {
                sheet.autoSizeColumn(i);
                int currentWidth = sheet.getColumnWidth(i);
                sheet.setColumnWidth(i, Math.max(currentWidth + 1200, 3500));
            }

            workbook.write(outputStream);
            return outputStream.toByteArray();

        } catch (Exception e) {
            throw new RuntimeException("Error generating Promotion Recommendation Excel report: " + e.getMessage(), e);
        } finally {
            try {
                workbook.close();
                outputStream.close();
            } catch (Exception e) {
                // ignore
            }
        }
    }

    private void addSummaryRow(Sheet sheet, int rowNum, String label, String value, XSSFColor color) {
        Row row = sheet.createRow(rowNum);
        
        Cell labelCell = row.createCell(0);
        labelCell.setCellValue(label);
        labelCell.setCellStyle(getDataStyle(sheet.getWorkbook(), rowNum % 2 == 0));
        
        Cell valueCell = row.createCell(1);
        valueCell.setCellValue(value);
        valueCell.setCellStyle(getSummaryDataStyle(sheet.getWorkbook(), rowNum % 2 == 0));
    }
}