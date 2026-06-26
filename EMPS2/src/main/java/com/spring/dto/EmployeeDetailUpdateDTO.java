package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeDetailUpdateDTO {
    private Long id;
    private String staffName;
    private String otherName;
    private String staffNrcNo;
    private String gender;
    private String race;
    private String religion;
    private LocalDate dateOfBirth;
    private String birthPlace;
    private String contactAddress;
    private String permanentAddress;
    private String phoneNo;
    private String emailAddress;
    private String maritalStatus;
    private String spouseName;
    private String spouseNrcNo;
    private String fatherName;
    private String fatherNrcNo;
    private String fatherOccupation;
    private String spouseOccupation;
    private String department;  // Changed from departmentId to string
    private String parentDepartment;  // Added
    private String costAllocate;
    private String position;  // Changed from positionId to string
    private String shift;
    private String payType;
    private BigDecimal salary;
    private String currency;
    private String workPermitNo;
    private LocalDate workPermitValidDate;
    private LocalDate workPermitExpireDate;
    private String passportNo;
    private LocalDate passportExpireDate;
    private String taxStatus;
    private String taxNo;
    private String ssbStatus;
    private String sscbNo;
    private String emergencyMobileNo;
    private String relationWithEmergencyMobile;
    private String productProject;
    private String mobileAttendance;
    private LocalDate dateOfAppointment;
    private String nationality;
    private String staffType;
    private String fingerPrint; 
}