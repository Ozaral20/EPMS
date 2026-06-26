//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import java.math.BigDecimal;
//import java.time.LocalDate;
//import java.time.LocalDateTime;
//import java.util.List;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class AppraisalResponseDTO {
//    private Long id;
//    private Long assignmentId;
//    private Long employeeId;
//    private String employeeName;
//    private String employeeStaffNo;
//    private String employeePositionName;
//    private String employeeDepartmentName;
//    private Long managerId;
//    private String managerName;
//    private String managerPositionName;
//    private Long appraisalCycleId;
//    private String appraisalCycleName;
//    private Integer templateVersion;
//    private BigDecimal totalPoints;
//    private BigDecimal maxPoints;
//    private BigDecimal scorePercentage;
//    private String comments;
//    private String status; // DRAFT, SUBMITTED, LOCKED
//    private LocalDateTime submittedAt;
//    private LocalDateTime lockedAt;
//    private Long lockedById;
//    private String lockedByName;
//    private LocalDateTime createdAt;
//    private LocalDateTime updatedAt;
//    private List<AppraisalResponseDetailDTO> details;
//    
//    // Legacy signature fields (backward compatibility)
//    private String signatureData;
//    private String signatureType;
//    private LocalDate signatureDate;
//    
//    // Multi-signature support
//    private String appraiseeSignatureData;
//    private String appraiseeSignatureType;
//    private String appraiserSignatureData;
//    private String appraiserSignatureType;
//    private String hrSignatureData;
//    private String hrSignatureType;
//    
// // Add these fields to AppraisalResponseDTO
//    private String reviewBy;
//    private LocalDate reviewDate;
//    private String hrDesignation;
//}


package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppraisalResponseDTO {
    private Long id;
    private Long assignmentId;
    private Long employeeId;
    private String employeeName;
    private String employeeStaffNo;
    private String employeePositionName;
    private String employeeDepartmentName;
    private Long managerId;
    private String managerName;
    private String managerPositionName;
    private Long appraisalCycleId;
    private String appraisalCycleName;
    private Integer templateVersion;
    private BigDecimal totalPoints;
    private BigDecimal maxPoints;
    private BigDecimal scorePercentage;
    private String comments;
    private String status;
    private LocalDateTime submittedAt;
    private LocalDateTime lockedAt;
    private Long lockedById;
    private String lockedByName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<AppraisalResponseDetailDTO> details;
    
    // Signature fields
    private String signatureData;
    private String signatureType;
    private LocalDate signatureDate;
    private String appraiseeSignatureData;
    private String appraiseeSignatureType;
    private String appraiserSignatureData;
    private String appraiserSignatureType;
    private String hrSignatureData;
    private String hrSignatureType;
    
    private String reviewBy;
    private LocalDate reviewDate;
    private String hrDesignation;
    
    // ✅✅✅ NEW: Score Explanation Fields (Reuse RatingScaleDTO.Range)
    private String ratingScaleName;                    // e.g., "Appraisal Performance Scale"
    private List<RatingScaleDTO.Range> scoreExplanations;  // Reuse existing Range class
}