package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class MyInfoResponseDTO {
    // ===== From users table =====
    private Long id;
    private String staffNo;
    private String email;
    private String staffName;
    private String gender;              // "M" or "F"
    private LocalDate dateOfBirth;
    private String profileImageUrl;
    private Boolean isActive;
    private LocalDateTime lastLogin;
    private String roleName;            // joined from roles table
    private String positionName;        // joined from positions table
    private String departmentName;      // joined from departments table

    // ===== From employee_details table =====
    private String nrcNo;
    private String contactAddress;
    private String permanentAddress;
    private String maritalStatus;
    private String nationality;
    private String phoneNo;
    private String staffType;
    private LocalDate dateOfAppointment;
    private LocalDate dateOfConfirmation;
    private LocalDate dateOfPromotion;
    private String otherName;
    private String race;
    private String religion;
    private String birthPlace;
    private String spouseName;
    private String fatherName;
    private String emergencyMobileNo;
    private String relationWithEmergencyMobile;
    private String shift;
    private String payType;
    private Integer complianceEarnedPoints;
    private Integer complianceBalancePoints;

    // ===== Additional employee_details fields (missing in previous DTO) =====
    private String fatherNrcNo;
    private String fatherOccupation;
    private String spouseNrcNo;
    private String spouseOccupation;
    private String presentPhoneNo;
    private String permanentPhoneNo;

    // ===== Optional: salary & currency (if needed, but user cannot edit) =====
    private BigDecimal salary;
    private String currency;
}