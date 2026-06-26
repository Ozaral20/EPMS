package com.spring.utils;

import com.spring.dto.KpiDetailDTO;
import org.apache.poi.ss.usermodel.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;

public class KpiExcelHelper {

    private static final String[] SUPPORTED_EXTENSIONS = {".xlsx", ".xls"};
    
    // ✅ Column indices (RD format: KPI, Category, Target, Unit, Weight, Priority, Sort Order)
    private static final int COL_KPI_NAME = 0;
    private static final int COL_CATEGORY_NAME = 1;
    private static final int COL_TARGET_VALUE = 2;
    private static final int COL_UNIT_NAME = 3;
    private static final int COL_WEIGHT_PERCENT = 4;
    private static final int COL_PRIORITY_LEVEL = 5;
    private static final int COL_SORT_ORDER = 6;

    /**
     * EPMS-4.06: Convert Excel file to KpiDetailDTO list with full validation
     * Excel columns: KPI, Category, Target, Unit, Weight %, Priority Level, Sort Order
     */
    public static List<KpiDetailDTO> excelToKpiDetails(InputStream is, String fileName) {
        List<KpiDetailDTO> details = new ArrayList<>();
        List<String> errors = new ArrayList<>();
        
        try {
            if (!isValidExcelFile(fileName)) {
                throw new RuntimeException("Invalid file type. Please upload .xlsx or .xls file");
            }
            
            Workbook workbook = WorkbookFactory.create(is);
            Sheet sheet = workbook.getSheetAt(0);
            Iterator<Row> rows = sheet.iterator();
            
            int rowNumber = 0;
            BigDecimal totalWeight = BigDecimal.ZERO;
            
            while (rows.hasNext()) {
                Row currentRow = rows.next();
                rowNumber++;
                
                // Skip header row
                if (rowNumber == 1) {
                    continue;
                }
                
                // Skip empty rows
                if (isEmptyRow(currentRow)) {
                    continue;
                }
                
                try {
                    KpiDetailDTO dto = new KpiDetailDTO();
                    List<String> rowErrors = new ArrayList<>();
                    
                    // 1. ✅ KPI Name Validation
                    String kpiName = getCellStringValue(currentRow.getCell(COL_KPI_NAME));
                    if (kpiName == null || kpiName.trim().isEmpty()) {
                        rowErrors.add("KPI Name is required");
                    } else {
                        dto.setKpiName(kpiName.trim());
                    }
                    
                    // 2. ✅ Category Name Validation
                    String categoryName = getCellStringValue(currentRow.getCell(COL_CATEGORY_NAME));
                    if (categoryName == null || categoryName.trim().isEmpty()) {
                        rowErrors.add("Category Name is required");
                    } else {
                        dto.setCategoryName(categoryName.trim());
                    }
                    
                    // 3. ✅ Target Value Validation (>0)
                    BigDecimal targetValue = getCellBigDecimalValue(currentRow.getCell(COL_TARGET_VALUE));
                    if (targetValue == null) {
                        rowErrors.add("Target Value is required");
                    } else if (targetValue.compareTo(BigDecimal.ZERO) <= 0) {
                        rowErrors.add("Target Value must be greater than 0");
                    } else {
                        dto.setTargetValue(targetValue);
                    }
                    
                    // 4. ✅ Unit Name Validation
                    String unitName = getCellStringValue(currentRow.getCell(COL_UNIT_NAME));
                    if (unitName == null || unitName.trim().isEmpty()) {
                        rowErrors.add("Unit Name is required");
                    } else {
                        dto.setUnitName(unitName.trim());
                    }
                    
                    // 5. ✅ Weight Percent Validation (0.1 - 100)
                    BigDecimal weightPercent = getCellBigDecimalValue(currentRow.getCell(COL_WEIGHT_PERCENT));
                    if (weightPercent == null) {
                        rowErrors.add("Weight Percent is required");
                    } else if (weightPercent.compareTo(new BigDecimal("0.1")) < 0) {
                        rowErrors.add("Weight Percent must be at least 0.1%");
                    } else if (weightPercent.compareTo(new BigDecimal("100")) > 0) {
                        rowErrors.add("Weight Percent cannot exceed 100%");
                    } else {
                        dto.setWeightPercent(weightPercent);
                        totalWeight = totalWeight.add(weightPercent);
                    }
                    
                    // 6. ✅ Priority Level Validation (Optional)
                    String priorityLevel = getCellStringValue(currentRow.getCell(COL_PRIORITY_LEVEL));
                    if (priorityLevel != null && !priorityLevel.trim().isEmpty()) {
                        String upperPriority = priorityLevel.trim().toUpperCase();
                        if (isValidPriorityLevel(upperPriority)) {
                            dto.setPriorityLevel(upperPriority);
                        } else {
                            rowErrors.add("Invalid Priority Level. Use CRITICAL, HIGH, MEDIUM, or LOWER");
                        }
                    }
                    
                    // 7. ✅ Sort Order Validation (Optional)
                    Integer sortOrder = getCellIntegerValue(currentRow.getCell(COL_SORT_ORDER));
                    if (sortOrder != null && sortOrder > 0) {
                        dto.setSortOrder(sortOrder);
                    }
                    
                    // If row has errors, add to error list
                    if (!rowErrors.isEmpty()) {
                        errors.add("Row " + rowNumber + ": " + String.join(", ", rowErrors));
                    } else {
                        details.add(dto);
                    }
                    
                } catch (Exception e) {
                    errors.add("Row " + rowNumber + ": " + e.getMessage());
                }
            }
            
            workbook.close();
            
            // ✅ 8. Total Weight Validation (Must be exactly 100%)
            if (totalWeight.compareTo(new BigDecimal("100")) != 0) {
                errors.add("Total weight must be exactly 100%. Current total: " + totalWeight);
            }
            
            if (!errors.isEmpty()) {
                throw new RuntimeException("Validation errors: " + String.join("; ", errors));
            }
            
            return details;
            
        } catch (Exception e) {
            throw new RuntimeException("Excel parsing failed: " + e.getMessage());
        }
    }
    
