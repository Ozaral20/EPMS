package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProfileAuditSnapshot {
    // Address & Contact
    private String contactAddress;
    private String permanentAddress;
    private String phoneNo;
    private String emergencyMobileNo;
    private String relationWithEmergencyMobile;
    
    // Family
    private String spouseName;
    private String fatherName;
    private String fatherNrcNo;
    private String fatherOccupation;
    private String spouseNrcNo;
    private String spouseOccupation;
    
    // Additional phone numbers
    private String presentPhoneNo;
    private String permanentPhoneNo;
    
    // Profile image
    private String profileImageUrl;
    
    // Employment details (read‑only for user, but captured in audit)
    private BigDecimal salary;
    private String shift;
    private String payType;
    private String staffType;
}