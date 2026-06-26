package com.spring.service;

import com.spring.dto.KpiDetailDTO;
import com.spring.dto.KpiImportResultDTO;
import com.spring.dto.KpiTemplateRequestDTO;
import com.spring.utils.KpiExcelHelper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class KpiImportService {
    
    private final KpiManagementService kpiManagementService;
    
    // EPMS-4.06: Import KPI from Excel with full validation
    public KpiImportResultDTO importKpiFromExcel(MultipartFile file, Long adminId, String templateName) {
        List<String> errorMessages = new ArrayList<>();
        
        try {
            // Validate file is not empty
            if (file.isEmpty()) {
                return KpiImportResultDTO.builder()
                        .fileName(file.getOriginalFilename())
                        .success(false)
                        .errorMessages(List.of("File is empty"))
                        .build();
            }
            
            // Validate file type
            if (!KpiExcelHelper.isValidExcelFile(file.getOriginalFilename())) {
                return KpiImportResultDTO.builder()
                        .fileName(file.getOriginalFilename())
                        .success(false)
                        .errorMessages(List.of("Invalid file type. Please upload .xlsx or .xls file"))
                        .build();
            }
            
            // Convert Excel to DTO List (validations inside)
            List<KpiDetailDTO> details = KpiExcelHelper.excelToKpiDetails(
                file.getInputStream(), 
                file.getOriginalFilename()
            );
            
            // Validate at least one KPI
            if (details.isEmpty()) {
                return KpiImportResultDTO.builder()
                        .fileName(file.getOriginalFilename())
                        .success(false)
                        .errorMessages(List.of("No valid KPI data found in file"))
                        .build();
            }
            
            // Create Request Object
            KpiTemplateRequestDTO request = new KpiTemplateRequestDTO();
            request.setName(templateName);
            request.setCreatedByAdminId(adminId);
            request.setKpiDetails(details);
            
            // Save to Database (weight validation inside)
            var result = kpiManagementService.createKpiTemplate(request);
            
            return KpiImportResultDTO.builder()
                    .fileName(file.getOriginalFilename())
                    .success(true)
                    .totalRowsProcessed(details.size())
                    .successCount(details.size())
                    .failureCount(0)
                    .errorMessages(new ArrayList<>())
                    .generatedTemplateId(result.getId())
                    .build();
                    
        } catch (Exception e) {
            errorMessages.add(e.getMessage());
            return KpiImportResultDTO.builder()
                    .fileName(file.getOriginalFilename())
                    .success(false)
                    .totalRowsProcessed(0)
                    .successCount(0)
                    .failureCount(0)
                    .errorMessages(errorMessages)
                    .build();
        }
    }
}