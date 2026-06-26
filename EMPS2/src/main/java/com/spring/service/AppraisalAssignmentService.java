//
//package com.spring.service;
//
//import java.time.LocalDateTime;
//import java.util.ArrayList;
//import java.util.List;
//import java.util.Optional;
//import java.util.stream.Collectors;
//
//import org.modelmapper.ModelMapper;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import com.spring.dto.AppraisalAssignmentDto;
//import com.spring.dto.CreateAppraisalAssignmentDto;
//import com.spring.model.AppraisalAssignmentEntity;
//import com.spring.model.AppraisalAssignmentEntity.AssignmentType;
//import com.spring.model.AppraisalCycleEntity;
//import com.spring.model.AppraisalFormTemplateEntity;
//import com.spring.model.PositionEntity;
//import com.spring.model.SelfAssessmentResponseEntity;
//import com.spring.model.UserEntity;
//import com.spring.repository.AppraisalAssignmentRepository;
//import com.spring.repository.AppraisalCycleRepository;
//import com.spring.repository.AppraisalFormTemplateRepository;
//import com.spring.repository.PositionRepository;
//import com.spring.repository.SelfAssessmentResponseRepository;
//import com.spring.repository.UserRepository;
//
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class AppraisalAssignmentService {
//    
//    private final AppraisalAssignmentRepository assignmentRepository;
//    private final AppraisalFormTemplateRepository formTemplateRepository;
//    private final AppraisalCycleRepository cycleRepository;
//    private final PositionRepository positionRepository;
//    private final UserRepository userRepository;
//    private final SelfAssessmentResponseRepository selfAssessmentResponseRepository;
//    private final ModelMapper modelMapper;
//    
//    @Transactional
//    public AppraisalAssignmentDto createAssignment(CreateAppraisalAssignmentDto createDto) {
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentAdmin = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("Admin not found"));
//        
//        if (!"POSITION".equals(createDto.getAssignmentType())) {
//            throw new RuntimeException("Only POSITION assignment type is supported");
//        }
//        
//        Long positionId = createDto.getPositionId();
//        if (positionId == null && createDto.getPositionIds() != null && !createDto.getPositionIds().isEmpty()) {
//            positionId = createDto.getPositionIds().get(0);
//        }
//        
//        if (positionId == null) {
//            throw new RuntimeException("Position ID is required");
//        }
//        
//        // ✅ FIXED: Using String.valueOf() to avoid null warning
//        final Long finalPositionId = positionId;
//        PositionEntity position = positionRepository.findById(finalPositionId)
//                .orElseThrow(() -> new RuntimeException("Position not found with id: " + String.valueOf(finalPositionId)));
//        
//        AppraisalCycleEntity cycle = cycleRepository.findById(createDto.getCycleId())
//                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found with id: " + String.valueOf(createDto.getCycleId())));
//        
//        AppraisalFormTemplateEntity formTemplate = formTemplateRepository.findById(createDto.getTemplateId())
//                .orElseThrow(() -> new RuntimeException("Appraisal form template not found with id: " + String.valueOf(createDto.getTemplateId())));
//        
//        java.util.Optional<AppraisalAssignmentEntity> existing = assignmentRepository
//                .findActiveByPositionAndCycle(finalPositionId, createDto.getCycleId());
//        
//        if (existing.isPresent() && existing.get().getActiveStatus()) {
//            throw new RuntimeException("An active assignment already exists for position '" + 
//                    position.getName() + "' for cycle '" + cycle.getName() + "'");
//        }
//        
//        AppraisalAssignmentEntity assignment = AppraisalAssignmentEntity.builder()
//                .assignmentType(AssignmentType.POSITION)
//                .position(position)
//                .cycle(cycle)
//                .template(formTemplate)
//                .templateVersion(formTemplate.getVersion())
//                .activeStatus(true)
//                .createdByAdmin(currentAdmin)
//                .createdAt(LocalDateTime.now())
//                .build();
//        
//        AppraisalAssignmentEntity savedAssignment = assignmentRepository.save(assignment);
//        
//        log.info("✅ Assignment created: Form '{}' (v{}) assigned to Position '{}' for Cycle '{}' by Admin: {}", 
//                formTemplate.getName(), formTemplate.getVersion(), 
//                position.getName(), cycle.getName(), currentAdmin.getEmail());
//        
//        return convertToDto(savedAssignment);
//    }
//    
//    @Transactional
//    public List<AppraisalAssignmentDto> createAssignments(CreateAppraisalAssignmentDto createDto) {
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentAdmin = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("Admin not found"));
//        
//        if (!"POSITION".equals(createDto.getAssignmentType())) {
//            throw new RuntimeException("Only POSITION assignment type is supported");
//        }
//        
//        AppraisalCycleEntity cycle = cycleRepository.findById(createDto.getCycleId())
//                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found with id: " + String.valueOf(createDto.getCycleId())));
//        
//        AppraisalFormTemplateEntity formTemplate = formTemplateRepository.findById(createDto.getTemplateId())
//                .orElseThrow(() -> new RuntimeException("Appraisal form template not found with id: " + String.valueOf(createDto.getTemplateId())));
//        
//        List<Long> positionIds = createDto.getPositionIds();
//        if (positionIds == null && createDto.getPositionId() != null) {
//            positionIds = List.of(createDto.getPositionId());
//        }
//        
//        if (positionIds == null || positionIds.isEmpty()) {
//            throw new RuntimeException("At least one position is required");
//        }
//        
//        List<AppraisalAssignmentDto> createdAssignments = new ArrayList<>();
//        
//        for (Long positionId : positionIds) {
//            if (positionId == null) {
//                log.warn("Skipping null position ID");
//                continue;
//            }
//            
//            final Long finalPositionId = positionId;
//            PositionEntity position = positionRepository.findById(finalPositionId)
//                    .orElseThrow(() -> new RuntimeException("Position not found with id: " + String.valueOf(finalPositionId)));
//            
//            java.util.Optional<AppraisalAssignmentEntity> existing = assignmentRepository
//                    .findActiveByPositionAndCycle(finalPositionId, createDto.getCycleId());
//            
//            if (existing.isPresent() && existing.get().getActiveStatus()) {
//                log.warn("Assignment already exists for position '{}' in cycle '{}', skipping...", 
//                        position.getName(), cycle.getName());
//                continue;
//            }
//            
//            AppraisalAssignmentEntity assignment = AppraisalAssignmentEntity.builder()
//                    .assignmentType(AssignmentType.POSITION)
//                    .position(position)
//                    .cycle(cycle)
//                    .template(formTemplate)
//                    .templateVersion(formTemplate.getVersion())
//                    .activeStatus(true)
//                    .createdByAdmin(currentAdmin)
//                    .createdAt(LocalDateTime.now())
//                    .build();
//            
//            AppraisalAssignmentEntity savedAssignment = assignmentRepository.save(assignment);
//            createdAssignments.add(convertToDto(savedAssignment));
//            
//            log.info("✅ Assignment created: Form '{}' (v{}) assigned to Position '{}' for Cycle '{}'", 
//                    formTemplate.getName(), formTemplate.getVersion(), 
//                    position.getName(), cycle.getName());
//        }
//        
//        log.info("✅ Batch created {} assignments by Admin: {}", createdAssignments.size(), currentAdmin.getEmail());
//        
//        return createdAssignments;
//    }
//    
//    public List<AppraisalAssignmentDto> getAllAssignments() {
//        return assignmentRepository.findByActiveStatusTrue()
//                .stream()
//                .map(this::convertToDto)
//                .collect(Collectors.toList());
//    }
//    
//    public AppraisalAssignmentDto getAssignmentById(Long id) {
//        AppraisalAssignmentEntity assignment = assignmentRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Assignment not found with id: " + String.valueOf(id)));
//        return convertToDto(assignment);
//    }
//    
//    public List<AppraisalAssignmentDto> getAssignmentsByPositionId(Long positionId) {
//        if (positionId == null) {
//            return new ArrayList<>();
//        }
//        final Long finalPositionId = positionId;
//        return assignmentRepository.findActiveByPositionId(finalPositionId)
//                .stream()
//                .map(this::convertToDto)
//                .collect(Collectors.toList());
//    }
//    
//    public List<AppraisalAssignmentDto> getAssignmentsByCycleId(Long cycleId) {
//        if (cycleId == null) {
//            return new ArrayList<>();
//        }
//        final Long finalCycleId = cycleId;
//        return assignmentRepository.findActiveByCycleId(finalCycleId)
//                .stream()
//                .map(this::convertToDto)
//                .collect(Collectors.toList());
//    }
//    
//    public AppraisalAssignmentDto getAssignmentByPositionAndCycle(Long positionId, Long cycleId) {
//        if (positionId == null || cycleId == null) {
//            return null;
//        }
//        final Long finalPositionId = positionId;
//        final Long finalCycleId = cycleId;
//        return assignmentRepository.findActiveByPositionAndCycle(finalPositionId, finalCycleId)
//                .map(this::convertToDto)
//                .orElse(null);
//    }
//    
//    @Transactional
//    public void deleteAssignment(Long id) {
//        if (id == null) {
//            throw new RuntimeException("Assignment ID is required");
//        }
//        
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentAdmin = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("Admin not found"));
//        
//        final Long finalId = id;
//        AppraisalAssignmentEntity assignment = assignmentRepository.findById(finalId)
//                .orElseThrow(() -> new RuntimeException("Assignment not found with id: " + String.valueOf(finalId)));
//        
//        assignment.setActiveStatus(false);
//        assignmentRepository.save(assignment);
//        
//        log.info("❌ Assignment deleted: Position '{}' - Form '{}' - Cycle '{}' by Admin: {}", 
//                assignment.getPosition() != null ? assignment.getPosition().getName() : "Unknown",
//                assignment.getTemplate() != null ? assignment.getTemplate().getName() : "Unknown",
//                assignment.getCycle() != null ? assignment.getCycle().getName() : "Unknown",
//                currentAdmin.getEmail());
//    }
//    
////    private AppraisalAssignmentDto convertToDto(AppraisalAssignmentEntity entity) {
////        AppraisalAssignmentDto dto = modelMapper.map(entity, AppraisalAssignmentDto.class);
////        
////        if (entity.getPosition() != null) {
////            dto.setPositionId(entity.getPosition().getId());
////            dto.setPositionName(entity.getPosition().getName());
////            if (entity.getPosition().getLevelCode() != null) {
////                dto.setPositionLevelCode(entity.getPosition().getLevelCode().name());
////            }
////        }
////        
////        if (entity.getCycle() != null) {
////            dto.setCycleId(entity.getCycle().getId());
////            dto.setCycleName(entity.getCycle().getName());
////            
////            if (entity.getCycle().getPeriodDays() != null) {
////                int days = entity.getCycle().getPeriodDays();
////                if (days == 365 || days == 366) {
////                    dto.setCycleType("ANNUAL");
////                } else if (days >= 180 && days <= 184) {
////                    dto.setCycleType("SEMI_ANNUAL");
////                } else if (days >= 90 && days <= 92) {
////                    dto.setCycleType("QUARTER");
////                } else {
////                    dto.setCycleType("CUSTOM");
////                }
////            } else {
////                dto.setCycleType("CUSTOM");
////            }
////        }
////        
////        if (entity.getTemplate() != null) {
////            dto.setTemplateId(entity.getTemplate().getId());
////            dto.setTemplateName(entity.getTemplate().getName());
////        }
////        
////        if (entity.getFormType() != null) {
////            dto.setFormType(entity.getFormType());
////        }
////        
////        dto.setTemplateVersion(entity.getTemplateVersion());
////        dto.setActiveStatus(entity.getActiveStatus());
////        dto.setCreatedAt(entity.getCreatedAt());
////        
////        if (entity.getCreatedByAdmin() != null) {
////            dto.setCreatedByName(entity.getCreatedByAdmin().getStaffName());
////        }
////        
////        if (entity.getAssignmentType() != null) {
////            dto.setAssignmentType(entity.getAssignmentType().name());
////        }
////        
////        // ✅ FIXED: Load self assessment response data for SELF_ASSESSMENT type
////        // Loop through all employees with this position to find the one who submitted
////        if (entity.getFormType() != null && "SELF_ASSESSMENT".equals(entity.getFormType())) {
////            try {
////                PositionEntity position = entity.getPosition();
////                if (position != null) {
////                    List<UserEntity> employees = userRepository.findByPositionId(position.getId());
////                    
////                    if (!employees.isEmpty()) {
////                        Long cycleId = entity.getCycle().getId();
////                        SelfAssessmentResponseEntity foundResponse = null;
////                        
////                        // ✅ First, try to find a SUBMITTED response
////                        for (UserEntity emp : employees) {
////                            Optional<SelfAssessmentResponseEntity> response = selfAssessmentResponseRepository
////                                    .findByEmployeeIdAndAppraisalCycleId(emp.getId(), cycleId);
////                            
////                            if (response.isPresent()) {
////                                if ("SUBMITTED".equals(response.get().getStatus())) {
////                                    foundResponse = response.get();
////                                    break;
////                                }
////                                // Store the first response as fallback
////                                if (foundResponse == null) {
////                                    foundResponse = response.get();
////                                }
////                            }
////                        }
////                        
////                        // ✅ Also try by appraisal_assignment_id directly
////                        if (foundResponse == null) {
////                            Optional<SelfAssessmentResponseEntity> responseByAssignId = 
////                                selfAssessmentResponseRepository.findByAppraisalAssignmentId(entity.getId());
////                            if (responseByAssignId.isPresent()) {
////                                foundResponse = responseByAssignId.get();
////                            }
////                        }
////                        
////                        if (foundResponse != null) {
////                            dto.setSelfAssessmentResponseId(foundResponse.getId());
////                            dto.setSelfAssessmentStatus(foundResponse.getStatus());
////                            log.info("✅ Found self assessment for position '{}': responseId={}, status={}, employeeId={}", 
////                                    position.getName(), foundResponse.getId(), foundResponse.getStatus(), 
////                                    foundResponse.getEmployee().getId());
////                        } else {
////                            dto.setSelfAssessmentStatus("NOT_STARTED");
////                            log.info("ℹ️ No self assessment response found for position: {}", position.getName());
////                        }
////                    } else {
////                        dto.setSelfAssessmentStatus("NO_EMPLOYEE");
////                        log.warn("⚠️ No employee found for position: {}", position.getName());
////                    }
////                } else {
////                    dto.setSelfAssessmentStatus("NO_POSITION");
////                }
////            } catch (Exception e) {
////                log.error("❌ Error loading self assessment response for assignment {}: {}", 
////                        entity.getId(), e.getMessage());
////                dto.setSelfAssessmentStatus("ERROR");
////            }
////        }
////        
////        return dto;
////    }
//    //Minthant repair for appraiasal
//    private AppraisalAssignmentDto convertToDto(AppraisalAssignmentEntity entity) {
//        AppraisalAssignmentDto dto = modelMapper.map(entity, AppraisalAssignmentDto.class);
//        
//        if (entity.getPosition() != null) {
//            dto.setPositionId(entity.getPosition().getId());
//            dto.setPositionName(entity.getPosition().getName());
//            if (entity.getPosition().getLevelCode() != null) {
//                dto.setPositionLevelCode(entity.getPosition().getLevelCode().name());
//            }
//        }
//        
//        if (entity.getCycle() != null) {
//            dto.setCycleId(entity.getCycle().getId());
//            dto.setCycleName(entity.getCycle().getName());
//            
//            if (entity.getCycle().getPeriodDays() != null) {
//                int days = entity.getCycle().getPeriodDays();
//                if (days == 365 || days == 366) {
//                    dto.setCycleType("ANNUAL");
//                } else if (days >= 180 && days <= 184) {
//                    dto.setCycleType("SEMI_ANNUAL");
//                } else if (days >= 90 && days <= 92) {
//                    dto.setCycleType("QUARTER");
//                } else {
//                    dto.setCycleType("CUSTOM");
//                }
//            } else {
//                dto.setCycleType("CUSTOM");
//            }
//        }
//        
//        if (entity.getTemplate() != null) {
//            dto.setTemplateId(entity.getTemplate().getId());
//            dto.setTemplateName(entity.getTemplate().getName());
//        }
//        
//        if (entity.getFormType() != null) {
//            dto.setFormType(entity.getFormType());
//        }
//        
//        dto.setTemplateVersion(entity.getTemplateVersion());
//        dto.setActiveStatus(entity.getActiveStatus());
//        dto.setCreatedAt(entity.getCreatedAt());
//        
//        if (entity.getCreatedByAdmin() != null) {
//            dto.setCreatedByName(entity.getCreatedByAdmin().getStaffName());
//        }
//        
//        if (entity.getAssignmentType() != null) {
//            dto.setAssignmentType(entity.getAssignmentType().name());
//        }
//        
//        // ✅ FIX: Find employee by position (since entity doesn't have employee field directly)
//        if (entity.getPosition() != null) {
//            try {
//                List<UserEntity> employees = userRepository.findByPositionId(entity.getPosition().getId());
//                if (employees != null && !employees.isEmpty()) {
//                    UserEntity employee = employees.get(0);
//                    dto.setEmployeeId(employee.getId());
//                    dto.setEmployeeName(employee.getStaffName());
//                    dto.setEmployeeStaffNo(employee.getStaffNo());
//                    
//                 // ✅✅✅ Set employee department - use employee.getDepartment() directly
//                    String departmentName = null;
//                    if (employee.getDepartment() != null) {
//                        departmentName = employee.getDepartment().getName();
//                    }
//                    dto.setEmployeeDepartmentName(departmentName);
//                    dto.setDepartmentName(departmentName);//I add
//                }
//            } catch (Exception e) {
//                log.warn("Could not find employee for position: {}", entity.getPosition().getName());
//            }
//        }
//        
//        // ✅ Load self assessment response data for SELF_ASSESSMENT type
//        if (entity.getFormType() != null && "SELF_ASSESSMENT".equals(entity.getFormType())) {
//            try {
//                PositionEntity position = entity.getPosition();
//                if (position != null) {
//                    List<UserEntity> employees = userRepository.findByPositionId(position.getId());
//                    
//                    if (!employees.isEmpty()) {
//                        Long cycleId = entity.getCycle().getId();
//                        SelfAssessmentResponseEntity foundResponse = null;
//                        
//                        for (UserEntity emp : employees) {
//                            Optional<SelfAssessmentResponseEntity> response = selfAssessmentResponseRepository
//                                    .findByEmployeeIdAndAppraisalCycleId(emp.getId(), cycleId);
//                            
//                            if (response.isPresent()) {
//                                if ("SUBMITTED".equals(response.get().getStatus())) {
//                                    foundResponse = response.get();
//                                    break;
//                                }
//                                if (foundResponse == null) {
//                                    foundResponse = response.get();
//                                }
//                            }
//                        }
//                        
//                        if (foundResponse == null) {
//                            Optional<SelfAssessmentResponseEntity> responseByAssignId = 
//                                selfAssessmentResponseRepository.findByAppraisalAssignmentId(entity.getId());
//                            if (responseByAssignId.isPresent()) {
//                                foundResponse = responseByAssignId.get();
//                            }
//                        }
//                        
//                        if (foundResponse != null) {
//                            dto.setSelfAssessmentResponseId(foundResponse.getId());
//                            dto.setSelfAssessmentStatus(foundResponse.getStatus());
//                        } else {
//                            dto.setSelfAssessmentStatus("NOT_STARTED");
//                        }
//                    } else {
//                        dto.setSelfAssessmentStatus("NO_EMPLOYEE");
//                    }
//                } else {
//                    dto.setSelfAssessmentStatus("NO_POSITION");
//                }
//            } catch (Exception e) {
//                log.error("Error loading self assessment response for assignment {}: {}", 
//                        entity.getId(), e.getMessage());
//                dto.setSelfAssessmentStatus("ERROR");
//            }
//        }
//        
//        return dto;
//    }
//}

