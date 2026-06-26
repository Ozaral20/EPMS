package com.spring.utils;

import com.spring.dto.EmployeeImportDTO;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import java.io.InputStream;
import java.util.*;

public class ExcelHelper {
    public static List<EmployeeImportDTO> excelToDTOs(InputStream is) {
        try (Workbook workbook = new XSSFWorkbook(is)) {
            Sheet sheet = workbook.getSheetAt(0);
            Iterator<Row> rows = sheet.iterator();
            List<EmployeeImportDTO> dtos = new ArrayList<>();
            DataFormatter formatter = new DataFormatter();

            int rowNumber = 0;
            while (rows.hasNext()) {
                Row currentRow = rows.next();
                if (rowNumber == 0) { rowNumber++; continue; }

                EmployeeImportDTO dto = new EmployeeImportDTO();
                
                dto.setStaffNo(getCellValue(currentRow, 1, formatter));
                dto.setStaffName(getCellValue(currentRow, 2, formatter));
                dto.setOtherName(getCellValue(currentRow, 3, formatter));
                dto.setStaffNrcNo(getCellValue(currentRow, 4, formatter));
                dto.setGender(getCellValue(currentRow, 5, formatter));
                dto.setRace(getCellValue(currentRow, 6, formatter));
                dto.setReligion(getCellValue(currentRow, 7, formatter));
                dto.setDob(getCellValue(currentRow, 8, formatter));
                dto.setBirthPlace(getCellValue(currentRow, 9, formatter));
                dto.setContactAddress(getCellValue(currentRow, 10, formatter));
                dto.setPermanentAddress(getCellValue(currentRow, 11, formatter));
                dto.setPhoneNo(getCellValue(currentRow, 12, formatter));
                dto.setEmail(getCellValue(currentRow, 13, formatter));
                dto.setMaritalStatus(getCellValue(currentRow, 14, formatter));
                dto.setSpouseName(getCellValue(currentRow, 15, formatter));
                dto.setSpouseNrcNo(getCellValue(currentRow, 16, formatter));
                dto.setFatherName(getCellValue(currentRow, 17, formatter));
                dto.setFatherNrcNo(getCellValue(currentRow, 18, formatter));
                dto.setFatherOccupation(getCellValue(currentRow, 19, formatter));
                dto.setSpouseOccupation(getCellValue(currentRow, 20, formatter));
                dto.setDepartment(getCellValue(currentRow, 21, formatter));
                dto.setParentDepartment(getCellValue(currentRow, 22, formatter));
                dto.setCostAllocate(getCellValue(currentRow, 23, formatter));
                dto.setPosition(getCellValue(currentRow, 24, formatter));
                dto.setLevelDescription(getCellValue(currentRow, 25, formatter));
                dto.setSalary(getCellValue(currentRow, 30, formatter));
                dto.setCurrency(getCellValue(currentRow, 31, formatter));
                dto.setSsbStatus(getCellValue(currentRow, 47, formatter));
                dto.setEmergencyMobileNo(getCellValue(currentRow, 53, formatter));
                dto.setAppointmentDate(getCellValue(currentRow, 60, formatter));
                dto.setConfirmationDate(getCellValue(currentRow, 61, formatter));
                dto.setNationality(getCellValue(currentRow, 63, formatter));
                dto.setStaffType(getCellValue(currentRow, 64, formatter));
                dto.setPassword("password123"); 

                dtos.add(dto);
            }
            return dtos;
        } catch (Exception e) {
            throw new RuntimeException("Excel reading error: " + e.getMessage());
        }
    }

    private static String getCellValue(Row row, int cellIndex, DataFormatter formatter) {
        Cell cell = row.getCell(cellIndex);
        return (cell == null) ? "" : formatter.formatCellValue(cell).trim();
    }
}