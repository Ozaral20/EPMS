package com.spring.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProfileEditRequestDTO {

    // ===== Basic info (from users & employee_details) =====
    private String staffName;
    
    @Pattern(regexp = "^[MF]?$", message = "Gender must be M or F")
    private String gender;          // "M" or "F"
    
    private LocalDate dateOfBirth;
    private String nationality;
    private String maritalStatus;
    private String contactAddress;
    private String permanentAddress;
    
    // ===== Phone numbers with validation =====
    @Pattern(regexp = "^[0-9+\\- ]*$", message = "Phone number contains invalid characters")
    @Size(max = 20, message = "Phone number must not exceed 20 characters")
    private String phoneNo;
    
    @Pattern(regexp = "^[0-9+\\- ]*$", message = "Present phone number contains invalid characters")
    @Size(max = 20, message = "Present phone number must not exceed 20 characters")
    private String presentPhoneNo;
    
    @Pattern(regexp = "^[0-9+\\- ]*$", message = "Permanent phone number contains invalid characters")
    @Size(max = 20, message = "Permanent phone number must not exceed 20 characters")
    private String permanentPhoneNo;
    
    @Pattern(regexp = "^[0-9+\\- ]*$", message = "Emergency mobile number contains invalid characters")
    @Size(max = 20, message = "Emergency mobile number must not exceed 20 characters")
    private String emergencyMobileNo;
    
    private String profileImageUrl;   // only in users table
    
    // ===== Fields that exist ONLY in employee_details =====
    private String otherName;
    private String race;
    private String religion;
    private String birthPlace;
    private String spouseName;
    private String fatherName;
    private String relationWithEmergencyMobile;
    private String shift;
    private String payType;
    
    // ===== Additional employee_details fields (user can edit) =====
    private String fatherNrcNo;
    private String fatherOccupation;
    private String spouseNrcNo;
    private String spouseOccupation;
    private String nrcNo;
    // ===== Audit log reason =====
    private String reason;
}