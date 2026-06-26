package com.spring.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SelfAssessmentResponseDto {
    private Long id;
    private Long employeeId;
    private String employeeName;
    private String employeeStaffNo;
    private Long templateId;
    private String templateName;
    private Integer templateVersion;
    private Long appraisalCycleId;
    private String appraisalCycleName;
    private BigDecimal totalPoints;
    private BigDecimal maxPoints;
    private BigDecimal scorePercentage;
    private String status; // DRAFT, SUBMITTED, REVIEWED
    private String managerComments;
    private LocalDateTime submittedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<SelfAssessmentResponseDetailDto> details;
    //Minthant
    private String employeeRemarks;//new
    private String signatureData;
    private String signatureType;
    // ✅ NEW: All signatures (Employee + Manager)
    private List<SignatureDto> signatures;
    private String positionName;
    private String departmentName;
    private LocalDate signatureDate;  // ထည့်ပါ
 // ✅✅✅ NEW: Manager signature fields
    private String managerSignature;
    private String managerSignatureType;
    private String managerSignatureDate;
}