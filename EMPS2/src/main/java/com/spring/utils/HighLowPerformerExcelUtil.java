package com.spring.utils;

import com.spring.dto.*;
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
import java.util.List;

@Component
public class HighLowPerformerExcelUtil {

    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("MM/dd/yyyy HH:mm:ss");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("MM/dd/yyyy");

    // Deep Ocean Blue Color (#044F76)
    private XSSFColor getDeepOceanBlueColor() {
        return new XSSFColor(new java.awt.Color(4, 79, 118), null);
    }

    // Green Color for High Performer Text
    private XSSFColor getHighPerformerGreenColor() {
        return new XSSFColor(new java.awt.Color(46, 125, 50), null);
    }

    // Red Color for Low Performer Text
    private XSSFColor getLowPerformerRedColor() {
        return new XSSFColor(new java.awt.Color(198, 40, 40), null);
    }

    // ==================== STYLE METHODS ====================

    private CellStyle getTitleStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 18);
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
        font.setFontHeightInPoints((short) 12);
        font.setColor(IndexedColors.DARK_BLUE.getIndex());
        style.setFont(font);
        
        style.setAlignment(HorizontalAlignment.LEFT);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.THIN);
        return style;
    }

    // Green text for HIGH PERFORMERS (no background)
    private CellStyle getHighPerformerTextStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 12);
        font.setColor(IndexedColors.GREEN.getIndex());
        style.setFont(font);
        
        style.setAlignment(HorizontalAlignment.LEFT);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.THIN);
        return style;
    }

    // Red text for LOW PERFORMERS (no background)
    private CellStyle getLowPerformerTextStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 12);
        font.setColor(IndexedColors.RED.getIndex());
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
        style.setAlignment(HorizontalAlignment.RIGHT);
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

    private CellStyle getInfoLabelStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 10);
        style.setFont(font);
        style.setAlignment(HorizontalAlignment.RIGHT);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.THIN);
        return style;
    }

    private CellStyle getInfoValueStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.THIN);
        return style;
    }

    private CellStyle getRatingScaleHeaderStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 10);
        style.setFont(font);
        
        XSSFCellStyle xssfStyle = (XSSFCellStyle) style;
        xssfStyle.setFillForegroundColor(new XSSFColor(new java.awt.Color(200, 220, 240), null));
        xssfStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        setAllBorders(style, BorderStyle.THIN);
        return style;
    }

    private CellStyle getRatingScaleDataStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        setAllBorders(style, BorderStyle.THIN);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setAlignment(HorizontalAlignment.LEFT);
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

    private void addNumericCellWithStyle(Row row, int col, BigDecimal value, CellStyle style) {
        Cell cell = row.createCell(col);
        if (value != null) {
            cell.setCellValue(value.doubleValue());
        } else {
            cell.setCellValue(0);
        }
        cell.setCellStyle(style);
    }

    private String getDisplayValue(String value) {
        if (value == null || value.equals("N/A") || value.trim().isEmpty()) {
            return "";
        }
        return value;
    }

    private boolean hasHighPerformers(HighLowPerformerReportDTO report) {
        return report.getHighPerformers() != null && !report.getHighPerformers().isEmpty();
    }

    private boolean hasLowPerformers(HighLowPerformerReportDTO report) {
        return report.getLowPerformers() != null && !report.getLowPerformers().isEmpty();
    }

    private boolean hasRatingScaleDefinition(HighLowPerformerReportDTO report) {
        return report.getRatingScaleDefinition() != null && 
               report.getRatingScaleDefinition().getRanges() != null &&
               !report.getRatingScaleDefinition().getRanges().isEmpty();
    }

    // ==================== MAIN METHOD ====================

    public byte[] generateHighLowPerformerReportExcel(HighLowPerformerReportDTO report) {
        Workbook workbook = new XSSFWorkbook();
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

        try {
            CellStyle titleStyle = getTitleStyle(workbook);
            CellStyle highPerformerTextStyle = getHighPerformerTextStyle(workbook);
            CellStyle lowPerformerTextStyle = getLowPerformerTextStyle(workbook);
            CellStyle sectionHeaderStyle = getSectionHeaderStyle(workbook);
            CellStyle tableHeaderStyle = getTableHeaderStyle(workbook);
            CellStyle labelStyle = getLabelStyle(workbook);
            CellStyle infoLabelStyle = getInfoLabelStyle(workbook);
            CellStyle infoValueStyle = getInfoValueStyle(workbook);
            CellStyle ratingScaleHeaderStyle = getRatingScaleHeaderStyle(workbook);
            CellStyle ratingScaleDataStyle = getRatingScaleDataStyle(workbook);
            CellStyle footerStyle = getFooterStyle(workbook);

            Sheet sheet = workbook.createSheet("High Low Performer Report");
            sheet.setDisplayGridlines(true);

            int rowNum = 0;
            int maxCols = 8;

            // ==================== TITLE SECTION ====================
            Row titleRow = sheet.createRow(rowNum++);
            titleRow.setHeightInPoints(45);
            Cell titleCell = titleRow.createCell(0);
            titleCell.setCellValue(report.getReportTitle());
            titleCell.setCellStyle(titleStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(0, 0, 0, maxCols - 1), titleStyle);

            rowNum++;

            // ==================== REPORT INFO SECTION ====================
            Row cycleRow = sheet.createRow(rowNum++);
            addCellWithStyle(cycleRow, 0, "Appraisal Cycle:", infoLabelStyle);
            addCellWithStyle(cycleRow, 1, report.getCycleName(), infoValueStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 1, maxCols - 1), infoValueStyle);

            Row dateRow = sheet.createRow(rowNum++);
            addCellWithStyle(dateRow, 0, "Generated Date:", infoLabelStyle);
            addCellWithStyle(dateRow, 1, report.getGeneratedDateLabel(), infoValueStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 1, maxCols - 1), infoValueStyle);

            Row summaryRow = sheet.createRow(rowNum++);
            addCellWithStyle(summaryRow, 0, "Summary:", infoLabelStyle);
            String summaryText = String.format("Total Employees: %d | High Performers: %d (%.1f%%) | Low Performers: %d (%.1f%%)",
                    report.getTotalEmployeesInCycle(),
                    report.getHighPerformerCount(),
                    report.getHighPerformerPercentage(),
                    report.getLowPerformerCount(),
                    report.getLowPerformerPercentage());
            addCellWithStyle(summaryRow, 1, summaryText, infoValueStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 1, maxCols - 1), infoValueStyle);

            rowNum++;

            // ==================== HIGH PERFORMERS SECTION ====================
            // Text only - green color, no emoji, no background header
            Row highTitleRow = sheet.createRow(rowNum++);
            highTitleRow.setHeightInPoints(22);
            Cell highTitleCell = highTitleRow.createCell(0);
            highTitleCell.setCellValue("HIGH PERFORMERS (Rating 5 - Excellent & Rating 4 - Good)");
            highTitleCell.setCellStyle(highPerformerTextStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 0, maxCols - 1), highPerformerTextStyle);

            if (hasHighPerformers(report)) {
                // Table headers
                Row headerRow = sheet.createRow(rowNum++);
                headerRow.setHeightInPoints(22);
                String[] headers = {"Employee Name", "Employee No", "Position", "Level", "Department", "Manager", "Avg Score %", "Rating"};
                for (int i = 0; i < headers.length; i++) {
                    Cell cell = headerRow.createCell(i);
                    cell.setCellValue(headers[i]);
                    cell.setCellStyle(tableHeaderStyle);
                }

                // Data rows
                boolean isEven = true;
                for (HighPerformerRowDTO performer : report.getHighPerformers()) {
                    Row dataRow = sheet.createRow(rowNum++);
                    dataRow.setHeightInPoints(18);
                    CellStyle currentDataStyle = getDataStyle(workbook, isEven);
                    CellStyle currentNumStyle = getNumberStyle(workbook, isEven);

                    addCellWithStyle(dataRow, 0, getDisplayValue(performer.getStaffName()), currentDataStyle);
                    addCellWithStyle(dataRow, 1, getDisplayValue(performer.getStaffNo()), currentDataStyle);
                    addCellWithStyle(dataRow, 2, getDisplayValue(performer.getPosition()), currentDataStyle);
                    addCellWithStyle(dataRow, 3, getDisplayValue(performer.getPositionLevel()), currentDataStyle);
                    addCellWithStyle(dataRow, 4, getDisplayValue(performer.getDepartment()), currentDataStyle);
                    addCellWithStyle(dataRow, 5, getDisplayValue(performer.getManagerName()), currentDataStyle);
                    addNumericCellWithStyle(dataRow, 6, performer.getAvgScore(), currentNumStyle);
                    addCellWithStyle(dataRow, 7, getDisplayValue(performer.getRatingLabel()), currentDataStyle);

                    isEven = !isEven;
                }

                // Total count
                rowNum++;
                Row highCountRow = sheet.createRow(rowNum++);
                addCellWithStyle(highCountRow, 0, "Total High Performers: " + report.getHighPerformerCount(), labelStyle);
                addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 0, maxCols - 1), labelStyle);

                rowNum++;
            } else {
                Row noHighRow = sheet.createRow(rowNum++);
                Cell noHighCell = noHighRow.createCell(0);
                noHighCell.setCellValue("No High Performers found for this cycle");
                noHighCell.setCellStyle(labelStyle);
                addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 0, maxCols - 1), labelStyle);
                rowNum++;
            }

            // ==================== LOW PERFORMERS SECTION ====================
            // Text only - red color, no emoji, no background header
            Row lowTitleRow = sheet.createRow(rowNum++);
            lowTitleRow.setHeightInPoints(22);
            Cell lowTitleCell = lowTitleRow.createCell(0);
            lowTitleCell.setCellValue("LOW PERFORMERS (Rating 2 - Needs Improvement & Rating 1 - Unsatisfactory)");
            lowTitleCell.setCellStyle(lowPerformerTextStyle);
            addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 0, maxCols - 1), lowPerformerTextStyle);

            if (hasLowPerformers(report)) {
                // Table headers
                Row headerRow = sheet.createRow(rowNum++);
                headerRow.setHeightInPoints(22);
                String[] headers = {"Employee Name", "Employee No", "Position", "Level", "Department", "Manager", "Avg Score %", "Rating"};
                for (int i = 0; i < headers.length; i++) {
                    Cell cell = headerRow.createCell(i);
                    cell.setCellValue(headers[i]);
                    cell.setCellStyle(tableHeaderStyle);
                }

                // Data rows
                boolean isEven = true;
                for (LowPerformerRowDTO performer : report.getLowPerformers()) {
                    Row dataRow = sheet.createRow(rowNum++);
                    dataRow.setHeightInPoints(18);
                    CellStyle currentDataStyle = getDataStyle(workbook, isEven);
                    CellStyle currentNumStyle = getNumberStyle(workbook, isEven);

                    addCellWithStyle(dataRow, 0, getDisplayValue(performer.getStaffName()), currentDataStyle);
                    addCellWithStyle(dataRow, 1, getDisplayValue(performer.getStaffNo()), currentDataStyle);
                    addCellWithStyle(dataRow, 2, getDisplayValue(performer.getPosition()), currentDataStyle);
                    addCellWithStyle(dataRow, 3, getDisplayValue(performer.getPositionLevel()), currentDataStyle);
                    addCellWithStyle(dataRow, 4, getDisplayValue(performer.getDepartment()), currentDataStyle);
                    addCellWithStyle(dataRow, 5, getDisplayValue(performer.getManagerName()), currentDataStyle);
                    addNumericCellWithStyle(dataRow, 6, performer.getAvgScore(), currentNumStyle);
                    addCellWithStyle(dataRow, 7, getDisplayValue(performer.getRatingLabel()), currentDataStyle);

                    isEven = !isEven;
                }

                // Total count
                rowNum++;
                Row lowCountRow = sheet.createRow(rowNum++);
                addCellWithStyle(lowCountRow, 0, "Total Low Performers: " + report.getLowPerformerCount(), labelStyle);
                addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 0, maxCols - 1), labelStyle);

                rowNum++;
            } else {
                Row noLowRow = sheet.createRow(rowNum++);
                Cell noLowCell = noLowRow.createCell(0);
                noLowCell.setCellValue("No Low Performers found for this cycle");
                noLowCell.setCellStyle(labelStyle);
                addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 0, maxCols - 1), labelStyle);
                rowNum++;
            }

            // ==================== RATING SCALE DEFINITION SECTION ====================
            if (hasRatingScaleDefinition(report)) {
                // Text only - no emoji, no background header
                Row scaleTitleRow = sheet.createRow(rowNum++);
                scaleTitleRow.setHeightInPoints(22);
                Cell scaleTitleCell = scaleTitleRow.createCell(0);
                scaleTitleCell.setCellValue("RATING SCALE DEFINITION");
                scaleTitleCell.setCellStyle(sectionHeaderStyle);
                addMergedRegionWithBorders(sheet, new CellRangeAddress(rowNum - 1, rowNum - 1, 0, maxCols - 1), sectionHeaderStyle);

                Row scaleTableHeader = sheet.createRow(rowNum++);
                String[] scaleHeaders = {"Rating Level", "Score Range"};
                for (int i = 0; i < scaleHeaders.length; i++) {
                    Cell cell = scaleTableHeader.createCell(i);
                    cell.setCellValue(scaleHeaders[i]);
                    cell.setCellStyle(ratingScaleHeaderStyle);
                }

                for (RatingRangeDTO range : report.getRatingScaleDefinition().getRanges()) {
                    Row scaleRow = sheet.createRow(rowNum++);
                    addCellWithStyle(scaleRow, 0, range.getLabel(), ratingScaleDataStyle);
                    addCellWithStyle(scaleRow, 1, range.getRangeDisplay(), ratingScaleDataStyle);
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
            for (int i = 0; i < maxCols; i++) {
                sheet.autoSizeColumn(i);
                int currentWidth = sheet.getColumnWidth(i);
                sheet.setColumnWidth(i, Math.max(currentWidth + 1200, 3500));
            }

            workbook.write(outputStream);
            return outputStream.toByteArray();

        } catch (Exception e) {
            throw new RuntimeException("Error generating High Low Performer Excel report: " + e.getMessage(), e);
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