    /**
     * Simplified version
     */
    public static List<KpiDetailDTO> excelToKpiDetails(InputStream is) {
        return excelToKpiDetails(is, "unknown.xlsx");
    }
    
    /**
     * Check if file is valid Excel
     */
    public static boolean isValidExcelFile(String fileName) {
        if (fileName == null) return false;
        String lowerFileName = fileName.toLowerCase();
        for (String ext : SUPPORTED_EXTENSIONS) {
            if (lowerFileName.endsWith(ext)) {
                return true;
            }
        }
        return false;
    }
    
    /**
     * Check if row is empty
     */
    private static boolean isEmptyRow(Row row) {
        if (row == null) return true;
        int lastCellNum = row.getLastCellNum();
        for (int i = 0; i < lastCellNum && i < 7; i++) {
            Cell cell = row.getCell(i);
            if (cell != null && cell.getCellType() != CellType.BLANK) {
                String cellValue = getCellStringValue(cell);
                if (cellValue != null && !cellValue.trim().isEmpty()) {
                    return false;
                }
            }
        }
        return true;
    }
    
    /**
     * Get String value from cell
     */
    private static String getCellStringValue(Cell cell) {
        if (cell == null) return null;
        
        switch (cell.getCellType()) {
            case STRING:
                return cell.getStringCellValue();
            case NUMERIC:
                if (DateUtil.isCellDateFormatted(cell)) {
                    return cell.getLocalDateTimeCellValue().toString();
                }
                return String.valueOf(cell.getNumericCellValue());
            case BOOLEAN:
                return String.valueOf(cell.getBooleanCellValue());
            case FORMULA:
                try {
                    return cell.getStringCellValue();
                } catch (IllegalStateException e) {
                    return String.valueOf(cell.getNumericCellValue());
                }
            default:
                return null;
        }
    }
    
    /**
     * Get BigDecimal value from cell
     */
    private static BigDecimal getCellBigDecimalValue(Cell cell) {
        if (cell == null) return null;
        
        try {
            switch (cell.getCellType()) {
                case NUMERIC:
                    return BigDecimal.valueOf(cell.getNumericCellValue());
                case STRING:
                    String str = cell.getStringCellValue().trim();
                    if (str.isEmpty()) return null;
                    return new BigDecimal(str);
                case FORMULA:
                    try {
                        return BigDecimal.valueOf(cell.getNumericCellValue());
                    } catch (Exception e) {
                        String formulaStr = cell.getStringCellValue();
                        if (formulaStr != null && !formulaStr.isEmpty()) {
                            return new BigDecimal(formulaStr);
                        }
                        return null;
                    }
                default:
                    return null;
            }
        } catch (Exception e) {
            return null;
        }
    }
    
    /**
     * Get Integer value from cell
     */
    private static Integer getCellIntegerValue(Cell cell) {
        BigDecimal bd = getCellBigDecimalValue(cell);
        return bd != null ? bd.intValue() : null;
    }
    
    /**
     * Validate priority level
     */
    private static boolean isValidPriorityLevel(String priority) {
        return priority.equals("CRITICAL") || 
               priority.equals("HIGH") || 
               priority.equals("MEDIUM") || 
               priority.equals("LOWER");
    }
    
    /**
     * Get Excel template headers (RD Format)
     */
    public static String[] getExcelTemplateHeaders() {
        return new String[]{
            "KPI (*)",
            "Category (*)",
            "Target (*)",
            "Unit (*)",
            "Weight % (*)",
            "Priority Level (CRITICAL/HIGH/MEDIUM/LOWER)",
            "Sort Order"
        };
    }
    
    /**
     * Get sample data for template
     */
    public static List<Object[]> getSampleTemplateData() {
        List<Object[]> samples = new ArrayList<>();
        samples.add(new Object[]{
            "On-time delivery rate", "Delivery Performance", 0.9, "Project Schedule", 25.0, "CRITICAL", 1
        });
        samples.add(new Object[]{
            "Project margin", "Financial Management", 0.4, "Project Costing", 15.0, "HIGH", 2
        });
        samples.add(new Object[]{
            "Defect leakage", "Quality Assurance", 0.95, "≤ target threshold", 20.0, "MEDIUM", 3
        });
        samples.add(new Object[]{
            "Revenue Achievement", "Sales Performance", 10000.0, "Amount (MMK)", 35.0, "CRITICAL", 4
        });
        return samples;
    }
}