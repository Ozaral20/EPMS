//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import java.time.LocalDateTime;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class SignatureDto {
//    private Long id;
//    private Long responseId;
//    private Long signerId;
//    private String signerName;
//    private String signerType;
//    private String signatureType;
//    private String signatureData;
//    private String signatureText;
//    private String fontFamily;
//    private String ipAddress;
//    private String userAgent;
//    private LocalDateTime signedAt;
//    private LocalDateTime verifiedAt;
//    private Long verifiedBy;
//    private String verifiedByName;
//    private LocalDateTime createdAt;
//}

package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SignatureDto {
    private Long id;
    private Long responseId;
    private Long selfAssessmentResponseId;  // ✅ NEW
    private Long signerId;
    private String signerName;
    private String signerType;
    private String signatureType;
    private String signatureData;
    private String signatureText;
    private String fontFamily;
    private String ipAddress;
    private String userAgent;
    private LocalDateTime signedAt;
    private LocalDateTime verifiedAt;
    private Long verifiedBy;
    private String verifiedByName;
    private LocalDateTime createdAt;
}