
package com.spring.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.spring.dto.MyInfoResponseDTO;
import com.spring.dto.ProfileAuditSnapshot;
import com.spring.dto.ProfileEditRequestDTO;
import com.spring.model.*;
import com.spring.repository.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Slf4j
@Service
public class ProfileService {

    private final UserRepository userRepository;
    private final EmployeeDetailRepository employeeDetailRepository;
    private final AuditLogRepository auditLogRepository;
    private final FileUploadService fileUploadService;
    private final ModelMapper modelMapper;          // ✅ ModelMapper injected
    private final ObjectMapper objectMapper = new ObjectMapper()
            .findAndRegisterModules()
            .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

    public ProfileService(UserRepository userRepository,
                          EmployeeDetailRepository employeeDetailRepository,
                          AuditLogRepository auditLogRepository,
                          FileUploadService fileUploadService,
                          ModelMapper modelMapper) {   // ✅ constructor updated
        this.userRepository = userRepository;
        this.employeeDetailRepository = employeeDetailRepository;
        this.auditLogRepository = auditLogRepository;
        this.fileUploadService = fileUploadService;
        this.modelMapper = modelMapper;
    }

    // ==================== MY INFO ====================
    @Transactional(readOnly = true)
    public MyInfoResponseDTO getMyInfo(Long userId) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
        EmployeeDetailEntity detail = employeeDetailRepository.findByUser_Id(userId)
                .orElse(new EmployeeDetailEntity());

