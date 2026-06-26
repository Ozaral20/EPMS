//
//package com.spring.service;
//
//import java.math.BigDecimal;
//import java.time.LocalDate;
//import java.time.LocalDateTime;
//import java.time.format.DateTimeFormatter;
//import java.util.HashSet;
//import java.util.List;
//import java.util.Optional;
//import java.util.Set;
//
//import org.modelmapper.ModelMapper;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//import org.springframework.web.multipart.MultipartFile;
//
//import com.spring.dto.CreateUserDto;
//import com.spring.dto.EmployeeDetailDTO;
//import com.spring.dto.EmployeeDetailUpdateDTO;
//import com.spring.dto.EmployeeImportDTO;
//import com.spring.model.AuditLogEntity;
//import com.spring.model.EmployeeDetailEntity;
//import com.spring.model.Gender;
//import com.spring.model.StaffType;
//import com.spring.model.UserEntity;
//import com.spring.repository.AuditLogRepository;
//import com.spring.repository.DepartmentRepository;
//import com.spring.repository.EmployeeDetailRepository;
//import com.spring.repository.PositionRepository;
//import com.spring.repository.UserRepository;
//import com.spring.utils.ExcelHelper;
//
//import lombok.extern.slf4j.Slf4j;
//
//@Slf4j
//@Service
//public class EmployeeDetailService {
//
//    @Autowired 
//    private EmployeeDetailRepository employeeDetailRepository;
//    
//    @Autowired 
//    private UserRepository userRepository;
//    
//    @Autowired 
//    private AuditLogRepository auditLogRepository;
//    @Autowired
//    private PositionRepository positionRepository;
//    @Autowired
//    private DepartmentRepository departmentRepository;
//    @Autowired
//    private AuditLogService auditLogService;
//    @Autowired 
//    private ModelMapper modelMapper;
//    @Autowired
//    private FileUploadService fileUploadService;
//    // DateTimeFormatter for DD-MM-YYYY format
//    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd-MM-yyyy");
//
//    // ==================== CREATE EMPLOYEE DETAIL FROM CREATE USER ====================
//    
//    @Transactional
//    public EmployeeDetailEntity createEmployeeDetail(UserEntity user, CreateUserDto dto) {
//        EmployeeDetailEntity detail = new EmployeeDetailEntity();
//        
//        // Set user relationship
//        detail.setUser(user);
//        
//        // Copy basic info from user
//        detail.setStaffNo(user.getStaffNo());
//        detail.setStaffName(user.getStaffName());
//        detail.setEmailAddress(user.getEmail());
//        detail.setPhoneNo(user.getPhoneNo());
//        detail.setContactAddress(user.getContactAddress());
//        detail.setPermanentAddress(user.getPermanentAddress());
//        detail.setGender(user.getGender() != null ? user.getGender().name() : null);
//        detail.setNationality(user.getNationality());
//        detail.setMaritalStatus(user.getMaritalStatus());
//        detail.setStaffType(user.getStaffType() != null ? user.getStaffType().name() : null);
//        
//        // Set staff_nrc_no from dto (NRC value)
//        if (dto.getNrcNo() != null && !dto.getNrcNo().isEmpty()) {
//            detail.setStaffNrcNo(dto.getNrcNo());
//            log.info("✅ NRC set for employee: {}", dto.getNrcNo());
//        }
//        
//        // Set department and position (as strings for employee_details)
//        if (user.getDepartment() != null) {
//            detail.setDepartment(user.getDepartment().getName());
//            detail.setParentDepartment(user.getDepartment().getParentDepartment() != null ? 
//                user.getDepartment().getParentDepartment().getName() : null);
//        }
//        
//        if (user.getPosition() != null) {
//            detail.setPosition(user.getPosition().getName());
//            if (user.getPosition().getLevelCode() != null) {
//                detail.setLevelDescription(user.getPosition().getLevelCode().name());
//            }
//        }
//        
//        // Set dates using parseDate method for DD-MM-YYYY format
//        if (dto.getDateOfAppointment() != null && !dto.getDateOfAppointment().isEmpty()) {
//            LocalDate appointmentDate = parseDate(dto.getDateOfAppointment());
//            detail.setDateOfAppointment(appointmentDate);
//            log.info("✅ Date of appointment set for detail: {} (from: {})", appointmentDate, dto.getDateOfAppointment());
//        }
//        
//        if (dto.getDateOfConfirmation() != null && !dto.getDateOfConfirmation().isEmpty()) {
//            LocalDate confirmationDate = parseDate(dto.getDateOfConfirmation());
//            detail.setDateOfConfirmation(confirmationDate);
//            log.info("✅ Date of confirmation set for detail: {} (from: {})", confirmationDate, dto.getDateOfConfirmation());
//        }
//        
//        // Set default values
//        detail.setCurrency("Kyats");
//        detail.setProbationMonth(3);
//        detail.setComplianceEarnedPoints(0);
//        detail.setComplianceBalancePoints(0);
//        
//        EmployeeDetailEntity savedDetail = employeeDetailRepository.save(detail);
//        log.info("✅ Employee detail created for user: {}", user.getEmail());
//        
//        return savedDetail;
//    }
//
//    // ==================== IMPORT EMPLOYEES FROM EXCEL ====================
//
//    @Transactional(rollbackFor = Exception.class)
//    public void importEmployees(MultipartFile file) {
//        try {
//            // ၁။ လက်ရှိ login ဝင်ထားတဲ့ Admin ကို ယူခြင်း
//            String currentUsername = SecurityContextHolder.getContext().getAuthentication().getName();
//            UserEntity admin = userRepository.findByEmail(currentUsername).orElse(null);
//
//            // ၂။ Excel ဖတ်ခြင်း
//            List<EmployeeImportDTO> dtos = ExcelHelper.excelToDTOs(file.getInputStream());
//            Set<String> excelStaffNos = new HashSet<>();
//
//            // --- STAGE A: Validation (ကြိုတင်စစ်ဆေးခြင်း) ---
//            for (EmployeeImportDTO dto : dtos) {
//                String staffNo = dto.getStaffNo();
//                
//                if (staffNo == null || staffNo.trim().isEmpty()) {
//                    throw new RuntimeException("Validation Error: Staff No is missing for one of the records in Excel.");
//                }
//
//                if (!excelStaffNos.add(staffNo)) {
//                    throw new RuntimeException("Validation Error: Duplicate Staff No '" + staffNo + "' found within the Excel file.");
//                }
//
//                if (employeeDetailRepository.existsByStaffNo(staffNo)) {
//                    throw new RuntimeException("Import Failed: Staff No '" + staffNo + "' already exists in the database.");
//                }
//            }
//
//            // --- STAGE B: Saving (အချက်အလက်သိမ်းဆည်းခြင်း) ---
//            for (EmployeeImportDTO dto : dtos) {
//                // Entity သို့ Map လုပ်ခြင်း
//                EmployeeDetailEntity detail = modelMapper.map(dto, EmployeeDetailEntity.class);
//                
//                // 🔥 CRITICAL FIX: email_address column null ဖြစ်နေတာကို ဖြေရှင်းရန်
//                // DTO ရဲ့ 'email' ကို Entity ရဲ့ 'emailAddress' field ထဲသို့ manual mapping လုပ်ပေးခြင်း
//                detail.setEmailAddress(dto.getEmail()); 
//
//                // ဝန်ထမ်းအသစ်အတွက် user account မရှိသေးသောကြောင့် null ထားပါသည်
//                detail.setUser(null); 
//                
//                // Date format များကို parse လုပ်ခြင်း
//                detail.setDateOfBirth(parseDate(dto.getDob()));
//                detail.setDateOfAppointment(parseDate(dto.getAppointmentDate()));
//                detail.setDateOfConfirmation(parseDate(dto.getConfirmationDate()));
//                
//                // Salary ကို BigDecimal ပြောင်းခြင်း
//                detail.setSalary(parseBigDecimal(dto.getSalary()));
//
//                // Default values များ သတ်မှတ်ပေးခြင်း
//                if (detail.getCurrency() == null || detail.getCurrency().isEmpty()) detail.setCurrency("Kyats");
//                if (detail.getNationality() == null || detail.getNationality().isEmpty()) detail.setNationality("Burmese");
//
//                // Database ထဲသို့ သိမ်းဆည်းခြင်း
//                EmployeeDetailEntity savedDetail = employeeDetailRepository.save(detail);
//
//                // ၃။ Audit Log မှတ်တမ်းတင်ခြင်း
//                if (admin != null) {
//                    AuditLogEntity log = new AuditLogEntity();
//                    log.setUser(admin); // ဘယ် Admin က import လုပ်သလဲဆိုသည်ကို မှတ်တမ်းတင်သည်
//                    log.setAction("IMPORT");
//                    log.setModule("EMPLOYEE_DETAILS");
//                    log.setRecordId(savedDetail.getId());
//                    log.setNewValue("Imported Staff: " + dto.getStaffName() + " (" + dto.getStaffNo() + ")");
//                    log.setReason("Successful Bulk Import from Excel");
//                    auditLogRepository.save(log);
//                }
//            }
//        } catch (RuntimeException e) {
//            // Validation errors သို့မဟုတ် database errors များကို ပြန်ပို့ပေးရန်
//            throw new RuntimeException(e.getMessage());
//        } catch (Exception e) {
//            e.printStackTrace();
//            throw new RuntimeException("Error processing Excel file. Please ensure the file format and data are correct.");
//        }
//    }
//
//    // ==================== PRIVATE HELPER METHODS ====================
//
//    // Parse date from DD-MM-YYYY string
//    private LocalDate parseDate(String dateStr) {
//        if (dateStr == null || dateStr.isEmpty()) return null;
//        try {
//            return LocalDate.parse(dateStr, DATE_FORMATTER);
//        } catch (Exception e) {
//            log.warn("Failed to parse date: {}", dateStr);
//            return null;
//        }
//    }
//
//    // Parse date with multiple formats for Excel import
//    private LocalDate parseDateForImport(String str) {
//        if (str == null || str.trim().isEmpty() || str.equalsIgnoreCase("NULL")) return null;
//        String dateStr = str.trim().replace("/", "-");
//        String[] formats = {"dd-MM-yyyy", "d-M-yyyy", "yyyy-MM-dd", "M-d-yyyy", "MM-dd-yyyy", "d-MMM-yyyy"};
//        for (String format : formats) {
//            try { 
//                return LocalDate.parse(dateStr, DateTimeFormatter.ofPattern(format)); 
//            } catch (Exception ignored) {}
//        }
//        return null;
//    }
//
//    // Parse BigDecimal for Excel import
//    private BigDecimal parseBigDecimal(String str) {
//        if (str == null || str.trim().isEmpty() || str.equalsIgnoreCase("NULL")) return BigDecimal.ZERO;
//        try { 
//            // Number မဟုတ်သော characters (ဥပမာ - ကော်မာ) များကို ဖယ်ထုတ်ပြီးမှ parse လုပ်သည်
//            return new BigDecimal(str.replaceAll("[^0-9.]", "")); 
//        } catch (Exception e) { 
//            return BigDecimal.ZERO; 
//        }
//    }
//    
//    //KKPT
//    @Transactional(readOnly = true)
//    public EmployeeDetailDTO getEmployeeDetailByUserId(Long userId) {
//        Optional<EmployeeDetailEntity> employeeDetailOpt = employeeDetailRepository.findByUser_Id(userId);
//        
//        if (employeeDetailOpt.isPresent()) {
//            EmployeeDetailEntity entity = employeeDetailOpt.get();
//            return mapEntityToDTO(entity);
//        }
//        
//        return new EmployeeDetailDTO();
//    }
//    @Transactional
//    public EmployeeDetailDTO updateEmployeeDetail(EmployeeDetailUpdateDTO updateDTO, String reason) {
//        // Get current user from security context
//        String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentUser = userRepository.findByEmail(currentUserEmail)
//            .orElseThrow(() -> new RuntimeException("Current user not found"));
//        
//        // Get the employee being updated
//        UserEntity targetUser = userRepository.findById(updateDTO.getId())
//            .orElseThrow(() -> new RuntimeException("Target user not found"));
//        
//        // Get existing employee detail
//        Optional<EmployeeDetailEntity> existingDetailOpt = employeeDetailRepository.findByUser_Id(targetUser.getId());
//        
//        // Store old values for audit - Simple string format without ObjectMapper
//        String oldValues = captureOldValuesAsString(existingDetailOpt.orElse(null), targetUser);
//        
//        // Update or create employee detail
//        EmployeeDetailEntity detailEntity;
//        if (existingDetailOpt.isPresent()) {
//            detailEntity = existingDetailOpt.get();
//            updateExistingDetail(detailEntity, updateDTO);
//        } else {
//            detailEntity = createNewDetail(targetUser, updateDTO);
//        }
//        
//        // Update User entity basic fields
//        updateUserFromDTO(targetUser, updateDTO);
//        targetUser.setUpdatedAt(LocalDateTime.now());
//        userRepository.save(targetUser);
//        
//        // Save employee detail
//        EmployeeDetailEntity savedDetail = employeeDetailRepository.save(detailEntity);
//        
//        // Capture new values for audit - Simple string format without ObjectMapper
//        String newValues = captureNewValuesAsString(savedDetail, targetUser);
//        
//        // Log to audit trail
//        auditLogService.logWithDetails(
//            currentUser,
//            "EMPLOYEE_DETAIL",
//            "UPDATE",
//            targetUser.getId(),
//            oldValues,
//            newValues,
//            reason != null ? reason : "Employee details updated"
//        );
//        
//        return getEmployeeDetailByUserId(targetUser.getId());
//    }
//    
//    private String captureOldValuesAsString(EmployeeDetailEntity detail, UserEntity user) {
//        StringBuilder sb = new StringBuilder();
//        sb.append("Staff Name: ").append(user.getStaffName() != null ? user.getStaffName() : "").append(" | ");
//        sb.append("Email: ").append(user.getEmail() != null ? user.getEmail() : "").append(" | ");
//        sb.append("Phone: ").append(user.getPhoneNo() != null ? user.getPhoneNo() : "");
//        if (detail != null) {
//            sb.append(" | Department: ").append(detail.getDepartment() != null ? detail.getDepartment() : "");
//            sb.append(" | Position: ").append(detail.getPosition() != null ? detail.getPosition() : "");
//            sb.append(" | Address: ").append(detail.getContactAddress() != null ? detail.getContactAddress() : "");
//        }
//        return sb.toString();
//    }
//    
//    private String captureNewValuesAsString(EmployeeDetailEntity detail, UserEntity user) {
//        StringBuilder sb = new StringBuilder();
//        sb.append("Staff Name: ").append(user.getStaffName() != null ? user.getStaffName() : "").append(" | ");
//        sb.append("Email: ").append(user.getEmail() != null ? user.getEmail() : "").append(" | ");
//        sb.append("Phone: ").append(user.getPhoneNo() != null ? user.getPhoneNo() : "");
//        sb.append(" | Department: ").append(detail.getDepartment() != null ? detail.getDepartment() : "");
//        sb.append(" | Position: ").append(detail.getPosition() != null ? detail.getPosition() : "");
//        sb.append(" | Address: ").append(detail.getContactAddress() != null ? detail.getContactAddress() : "");
//        return sb.toString();
//    }
//    
//    private EmployeeDetailDTO mapEntityToDTO(EmployeeDetailEntity entity) {
//        EmployeeDetailDTO dto = new EmployeeDetailDTO();
//        dto.setId(entity.getId());
//        dto.setUserId(entity.getUser() != null ? entity.getUser().getId() : null);
//        dto.setStaffNo(entity.getStaffNo());
//        dto.setStaffName(entity.getStaffName());
//        dto.setOtherName(entity.getOtherName());
//        dto.setStaffNrcNo(entity.getStaffNrcNo());
//        dto.setGender(entity.getGender());
//        dto.setRace(entity.getRace());
//        dto.setReligion(entity.getReligion());
//        dto.setDateOfBirth(entity.getDateOfBirth());
//        dto.setBirthPlace(entity.getBirthPlace());
//        dto.setContactAddress(entity.getContactAddress());
//        dto.setPermanentAddress(entity.getPermanentAddress());
//        dto.setPhoneNo(entity.getPhoneNo());
//        dto.setEmailAddress(entity.getEmailAddress());
//        dto.setMaritalStatus(entity.getMaritalStatus());
//        dto.setSpouseName(entity.getSpouseName());
//        dto.setSpouseNrcNo(entity.getSpouseNrcNo());
//        dto.setFatherName(entity.getFatherName());
//        dto.setFatherNrcNo(entity.getFatherNrcNo());
//        dto.setFatherOccupation(entity.getFatherOccupation());
//        dto.setSpouseOccupation(entity.getSpouseOccupation());
//        dto.setDepartment(entity.getDepartment());
//        dto.setParentDepartment(entity.getParentDepartment());
//        dto.setCostAllocate(entity.getCostAllocate());
//        dto.setPosition(entity.getPosition());
//        dto.setLevelDescription(entity.getLevelDescription());
//        dto.setShift(entity.getShift());
//        dto.setPayType(entity.getPayType());
//        dto.setComplianceEarnedPoints(entity.getComplianceEarnedPoints());
//        dto.setComplianceBalancePoints(entity.getComplianceBalancePoints());
//        dto.setSalary(entity.getSalary());
//        dto.setCurrency(entity.getCurrency());
//        dto.setWorkPermitNo(entity.getWorkPermitNo());
//        dto.setWorkPermitValidDate(entity.getWorkPermitValidDate());
//        dto.setWorkPermitExpireDate(entity.getWorkPermitExpireDate());
//        dto.setPassportNo(entity.getPassportNo());
//        dto.setPassportExpireDate(entity.getPassportExpireDate());
//        dto.setLabourRegistrationNo(entity.getLabourRegistrationNo());
//        dto.setTaxStatus(entity.getTaxStatus());
//        dto.setTaxNo(entity.getTaxNo());
//        dto.setSsbStatus(entity.getSsbStatus());
//        dto.setSscbNo(entity.getSscbNo());
//        dto.setProbationMonth(entity.getProbationMonth());
//        dto.setAceInternalPhoneNo(entity.getAceInternalPhoneNo());
//        dto.setPermanentPhoneNo(entity.getPermanentPhoneNo());
//        dto.setPresentPhoneNo(entity.getPresentPhoneNo());
//        dto.setEmergencyMobileNo(entity.getEmergencyMobileNo());
//        dto.setRelationWithEmergencyMobile(entity.getRelationWithEmergencyMobile());
//        dto.setPayByBacklog(entity.getPayByBacklog());
//        dto.setFingerPrint(entity.getFingerPrint());
//        dto.setProductProject(entity.getProductProject());
//        dto.setMobileAttendance(entity.getMobileAttendance());
//        dto.setDateOfIncrement(entity.getDateOfIncrement());
//        dto.setDateOfAppointment(entity.getDateOfAppointment());
//        dto.setDateOfConfirmation(entity.getDateOfConfirmation());
//        dto.setDateOfPromotion(entity.getDateOfPromotion());
//        dto.setNationality(entity.getNationality());
//        dto.setStaffType(entity.getStaffType());
//        dto.setCreatedAt(entity.getCreatedAt());
//        dto.setUpdatedAt(entity.getUpdatedAt());
//        return dto;
//    }
//    
//    private void updateExistingDetail(EmployeeDetailEntity entity, EmployeeDetailUpdateDTO dto) {
//        entity.setStaffName(dto.getStaffName());
//        entity.setOtherName(dto.getOtherName());
//        entity.setStaffNrcNo(dto.getStaffNrcNo());
//        entity.setGender(dto.getGender());
//        entity.setRace(dto.getRace());
//        entity.setReligion(dto.getReligion());
//        entity.setDateOfBirth(dto.getDateOfBirth());
//        entity.setBirthPlace(dto.getBirthPlace());
//        entity.setContactAddress(dto.getContactAddress());
//        entity.setPermanentAddress(dto.getPermanentAddress());
//        entity.setPhoneNo(dto.getPhoneNo());
//        entity.setEmailAddress(dto.getEmailAddress());
//        entity.setMaritalStatus(dto.getMaritalStatus());
//        entity.setSpouseName(dto.getSpouseName());
//        entity.setSpouseNrcNo(dto.getSpouseNrcNo());
//        entity.setFatherName(dto.getFatherName());
//        entity.setFatherNrcNo(dto.getFatherNrcNo());
//        entity.setFatherOccupation(dto.getFatherOccupation());
//        entity.setSpouseOccupation(dto.getSpouseOccupation());
//        entity.setDepartment(dto.getDepartment());
//        entity.setParentDepartment(dto.getParentDepartment());
//        entity.setCostAllocate(dto.getCostAllocate());
//        entity.setPosition(dto.getPosition());
//        entity.setShift(dto.getShift());
//        entity.setPayType(dto.getPayType());
//        entity.setSalary(dto.getSalary());
//        entity.setCurrency(dto.getCurrency());
//        entity.setWorkPermitNo(dto.getWorkPermitNo());
//        entity.setWorkPermitValidDate(dto.getWorkPermitValidDate());
//        entity.setWorkPermitExpireDate(dto.getWorkPermitExpireDate());
//        entity.setPassportNo(dto.getPassportNo());
//        entity.setPassportExpireDate(dto.getPassportExpireDate());
//        entity.setTaxStatus(dto.getTaxStatus());
//        entity.setTaxNo(dto.getTaxNo());
//        entity.setSsbStatus(dto.getSsbStatus());
//        entity.setSscbNo(dto.getSscbNo());
//        entity.setEmergencyMobileNo(dto.getEmergencyMobileNo());
//        entity.setRelationWithEmergencyMobile(dto.getRelationWithEmergencyMobile());
//        entity.setProductProject(dto.getProductProject());
//        entity.setMobileAttendance(dto.getMobileAttendance());
//        entity.setDateOfAppointment(dto.getDateOfAppointment());
//        entity.setNationality(dto.getNationality());
//        entity.setStaffType(dto.getStaffType());
//        entity.setUpdatedAt(LocalDateTime.now());
//        entity.setFingerPrint(dto.getFingerPrint());
//    }
//    
//    private EmployeeDetailEntity createNewDetail(UserEntity user, EmployeeDetailUpdateDTO dto) {
//        EmployeeDetailEntity entity = new EmployeeDetailEntity();
//        entity.setUser(user);
//        entity.setStaffNo(user.getStaffNo());
//        updateExistingDetail(entity, dto);
//        entity.setComplianceEarnedPoints(0);
//        entity.setComplianceBalancePoints(0);
//        entity.setProbationMonth(3);
//        entity.setCreatedAt(LocalDateTime.now());
//        entity.setUpdatedAt(LocalDateTime.now());
//        return entity;
//    }
//    
//    private void updateUserFromDTO(UserEntity user, EmployeeDetailUpdateDTO dto) {
//        user.setStaffName(dto.getStaffName());
//        user.setEmail(dto.getEmailAddress());
//        user.setPhoneNo(dto.getPhoneNo());
//        user.setContactAddress(dto.getContactAddress());
//        user.setPermanentAddress(dto.getPermanentAddress());
//        user.setMaritalStatus(dto.getMaritalStatus());
//        user.setNationality(dto.getNationality());
//        user.setDateOfBirth(dto.getDateOfBirth());
//        user.setDateOfAppointment(dto.getDateOfAppointment());
//        
//        String departmentName = dto.getDepartment();
//        if (departmentName == null || departmentName.isBlank()) {
//            departmentName = dto.getParentDepartment();
//        }
//
//        if (departmentName != null && !departmentName.isBlank()) {
//            final String targetDepartmentName = departmentName;
//            departmentRepository.findAll().stream()
//                .filter(dept -> dept.getName().equals(targetDepartmentName))
//                .findFirst()
//                .ifPresent(user::setDepartment);
//        } else {
//            user.setDepartment(null);
//        }
//        
//     // Update position - using your existing findByName method
//        if (dto.getPosition() != null && !dto.getPosition().isEmpty()) {
//            positionRepository.findByName(dto.getPosition())
//                .ifPresent(user::setPosition);
//        }
//        
//        if (dto.getGender() != null) {
//            try {
//                user.setGender(Gender.valueOf(dto.getGender()));
//            } catch (IllegalArgumentException e) {
//                // Handle invalid gender
//            }
//        }
//        
//        if (dto.getStaffType() != null) {
//            try {
//                user.setStaffType(StaffType.valueOf(dto.getStaffType()));
//            } catch (IllegalArgumentException e) {
//                // Handle invalid staff type
//            }
//        }
//    }
//    
// // Add this method to EmployeeDetailService
//    @Transactional(readOnly = true)
//    public EmployeeDetailDTO getEmployeeDetailById(Long id) {
//        EmployeeDetailEntity entity = employeeDetailRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Employee detail not found with id: " + id));
//        return mapEntityToDTO(entity);
//    }
//    
//    @Transactional
//    public void updateFingerprintPath(Long userId, String fingerprintPath) {
//        try {
//            EmployeeDetailEntity detail = employeeDetailRepository.findByUserId(userId)
//                .orElseThrow(() -> new RuntimeException("Employee detail not found for user: " + userId));
//            
//            // Delete old fingerprint file if exists
//            if (detail.getFingerPrint() != null && !detail.getFingerPrint().isEmpty()) {
//                fileUploadService.deleteFingerprintImage(detail.getFingerPrint());
//            }
//            
//            detail.setFingerPrint(fingerprintPath);
//            employeeDetailRepository.save(detail);
//            log.info("Fingerprint path updated for user: {}", userId);
//            
//        } catch (RuntimeException e) {
//            log.error("Failed to update fingerprint path: {}", e.getMessage());
//            throw e;
//        }
//    }
//    
//}
package com.spring.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.spring.dto.CreateUserDto;
import com.spring.dto.EmployeeDetailDTO;
import com.spring.dto.EmployeeDetailUpdateDTO;
import com.spring.dto.EmployeeImportDTO;
import com.spring.model.AuditLogEntity;
import com.spring.model.EmployeeDetailEntity;
import com.spring.model.Gender;
import com.spring.model.StaffType;
import com.spring.model.UserEntity;
import com.spring.repository.AuditLogRepository;
import com.spring.repository.DepartmentRepository;
import com.spring.repository.EmployeeDetailRepository;
import com.spring.repository.PositionRepository;
import com.spring.repository.UserRepository;
import com.spring.utils.ExcelHelper;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class EmployeeDetailService {

    @Autowired 
    private EmployeeDetailRepository employeeDetailRepository;
    
    @Autowired 
    private UserRepository userRepository;
    
    @Autowired 
    private AuditLogRepository auditLogRepository;
    
    @Autowired
    private PositionRepository positionRepository;
    
    @Autowired
    private DepartmentRepository departmentRepository;
    
    @Autowired
    private AuditLogService auditLogService;
    
    @Autowired 
    private ModelMapper modelMapper;
    
    @Autowired
    private FileUploadService fileUploadService;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd-MM-yyyy");

    // ==================== CREATE EMPLOYEE DETAIL FROM CREATE USER ====================
    
    @Transactional
    public EmployeeDetailEntity createEmployeeDetail(UserEntity user, CreateUserDto dto) {
        EmployeeDetailEntity detail = new EmployeeDetailEntity();
        
        detail.setUser(user);
        detail.setStaffNo(user.getStaffNo());
        detail.setStaffName(user.getStaffName());
        detail.setEmailAddress(user.getEmail());
        detail.setPhoneNo(user.getPhoneNo());
        detail.setContactAddress(user.getContactAddress());
        detail.setPermanentAddress(user.getPermanentAddress());
        detail.setGender(user.getGender() != null ? user.getGender().name() : null);
        detail.setNationality(user.getNationality());
        detail.setMaritalStatus(user.getMaritalStatus());
        detail.setStaffType(user.getStaffType() != null ? user.getStaffType().name() : null);
        
        if (dto.getNrcNo() != null && !dto.getNrcNo().isEmpty()) {
            detail.setStaffNrcNo(dto.getNrcNo());
            log.info("✅ NRC set for employee: {}", dto.getNrcNo());
        }
        
        if (user.getDepartment() != null) {
            detail.setDepartment(user.getDepartment().getName());
            detail.setParentDepartment(user.getDepartment().getParentDepartment() != null ? 
                user.getDepartment().getParentDepartment().getName() : null);
        }
        
        if (user.getPosition() != null) {
            detail.setPosition(user.getPosition().getName());
            if (user.getPosition().getLevelCode() != null) {
                detail.setLevelDescription(user.getPosition().getLevelCode().name());
            }
        }
        
        detail.setDateOfAppointment(parseDate(dto.getDateOfAppointment()));
        detail.setDateOfConfirmation(parseDate(dto.getDateOfConfirmation()));
        
        detail.setCurrency("Kyats");
        detail.setProbationMonth(3);
        detail.setComplianceEarnedPoints(0);
        detail.setComplianceBalancePoints(0);
        
        EmployeeDetailEntity savedDetail = employeeDetailRepository.save(detail);
        log.info("✅ Employee detail created for user: {}", user.getEmail());
        
        return savedDetail;
    }

    // ==================== IMPORT EMPLOYEES FROM EXCEL ====================

    @Transactional(rollbackFor = Exception.class)
    public void importEmployees(MultipartFile file) {
        try {
            String currentUsername = SecurityContextHolder.getContext().getAuthentication().getName();
            UserEntity admin = userRepository.findByEmail(currentUsername).orElse(null);

            List<EmployeeImportDTO> dtos = ExcelHelper.excelToDTOs(file.getInputStream());
            Set<String> excelStaffNos = new HashSet<>();

            for (EmployeeImportDTO dto : dtos) {
                String staffNo = dto.getStaffNo();
                if (staffNo == null || staffNo.trim().isEmpty()) {
                    throw new RuntimeException("Validation Error: Staff No is missing for one of the records in Excel.");
                }
                if (!excelStaffNos.add(staffNo)) {
                    throw new RuntimeException("Validation Error: Duplicate Staff No '" + staffNo + "' found within the Excel file.");
                }
                if (employeeDetailRepository.existsByStaffNo(staffNo)) {
                    throw new RuntimeException("Import Failed: Staff No '" + staffNo + "' already exists in the database.");
                }
            }

            for (EmployeeImportDTO dto : dtos) {
                EmployeeDetailEntity detail = modelMapper.map(dto, EmployeeDetailEntity.class);
                detail.setEmailAddress(dto.getEmail()); // manual because DTO uses "email"
                detail.setUser(null);
                detail.setDateOfBirth(parseDate(dto.getDob()));
                detail.setDateOfAppointment(parseDate(dto.getAppointmentDate()));
                detail.setDateOfConfirmation(parseDate(dto.getConfirmationDate()));
                detail.setSalary(parseBigDecimal(dto.getSalary()));
                
                if (detail.getCurrency() == null || detail.getCurrency().isEmpty()) detail.setCurrency("Kyats");
                if (detail.getNationality() == null || detail.getNationality().isEmpty()) detail.setNationality("Burmese");

                EmployeeDetailEntity savedDetail = employeeDetailRepository.save(detail);

                if (admin != null) {
                    AuditLogEntity logEntry = new AuditLogEntity();
                    logEntry.setUser(admin);
                    logEntry.setAction("IMPORT");
                    logEntry.setModule("EMPLOYEE_DETAILS");
                    logEntry.setRecordId(savedDetail.getId());
                    logEntry.setNewValue("Imported Staff: " + dto.getStaffName() + " (" + dto.getStaffNo() + ")");
                    logEntry.setReason("Successful Bulk Import from Excel");
                    auditLogRepository.save(logEntry);
                }
            }
        } catch (RuntimeException e) {
            throw new RuntimeException(e.getMessage());
        } catch (Exception e) {
            log.error("Excel import error", e);
            throw new RuntimeException("Error processing Excel file. Please ensure the file format and data are correct.");
        }
    }

    // ==================== GET EMPLOYEE DETAIL ====================
    
    @Transactional(readOnly = true)
    public EmployeeDetailDTO getEmployeeDetailByUserId(Long userId) {
        Optional<EmployeeDetailEntity> employeeDetailOpt = employeeDetailRepository.findByUser_Id(userId);
        if (employeeDetailOpt.isPresent()) {
            return modelMapper.map(employeeDetailOpt.get(), EmployeeDetailDTO.class);
        }
        return new EmployeeDetailDTO();
    }
    
    @Transactional(readOnly = true)
    public EmployeeDetailDTO getEmployeeDetailById(Long id) {
        EmployeeDetailEntity entity = employeeDetailRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Employee detail not found with id: " + id));
        return modelMapper.map(entity, EmployeeDetailDTO.class);
    }

    // ==================== UPDATE EMPLOYEE DETAIL (with User sync) ====================
    
    @Transactional
    public EmployeeDetailDTO updateEmployeeDetail(EmployeeDetailUpdateDTO updateDTO, String reason) {
        String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentUser = userRepository.findByEmail(currentUserEmail)
            .orElseThrow(() -> new RuntimeException("Current user not found"));
        
        UserEntity targetUser = userRepository.findById(updateDTO.getId())
            .orElseThrow(() -> new RuntimeException("Target user not found"));
        
        // Validation: Email uniqueness
        if (userRepository.existsByEmailAndIdNot(updateDTO.getEmailAddress(), targetUser.getId())) {
            throw new RuntimeException("Email already exists: " + updateDTO.getEmailAddress());
        }
        // Validation: NRC uniqueness (maps to nrcNo in users table)
        if (updateDTO.getStaffNrcNo() != null && !updateDTO.getStaffNrcNo().isEmpty()) {
            if (userRepository.existsByNrcNoAndIdNot(updateDTO.getStaffNrcNo(), targetUser.getId())) {
                throw new RuntimeException("NRC Number already exists in users table: " + updateDTO.getStaffNrcNo());
            }
        }
        
        Optional<EmployeeDetailEntity> existingDetailOpt = employeeDetailRepository.findByUser_Id(targetUser.getId());
        
        String oldValues = captureOldValuesAsString(existingDetailOpt.orElse(null), targetUser);
        
        EmployeeDetailEntity detailEntity;
        if (existingDetailOpt.isPresent()) {
            detailEntity = existingDetailOpt.get();
            // ModelMapper will skip 'id' field if configured (recommended)
            modelMapper.map(updateDTO, detailEntity);
            detailEntity.setUpdatedAt(LocalDateTime.now());
        } else {
            detailEntity = modelMapper.map(updateDTO, EmployeeDetailEntity.class);
            detailEntity.setUser(targetUser);
            detailEntity.setStaffNo(targetUser.getStaffNo());
            detailEntity.setComplianceEarnedPoints(0);
            detailEntity.setComplianceBalancePoints(0);
            detailEntity.setProbationMonth(3);
            detailEntity.setCreatedAt(LocalDateTime.now());
            detailEntity.setUpdatedAt(LocalDateTime.now());
        }
        
        // Update UserEntity from DTO (handles department/position/enums)
        updateUserFromDTO(targetUser, updateDTO);
        
        // Save detail FIRST so we have all values
        EmployeeDetailEntity savedDetail = employeeDetailRepository.save(detailEntity);
        
        // Sync UserEntity from saved detail (ensures consistency like staffNo, NRC, enums)
        syncUserFromEmployeeDetail(targetUser, savedDetail);
        targetUser.setUpdatedAt(LocalDateTime.now());
        userRepository.save(targetUser);
        
        String newValues = captureNewValuesAsString(savedDetail, targetUser);
        
        auditLogService.logWithDetails(
            currentUser, "EMPLOYEE_DETAIL", "UPDATE",
            targetUser.getId(), oldValues, newValues,
            reason != null ? reason : "Employee details updated"
        );
        
        return modelMapper.map(savedDetail, EmployeeDetailDTO.class);
    }
    
    // ==================== FINGERPRINT UPDATE ====================
    
    @Transactional
    public void updateFingerprintPath(Long userId, String fingerprintPath) {
        EmployeeDetailEntity detail = employeeDetailRepository.findByUserId(userId)
            .orElseThrow(() -> new RuntimeException("Employee detail not found for user: " + userId));
        
        if (detail.getFingerPrint() != null && !detail.getFingerPrint().isEmpty()) {
            fileUploadService.deleteFingerprintImage(detail.getFingerPrint());
        }
        
        detail.setFingerPrint(fingerprintPath);
        employeeDetailRepository.save(detail);
        log.info("Fingerprint path updated for user: {}", userId);
    }

    // ==================== PRIVATE HELPERS ====================
    
    private LocalDate parseDate(String dateStr) {
        if (dateStr == null || dateStr.isEmpty()) return null;
        try {
            return LocalDate.parse(dateStr, DATE_FORMATTER);
        } catch (Exception e) {
            log.warn("Failed to parse date: {}", dateStr);
            return null;
        }
    }
    
    private BigDecimal parseBigDecimal(String str) {
        if (str == null || str.trim().isEmpty() || str.equalsIgnoreCase("NULL")) return BigDecimal.ZERO;
        try {
            return new BigDecimal(str.replaceAll("[^0-9.]", ""));
        } catch (Exception e) {
            return BigDecimal.ZERO;
        }
    }
    
    private void updateUserFromDTO(UserEntity user, EmployeeDetailUpdateDTO dto) {
        user.setStaffName(dto.getStaffName());
        user.setEmail(dto.getEmailAddress());
        user.setPhoneNo(dto.getPhoneNo());
        user.setContactAddress(dto.getContactAddress());
        user.setPermanentAddress(dto.getPermanentAddress());
        user.setMaritalStatus(dto.getMaritalStatus());
        user.setNationality(dto.getNationality());
        user.setDateOfBirth(dto.getDateOfBirth());
        user.setDateOfAppointment(dto.getDateOfAppointment());
        
        // Department mapping (from string to entity)
        String departmentName = dto.getDepartment();
        if (departmentName == null || departmentName.isBlank()) {
            departmentName = dto.getParentDepartment();
        }
        if (departmentName != null && !departmentName.isBlank()) {
            final String targetDept = departmentName;
            departmentRepository.findAll().stream()
                .filter(dept -> dept.getName().equals(targetDept))
                .findFirst()
                .ifPresent(user::setDepartment);
        } else {
            user.setDepartment(null);
        }
        
        // Position mapping
        if (dto.getPosition() != null && !dto.getPosition().isEmpty()) {
            positionRepository.findByName(dto.getPosition())
                .ifPresent(user::setPosition);
        }
        
        // Enum conversions
        if (dto.getGender() != null) {
            try {
                user.setGender(Gender.valueOf(dto.getGender()));
            } catch (IllegalArgumentException e) {
                log.warn("Invalid gender: {}", dto.getGender());
            }
        }
        if (dto.getStaffType() != null) {
            try {
                user.setStaffType(StaffType.valueOf(dto.getStaffType()));
            } catch (IllegalArgumentException e) {
                log.warn("Invalid staffType: {}", dto.getStaffType());
            }
        }
    }
    
    private void syncUserFromEmployeeDetail(UserEntity user, EmployeeDetailEntity detail) {
        if (detail.getStaffNo() != null) user.setStaffNo(detail.getStaffNo());
        if (detail.getStaffName() != null) user.setStaffName(detail.getStaffName());
        if (detail.getEmailAddress() != null) user.setEmail(detail.getEmailAddress());
        if (detail.getPhoneNo() != null) user.setPhoneNo(detail.getPhoneNo());
        if (detail.getContactAddress() != null) user.setContactAddress(detail.getContactAddress());
        if (detail.getPermanentAddress() != null) user.setPermanentAddress(detail.getPermanentAddress());
        if (detail.getMaritalStatus() != null) user.setMaritalStatus(detail.getMaritalStatus());
        if (detail.getNationality() != null) user.setNationality(detail.getNationality());
        if (detail.getDateOfBirth() != null) user.setDateOfBirth(detail.getDateOfBirth());
        if (detail.getDateOfAppointment() != null) user.setDateOfAppointment(detail.getDateOfAppointment());
        if (detail.getDateOfConfirmation() != null) user.setDateOfConfirmation(detail.getDateOfConfirmation());
        if (detail.getDateOfPromotion() != null) user.setDateOfPromotion(detail.getDateOfPromotion());
        
        // ✅ SYNC NRC NUMBER (staffNrcNo from detail -> nrcNo in user)
        if (detail.getStaffNrcNo() != null && !detail.getStaffNrcNo().isEmpty()) {
            user.setNrcNo(detail.getStaffNrcNo());
        }
        
        // Enum conversions
        if (detail.getGender() != null) {
            try {
                user.setGender(Gender.valueOf(detail.getGender()));
            } catch (IllegalArgumentException e) {
                log.warn("Invalid gender in detail: {}", detail.getGender());
            }
        }
        if (detail.getStaffType() != null) {
            try {
                user.setStaffType(StaffType.valueOf(detail.getStaffType()));
            } catch (IllegalArgumentException e) {
                log.warn("Invalid staffType in detail: {}", detail.getStaffType());
            }
        }
    }
    
    private String captureOldValuesAsString(EmployeeDetailEntity detail, UserEntity user) {
        StringBuilder sb = new StringBuilder();
        sb.append("Staff Name: ").append(user.getStaffName() != null ? user.getStaffName() : "").append(" | ");
        sb.append("Email: ").append(user.getEmail() != null ? user.getEmail() : "").append(" | ");
        sb.append("Phone: ").append(user.getPhoneNo() != null ? user.getPhoneNo() : "");
        if (detail != null) {
            sb.append(" | Department: ").append(detail.getDepartment() != null ? detail.getDepartment() : "");
            sb.append(" | Position: ").append(detail.getPosition() != null ? detail.getPosition() : "");
            sb.append(" | Address: ").append(detail.getContactAddress() != null ? detail.getContactAddress() : "");
            sb.append(" | NRC: ").append(detail.getStaffNrcNo() != null ? detail.getStaffNrcNo() : "");
        }
        return sb.toString();
    }
    
    private String captureNewValuesAsString(EmployeeDetailEntity detail, UserEntity user) {
        StringBuilder sb = new StringBuilder();
        sb.append("Staff Name: ").append(user.getStaffName() != null ? user.getStaffName() : "").append(" | ");
        sb.append("Email: ").append(user.getEmail() != null ? user.getEmail() : "").append(" | ");
        sb.append("Phone: ").append(user.getPhoneNo() != null ? user.getPhoneNo() : "");
        sb.append(" | Department: ").append(detail.getDepartment() != null ? detail.getDepartment() : "");
        sb.append(" | Position: ").append(detail.getPosition() != null ? detail.getPosition() : "");
        sb.append(" | Address: ").append(detail.getContactAddress() != null ? detail.getContactAddress() : "");
        sb.append(" | NRC: ").append(detail.getStaffNrcNo() != null ? detail.getStaffNrcNo() : "");
        return sb.toString();
    }
}