package com.spring.service;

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
import com.spring.dto.CreateAppraisalAssignmentDto;
import com.spring.model.AppraisalAssignmentEntity;
import com.spring.model.AppraisalAssignmentEntity.AssignmentType;
import com.spring.model.AppraisalCycleEntity;
import com.spring.model.AppraisalFormTemplateEntity;
import com.spring.model.PositionEntity;
import com.spring.model.SelfAssessmentResponseEntity;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalAssignmentRepository;
import com.spring.repository.AppraisalCycleRepository;
import com.spring.repository.AppraisalFormTemplateRepository;
import com.spring.repository.PositionRepository;
import com.spring.repository.SelfAssessmentResponseRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class AppraisalAssignmentService {
    
    private final AppraisalAssignmentRepository assignmentRepository;
    private final AppraisalFormTemplateRepository formTemplateRepository;
    private final AppraisalCycleRepository cycleRepository;
    private final PositionRepository positionRepository;
    private final UserRepository userRepository;
    private final SelfAssessmentResponseRepository selfAssessmentResponseRepository;
    private final ModelMapper modelMapper;
    private final AuditLogService auditLogService;  // ✅ Added for audit logging
    
    @Transactional
    public AppraisalAssignmentDto createAssignment(CreateAppraisalAssignmentDto createDto) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        
        if (!"POSITION".equals(createDto.getAssignmentType())) {
            throw new RuntimeException("Only POSITION assignment type is supported");
        }
        
        Long positionId = createDto.getPositionId();
        if (positionId == null && createDto.getPositionIds() != null && !createDto.getPositionIds().isEmpty()) {
            positionId = createDto.getPositionIds().get(0);
        }
        
        if (positionId == null) {
            throw new RuntimeException("Position ID is required");
        }
        
        // ✅ FIXED: Using String.valueOf() to avoid null warning
        final Long finalPositionId = positionId;
        PositionEntity position = positionRepository.findById(finalPositionId)
                .orElseThrow(() -> new RuntimeException("Position not found with id: " + String.valueOf(finalPositionId)));
        
        AppraisalCycleEntity cycle = cycleRepository.findById(createDto.getCycleId())
                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found with id: " + String.valueOf(createDto.getCycleId())));
        
        AppraisalFormTemplateEntity formTemplate = formTemplateRepository.findById(createDto.getTemplateId())
                .orElseThrow(() -> new RuntimeException("Appraisal form template not found with id: " + String.valueOf(createDto.getTemplateId())));
        
        java.util.Optional<AppraisalAssignmentEntity> existing = assignmentRepository
                .findActiveByPositionAndCycle(finalPositionId, createDto.getCycleId());
        
        if (existing.isPresent() && existing.get().getActiveStatus()) {
            throw new RuntimeException("An active assignment already exists for position '" + 
                    position.getName() + "' for cycle '" + cycle.getName() + "'");
        }
        
        AppraisalAssignmentEntity assignment = AppraisalAssignmentEntity.builder()
                .assignmentType(AssignmentType.POSITION)
                .position(position)
                .cycle(cycle)
                .template(formTemplate)
                .templateVersion(formTemplate.getVersion())
                .activeStatus(true)
                .createdByAdmin(currentAdmin)
                .createdAt(LocalDateTime.now())
                .build();
        
        AppraisalAssignmentEntity savedAssignment = assignmentRepository.save(assignment);
        
        log.info("✅ Assignment created: Form '{}' (v{}) assigned to Position '{}' for Cycle '{}' by Admin: {}", 
                formTemplate.getName(), formTemplate.getVersion(), 
                position.getName(), cycle.getName(), currentAdmin.getEmail());

        // ✅ Audit Log: CREATE (Single Assignment)
        auditLogService.logWithDetails(
            currentAdmin,
            "APPRAISAL_ASSIGNMENT",
            "CREATE",
            savedAssignment.getId(),
            null,
            String.format("Position: %s, Cycle: %s, Form Template: %s (v%d), Assignment Type: %s", 
                position.getName(), cycle.getName(), formTemplate.getName(), 
                formTemplate.getVersion(), assignment.getAssignmentType()),
            "Created appraisal assignment for position: " + position.getName()
        );
        
        return convertToDto(savedAssignment);
    }
    
    @Transactional
    public List<AppraisalAssignmentDto> createAssignments(CreateAppraisalAssignmentDto createDto) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        
        if (!"POSITION".equals(createDto.getAssignmentType())) {
            throw new RuntimeException("Only POSITION assignment type is supported");
        }
        
        AppraisalCycleEntity cycle = cycleRepository.findById(createDto.getCycleId())
                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found with id: " + String.valueOf(createDto.getCycleId())));
        
        AppraisalFormTemplateEntity formTemplate = formTemplateRepository.findById(createDto.getTemplateId())
                .orElseThrow(() -> new RuntimeException("Appraisal form template not found with id: " + String.valueOf(createDto.getTemplateId())));
        
        List<Long> positionIds = createDto.getPositionIds();
        if (positionIds == null && createDto.getPositionId() != null) {
            positionIds = List.of(createDto.getPositionId());
        }
        
        if (positionIds == null || positionIds.isEmpty()) {
            throw new RuntimeException("At least one position is required");
        }
        
        List<AppraisalAssignmentDto> createdAssignments = new ArrayList<>();
        List<Long> createdAssignmentIds = new ArrayList<>();
        List<String> createdPositions = new ArrayList<>();
        
        for (Long positionId : positionIds) {
            if (positionId == null) {
                log.warn("Skipping null position ID");
                continue;
            }
            
            final Long finalPositionId = positionId;
            PositionEntity position = positionRepository.findById(finalPositionId)
                    .orElseThrow(() -> new RuntimeException("Position not found with id: " + String.valueOf(finalPositionId)));
            
            java.util.Optional<AppraisalAssignmentEntity> existing = assignmentRepository
                    .findActiveByPositionAndCycle(finalPositionId, createDto.getCycleId());
            
            if (existing.isPresent() && existing.get().getActiveStatus()) {
                log.warn("Assignment already exists for position '{}' in cycle '{}', skipping...", 
                        position.getName(), cycle.getName());
                continue;
            }
            
            AppraisalAssignmentEntity assignment = AppraisalAssignmentEntity.builder()
                    .assignmentType(AssignmentType.POSITION)
                    .position(position)
                    .cycle(cycle)
                    .template(formTemplate)
                    .templateVersion(formTemplate.getVersion())
                    .activeStatus(true)
                    .createdByAdmin(currentAdmin)
                    .createdAt(LocalDateTime.now())
                    .build();
            
            AppraisalAssignmentEntity savedAssignment = assignmentRepository.save(assignment);
            createdAssignments.add(convertToDto(savedAssignment));
            createdAssignmentIds.add(savedAssignment.getId());
            createdPositions.add(position.getName());
            
            log.info("✅ Assignment created: Form '{}' (v{}) assigned to Position '{}' for Cycle '{}'", 
                    formTemplate.getName(), formTemplate.getVersion(), 
                    position.getName(), cycle.getName());
        }
        
        log.info("✅ Batch created {} assignments by Admin: {}", createdAssignments.size(), currentAdmin.getEmail());

        // ✅ Audit Log: BATCH_CREATE (Multiple Assignments)
        auditLogService.logWithDetails(
            currentAdmin,
            "APPRAISAL_ASSIGNMENT",
            "BATCH_CREATE",
            null,  // Multiple records, no single record ID
            null,
            String.format("Created %d assignments for positions: %s, Cycle: %s, Form Template: %s (v%d)", 
                createdAssignments.size(), 
                String.join(", ", createdPositions),
                cycle.getName(), 
                formTemplate.getName(), 
                formTemplate.getVersion()),
            "Batch created " + createdAssignments.size() + " appraisal assignments"
        );
        
        return createdAssignments;
    }
    
    public List<AppraisalAssignmentDto> getAllAssignments() {
        return assignmentRepository.findByActiveStatusTrue()
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public AppraisalAssignmentDto getAssignmentById(Long id) {
        AppraisalAssignmentEntity assignment = assignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Assignment not found with id: " + String.valueOf(id)));
        return convertToDto(assignment);
    }
    
    public List<AppraisalAssignmentDto> getAssignmentsByPositionId(Long positionId) {
        if (positionId == null) {
            return new ArrayList<>();
        }
        final Long finalPositionId = positionId;
        return assignmentRepository.findActiveByPositionId(finalPositionId)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public List<AppraisalAssignmentDto> getAssignmentsByCycleId(Long cycleId) {
        if (cycleId == null) {
            return new ArrayList<>();
        }
        final Long finalCycleId = cycleId;
        return assignmentRepository.findActiveByCycleId(finalCycleId)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public AppraisalAssignmentDto getAssignmentByPositionAndCycle(Long positionId, Long cycleId) {
        if (positionId == null || cycleId == null) {
            return null;
        }
        final Long finalPositionId = positionId;
        final Long finalCycleId = cycleId;
        return assignmentRepository.findActiveByPositionAndCycle(finalPositionId, finalCycleId)
                .map(this::convertToDto)
                .orElse(null);
    }
    
    @Transactional
    public void deleteAssignment(Long id) {
        if (id == null) {
            throw new RuntimeException("Assignment ID is required");
        }
        
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        
        final Long finalId = id;
        AppraisalAssignmentEntity assignment = assignmentRepository.findById(finalId)
                .orElseThrow(() -> new RuntimeException("Assignment not found with id: " + String.valueOf(finalId)));
        
        String oldValues = String.format("Position: %s, Cycle: %s, Form Template: %s, Active Status: %s", 
            assignment.getPosition() != null ? assignment.getPosition().getName() : "Unknown",
            assignment.getCycle() != null ? assignment.getCycle().getName() : "Unknown",
            assignment.getTemplate() != null ? assignment.getTemplate().getName() : "Unknown",
            assignment.getActiveStatus());
        
        assignment.setActiveStatus(false);
        assignmentRepository.save(assignment);
        
        log.info("❌ Assignment deleted: Position '{}' - Form '{}' - Cycle '{}' by Admin: {}", 
                assignment.getPosition() != null ? assignment.getPosition().getName() : "Unknown",
                assignment.getTemplate() != null ? assignment.getTemplate().getName() : "Unknown",
                assignment.getCycle() != null ? assignment.getCycle().getName() : "Unknown",
                currentAdmin.getEmail());

        // ✅ Audit Log: DELETE (Soft Delete)
        auditLogService.logWithDetails(
            currentAdmin,
            "APPRAISAL_ASSIGNMENT",
            "DELETE",
            assignment.getId(),
            oldValues,
            "Active Status: false (Soft Deleted)",
            "Deleted appraisal assignment for position: " + 
                (assignment.getPosition() != null ? assignment.getPosition().getName() : "Unknown")
        );
    }
    
    //Minthant repair for appraisal
    private AppraisalAssignmentDto convertToDto(AppraisalAssignmentEntity entity) {
        AppraisalAssignmentDto dto = modelMapper.map(entity, AppraisalAssignmentDto.class);
        
        if (entity.getPosition() != null) {
            dto.setPositionId(entity.getPosition().getId());
            dto.setPositionName(entity.getPosition().getName());
            if (entity.getPosition().getLevelCode() != null) {
                dto.setPositionLevelCode(entity.getPosition().getLevelCode().name());
            }
        }
        
        if (entity.getCycle() != null) {
            dto.setCycleId(entity.getCycle().getId());
            dto.setCycleName(entity.getCycle().getName());
            
            if (entity.getCycle().getPeriodDays() != null) {
                int days = entity.getCycle().getPeriodDays();
                if (days == 365 || days == 366) {
                    dto.setCycleType("ANNUAL");
                } else if (days >= 180 && days <= 184) {
                    dto.setCycleType("SEMI_ANNUAL");
                } else if (days >= 90 && days <= 92) {
                    dto.setCycleType("QUARTER");
                } else {
                    dto.setCycleType("CUSTOM");
                }
            } else {
                dto.setCycleType("CUSTOM");
            }
        }
        
        if (entity.getTemplate() != null) {
            dto.setTemplateId(entity.getTemplate().getId());
            dto.setTemplateName(entity.getTemplate().getName());
        }
        
        if (entity.getFormType() != null) {
            dto.setFormType(entity.getFormType());
        }
        
        dto.setTemplateVersion(entity.getTemplateVersion());
        dto.setActiveStatus(entity.getActiveStatus());
        dto.setCreatedAt(entity.getCreatedAt());
        
        if (entity.getCreatedByAdmin() != null) {
            dto.setCreatedByName(entity.getCreatedByAdmin().getStaffName());
        }
        
        if (entity.getAssignmentType() != null) {
            dto.setAssignmentType(entity.getAssignmentType().name());
        }
        
        // ✅ FIX: Find employee by position (since entity doesn't have employee field directly)
        if (entity.getPosition() != null) {
            try {
                List<UserEntity> employees = userRepository.findByPositionId(entity.getPosition().getId());
                if (employees != null && !employees.isEmpty()) {
                    UserEntity employee = employees.get(0);
                    dto.setEmployeeId(employee.getId());
                    dto.setEmployeeName(employee.getStaffName());
                    dto.setEmployeeStaffNo(employee.getStaffNo());
                    
                    // ✅✅✅ Set employee department - use employee.getDepartment() directly
                    String departmentName = null;
                    if (employee.getDepartment() != null) {
                        departmentName = employee.getDepartment().getName();
                    }
                    dto.setEmployeeDepartmentName(departmentName);
                    dto.setDepartmentName(departmentName);//I add
                }
            } catch (Exception e) {
                log.warn("Could not find employee for position: {}", entity.getPosition().getName());
            }
        }
        
        // ✅ Load self assessment response data for SELF_ASSESSMENT type
        if (entity.getFormType() != null && "SELF_ASSESSMENT".equals(entity.getFormType())) {
            try {
                PositionEntity position = entity.getPosition();
                if (position != null) {
                    List<UserEntity> employees = userRepository.findByPositionId(position.getId());
                    
                    if (!employees.isEmpty()) {
                        Long cycleId = entity.getCycle().getId();
                        SelfAssessmentResponseEntity foundResponse = null;
                        
                        for (UserEntity emp : employees) {
                            Optional<SelfAssessmentResponseEntity> response = selfAssessmentResponseRepository
                                    .findByEmployeeIdAndAppraisalCycleId(emp.getId(), cycleId);
                            
                            if (response.isPresent()) {
                                if ("SUBMITTED".equals(response.get().getStatus())) {
                                    foundResponse = response.get();
                                    break;
                                }
                                if (foundResponse == null) {
                                    foundResponse = response.get();
                                }
                            }
                        }
                        
                        if (foundResponse == null) {
                            Optional<SelfAssessmentResponseEntity> responseByAssignId = 
                                selfAssessmentResponseRepository.findByAppraisalAssignmentId(entity.getId());
                            if (responseByAssignId.isPresent()) {
                                foundResponse = responseByAssignId.get();
                            }
                        }
                        
                        if (foundResponse != null) {
                            dto.setSelfAssessmentResponseId(foundResponse.getId());
                            dto.setSelfAssessmentStatus(foundResponse.getStatus());
                        } else {
                            dto.setSelfAssessmentStatus("NOT_STARTED");
                        }
                    } else {
                        dto.setSelfAssessmentStatus("NO_EMPLOYEE");
                    }
                } else {
                    dto.setSelfAssessmentStatus("NO_POSITION");
                }
            } catch (Exception e) {
                log.error("Error loading self assessment response for assignment {}: {}", 
                        entity.getId(), e.getMessage());
                dto.setSelfAssessmentStatus("ERROR");
            }
        }
        
        return dto;
    }
}