package com.spring.service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.dto.AppraisalAssignmentDto;
import com.spring.dto.AppraisalCycleDto;
import com.spring.dto.CreateAppraisalAssignmentDto;
import com.spring.dto.CreateCycleWithAssignmentsRequestDto;
import com.spring.dto.CycleAssignmentDto;
import com.spring.dto.CycleWithAssignmentsResponseDto;
import com.spring.model.AppraisalAssignmentEntity;
import com.spring.model.AppraisalCycleEntity;
import com.spring.model.AppraisalFormTemplateEntity;
import com.spring.model.AppraisalResponseEntity;
import com.spring.model.PositionEntity;
import com.spring.model.SelfAssessmentResponseEntity;
import com.spring.model.SelfAssessmentTemplateEntity;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalAssignmentRepository;
import com.spring.repository.AppraisalCycleRepository;
import com.spring.repository.AppraisalFormTemplateRepository;
import com.spring.repository.AppraisalResponseRepository;
import com.spring.repository.PositionRepository;
import com.spring.repository.SelfAssessmentResponseRepository;
import com.spring.repository.SelfAssessmentTemplateRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class CycleWithAssignmentsService {

    private final AppraisalCycleRepository cycleRepository;
    private final UserRepository userRepository;
    private final AppraisalAssignmentRepository assignmentRepository;
    private final PositionRepository positionRepository;
    private final AppraisalFormTemplateRepository templateRepository;
    private final SelfAssessmentTemplateRepository selfAssessmentTemplateRepository; // ✅ ADD THIS
    private final AppraisalCycleService cycleService;
    private final ModelMapper modelMapper;
    private final SelfAssessmentResponseRepository selfAssessmentResponseRepository;
    private final AppraisalResponseRepository appraisalResponseRepository;

    @Transactional
    public CycleWithAssignmentsResponseDto createCycleWithAssignments(
            CreateCycleWithAssignmentsRequestDto requestDto) {
        
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        
        // 1. Create Cycle
        LocalDate startDate = requestDto.getCycle().getStartDate();
        LocalDate endDate = requestDto.getCycle().getEndDate();
        
        if (startDate.isAfter(endDate)) {
            throw new RuntimeException("Start date must be before end date");
        }
        
        if (cycleRepository.findByName(requestDto.getCycle().getName()).isPresent()) {
            throw new RuntimeException("Cycle name already exists: " + requestDto.getCycle().getName());
        }
        
        AppraisalCycleEntity cycle = AppraisalCycleEntity.builder()
                .name(requestDto.getCycle().getName())
                .version(1)
                .startDate(startDate)
                .endDate(endDate)
                .status("DRAFT")
                .manuallyClosed(false)
                .createdByAdmin(currentAdmin)
                .createdAt(LocalDateTime.now())
                .build();
        
        cycle.calculatePeriodDays();
        AppraisalCycleEntity savedCycle = cycleRepository.save(cycle);
        log.info("📝 Created new appraisal cycle: {} v{}", savedCycle.getName(), savedCycle.getVersion());
        
        AppraisalCycleDto cycleDto = cycleService.convertToDto(savedCycle);
        
        // 2. Create Assignments
        List<AppraisalAssignmentDto> createdAssignments = new ArrayList<>();
        List<CycleWithAssignmentsResponseDto.AssignmentError> errors = new ArrayList<>();
        int successCount = 0;
        int skippedCount = 0;
        log.info("📝 Total assignments in request: {}", requestDto.getAssignments().size());

        for (CreateAppraisalAssignmentDto assignmentDto : requestDto.getAssignments()) {
            log.info("   - Assignment: positionId={}, templateId={}, formType={}", 
                    assignmentDto.getPositionId(), 
                    assignmentDto.getTemplateId(),
                    assignmentDto.getFormType());
            
            // Set cycleId
            assignmentDto.setCycleId(savedCycle.getId());
            
            Long positionId = assignmentDto.getPositionId();
            Long templateId = assignmentDto.getTemplateId();
            String formType = assignmentDto.getFormType();
            
            if (positionId == null) {
                errors.add(CycleWithAssignmentsResponseDto.AssignmentError.builder()
                        .positionId(null)
                        .positionName("Unknown")
                        .errorMessage("Position ID is required")
                        .build());
                skippedCount++;
                continue;
            }
            
            // Get position
            PositionEntity position = positionRepository.findById(positionId).orElse(null);
            if (position == null) {
                errors.add(CycleWithAssignmentsResponseDto.AssignmentError.builder()
                        .positionId(positionId)
                        .positionName("Unknown")
                        .errorMessage("Position not found with id: " + positionId)
                        .build());
                skippedCount++;
                continue;
            }
            
            if (templateId == null) {
                errors.add(CycleWithAssignmentsResponseDto.AssignmentError.builder()
                        .positionId(positionId)
                        .positionName(position.getName())
                        .errorMessage("Template ID is required")
                        .build());
                skippedCount++;
                continue;
            }
            
            // ✅ FIXED: Check if assignment exists with specific formType
            boolean exists = assignmentRepository.findActiveByPositionAndCycleAndFormType(
                    positionId, savedCycle.getId(), formType).isPresent();
            
            if (exists) {
                log.warn("⚠️ {} assignment already exists for position: {} in cycle: {}", 
                        formType, position.getName(), savedCycle.getName());
                errors.add(CycleWithAssignmentsResponseDto.AssignmentError.builder()
                        .positionId(positionId)
                        .positionName(position.getName())
                        .errorMessage(formType + " assignment already exists for this cycle")
                        .build());
                skippedCount++;
                continue;
            }
            
            try {
                AppraisalAssignmentEntity.AssignmentType assignmentType;
                try {
                    assignmentType = AppraisalAssignmentEntity.AssignmentType.valueOf(assignmentDto.getAssignmentType());
                } catch (IllegalArgumentException e) {
                    assignmentType = AppraisalAssignmentEntity.AssignmentType.POSITION;
                }
                
                AppraisalAssignmentEntity assignment = AppraisalAssignmentEntity.builder()
                        .assignmentType(assignmentType)
                        .position(position)
                        .cycle(savedCycle)
                        .templateVersion(1)
                        .activeStatus(true)
                        .createdByAdmin(currentAdmin)
                        .createdAt(LocalDateTime.now())
                        .formType(formType)
                        .build();
                
                // Handle different form types
                if ("APPRAISAL".equals(formType)) {
                    AppraisalFormTemplateEntity template = templateRepository.findById(templateId).orElse(null);
                    if (template == null) {
                        throw new RuntimeException("Appraisal template not found with id: " + templateId);
                    }
                    assignment.setTemplate(template);
                    assignment.setTemplateVersion(template.getVersion());
                    log.info("📋 Using Appraisal template: {} (v{})", template.getName(), template.getVersion());
                    
                } else if ("SELF_ASSESSMENT".equals(formType)) {
                    // Get from self_assessment_templates
                    SelfAssessmentTemplateEntity selfTemplate = selfAssessmentTemplateRepository.findById(templateId).orElse(null);
                    if (selfTemplate == null) {
                        throw new RuntimeException("Self Assessment template not found with id: " + templateId);
                    }
                    assignment.setSelfAssessmentTemplate(selfTemplate);
                    assignment.setTemplateVersion(selfTemplate.getVersion());
                    log.info("📋 Using Self Assessment template: {} (v{})", selfTemplate.getName(), selfTemplate.getVersion());
                }
                
                AppraisalAssignmentEntity saved = assignmentRepository.save(assignment);
                
                AppraisalAssignmentDto created = AppraisalAssignmentDto.builder()
                        .id(saved.getId())
                        .positionId(position.getId())
                        .positionName(position.getName())
                        .cycleId(savedCycle.getId())
                        .cycleName(savedCycle.getName())
                        .formType(saved.getFormType())
                        .assignmentType(saved.getAssignmentType().name())
                        .activeStatus(saved.getActiveStatus())
                        .createdAt(saved.getCreatedAt())
                        .build();
                
                createdAssignments.add(created);
                successCount++;
                log.info("✅ Created {} assignment for position: {}", formType, position.getName());
                
            } catch (Exception e) {
                log.error("❌ Failed to create assignment for position {}: {}", position.getName(), e.getMessage());
                errors.add(CycleWithAssignmentsResponseDto.AssignmentError.builder()
                        .positionId(positionId)
                        .positionName(position.getName())
                        .errorMessage(e.getMessage())
                        .build());
                skippedCount++;
            }
        }
        
        log.info("🎉 Cycle with assignments created: {} assignments created, {} skipped", successCount, skippedCount);
        
        return CycleWithAssignmentsResponseDto.builder()
                .cycle(cycleDto)
                .assignments(createdAssignments)
                .totalAssignmentsCreated(successCount)
                .totalAssignmentsSkipped(skippedCount)
                .errors(errors.isEmpty() ? null : errors)
                .build();
    }
//   
//    @Transactional(readOnly = true)
//    public List<CycleAssignmentDto> getCycleAssignments(Long cycleId) {
//        List<AppraisalAssignmentEntity> assignments = assignmentRepository.findByCycleIdWithDetails(cycleId);
//        log.info("📋 Found {} assignments for cycle ID: {}", assignments.size(), cycleId);
//        
//        return assignments.stream()
//                .map(entity -> convertToCycleAssignmentDto(entity, cycleId))
//                .collect(Collectors.toList());
//    }
    public List<CycleAssignmentDto> getCycleAssignments(Long cycleId) {
        List<AppraisalAssignmentEntity> assignments = assignmentRepository.findByCycleIdWithDetails(cycleId);
        log.info("📋 Found {} assignments for cycle ID: {}", assignments.size(), cycleId);
        
        return assignments.stream()
                .flatMap(entity -> convertToCycleAssignmentDtos(entity, cycleId).stream())
                .collect(Collectors.toList());
    }


//    private CycleAssignmentDto convertToCycleAssignmentDto(AppraisalAssignmentEntity entity, Long cycleId) {
//        String templateName = null;
//        Long templateId = null;
//        Long selfAssessmentResponseId = null;
//        String selfAssessmentStatus = "NOT_STARTED";
//        
//        // ✅ Appraisal fields
//        String appraisalStatus = null;
//        Long appraisalResponseId = null;
//        Long employeeId = null;
//        String employeeName = null;
//        String employeeStaffNo = null;
//        String departmentName = null;
//        
//        if (entity.getTemplate() != null) {
//            templateId = entity.getTemplate().getId();
//            templateName = entity.getTemplate().getName();
//        } else if (entity.getSelfAssessmentTemplate() != null) {
//            templateId = entity.getSelfAssessmentTemplate().getId();
//            templateName = entity.getSelfAssessmentTemplate().getName();
//        }
//        
//        // ✅ DEBUG
//        log.info("🔍 ===== convertToCycleAssignmentDto DEBUG =====");
//        log.info("🔍 Assignment ID: {}, FormType: {}, Position: {}", 
//                entity.getId(), entity.getFormType(), 
//                entity.getPosition() != null ? entity.getPosition().getName() : "NULL");
//        
//        // ✅ Check self-assessment AND appraisal status
//        if (entity.getPosition() != null) {
//            List<UserEntity> usersInPosition = userRepository.findByPositionId(entity.getPosition().getId());
//            
//            log.info("🔍 Users in position '{}': {}", 
//                    entity.getPosition().getName(), usersInPosition.size());
//            
//            for (UserEntity user : usersInPosition) {
//                // ✅ DEBUG
//                log.info("🔍 Processing User: ID={}, Name={}, Email={}", 
//                        user.getId(), user.getStaffName(), user.getEmail());
//                log.info("🔍 User Department: {}", 
//                        user.getDepartment() != null ? user.getDepartment().getName() : "NULL");
//                
//                // ✅ Get department name from user
//                if (user.getDepartment() != null) {
//                    departmentName = user.getDepartment().getName();
//                    log.info("✅ Department name set to: {}", departmentName);
//                } else {
//                    log.warn("⚠️ User {} has NO department!", user.getStaffName());
//                }
//                
//                // Check Self Assessment
//                SelfAssessmentResponseEntity selfResponse = selfAssessmentResponseRepository
//                    .findByEmployeeIdAndAppraisalCycleId(user.getId(), cycleId)
//                    .orElse(null);
//                
//                if (selfResponse != null) {
//                    selfAssessmentResponseId = selfResponse.getId();
//                    log.info("🔍 Self Assessment found: ID={}, Status={}, Score={}", 
//                            selfResponse.getId(), selfResponse.getStatus(), selfResponse.getScorePercentage());
//                    if ("SUBMITTED".equals(selfResponse.getStatus())) {
//                        selfAssessmentStatus = "SUBMITTED";
//                    } else if (selfAssessmentStatus == null || "NOT_STARTED".equals(selfAssessmentStatus)) {
//                        selfAssessmentStatus = selfResponse.getStatus();
//                    }
//                } else {
//                    log.info("🔍 No Self Assessment for user {}", user.getStaffName());
//                }
//                
//                // ✅ Check Appraisal Response (for Department Review)
//                if ("APPRAISAL".equals(entity.getFormType())) {
//                    Optional<AppraisalResponseEntity> appraisalResponse = appraisalResponseRepository
//                        .findByEmployeeIdAndCycleId(user.getId(), cycleId);
//                    
//                    if (appraisalResponse.isPresent()) {
//                        AppraisalResponseEntity ar = appraisalResponse.get();
//                        appraisalStatus = ar.getStatus();
//                        appraisalResponseId = ar.getId();
//                        employeeId = user.getId();
//                        employeeName = user.getStaffName();
//                        employeeStaffNo = user.getStaffNo();
//                        log.info("🔍 Appraisal found: ID={}, Status={}, Score={}", 
//                                ar.getId(), ar.getStatus(), ar.getScorePercentage());
//                    } else {
//                        log.info("🔍 No Appraisal for user {}", user.getStaffName());
//                    }
//                }
//            }
//        }
//        
//        log.info("🔍 Final departmentName: {}", departmentName);
//        log.info("🔍 Final employeeName: {}", employeeName);
//        log.info("🔍 Final appraisalStatus: {}", appraisalStatus);
//        log.info("🔍 ===== END DEBUG =====");
//        
//        return CycleAssignmentDto.builder()
//                .id(entity.getId())
//                .cycleId(entity.getCycle() != null ? entity.getCycle().getId() : null)
//                .positionId(entity.getPosition() != null ? entity.getPosition().getId() : null)
//                .positionName(entity.getPosition() != null ? entity.getPosition().getName() : null)
//                .templateId(templateId)
//                .templateName(templateName)
//                .templateVersion(entity.getTemplateVersion())
//                .formType(entity.getFormType())
//                .assignmentType(entity.getAssignmentType() != null ? entity.getAssignmentType().name() : null)
//                .activeStatus(entity.getActiveStatus())
//                .selfAssessmentStatus(selfAssessmentStatus)
//                .selfAssessmentResponseId(selfAssessmentResponseId)
//                .appraisalStatus(appraisalStatus)
//                .appraisalResponseId(appraisalResponseId)
//                .employeeId(employeeId)
//                .employeeName(employeeName)
//                .employeeStaffNo(employeeStaffNo)
//                .departmentName(departmentName)
//                .createdAt(entity.getCreatedAt())
//                .updatedAt(entity.getUpdatedAt())
//                .build();
//    }
    
 // Change this method to return List of DTOs per assignment
    private List<CycleAssignmentDto> convertToCycleAssignmentDtos(AppraisalAssignmentEntity entity, Long cycleId) {
        List<CycleAssignmentDto> results = new ArrayList<>();
        
        // Get template info (shared for all employees in this position)
        Long templateId = null;
        String templateName = null;
        
        if (entity.getTemplate() != null) {
            templateId = entity.getTemplate().getId();
            templateName = entity.getTemplate().getName();
        } else if (entity.getSelfAssessmentTemplate() != null) {
            templateId = entity.getSelfAssessmentTemplate().getId();
            templateName = entity.getSelfAssessmentTemplate().getName();
        }
        
        if (entity.getPosition() == null) {
            log.warn("⚠️ Assignment {} has no position!", entity.getId());
            return results;
        }
        
        List<UserEntity> usersInPosition = userRepository.findByPositionId(entity.getPosition().getId());
        log.info("🔍 Position '{}' has {} users", entity.getPosition().getName(), usersInPosition.size());
        
        for (UserEntity user : usersInPosition) {
            log.debug("🔍 Processing user: ID={}, Name={}", user.getId(), user.getStaffName());
            
            String departmentName = user.getDepartment() != null ? user.getDepartment().getName() : null;
            
            // ===== SELF ASSESSMENT DATA =====
            Long selfAssessmentResponseId = null;
            String selfAssessmentStatus = "NOT_STARTED";
            
            SelfAssessmentResponseEntity selfResponse = selfAssessmentResponseRepository
                .findByEmployeeIdAndAppraisalCycleId(user.getId(), cycleId)
                .orElse(null);
            
            if (selfResponse != null) {
                selfAssessmentResponseId = selfResponse.getId();
                selfAssessmentStatus = selfResponse.getStatus();
            }
            
            // ===== ALWAYS set employee info for BOTH form types =====
            Long employeeId = user.getId();
            String employeeName = user.getStaffName();
            String employeeStaffNo = user.getStaffNo();
            
            // ===== APPRAISAL DATA (only for APPRAISAL form type) =====
            String appraisalStatus = null;
            Long appraisalResponseId = null;
            
            if ("APPRAISAL".equals(entity.getFormType())) {
                Optional<AppraisalResponseEntity> appraisalResponse = appraisalResponseRepository
                    .findByEmployeeIdAndCycleId(user.getId(), cycleId);
                
                if (appraisalResponse.isPresent()) {
                    AppraisalResponseEntity ar = appraisalResponse.get();
                    appraisalStatus = ar.getStatus();
                    appraisalResponseId = ar.getId();
                } else {
                    appraisalStatus = "NOT_STARTED";
                    appraisalResponseId = null;
                }
            }
            
            // Create DTO for THIS SPECIFIC user
            CycleAssignmentDto dto = CycleAssignmentDto.builder()
                .id(entity.getId())
                .cycleId(entity.getCycle() != null ? entity.getCycle().getId() : null)
                .positionId(entity.getPosition().getId())
                .positionName(entity.getPosition().getName())
                .templateId(templateId)
                .templateName(templateName)
                .templateVersion(entity.getTemplateVersion())
                .formType(entity.getFormType())
                .assignmentType(entity.getAssignmentType() != null ? entity.getAssignmentType().name() : null)
                .activeStatus(entity.getActiveStatus())
                // Employee specific data - NOW SET FOR BOTH TYPES!
                .employeeId(employeeId)
                .employeeName(employeeName)
                .employeeStaffNo(employeeStaffNo)
                .departmentName(departmentName)
                // Self assessment specific data
                .selfAssessmentResponseId(selfAssessmentResponseId)
                .selfAssessmentStatus(selfAssessmentStatus)
                // Appraisal specific data
                .appraisalResponseId(appraisalResponseId)
                .appraisalStatus(appraisalStatus)
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
            
            results.add(dto);
        }
        
        return results;
    }
    
    //me change //me changeဒီ codeက employee self ဖြည့်လိုက်တာနဲ့ manager ဆီကိုအဲ့formသွားပြချိန်အတွက်သုံးထားတာပါ။
//    private CycleAssignmentDto convertToCycleAssignmentDto(AppraisalAssignmentEntity entity, Long cycleId) {
//        String templateName = null;
//        Long templateId = null;
//        Long selfAssessmentResponseId = null;
//        String selfAssessmentStatus = "NOT_STARTED";
//        
//        // Appraisal fields
//        String appraisalStatus = null;
//        Long appraisalResponseId = null;
//        
//        if (entity.getTemplate() != null) {
//            templateId = entity.getTemplate().getId();
//            templateName = entity.getTemplate().getName();
//        } else if (entity.getSelfAssessmentTemplate() != null) {
//            templateId = entity.getSelfAssessmentTemplate().getId();
//            templateName = entity.getSelfAssessmentTemplate().getName();
//        }
//        
//        log.info("🔍 ===== convertToCycleAssignmentDto DEBUG =====");
//        log.info("🔍 Assignment ID: {}, FormType: {}, Position: {}", 
//                entity.getId(), entity.getFormType(), 
//                entity.getPosition() != null ? entity.getPosition().getName() : "NULL");
//        
//        // ✅ For APPRAISAL type - return null employee fields
//        // Frontend will fetch all employees via getAllPerformance API
//        if ("APPRAISAL".equals(entity.getFormType())) {
//            log.info("✅ APPRAISAL assignment - returning null employee fields for position: {}", 
//                    entity.getPosition() != null ? entity.getPosition().getName() : "NULL");
//            
//            return CycleAssignmentDto.builder()
//                    .id(entity.getId())
//                    .cycleId(entity.getCycle() != null ? entity.getCycle().getId() : null)
//                    .positionId(entity.getPosition() != null ? entity.getPosition().getId() : null)
//                    .positionName(entity.getPosition() != null ? entity.getPosition().getName() : null)
//                    .templateId(templateId)
//                    .templateName(templateName)
//                    .templateVersion(entity.getTemplateVersion())
//                    .formType(entity.getFormType())
//                    .assignmentType(entity.getAssignmentType() != null ? entity.getAssignmentType().name() : null)
//                    .activeStatus(entity.getActiveStatus())
//                    .selfAssessmentStatus(null)
//                    .selfAssessmentResponseId(null)
//                    .appraisalStatus(null)
//                    .appraisalResponseId(null)
//                    .employeeId(null)
//                    .employeeName(null)
//                    .employeeStaffNo(null)
//                    .departmentName(null)
//                    .createdAt(entity.getCreatedAt())
//                    .updatedAt(entity.getUpdatedAt())
//                    .build();
//        }
//        
//        // ✅ For SELF_ASSESSMENT type - return single employee
//        if (entity.getPosition() != null) {
//            List<UserEntity> usersInPosition = userRepository.findByPositionId(entity.getPosition().getId());
//            
//            log.info("🔍 SELF_ASSESSMENT - Users in position '{}': {}", 
//                    entity.getPosition().getName(), usersInPosition != null ? usersInPosition.size() : 0);
//            
//            if (usersInPosition != null && !usersInPosition.isEmpty()) {
//                UserEntity user = usersInPosition.get(0);
//                
//                if ("SELF_ASSESSMENT".equals(entity.getFormType())) {
//                    SelfAssessmentResponseEntity selfResponse = selfAssessmentResponseRepository
//                        .findByEmployeeIdAndAppraisalCycleId(user.getId(), cycleId)
//                        .orElse(null);
//                    
//                    if (selfResponse != null) {
//                        selfAssessmentResponseId = selfResponse.getId();
//                        if ("SUBMITTED".equals(selfResponse.getStatus())) {
//                            selfAssessmentStatus = "SUBMITTED";
//                        } else if ("REVIEWED".equals(selfResponse.getStatus())) {
//                            selfAssessmentStatus = "REVIEWED";
//                        } else {
//                            selfAssessmentStatus = selfResponse.getStatus();
//                        }
//                    }
//                }
//                
//                return CycleAssignmentDto.builder()
//                    .id(entity.getId())
//                    .cycleId(entity.getCycle() != null ? entity.getCycle().getId() : null)
//                    .positionId(entity.getPosition() != null ? entity.getPosition().getId() : null)
//                    .positionName(entity.getPosition() != null ? entity.getPosition().getName() : null)
//                    .templateId(templateId)
//                    .templateName(templateName)
//                    .templateVersion(entity.getTemplateVersion())
//                    .formType(entity.getFormType())
//                    .assignmentType(entity.getAssignmentType() != null ? entity.getAssignmentType().name() : null)
//                    .activeStatus(entity.getActiveStatus())
//                    .selfAssessmentStatus(selfAssessmentStatus)
//                    .selfAssessmentResponseId(selfAssessmentResponseId)
//                    .appraisalStatus(null)
//                    .appraisalResponseId(null)
//                    .employeeId(user.getId())
//                    .employeeName(user.getStaffName())
//                    .employeeStaffNo(user.getStaffNo())
//                    .departmentName(user.getDepartment() != null ? user.getDepartment().getName() : null)
//                    .createdAt(entity.getCreatedAt())
//                    .updatedAt(entity.getUpdatedAt())
//                    .build();
//            }
//        }
//        
//        return CycleAssignmentDto.builder()
//                .id(entity.getId())
//                .cycleId(entity.getCycle() != null ? entity.getCycle().getId() : null)
//                .positionId(entity.getPosition() != null ? entity.getPosition().getId() : null)
//                .positionName(entity.getPosition() != null ? entity.getPosition().getName() : null)
//                .templateId(templateId)
//                .templateName(templateName)
//                .templateVersion(entity.getTemplateVersion())
//                .formType(entity.getFormType())
//                .assignmentType(entity.getAssignmentType() != null ? entity.getAssignmentType().name() : null)
//                .activeStatus(entity.getActiveStatus())
//                .selfAssessmentStatus(selfAssessmentStatus)
//                .selfAssessmentResponseId(selfAssessmentResponseId)
//                .appraisalStatus(appraisalStatus)
//                .appraisalResponseId(appraisalResponseId)
//                .employeeId(null)
//                .employeeName(null)
//                .employeeStaffNo(null)
//                .departmentName(null)
//                .createdAt(entity.getCreatedAt())
//                .updatedAt(entity.getUpdatedAt())
//                .build();
//    }
}