        return MyInfoResponseDTO.builder()
                .id(user.getId())
                .staffNo(user.getStaffNo())
                .email(user.getEmail())
                .staffName(user.getStaffName())
                .nrcNo(user.getNrcNo())
                .gender(user.getGender() != null ? user.getGender().name() : null)
                .dateOfBirth(user.getDateOfBirth())
                .contactAddress(detail.getContactAddress() != null ? detail.getContactAddress() : user.getContactAddress())
                .permanentAddress(detail.getPermanentAddress() != null ? detail.getPermanentAddress() : user.getPermanentAddress())
                .maritalStatus(user.getMaritalStatus())
                .nationality(user.getNationality())
                .phoneNo(detail.getPhoneNo() != null ? detail.getPhoneNo() : user.getPhoneNo())
                .presentPhoneNo(detail.getPresentPhoneNo() !=null ? detail.getPresentPhoneNo() : user.getPhoneNo())
                .emergencyMobileNo(detail.getEmergencyMobileNo() != null? detail.getEmergencyMobileNo() : null)
                .permanentPhoneNo(detail.getPermanentPhoneNo() != null? detail.getPermanentPhoneNo() : null)
                .staffType(user.getStaffType() != null ? user.getStaffType().name() : null)
                .dateOfAppointment(user.getDateOfAppointment())
                .dateOfConfirmation(user.getDateOfConfirmation())
                .dateOfPromotion(user.getDateOfPromotion())
                .profileImageUrl(user.getProfileImageUrl())
                .isActive(user.getIsActive())
                .lastLogin(user.getLastLogin())
                .roleName(user.getRole() != null ? user.getRole().getName() : null)
                .positionName(user.getPosition() != null ? user.getPosition().getName() : null)
                .departmentName(user.getDepartment() != null ? user.getDepartment().getName() : null)
                .otherName(detail.getOtherName() != null? detail.getOtherName() : "")
                .race(detail.getRace())
                .religion(detail.getReligion())
                .birthPlace(detail.getBirthPlace())
                .spouseName(detail.getSpouseName())
                .spouseNrcNo(detail.getSpouseNrcNo())
                .spouseOccupation(detail.getSpouseOccupation())
                .fatherName(detail.getFatherName())
                .fatherNrcNo(detail.getFatherNrcNo())
                .fatherOccupation(detail.getFatherOccupation())
                .emergencyMobileNo(detail.getEmergencyMobileNo())
                .relationWithEmergencyMobile(detail.getRelationWithEmergencyMobile())
                .shift(detail.getShift())
                .payType(detail.getPayType())
                .complianceEarnedPoints(detail.getComplianceEarnedPoints())
                .complianceBalancePoints(detail.getComplianceBalancePoints())
                .build();
    }

    // ==================== PROFILE EDIT (with AUDIT LOG & SYNC) ====================
    @Transactional
    public void updateProfile(Long userId, ProfileEditRequestDTO request, String userAgent) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
        Long roleId = user.getRole() != null ? user.getRole().getId() : 2L;

        EmployeeDetailEntity detail = employeeDetailRepository.findByUser_Id(userId)
                .orElseGet(() -> createEmptyDetail(user));
        
        if (userRepository.existsByNrcNoAndIdNot(request.getNrcNo(),userId)) {
            throw new RuntimeException("Email already exists: " + request.getNrcNo());
        }
        
        ProfileAuditSnapshot oldSnapshot = buildSnapshot(detail, user);
        boolean changed = false;

        // ========== 1. Use ModelMapper to map DTO to UserEntity (only allowed fields) ==========
        // ModelMapper will copy non-null properties from request to user (due to setSkipNullEnabled(true))
        modelMapper.map(request, user);
      
        // Sync fields (common to both tables)
        if (request.getStaffName() != null) {
            user.setStaffName(request.getStaffName());
            detail.setStaffName(request.getStaffName());
            changed = true;
        }
        if (request.getGender() != null) {
            try {
                user.setGender(Gender.valueOf(request.getGender()));
                detail.setGender(request.getGender());
                changed = true;
            } catch (IllegalArgumentException e) {
                log.warn("Invalid gender: {}", request.getGender());
            }
        }
        if (request.getDateOfBirth() != null) {
            user.setDateOfBirth(request.getDateOfBirth());
            detail.setDateOfBirth(request.getDateOfBirth());
            changed = true;
        }
        if (request.getNationality() != null) {
            user.setNationality(request.getNationality());
            detail.setNationality(request.getNationality());
            changed = true;
        }
        if (request.getMaritalStatus() != null) {
            user.setMaritalStatus(request.getMaritalStatus());
            detail.setMaritalStatus(request.getMaritalStatus());
            changed = true;
        }
        if (request.getContactAddress() != null) {
            user.setContactAddress(request.getContactAddress());
            detail.setContactAddress(request.getContactAddress());
            changed = true;
        }
        if (request.getPermanentAddress() != null) {
            user.setPermanentAddress(request.getPermanentAddress());
            detail.setPermanentAddress(request.getPermanentAddress());
            changed = true;
        }
        if (request.getPhoneNo() != null) {
            user.setPhoneNo(request.getPhoneNo());
            detail.setPhoneNo(request.getPhoneNo());
            changed = true;
        }
        if (request.getPresentPhoneNo() != null) {
        	detail.setPresentPhoneNo(request.getPresentPhoneNo());
        	changed = true;
        }
        if (request.getPermanentPhoneNo() != null) {
        	detail.setPermanentPhoneNo(request.getPermanentPhoneNo());
        	changed = true;
        }
        if (request.getProfileImageUrl() != null) {
            user.setProfileImageUrl(request.getProfileImageUrl());
            changed = true;
        }

        // ========== 2. Update EmployeeDetailEntity only fields ==========
        if (request.getOtherName() != null) {
            detail.setOtherName(request.getOtherName());
            changed = true;
        }
        if (request.getRace() != null) {
            detail.setRace(request.getRace());
            changed = true;
        }
        if (request.getReligion() != null) {
            detail.setReligion(request.getReligion());
            changed = true;
        }
        if (request.getBirthPlace() != null) {
            detail.setBirthPlace(request.getBirthPlace());
            changed = true;
        }
        if (request.getSpouseName() != null) {
            detail.setSpouseName(request.getSpouseName());
            changed = true;
        }
        if (request.getFatherName() != null) {
            detail.setFatherName(request.getFatherName());
            changed = true;
        }
        if (request.getEmergencyMobileNo() != null) {
            detail.setEmergencyMobileNo(request.getEmergencyMobileNo());
            changed = true;
        }
        if (request.getRelationWithEmergencyMobile() != null) {
            detail.setRelationWithEmergencyMobile(request.getRelationWithEmergencyMobile());
            changed = true;
        }
        if(request.getFatherNrcNo() != null) {
        	detail.setFatherNrcNo(request.getFatherNrcNo());
        	changed = true;
        	
        }
        if(request.getSpouseNrcNo() != null) {
        	detail.setSpouseNrcNo(request.getSpouseNrcNo());
        	changed = true;
        }
        if(request.getNrcNo() != null) {
        	detail.setStaffNrcNo(request.getNrcNo());
        	changed = true;
        }
        if(request.getFatherOccupation() != null) {
        	detail.setFatherOccupation(request.getFatherOccupation());
        	changed = true;
        }
        if(request.getSpouseOccupation() != null) {
        	detail.setSpouseOccupation(request.getSpouseOccupation());
        	changed = true;
        }
        if (request.getShift() != null) {
            detail.setShift(request.getShift());
            changed = true;
        }
        if (request.getPayType() != null) {
            detail.setPayType(request.getPayType());
            changed = true;
        }

        // ========== 3. Admin-only fields (not in DTO for regular users) ==========
        // (no action needed for regular user)

        if (!changed) {
            log.info("No changes detected for user {}", userId);
            return;
        }

        // Save both entities
        employeeDetailRepository.save(detail);
        userRepository.save(user);

        // Audit log (only employee_details changes)
        ProfileAuditSnapshot newSnapshot = buildSnapshot(detail, user);
        String oldJson = toJson(oldSnapshot);
        String newJson = toJson(newSnapshot);

        if (!oldJson.equals(newJson)) {
            try {
                AuditLogEntity logEntity = AuditLogEntity.builder()
                        .user(user)
                        .action("UPDATE")
                        .module("PROFILE")
                        .recordId(detail.getId())
                        .oldValue(oldJson)
                        .newValue(newJson)
                        .reason(request.getReason() != null ? request.getReason() : "Profile edit")
                        .userAgent(userAgent)
                        .build();
                auditLogRepository.save(logEntity);
                log.info("Audit log saved for user {}", userId);
            } catch (Exception e) {
                log.error("Failed to save audit log", e);
            }
        } else {
            log.warn("No actual data change in employee_details, audit log skipped");
        }
    }

    // ==================== PROFILE IMAGE METHODS ====================
    @Transactional
    public String uploadProfileImage(Long userId, MultipartFile file, String userAgent) {
        // ... (same as before, no change)
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
        String contentType = file.getContentType();
        if (contentType == null || (!contentType.equals("image/jpeg") && !contentType.equals("image/png") && !contentType.equals("image/jfif"))) {
            throw new RuntimeException("Only JPG, PNG, JFIF images are allowed");
        }
        if (file.getSize() > 3 * 1024 * 1024) {
            throw new RuntimeException("File size exceeds 3MB limit");
        }
        String oldImageUrl = user.getProfileImageUrl();
        if (oldImageUrl != null && !oldImageUrl.isEmpty()) {
            fileUploadService.deleteProfileImage(oldImageUrl);
        }
        String newImageUrl = null;
        try {
            newImageUrl = fileUploadService.saveProfileImage(userId, file);
        } catch (IOException e) {
            log.error("Failed to save profile image for user: {}", userId, e);
            throw new RuntimeException("Failed to upload image: " + e.getMessage(), e);
        }
        user.setProfileImageUrl(newImageUrl);
        userRepository.save(user);
        saveImageAuditLog(user, oldImageUrl, newImageUrl, userAgent);
        return newImageUrl;
    }

    @Transactional
    public void deleteProfileImage(Long userId, String userAgent) {
        // ... (same as before)
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
        String oldImageUrl = user.getProfileImageUrl();
        if (oldImageUrl != null && !oldImageUrl.isEmpty()) {
            fileUploadService.deleteProfileImage(oldImageUrl);
            user.setProfileImageUrl(null);
            userRepository.save(user);
            saveImageAuditLog(user, oldImageUrl, null, userAgent);
        }
    }

    private void saveImageAuditLog(UserEntity user, String oldUrl, String newUrl, String userAgent) {
        AuditLogEntity log = AuditLogEntity.builder()
                .user(user)
                .action("UPDATE")
                .module("PROFILE_IMAGE")
                .recordId(user.getId())
                .oldValue(oldUrl != null ? oldUrl : "")
                .newValue(newUrl != null ? newUrl : "")
                .reason(newUrl == null ? "Profile image deleted" : "Profile image updated")
                .userAgent(userAgent)
                .build();
        auditLogRepository.save(log);
    }

    // ==================== HELPER METHODS ====================
    private EmployeeDetailEntity createEmptyDetail(UserEntity user) {
        EmployeeDetailEntity empty = new EmployeeDetailEntity();
        empty.setUser(user);
        empty.setStaffNo(user.getStaffNo());
        empty.setStaffName(user.getStaffName());
        empty.setEmailAddress(user.getEmail());
        empty.setContactAddress("");
        empty.setPhoneNo("");
        return employeeDetailRepository.save(empty);
    }

    private ProfileAuditSnapshot buildSnapshot(EmployeeDetailEntity detail, UserEntity user) {
        return ProfileAuditSnapshot.builder()
                .contactAddress(detail.getContactAddress())
                .permanentAddress(detail.getPermanentAddress())
                .phoneNo(detail.getPhoneNo())
                .emergencyMobileNo(detail.getEmergencyMobileNo())
                .relationWithEmergencyMobile(detail.getRelationWithEmergencyMobile())
                .spouseName(detail.getSpouseName())
                .fatherName(detail.getFatherName())
                .profileImageUrl(user.getProfileImageUrl())
                .salary(detail.getSalary())
                .shift(detail.getShift())
                .payType(detail.getPayType())
                .staffType(detail.getStaffType())
                .build();
    }

    private String toJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            log.error("Failed to convert object to JSON", e);
            return "{}";
        }
    }
}