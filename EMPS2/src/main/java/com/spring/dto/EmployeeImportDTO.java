package com.spring.dto;

import lombok.Data;

@Data
public class EmployeeImportDTO {
    private String staffNo;
    private String staffName;
    private String otherName;
    private String staffNrcNo;
    private String gender;
    private String race;
    private String religion;
    private String dob;
    private String birthPlace;
    private String contactAddress;
    private String permanentAddress;
    private String phoneNo;
    private String email;
    private String maritalStatus;
    private String spouseName;
    private String spouseNrcNo;
    private String fatherName;
    private String fatherNrcNo;
    private String fatherOccupation;
    private String spouseOccupation;
    private String department;
    private String parentDepartment;
    private String costAllocate;
    private String position;
    private String levelDescription;
    private String shift;
    private String payType;
    private String complianceEarnedPoints;
    private String complianceBalancePoints;
    private String salary;
    private String currency;
    private String workPermitNo;
    private String passportNo;
    private String taxNo;
    private String ssbStatus;
    private String sscbNo;
    private String probationMonth;
    private String emergencyMobileNo;
    private String relationWithEmergencyMobile;
    private String fingerPrint;
    private String productProject;
    private String mobileAttendance;
    private String appointmentDate;
    private String confirmationDate;
    private String nationality;
    private String staffType;
    private String password; // Admin က excel ထဲမှာ password မထည့်ထားရင် default တစ်ခုပေးဖို့
}