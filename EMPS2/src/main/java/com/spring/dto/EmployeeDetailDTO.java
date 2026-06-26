package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeDetailDTO {
    private Long id;
    private Long userId;
    private String staffNo;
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
    private String department;
    private String parentDepartment;
    private String costAllocate;
    private String position;
    private String levelDescription;
    private String shift;
    private String payType;
    private Integer complianceEarnedPoints;
    private Integer complianceBalancePoints;
    private BigDecimal salary;
    private String currency;
    private LocalDate dateOfTermination;
    private LocalDate dateOfDemotion;
    private LocalDate dateOfTransfer;
    private LocalDate dateOfSalaryChanged;
    private LocalDate dateOfPayTypeChanged;
    private LocalDate dateOfTitleChange;
    private LocalDate dateOfCurrencyChange;
    private String workPermitNo;
    private LocalDate workPermitValidDate;
    private LocalDate workPermitExpireDate;
    private String passportNo;
    private LocalDate passportExpireDate;
    private String labourRegistrationNo;
    private String taxStatus;
    private String taxNo;
    private String ssbStatus;
    private String sscbNo;
    private Integer probationMonth;
    private String aceInternalPhoneNo;
    private String permanentPhoneNo;
    private String presentPhoneNo;
    private String emergencyMobileNo;
    private String relationWithEmergencyMobile;
    private String payByBacklog;
    private String fingerPrint;
    private String productProject;
    private String mobileAttendance;
    private LocalDate dateOfIncrement;
    private LocalDate dateOfAppointment;
    private LocalDate dateOfConfirmation;
    private LocalDate dateOfPromotion;
    private String nationality;
    private String staffType;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}