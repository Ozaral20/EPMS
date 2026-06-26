//package com.spring.model;
//
//import jakarta.persistence.*;
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import org.hibernate.annotations.CreationTimestamp;
//import java.time.LocalDateTime;
//
//@Entity
//@Table(name = "signatures")
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class SignatureEntity {
//    
//    @Id
//    @GeneratedValue(strategy = GenerationType.IDENTITY)
//    private Long id;
//    
//    @Column(name = "response_id", nullable = false)
//    private Long responseId;
//    
//    @Column(name = "signer_id", nullable = false)
//    private Long signerId;
//    
//    @Column(name = "signer_type", nullable = false)
//    @Enumerated(EnumType.STRING)
//    private SignerType signerType;
//    
//    @Column(name = "signature_type", nullable = false)
//    @Enumerated(EnumType.STRING)
//    @Builder.Default
//    private SignatureType signatureType = SignatureType.UPLOAD;
//    
//    @Column(name = "signature_data", nullable = false, columnDefinition = "TEXT")
//    private String signatureData;
//    
//    @Column(name = "signature_text")
//    private String signatureText;
//    
//    @Column(name = "font_family")
//    private String fontFamily;
//    
//    @Column(name = "ip_address")
//    private String ipAddress;
//    
//    @Column(name = "user_agent", columnDefinition = "TEXT")
//    private String userAgent;
//    
//    @Column(name = "signed_at", nullable = false)
//    private LocalDateTime signedAt;
//    
//    @Column(name = "verified_at")
//    private LocalDateTime verifiedAt;
//    
//    @Column(name = "verified_by")
//    private Long verifiedBy;
//    
//    @CreationTimestamp
//    @Column(name = "created_at", updatable = false)
//    private LocalDateTime createdAt;
//    
//    public enum SignerType {
//        APPRAISEE, APPRAISER, HR, MANAGER
//    }
//    
//    public enum SignatureType {
//        UPLOAD, DRAW, TYPE, STAMP
//    }
//}
package com.spring.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "signatures")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SignatureEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    // ✅ For Appraisal Response
    @Column(name = "response_id")
    private Long responseId;
    
    // ✅ NEW: For Self Assessment Response
    @Column(name = "self_assessment_response_id")
    private Long selfAssessmentResponseId;
    
    @Column(name = "signer_id", nullable = false)
    private Long signerId;
    
    @Column(name = "signer_type", nullable = false)
    @Enumerated(EnumType.STRING)
    private SignerType signerType;
    
    @Column(name = "signature_type", nullable = false)
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private SignatureType signatureType = SignatureType.UPLOAD;
    
    @Column(name = "signature_data", nullable = false, columnDefinition = "LONGTEXT")
    private String signatureData;
    
    @Column(name = "signature_text")
    private String signatureText;
    
    @Column(name = "font_family")
    private String fontFamily;
    
    @Column(name = "ip_address")
    private String ipAddress;
    
    @Column(name = "user_agent", columnDefinition = "TEXT")
    private String userAgent;
    
    @Column(name = "signed_at", nullable = false)
    private LocalDateTime signedAt;
    
    @Column(name = "verified_at")
    private LocalDateTime verifiedAt;
    
    @Column(name = "verified_by")
    private Long verifiedBy;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    public enum SignerType {
        APPRAISEE, APPRAISER, HR, MANAGER
    }
    
    public enum SignatureType {
        UPLOAD, DRAW, TYPE, STAMP
    }
}