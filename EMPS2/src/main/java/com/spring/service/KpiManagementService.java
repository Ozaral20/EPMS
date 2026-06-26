//
//
//package com.spring.service;
//
//import java.math.BigDecimal;
//import java.math.RoundingMode;
//import java.time.LocalDate;
//import java.time.LocalDateTime;
//import java.util.ArrayList;
//import java.util.Collections;
//import java.util.HashMap;
//import java.util.HashSet;
//import java.util.List;
//import java.util.Map;
//import java.util.Optional;
//import java.util.Set;
//import java.util.stream.Collectors;
//
//import org.modelmapper.ModelMapper;
//import org.springframework.data.domain.Page;
//import org.springframework.data.domain.PageRequest;
//import org.springframework.data.domain.Pageable;
//import org.springframework.data.domain.Sort;
//import org.springframework.security.core.Authentication;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import com.spring.dto.ActiveTemplateDTO;
//import com.spring.dto.CycleStatusDTO;
//import com.spring.dto.DepartmentDto;
//import com.spring.dto.DepartmentKpiComparisonDTO;
//import com.spring.dto.DepartmentTemplateGroupDTO;
//import com.spring.dto.EmployeeFilterDTO;
//import com.spring.dto.EmployeeKpiDTO;
//import com.spring.dto.EmployeeKpiTemplateGroupDTO;
//import com.spring.dto.KpiActualUpdateRequestDTO;
//import com.spring.dto.KpiActualUpdateRequestDTO.KpiActualDetailDTO;
//import com.spring.dto.KpiActualUpdateResponseDTO;
//import com.spring.dto.KpiAssignmentRequestDTO;
//import com.spring.dto.KpiAssignmentResponseDTO;
//import com.spring.dto.KpiDetailDTO;
//import com.spring.dto.KpiResponseDTO;
//import com.spring.dto.KpiSummaryDashboardDTO;
//import com.spring.dto.KpiTemplateRequestDTO;
//import com.spring.dto.LockResponseDTO;
//import com.spring.dto.LockStatusDTO;
//import com.spring.dto.PositionDto;
//import com.spring.dto.TeamMemberDTO;
//import com.spring.model.AppraisalCycleEntity;
//import com.spring.model.AssignmentType;
//import com.spring.model.CycleTemplateAssignmentEntity;
//import com.spring.model.DepartmentEntity;
//import com.spring.model.KpiAssignmentEntity;
//import com.spring.model.KpiCategoryEntity;
//import com.spring.model.KpiCustomDetailEntity;
//import com.spring.model.KpiResultDetailEntity;
//import com.spring.model.KpiResultEntity;
//import com.spring.model.KpiTemplateDetailEntity;
//import com.spring.model.KpiTemplateEntity;
//import com.spring.model.KpiUnitEntity;
//import com.spring.model.PositionEntity;
//import com.spring.model.PriorityLevel;
//import com.spring.model.TemplateStatus;
//import com.spring.model.UserEntity;
//import com.spring.repository.AppraisalCycleRepository;
//import com.spring.repository.CycleTemplateAssignmentRepository;
//import com.spring.repository.DepartmentRepository;
//import com.spring.repository.KpiAssignmentRepository;
//import com.spring.repository.KpiCategoryRepository;
//import com.spring.repository.KpiCustomDetailRepository;
//import com.spring.repository.KpiResultDetailRepository;
//import com.spring.repository.KpiResultRepository;
//import com.spring.repository.KpiTemplateRepository;
//import com.spring.repository.KpiUnitRepository;
//import com.spring.repository.PositionRepository;
//import com.spring.repository.ReportingLineRepository;
//import com.spring.repository.UserRepository;
//
//import jakarta.persistence.EntityManager;
//import jakarta.persistence.Query;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class KpiManagementService {
//    
//    private final KpiTemplateService templateService;
//    private final KpiTemplateDetailService detailService;
//    private final KpiAssignmentService assignmentService;
//    private final KpiResultService resultService;
//    private final KpiResultDetailService resultDetailService;
//    private final KpiCustomDetailService customDetailService;
//    private final KpiCategoryService categoryService;
//    private final KpiUnitService unitService;
//    private final KpiTemplateRepository kpiTemplateRepository;
//    private final KpiResultDetailRepository kpiResultDetailRepository;
//    private final KpiCategoryRepository categoryRepository;
//    private final KpiUnitRepository unitRepository;
//    private final UserRepository userRepository;
//    private final KpiCustomDetailRepository customDetailRepository;
//    private final KpiResultRepository kpiResultRepository;
//    private final PositionRepository positionRepository;
//    private final DepartmentRepository departmentRepository;
//    private final AuditLogService auditLogService;
//    private final ReportingLineRepository reportingLineRepository;
//    private final AppraisalCycleRepository appraisalCycleRepository;
//    private final KpiAssignmentRepository kpiAssignmentRepository;
//    private final CycleTemplateAssignmentRepository cycleTemplateAssignmentRepository;
//    private final CycleService cycleService;
//    private final EntityManager entityManager;
//    private final ModelMapper modelMapper;  // ✅ ADDED ModelMapper
//
//    // ==================== PERMISSION HELPER METHODS ====================
//
//    private boolean hasPermission(String permission) {
//        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
//        if (auth == null) return false;
//        return auth.getAuthorities().stream()
//            .anyMatch(grantedAuthority -> grantedAuthority.getAuthority().equals(permission));
//    }
//
//    private boolean hasAnyPermission(String... permissions) {
//        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
//        if (auth == null) return false;
//        return auth.getAuthorities().stream()
//            .anyMatch(grantedAuthority -> {
//                for (String permission : permissions) {
//                    if (grantedAuthority.getAuthority().equals(permission)) {
//                        return true;
//                    }
//                }
//                return false;
//            });
//    }
//
//    private boolean isAdmin() {
//        return hasAnyPermission("ROLE_ADMIN", "ADMIN");
//    }
//    
//    // ==================== Get Team Members ====================
//    @Transactional(readOnly = true)
//    public List<TeamMemberDTO> getTeamMembers() {
//        UserEntity currentUser = getCurrentUser();
//        if (currentUser == null) {
//            log.warn("No current user found for getTeamMembers");
//            return new ArrayList<>();
//        }
//        
//        List<UserEntity> employees = new ArrayList<>();
//        boolean isAdminUser = isAdmin();
//        
//        if (isAdminUser) {
//            employees = userRepository.findAllEmployeesWithPositionAndDepartment();
//            log.info("Admin user {} fetching all employees (total: {})", 
//                     currentUser.getEmail(), employees.size());
//        } else {
//            employees = reportingLineRepository.findSubordinatesByManagerId(currentUser.getId());
//            log.info("Manager user {} fetching team members (count: {})", 
//                     currentUser.getEmail(), employees.size());
//        }
//        
//        AppraisalCycleEntity currentCycle = cycleService.getCurrentActiveCycleOrNull();
//        Long activeCycleId = currentCycle != null ? currentCycle.getId() : null;
//        String activeCycleName = currentCycle != null ? currentCycle.getName() : "No Active Cycle";
//        
//        log.info("Current active cycle: {} (ID: {})", activeCycleName, activeCycleId);
//        
//        final Long cycleIdForQuery = activeCycleId;
//        
//        return employees.stream().map(emp -> {
//            TeamMemberDTO dto = new TeamMemberDTO();
//            dto.setId(emp.getId());
//            dto.setStaffNo(emp.getStaffNo());
//            dto.setStaffName(emp.getStaffName());
//            dto.setEmail(emp.getEmail());
//            dto.setPositionName(emp.getPosition() != null ? emp.getPosition().getName() : null);
//            dto.setDepartmentName(emp.getDepartment() != null ? emp.getDepartment().getName() : null);
//            
//            if (cycleIdForQuery != null) {
//                try {
//                    KpiAssignmentEntity activeAssignment = assignmentService.getActiveAssignmentForEmployee(emp);
//                    
//                    if (activeAssignment != null && activeAssignment.getTemplate() != null) {
//                        KpiResultEntity result = resultService.getByEmployeeAndCycleAndTemplate(
//                            emp.getId(), cycleIdForQuery, activeAssignment.getTemplate().getId());
//                        
//                        if (result != null) {
//                            dto.setLastUpdateDate(result.getUpdatedAt());
//                            dto.setTotalScore(result.getTotalScore());
//                            int rating = calculateRatingValue(result.getTotalScore());
//                            dto.setRatingLabel(getRatingLabel(rating));
//                            dto.setCycleName(activeCycleName);
//                            dto.setTemplateName(activeAssignment.getTemplate().getName());
//                        } else {
//                            dto.setTotalScore(BigDecimal.ZERO);
//                            dto.setRatingLabel("Not Started");
//                            dto.setCycleName(activeCycleName);
//                            dto.setTemplateName(activeAssignment.getTemplate().getName());
//                        }
//                    } else {
//                        log.debug("No active assignment found for employee: {}", emp.getStaffName());
//                        dto.setTotalScore(BigDecimal.ZERO);
//                        dto.setRatingLabel("No Assignment");
//                        dto.setCycleName(activeCycleName);
//                    }
//                } catch (Exception e) {
//                    log.warn("Could not fetch result for employee {} in cycle {}: {}", 
//                             emp.getId(), cycleIdForQuery, e.getMessage());
//                    dto.setTotalScore(BigDecimal.ZERO);
//                    dto.setRatingLabel("Error");
//                    dto.setCycleName(activeCycleName);
//                }
//            } else {
//                log.warn("No active cycle found for team member display");
//                dto.setTotalScore(BigDecimal.ZERO);
//                dto.setRatingLabel("No Active Cycle");
//                dto.setCycleName("No Active Cycle");
//            }
//            
//            return dto;
//        }).collect(Collectors.toList());
//    }
//    
//    // ==================== Get Available Cycles ====================
//    @Transactional(readOnly = true)
//    public List<AppraisalCycleEntity> getAvailableCycles() {
//        return appraisalCycleRepository.findAllOrderByStartDateDesc();
//    }
//    
//    // ==================== Get Departments for Filter ====================
//    @Transactional(readOnly = true)
//    public List<DepartmentDto> getDepartmentsForFilter() {
//        UserEntity currentUser = getCurrentUser();
//        List<DepartmentEntity> departments;
//        
//        boolean isAdminUser = isAdmin();
//        
//        if (isAdminUser) {
//            departments = departmentRepository.findAll();
//        } else {
//            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
//            if (!subordinateIds.isEmpty()) {
//                departments = departmentRepository.findDistinctByEmployeeIds(subordinateIds);
//            } else {
//                departments = new ArrayList<>();
//            }
//        }
//        
//        return departments.stream()
//                .map(d -> DepartmentDto.builder()
//                        .id(d.getId())
//                        .code(d.getCode())
//                        .name(d.getName())
//                        .parentDepartmentId(d.getParentDepartment() != null ? d.getParentDepartment().getId() : null)
//                        .parentDepartmentName(d.getParentDepartment() != null ? d.getParentDepartment().getName() : null)
//                        .isActive(d.getIsActive())
//                        .build())
//                .collect(Collectors.toList());
//    }
//    
//    // ==================== Get Positions for Filter ====================
//    @Transactional(readOnly = true)
//    public List<PositionDto> getPositionsForFilter(Long departmentId) {
//        UserEntity currentUser = getCurrentUser();
//        List<PositionEntity> positions;
//        
//        boolean isAdminUser = isAdmin();
//        
//        if (isAdminUser) {
//            if (departmentId != null) {
//                positions = positionRepository.findByDepartmentId(departmentId);
//            } else {
//                positions = positionRepository.findAll();
//            }
//        } else {
//            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
//            if (!subordinateIds.isEmpty()) {
//                if (departmentId != null) {
//                    positions = positionRepository.findByDepartmentIdAndEmployeeIds(departmentId, subordinateIds);
//                } else {
//                    positions = positionRepository.findDistinctByEmployeeIds(subordinateIds);
//                }
//            } else {
//                positions = new ArrayList<>();
//            }
//        }
//        
//        return positions.stream()
//                .map(p -> PositionDto.builder()
//                        .id(p.getId())
//                        .name(p.getName())
//                        .levelCode(p.getLevelCode() != null ? p.getLevelCode().toString() : null)
//                        .description(p.getDescription())
//                        .isSystem(p.getIsSystem())
//                        .isActive(p.getIsActive())
//                        .build())
//                .collect(Collectors.toList());
//    }
//
//    // ==================== Get Employees for Filter ====================
//    @Transactional(readOnly = true)
//    public List<EmployeeFilterDTO> getEmployeesForFilter(Long positionId) {
//        UserEntity currentUser = getCurrentUser();
//        List<UserEntity> employees;
//        
//        boolean isAdminUser = isAdmin();
//        
//        if (isAdminUser) {
//            if (positionId != null) {
//                employees = userRepository.findByPositionId(positionId);
//            } else {
//                employees = userRepository.findAllEmployeesWithPositionAndDepartment();
//            }
//        } else {
//            employees = reportingLineRepository.findSubordinatesByManagerId(currentUser.getId());
//            if (positionId != null && !employees.isEmpty()) {
//                employees = employees.stream()
//                        .filter(e -> e.getPosition() != null && e.getPosition().getId().equals(positionId))
//                        .collect(Collectors.toList());
//            }
//        }
//        
//        return employees.stream()
//                .map(e -> EmployeeFilterDTO.builder()
//                        .id(e.getId())
//                        .staffNo(e.getStaffNo())
//                        .staffName(e.getStaffName())
//                        .email(e.getEmail())
//                        .gender(e.getGender() != null ? e.getGender().toString() : null)
//                        .positionId(e.getPosition() != null ? e.getPosition().getId() : null)
//                        .positionName(e.getPosition() != null ? e.getPosition().getName() : null)
//                        .levelCode(e.getPosition() != null && e.getPosition().getLevelCode() != null ? 
//                                   e.getPosition().getLevelCode().toString() : null)
//                        .departmentId(e.getDepartment() != null ? e.getDepartment().getId() : null)
//                        .departmentName(e.getDepartment() != null ? e.getDepartment().getName() : null)
//                        .isActive(e.getIsActive())
//                        .staffType(e.getStaffType() != null ? e.getStaffType().toString() : null)
//                        .build())
//                .collect(Collectors.toList());
//    }
//    
//    // ==================== Get All Employees for Filter ====================
//    public List<EmployeeFilterDTO> getAllEmployeesForFilter() {
//        if (!isAdmin()) {
//            log.warn("Non-admin user tried to access all employees filter");
//            return Collections.emptyList();
//        }
//        
//        return userRepository.findAllEmployeesWithPositionAndDepartment().stream()
//                .map(this::convertToEmployeeFilterDTO)
//                .collect(Collectors.toList());
//    }
//    
//    // ==================== Bulk Update Actual Values ====================
//    @Transactional
//    public List<KpiActualUpdateResponseDTO> bulkUpdateActualValues(List<KpiActualUpdateRequestDTO> requests) {
//        List<KpiActualUpdateResponseDTO> responses = new ArrayList<>();
//        
//        for (KpiActualUpdateRequestDTO request : requests) {
//            try {
//                KpiActualUpdateResponseDTO response = updateActualValues(request);
//                responses.add(response);
//            } catch (Exception e) {
//                log.error("Failed to update for employee: {}, error: {}", request.getEmployeeId(), e.getMessage());
//                responses.add(KpiActualUpdateResponseDTO.builder()
//                        .success(false)
//                        .employeeId(request.getEmployeeId())
//                        .message("Failed: " + e.getMessage())
//                        .build());
//            }
//        }
//        
//        return responses;
//    }
//
//    // ==================== Get Active Templates for Employee ====================
//    @Transactional(readOnly = true)
//    public List<ActiveTemplateDTO> getActiveTemplatesForEmployee(Long employeeId, Long cycleId) {
//        UserEntity employee = userRepository.findById(employeeId)
//                .orElseThrow(() -> new RuntimeException("Employee not found"));
//        AppraisalCycleEntity cycle = cycleService.getCycleById(cycleId);
//        
//        List<KpiTemplateEntity> templates = getActiveTemplatesForEmployee(employee, cycle);
//        
//        List<ActiveTemplateDTO> result = new ArrayList<>();
//        
//        for (KpiTemplateEntity template : templates) {
//            KpiAssignmentEntity assignment = getAssignmentForTemplateAndEmployee(template, employee);
//            KpiResultEntity resultEntity = assignment != null ? 
//                resultService.getByEmployeeAndCycleAndTemplate(employeeId, cycleId, template.getId()) : null;
//            
//            List<KpiResultDetailEntity> details = resultEntity != null ? 
//                resultDetailService.getByResultId(resultEntity.getId()) : new ArrayList<>();
//            
//            long completedCount = details.stream()
//                    .filter(d -> d.getActualValue() != null && d.getActualValue().compareTo(BigDecimal.ZERO) > 0)
//                    .count();
//            
//            result.add(ActiveTemplateDTO.builder()
//                    .templateId(template.getId())
//                    .templateName(template.getName())
//                    .templateVersion(template.getVersion())
//                    .effectiveStartDate(template.getEffectiveStartDate())
//                    .effectiveEndDate(template.getEffectiveEndDate())
//                    .isActive(template.getStatus() == TemplateStatus.ACTIVE)
//                    .isLatestVersion(template.getIsLatest())
//                    .hasResult(resultEntity != null)
//                    .hasActualValues(resultEntity != null && resultEntity.getTotalScore() != null && 
//                                    resultEntity.getTotalScore().compareTo(BigDecimal.ZERO) > 0)
//                    .resultId(resultEntity != null ? resultEntity.getId() : null)
//                    .totalScore(resultEntity != null ? resultEntity.getTotalScore() : BigDecimal.ZERO)
//                    .totalKpiCount(details.size())
//                    .completedKpiCount((int) completedCount)
//                    .build());
//        }
//        
//        return result;
//    }
//
//    // ==================== Lock/Unlock Template Methods ====================
//    @Transactional(readOnly = true)
//    public LockStatusDTO getResultLockStatus(Long resultId) {
//        KpiResultEntity result = resultService.getById(resultId);
//        UserEntity currentUser = getCurrentUser();
//        boolean isAdminUser = isAdmin();
//        
//        boolean isCycleActive = result.getAppraisalCycle() != null && 
//                                "ACTIVE".equals(result.getAppraisalCycle().getStatus());
//        
//        boolean canEdit = !result.isLocked() && isCycleActive;
//        boolean canUnlock = isAdminUser && result.isLocked();
//        boolean canLock = isAdminUser && !result.isLocked();
//        
//        return LockStatusDTO.builder()
//                .resultId(result.getId())
//                .isLocked(result.isLocked())
//                .lockedAt(result.getLockedAt())
//                .lockedBy(result.getLockedBy() != null ? result.getLockedBy().getStaffName() : null)
//                .lockReason(result.getLockReason())
//                .unlockedAt(result.getUnlockedAt())
//                .unlockedBy(result.getUnlockedBy() != null ? result.getUnlockedBy().getStaffName() : null)
//                .unlockReason(result.getUnlockReason())
//                .canEdit(canEdit)
//                .canUnlock(canUnlock)
//                .canLock(canLock)
//                .isCycleActive(isCycleActive)
//                .cycleStatus(result.getAppraisalCycle() != null ? result.getAppraisalCycle().getStatus() : null)
//                .build();
//    }
//    
//    @Transactional
//    public void lockTemplate(Long templateId, String reason) {
//        log.info("Locking template: {}, reason: {}", templateId, reason);
//        
//        KpiTemplateEntity template = templateService.getById(templateId);
//        
//        if (template.getStatus() == TemplateStatus.ARCHIVED) {
//            throw new RuntimeException("Cannot lock an archived template");
//        }
//        
//        if (template.getStatus() == TemplateStatus.LOCKED) {
//            throw new RuntimeException("Template is already locked");
//        }
//        
//        templateService.lockTemplate(templateId, reason);
//        
//        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "LOCK", 
//            "Locked template: " + template.getName() + " (v" + template.getVersion() + "). Reason: " + reason);
//    }
//
//    @Transactional
//    public void unlockTemplate(Long templateId, String reason) {
//        log.info("Unlocking template: {}, reason: {}", templateId, reason);
//        
//        KpiTemplateEntity template = templateService.getById(templateId);
//        
//        if (template.getStatus() != TemplateStatus.LOCKED) {
//            throw new RuntimeException("Template is not locked. Current status: " + template.getStatus());
//        }
//        
//        templateService.unlockTemplate(templateId, reason);
//        
//        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "UNLOCK", 
//            "Unlocked template: " + template.getName() + " (v" + template.getVersion() + "). Reason: " + reason);
//    }
//
//    @Transactional(readOnly = true)
//    public boolean isTemplateLocked(Long templateId) {
//        return templateService.isTemplateLocked(templateId);
//    }
//
//    // ==================== Cycle Status ====================
//    @Transactional(readOnly = true)
//    public CycleStatusDTO getCycleEditStatus(Long cycleId) {
//        AppraisalCycleEntity cycle = cycleService.getCycleById(cycleId);
//        UserEntity currentUser = getCurrentUser();
//        boolean isAdminUser = isAdmin();
//        
//        boolean canEdit = false;
//        boolean canUnlock = false;
//        String message;
//        
//        switch (cycle.getStatus()) {
//            case "ACTIVE":
//                canEdit = true;
//                message = "Cycle is active. You can edit KPI values.";
//                break;
//            case "COMPLETED":
//                canEdit = isAdminUser;
//                canUnlock = isAdminUser;
//                message = isAdminUser ? 
//                    "Cycle is completed. As admin, you can unlock results to edit." :
//                    "Cycle is completed. Contact admin to make changes.";
//                break;
//            case "LOCKED":
//                canEdit = isAdminUser;
//                canUnlock = isAdminUser;
//                message = isAdminUser ?
//                    "Cycle is locked. As admin, you can unlock results to edit." :
//                    "Cycle is locked. Contact admin to make changes.";
//                break;
//            case "PENDING":
//                message = "Cycle has not started yet. No edits allowed.";
//                break;
//            case "ARCHIVED":
//                message = "Cycle is archived. No further changes allowed.";
//                break;
//            default:
//                message = "Unknown cycle status.";
//        }
//        
//        return CycleStatusDTO.builder()
//                .cycleId(cycle.getId())
//                .cycleName(cycle.getName())
//                .status(cycle.getStatus())
//                .startDate(cycle.getStartDate())
//                .endDate(cycle.getEndDate())
//                .canEdit(canEdit)
//                .canUnlock(canUnlock)
//                .isAdmin(isAdminUser)
//                .message(message)
//                .build();
//    }
//
//    // ==================== Admin Lock/Unlock Methods ====================
//    @Transactional
//    public LockResponseDTO adminLockResult(Long resultId, String reason) {
//        UserEntity currentUser = getCurrentUser();
//        
//        if (!isAdmin()) {
//            throw new RuntimeException("Only admin can lock KPI results");
//        }
//        
//        KpiResultEntity result = resultService.getById(resultId);
//        
//        if (result.isLocked()) {
//            throw new RuntimeException("Result is already locked");
//        }
//        
//        result.lock(currentUser, reason);
//        resultService.save(result);
//        
//        auditLogService.logSuccess(currentUser, "KPI_RESULT", "MANUAL_LOCK",
//                String.format("Manually locked result ID: %d. Reason: %s", resultId, reason));
//        
//        return LockResponseDTO.builder()
//                .success(true)
//                .resultId(resultId)
//                .action("LOCK")
//                //.message("Result locked successfully")
//                .performedAt(LocalDateTime.now())
//                .performedBy(currentUser.getStaffName())
//                .build();
//    }
//
//    @Transactional
//    public LockResponseDTO adminUnlockResult(Long resultId, String reason) {
//        UserEntity currentUser = getCurrentUser();
//        
//        if (!isAdmin()) {
//            throw new RuntimeException("Only admin can unlock KPI results");
//        }
//        
//        KpiResultEntity result = resultService.getById(resultId);
//        
//        if (!result.isLocked()) {
//            throw new RuntimeException("Result is not locked");
//        }
//        
//        result.unlock(currentUser, reason);
//        resultService.save(result);
//        
//        auditLogService.logSuccess(currentUser, "KPI_RESULT", "MANUAL_UNLOCK",
//                String.format("Manually unlocked result ID: %d. Reason: %s", resultId, reason));
//        
//        return LockResponseDTO.builder()
//                .success(true)
//                .resultId(resultId)
//                .action("UNLOCK")
//                //.message("Result unlocked successfully")
//                .performedAt(LocalDateTime.now())
//                .performedBy(currentUser.getStaffName())
//                .build();
//    }
//
//    @Transactional
//    public void autoLockResultsByCycle(Long cycleId, String reason) {
//        List<KpiResultEntity> results = resultService.getAllByCycleId(cycleId);
//        UserEntity systemUser = userRepository.findById(1L)
//                .orElseThrow(() -> new RuntimeException("System user not found"));
//        
//        int lockedCount = 0;
//        
//        for (KpiResultEntity result : results) {
//            if (!result.isLocked()) {
//                result.lock(systemUser, reason);
//                resultService.save(result);
//                lockedCount++;
//            }
//        }
//        
//        log.info("Auto-locked {} results for cycle ID: {}", lockedCount, cycleId);
//        
//        auditLogService.logSuccess(systemUser, "KPI_RESULT", "AUTO_LOCK",
//                String.format("Auto-locked %d results for cycle ID: %d. Reason: %s", 
//                             lockedCount, cycleId, reason));
//    }
//
//    @Transactional
//    public int adminBulkUnlockByCycle(Long cycleId, String reason) {
//        UserEntity currentUser = getCurrentUser();
//        
//        if (!isAdmin()) {
//            throw new RuntimeException("Only admin can bulk unlock");
//        }
//        
//        List<KpiResultEntity> results = resultService.getAllByCycleId(cycleId);
//        int unlockedCount = 0;
//        
//        for (KpiResultEntity result : results) {
//            if (result.isLocked()) {
//                result.unlock(currentUser, reason);
//                resultService.save(result);
//                unlockedCount++;
//            }
//        }
//        
//        auditLogService.logSuccess(currentUser, "KPI_RESULT", "BULK_UNLOCK",
//                String.format("Bulk unlocked %d results for cycle ID: %d. Reason: %s", 
//                             unlockedCount, cycleId, reason));
//        
//        return unlockedCount;
//    }
//
//    // ==================== Additional Helper Methods ====================
//    
//    private List<KpiTemplateEntity> getActiveTemplatesForEmployee(UserEntity employee, AppraisalCycleEntity cycle) {
//        List<KpiTemplateEntity> templates = new ArrayList<>();
//        
//        List<KpiAssignmentEntity> individualAssignments = kpiAssignmentRepository.findAllByEmployeeId(employee.getId());
//        for (KpiAssignmentEntity assignment : individualAssignments) {
//            KpiTemplateEntity template = assignment.getTemplate();
//            if (isTemplateActiveInCycle(template, cycle)) {
//                templates.add(template);
//            }
//        }
//        
//        if (employee.getPosition() != null) {
//            List<KpiAssignmentEntity> positionAssignments = kpiAssignmentRepository.findAllByPositionId(employee.getPosition().getId());
//            for (KpiAssignmentEntity assignment : positionAssignments) {
//                KpiTemplateEntity template = assignment.getTemplate();
//                if (isTemplateActiveInCycle(template, cycle)) {
//                    if (templates.stream().noneMatch(t -> t.getId().equals(template.getId()))) {
//                        templates.add(template);
//                    }
//                }
//            }
//        }
//        
//        if (employee.getDepartment() != null) {
//            List<KpiAssignmentEntity> departmentAssignments = kpiAssignmentRepository.findAllByDepartmentId(employee.getDepartment().getId());
//            for (KpiAssignmentEntity assignment : departmentAssignments) {
//                KpiTemplateEntity template = assignment.getTemplate();
//                if (isTemplateActiveInCycle(template, cycle)) {
//                    if (templates.stream().noneMatch(t -> t.getId().equals(template.getId()))) {
//                        templates.add(template);
//                    }
//                }
//            }
//        }
//        
//        templates.sort((a, b) -> b.getVersion().compareTo(a.getVersion()));
//        
//        return templates;
//    }
//
//    private boolean isTemplateActiveInCycle(KpiTemplateEntity template, AppraisalCycleEntity cycle) {
//        if (template == null || cycle == null) return false;
//        if (template.getStatus() != TemplateStatus.ACTIVE) return false;
//        
//        List<CycleTemplateAssignmentEntity> cycleAssignments = cycleTemplateAssignmentRepository
//            .findByTemplateId(template.getId());
//        
//        boolean isInCycle = cycleAssignments.stream()
//            .anyMatch(cta -> cta.getCycle().getId().equals(cycle.getId()) && 
//                            cta.getIsActive() != null && 
//                            cta.getIsActive());
//        
//        if (!isInCycle) return false;
//        
//        LocalDate today = LocalDate.now();
//        if (template.getEffectiveStartDate() != null && template.getEffectiveStartDate().isAfter(today)) {
//            return false;
//        }
//        if (template.getEffectiveEndDate() != null && template.getEffectiveEndDate().isBefore(today)) {
//            return false;
//        }
//        
//        return true;
//    }
//
//    // ==================== Template Management Methods ====================
//    
//    public List<KpiResponseDTO> getAllTemplates() {
//        List<KpiTemplateEntity> allTemplates = templateService.getAllTemplatesIncludingArchived();
//        
//        return allTemplates.stream()
//                .map(t -> {
//                    UserEntity createdBy = t.getCreatedByAdmin();
//                    String createdByName = "System";
//                    if (createdBy != null) {
//                        createdByName = createdBy.getStaffName();
//                    }
//                    
//                    List<KpiTemplateDetailEntity> details = detailService.getByTemplateId(t.getId());
//                    int kpiCount = details.size();
//                    
//                    BigDecimal totalWeight = details.stream()
//                            .map(KpiTemplateDetailEntity::getWeightPercent)
//                            .filter(w -> w != null)
//                            .reduce(BigDecimal.ZERO, BigDecimal::add);
//                    
//                    boolean hasResults = resultDetailService.existsByTemplateId(t.getId());
//                    
//                    return KpiResponseDTO.builder()
//                            .id(t.getId())
//                            .name(t.getName())
//                            .version(t.getVersion())
//                            .status(t.getStatus().toString())
//                            .isLatest(t.getIsLatest())
//                            .createdAt(t.getCreatedAt())
//                            .createdByAdminName(createdByName)
//                            .totalKpis(kpiCount)
//                            .totalWeight(totalWeight)
//                            .kpiDetails(details)
//                            .hasResults(hasResults)
//                            .build();
//                })
//                .collect(Collectors.toList());
//    }
//
//    public KpiResponseDTO getTemplateById(Long templateId) {
//        KpiTemplateEntity template = templateService.getByIdWithDetails(templateId);
//        List<KpiTemplateDetailEntity> kpiDetails = template.getKpiDetails();
//        int kpiCount = kpiDetails != null ? kpiDetails.size() : 0;
//        
//        BigDecimal totalWeight = BigDecimal.ZERO;
//        if (kpiDetails != null) {
//            totalWeight = kpiDetails.stream()
//                    .map(KpiTemplateDetailEntity::getWeightPercent)
//                    .filter(w -> w != null)
//                    .reduce(BigDecimal.ZERO, BigDecimal::add);
//        }
//        
//        boolean hasResults = resultDetailService.existsByTemplateId(templateId);
//        
//        return KpiResponseDTO.builder()
//                .id(template.getId())
//                .name(template.getName())
//                .version(template.getVersion())
//                .status(template.getStatus().toString())
//                .isLatest(template.getIsLatest())
//                .createdByAdminName(template.getCreatedByAdmin() != null ? 
//                        template.getCreatedByAdmin().getStaffName() : null)
//                .createdAt(template.getCreatedAt())
//                .totalKpis(kpiCount)
//                .totalWeight(totalWeight)
//                .kpiDetails(kpiDetails)
//                .hasResults(hasResults)
//                .build();
//    }
//
//    @Transactional(readOnly = true)
//    public List<KpiResponseDTO> getActiveTemplates() {
//        List<KpiTemplateEntity> activeTemplates = templateService.getByStatus(TemplateStatus.ACTIVE);
//        
//        return activeTemplates.stream()
//                .map(t -> {
//                    List<KpiTemplateDetailEntity> details = detailService.getByTemplateId(t.getId());
//                    BigDecimal totalWeight = details.stream()
//                            .map(KpiTemplateDetailEntity::getWeightPercent)
//                            .filter(w -> w != null)
//                            .reduce(BigDecimal.ZERO, BigDecimal::add);
//                    
//                    return KpiResponseDTO.builder()
//                            .id(t.getId())
//                            .name(t.getName())
//                            .version(t.getVersion())
//                            .status(t.getStatus().toString())
//                            .isLatest(t.getIsLatest())
//                            .createdAt(t.getCreatedAt())
//                            .createdByAdminName(t.getCreatedByAdmin() != null ? 
//                                    t.getCreatedByAdmin().getStaffName() : "System")
//                            .totalKpis(details.size())
//                            .totalWeight(totalWeight)
//                            .kpiDetails(details)
//                            .build();
//                })
//                .collect(Collectors.toList());
//    }
//
//    @Transactional(readOnly = true)
//    public List<KpiResponseDTO> getInactiveTemplates() {
//        List<KpiTemplateEntity> inactiveTemplates = templateService.getByStatus(TemplateStatus.INACTIVE);
//        
//        return inactiveTemplates.stream()
//                .map(t -> {
//                    List<KpiTemplateDetailEntity> details = detailService.getByTemplateId(t.getId());
//                    BigDecimal totalWeight = details.stream()
//                            .map(KpiTemplateDetailEntity::getWeightPercent)
//                            .filter(w -> w != null)
//                            .reduce(BigDecimal.ZERO, BigDecimal::add);
//                    
//                    return KpiResponseDTO.builder()
//                            .id(t.getId())
//                            .name(t.getName())
//                            .version(t.getVersion())
//                            .status(t.getStatus().toString())
//                            .isLatest(t.getIsLatest())
//                            .createdAt(t.getCreatedAt())
//                            .createdByAdminName(t.getCreatedByAdmin() != null ? 
//                                    t.getCreatedByAdmin().getStaffName() : "System")
//                            .totalKpis(details.size())
//                            .totalWeight(totalWeight)
//                            .kpiDetails(details)
//                            .build();
//                })
//                .collect(Collectors.toList());
//    }
//
//    @Transactional
//    public void deleteTemplate(Long templateId) {
//        KpiTemplateEntity template = templateService.getById(templateId);
//        
//        long assignmentCount = assignmentService.getByTemplateId(templateId).size();
//        if (assignmentCount > 0) {
//            throw new RuntimeException("Cannot delete template because it is assigned to " + 
//                    assignmentCount + " position(s)/department(s)/employee(s)");
//        }
//        
//        template.setStatus(TemplateStatus.ARCHIVED);
//        template.setIsLatest(false);
//        templateService.save(template);
//        
//        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "ARCHIVE", 
//            "Archived (soft deleted) template: " + template.getName() + " (v" + template.getVersion() + ")");
//    }
//    
//    @Transactional
//    public void restoreTemplate(Long templateId) {
//        log.info("Restoring template: {}", templateId);
//        
//        KpiTemplateEntity template = templateService.getById(templateId);
//        
//        if (template.getStatus() != TemplateStatus.ARCHIVED) {
//            throw new RuntimeException("Only archived templates can be restored. Current status: " + template.getStatus());
//        }
//        
//        template.setStatus(TemplateStatus.INACTIVE);
//        templateService.save(template);
//        
//        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "RESTORE", 
//            "Restored template: " + template.getName() + " (v" + template.getVersion() + ") from ARCHIVED");
//    }
//
//    @Transactional
//    public void activateTemplate(Long templateId) {
//        KpiTemplateEntity template = templateService.getById(templateId);
//        
//        if (template.getStatus() == TemplateStatus.ACTIVE) {
//            throw new RuntimeException("Template is already ACTIVE");
//        }
//        if (template.getStatus() == TemplateStatus.ARCHIVED) {
//            throw new RuntimeException("Cannot activate archived template");
//        }
//        
//        template.setStatus(TemplateStatus.ACTIVE);
//        templateService.save(template);
//        
//        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "ACTIVATE", 
//            "Activated template: " + template.getName() + " (v" + template.getVersion() + ")");
//    }
//
//    @Transactional
//    public void deactivateTemplate(Long templateId) {
//        KpiTemplateEntity template = templateService.getById(templateId);
//        
//        if (template.getStatus() != TemplateStatus.ACTIVE) {
//            throw new RuntimeException("Only ACTIVE templates can be deactivated");
//        }
//        
//        long assignmentCount = assignmentService.getByTemplateId(templateId).size();
//        if (assignmentCount > 0) {
//            throw new RuntimeException("Cannot deactivate template because it is assigned to " + 
//                    assignmentCount + " position(s)/department(s)/employee(s)");
//        }
//        
//        template.setStatus(TemplateStatus.INACTIVE);
//        templateService.save(template);
//        
//        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "DEACTIVATE", 
//            "Deactivated template: " + template.getName() + " (v" + template.getVersion() + ")");
//    }
//
//    @Transactional
//    public KpiResponseDTO cloneToNewVersion(Long sourceTemplateId, String newName) {
//        KpiTemplateEntity source = templateService.getById(sourceTemplateId);
//        
//        KpiTemplateEntity newVersion = new KpiTemplateEntity();
//        newVersion.setName(newName != null && !newName.isEmpty() ? newName : source.getName());
//        newVersion.setVersion(source.getVersion() + 1);
//        newVersion.setStatus(TemplateStatus.ACTIVE);
//        newVersion.setIsLatest(true);
//        newVersion.setParentTemplate(source);
//        newVersion.setCategory(source.getCategory());
//        newVersion.setCreatedByAdmin(source.getCreatedByAdmin());
//        
//        source.setIsLatest(false);
//        templateService.save(source);
//        
//        KpiTemplateEntity saved = templateService.save(newVersion);
//        
//        List<KpiTemplateDetailEntity> sourceDetails = detailService.getByTemplateId(sourceTemplateId);
//        List<KpiTemplateDetailEntity> clonedDetails = sourceDetails.stream()
//                .map(detail -> cloneDetail(detail, saved))
//                .collect(Collectors.toList());
//        detailService.saveAll(clonedDetails);
//        
//        BigDecimal totalWeight = clonedDetails.stream()
//                .map(KpiTemplateDetailEntity::getWeightPercent)
//                .filter(w -> w != null)
//                .reduce(BigDecimal.ZERO, BigDecimal::add);
//        
//        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "CLONE", 
//            "Cloned template from v" + source.getVersion() + " to new version v" + saved.getVersion());
//        
//        return KpiResponseDTO.builder()
//                .id(saved.getId())
//                .name(saved.getName())
//                .version(saved.getVersion())
//                .status(saved.getStatus().toString())
//                .isLatest(saved.getIsLatest())
//                .createdByAdminName(saved.getCreatedByAdmin() != null ? 
//                        saved.getCreatedByAdmin().getStaffName() : null)
//                .createdAt(saved.getCreatedAt())
//                .totalKpis(clonedDetails.size())
//                .totalWeight(totalWeight)
//                //.message("New version created successfully")
//                .build();
//    }
//
//    public List<KpiResponseDTO> getVersionHistory(Long templateId) {
//        KpiTemplateEntity template = templateService.getById(templateId);
//        Long rootId = template.getParentTemplate() != null ? template.getParentTemplate().getId() : templateId;
//        
//        return templateService.getVersionHistory(rootId).stream()
//                .map(t -> {
//                    List<KpiTemplateDetailEntity> details = detailService.getByTemplateId(t.getId());
//                    BigDecimal totalWeight = details.stream()
//                            .map(KpiTemplateDetailEntity::getWeightPercent)
//                            .filter(w -> w != null)
//                            .reduce(BigDecimal.ZERO, BigDecimal::add);
//                    
//                    return KpiResponseDTO.builder()
//                            .id(t.getId())
//                            .name(t.getName())
//                            .version(t.getVersion())
//                            .status(t.getStatus().toString())
//                            .isLatest(t.getIsLatest())
//                            .createdAt(t.getCreatedAt())
//                            .totalKpis(details.size())
//                            .totalWeight(totalWeight)
//                            .build();
//                })
//                .collect(Collectors.toList());
//    }
//
//    private KpiTemplateDetailEntity cloneDetail(KpiTemplateDetailEntity source, KpiTemplateEntity newTemplate) {
//        KpiTemplateDetailEntity clone = new KpiTemplateDetailEntity();
//        clone.setKpiName(source.getKpiName());
//        clone.setWeightPercent(source.getWeightPercent());
//        clone.setTargetValue(source.getTargetValue());
//        clone.setCategory(source.getCategory());
//        clone.setCategoryName(source.getCategoryName());
//        clone.setUnit(source.getUnit());
//        clone.setUnitName(source.getUnitName());
//        clone.setPriorityLevel(source.getPriorityLevel());
//        clone.setSortOrder(source.getSortOrder());
//        clone.setKpiDescription(source.getKpiDescription());
//        clone.setCalculationFormula(source.getCalculationFormula());
//        clone.setTemplate(newTemplate);
//        return clone;
//    }
//
//    // ==================== EPMS-4.06 to 4.13 Methods ====================
//    
//    public List<KpiTemplateDetailEntity> exportKpiTemplate(Long templateId) {
//        return detailService.getByTemplateId(templateId);
//    }
//    
//    public List<KpiTemplateEntity> getKpiHistory(Long templateId) {
//        KpiTemplateEntity template = templateService.getById(templateId);
//        if (template.getParentTemplate() == null) {
//            return templateService.getVersionHistory(templateId);
//        } else {
//            return templateService.getVersionHistory(template.getParentTemplate().getId());
//        }
//    }
//    
//    public String getSuggestedWeightRange(String priorityLevel) {
//        switch (priorityLevel.toUpperCase()) {
//            case "CRITICAL": return "20% to 35%";
//            case "HIGH": return "10% to 15%";
//            case "MEDIUM": return "10%";
//            case "LOWER": return "5%";
//            default: return "1% to 100%";
//        }
//    }
//    
//    public KpiSummaryDashboardDTO getEmployeeKpiSummary(Long employeeId, Long cycleId) {
//        KpiResultEntity result = resultService.getByEmployeeAndCycle(employeeId, cycleId);
//        
//        if (result == null) {
//            return KpiSummaryDashboardDTO.builder()
//                    .employeeId(employeeId)
//                    .totalScore(BigDecimal.ZERO)
//                    .performanceRating("No Data")
//                    .build();
//        }
//        
//        List<KpiResultDetailEntity> details = resultDetailService.getByResultId(result.getId());
//        
//        List<KpiSummaryDashboardDTO.KpiProgressDTO> progressList = details.stream()
//                .map(d -> {
//                    String kpiName = "KPI";
//                    BigDecimal targetValue = BigDecimal.ZERO;
//                    if (d.getCustomDetail() != null) {
//                        kpiName = d.getCustomDetail().getKpiName();
//                        targetValue = d.getCustomDetail().getTargetValue();
//                    } else if (d.getTemplateDetail() != null) {
//                        kpiName = d.getTemplateDetail().getKpiName();
//                        targetValue = d.getTemplateDetail().getTargetValue();
//                    }
//                    return KpiSummaryDashboardDTO.KpiProgressDTO.builder()
//                            .kpiName(kpiName)
//                            .targetValue(targetValue)
//                            .actualValue(d.getActualValue())
//                            .scorePercent(d.getScorePercent())
//                            .progressPercentage(d.getScorePercent() != null ? d.getScorePercent().intValue() : 0)
//                            .build();
//                })
//                .collect(Collectors.toList());
//        
//        String rating = getPerformanceRating(result.getTotalScore());
//        
//        return KpiSummaryDashboardDTO.builder()
//                .employeeId(employeeId)
//                .totalScore(result.getTotalScore())
//                .performanceRating(rating)
//                .kpiProgressList(progressList)
//                .build();
//    }
//    
//    private String getPerformanceRating(BigDecimal score) {
//        if (score == null) return "No Data";
//        int s = score.intValue();
//        if (s >= 90) return "Outstanding";
//        if (s >= 71) return "Good";
//        if (s >= 60) return "Meet Requirement";
//        if (s >= 40) return "Needs Improvement";
//        return "Unsatisfactory";
//    }
//    
//    public void validateKpiWeight(Long templateId) {
//        detailService.validateTotalWeight(templateId);
//    }
//    
//    public List<KpiResponseDTO> getTemplateLibrary() {
//        return templateService.getAllActiveTemplates().stream()
//                .map(t -> {
//                    int kpiCount = detailService.getByTemplateId(t.getId()).size();
//                    return KpiResponseDTO.builder()
//                            .id(t.getId())
//                            .name(t.getName())
//                            .version(t.getVersion())
//                            .totalKpis(kpiCount)
//                            .build();
//                })
//                .collect(Collectors.toList());
//    }
//    
//    public List<DepartmentKpiComparisonDTO> getDepartmentKpiComparison(Long cycleId) {
//        List<Object[]> results = resultService.getAverageScoresByDepartment(cycleId);
//        
//        return results.stream()
//                .map(r -> DepartmentKpiComparisonDTO.builder()
//                        .departmentId((Long) r[0])
//                        .averageKpiScore((BigDecimal) r[1])
//                        .build())
//                .collect(Collectors.toList());
//    }
//
//    public List<KpiAssignmentResponseDTO> getAssignmentsByEmployee(Long employeeId) {
//        List<KpiAssignmentEntity> assignments = assignmentService.getAllByEmployeeIdInherited(employeeId);
//        
//        return assignments.stream()
//                .map(a -> KpiAssignmentResponseDTO.builder()
//                        .id(a.getId())
//                        .assignmentType(a.getAssignmentType().toString())
//                        .templateId(a.getTemplate().getId())
//                        .templateName(a.getTemplate().getName())
//                        .templateVersion(a.getTemplateVersion())
//                        .positionId(a.getPosition() != null ? a.getPosition().getId() : null)
//                        .positionName(a.getPositionName())
//                        .departmentId(a.getDepartment() != null ? a.getDepartment().getId() : null)
//                        .departmentName(a.getDepartmentName())
//                        .employeeId(a.getEmployee() != null ? a.getEmployee().getId() : null)
//                        .employeeName(a.getEmployeeName())
//                        .createdAt(a.getCreatedAt())
//                        .build())
//                .collect(Collectors.toList());
//    }
//    
//    public KpiAssignmentResponseDTO getAssignmentByPosition(Long positionId) {
//        KpiAssignmentEntity assignment = assignmentService.getByPositionId(positionId);
//        if (assignment == null) {
//            return null;
//        }
//        
//        return KpiAssignmentResponseDTO.builder()
//                .id(assignment.getId())
//                .assignmentType(assignment.getAssignmentType().toString())
//                .templateId(assignment.getTemplate().getId())
//                .templateName(assignment.getTemplate().getName())
//                .templateVersion(assignment.getTemplateVersion())
//                .positionId(assignment.getPosition() != null ? assignment.getPosition().getId() : null)
//                .positionName(assignment.getPositionName())
//                .createdAt(assignment.getCreatedAt())
//                .build();
//    }
//    
//    public KpiAssignmentResponseDTO getAssignmentByDepartment(Long departmentId) {
//        KpiAssignmentEntity assignment = assignmentService.getByDepartmentId(departmentId);
//        if (assignment == null) {
//            return null;
//        }
//        
//        return KpiAssignmentResponseDTO.builder()
//                .id(assignment.getId())
//                .assignmentType(assignment.getAssignmentType().toString())
//                .templateId(assignment.getTemplate().getId())
//                .templateName(assignment.getTemplate().getName())
//                .templateVersion(assignment.getTemplateVersion())
//                .departmentId(assignment.getDepartment() != null ? assignment.getDepartment().getId() : null)
//                .departmentName(assignment.getDepartmentName())
//                .createdAt(assignment.getCreatedAt())
//                .build();
//    }
//    
//    public List<KpiCategoryEntity> getAllCategories() {
//        return categoryService.getAllCategories();
//    }
//    
//    public List<KpiUnitEntity> getAllUnits() {
//        return unitService.getAllUnits();
//    }
//    
//    public List<KpiAssignmentResponseDTO> getAllAssignments() {
//        List<KpiAssignmentEntity> assignments = assignmentService.getAllAssignments();
//        
//        Set<Long> assignmentIdsWithResults = new HashSet<>(kpiResultRepository.findAllAssignmentIdsWithResults());
//        
//        return assignments.stream()
//                .filter(a -> a.getTemplate() != null)
//                .map(a -> KpiAssignmentResponseDTO.builder()
//                        .id(a.getId())
//                        .assignmentType(a.getAssignmentType().toString())
//                        .templateId(a.getTemplate().getId())
//                        .templateName(a.getTemplate().getName())
//                        .templateVersion(a.getTemplateVersion())
//                        .positionId(a.getPosition() != null ? a.getPosition().getId() : null)
//                        .positionName(a.getPositionName())
//                        .departmentId(a.getDepartment() != null ? a.getDepartment().getId() : null)
//                        .departmentName(a.getDepartmentName())
//                        .employeeId(a.getEmployee() != null ? a.getEmployee().getId() : null)
//                        .employeeName(a.getEmployeeName())
//                        .employeeStaffNo(a.getEmployee() != null ? a.getEmployee().getStaffNo() : null)
//                        .createdAt(a.getCreatedAt())
//                        .isActive(a.getIsActive())
//                        .hasResult(assignmentIdsWithResults.contains(a.getId()))
//                        .build())
//                .collect(Collectors.toList());
//    }
//    
//    public List<KpiAssignmentResponseDTO> getAssignmentsByType(AssignmentType assignmentType) {
//        List<KpiAssignmentEntity> assignments = assignmentService.getByAssignmentType(assignmentType);
//        
//        return assignments.stream()
//                .filter(a -> a.getTemplate() != null)
//                .map(a -> KpiAssignmentResponseDTO.builder()
//                        .id(a.getId())
//                        .assignmentType(a.getAssignmentType().toString())
//                        .templateId(a.getTemplate().getId())
//                        .templateName(a.getTemplate().getName())
//                        .templateVersion(a.getTemplateVersion())
//                        .positionId(a.getPosition() != null ? a.getPosition().getId() : null)
//                        .positionName(a.getPositionName())
//                        .departmentId(a.getDepartment() != null ? a.getDepartment().getId() : null)
//                        .departmentName(a.getDepartmentName())
//                        .employeeId(a.getEmployee() != null ? a.getEmployee().getId() : null)
//                        .employeeName(a.getEmployeeName())
//                        .employeeStaffNo(a.getEmployee() != null ? a.getEmployee().getStaffNo() : null)
//                        .createdAt(a.getCreatedAt())
//                        .build())
//                .collect(Collectors.toList());
//    }
//    
//    public List<KpiAssignmentResponseDTO> searchAssignments(String keyword) {
//        List<KpiAssignmentEntity> assignments = assignmentService.searchAssignments(keyword);
//        
//        return assignments.stream()
//                .map(a -> KpiAssignmentResponseDTO.builder()
//                        .id(a.getId())
//                        .assignmentType(a.getAssignmentType().toString())
//                        .templateId(a.getTemplate().getId())
//                        .templateName(a.getTemplate().getName())
//                        .templateVersion(a.getTemplateVersion())
//                        .positionId(a.getPosition() != null ? a.getPosition().getId() : null)
//                        .positionName(a.getPositionName())
//                        .departmentId(a.getDepartment() != null ? a.getDepartment().getId() : null)
//                        .departmentName(a.getDepartmentName())
//                        .employeeId(a.getEmployee() != null ? a.getEmployee().getId() : null)
//                        .employeeName(a.getEmployeeName())
//                        .employeeStaffNo(a.getEmployee() != null ? a.getEmployee().getStaffNo() : null)
//                        .createdAt(a.getCreatedAt())
//                        .build())
//                .collect(Collectors.toList());
//    }
//    
//    @Transactional
//    public Map<String, Object> unassignTemplate(Long assignmentId) {
//        Map<String, Object> result = new HashMap<>();
//        
//        KpiAssignmentEntity assignment = assignmentService.getAssignmentById(assignmentId);
//        if (assignment == null) {
//            result.put("success", false);
//            result.put("message", "Assignment not found with id: " + assignmentId);
//            return result;
//        }
//        
//        String templateName = assignment.getTemplate().getName();
//        Integer templateVersion = assignment.getTemplateVersion();
//        
//        String assignedTo;
//        if (assignment.getPosition() != null) {
//            assignedTo = "Position: " + assignment.getPosition().getName();
//        } else if (assignment.getDepartment() != null) {
//            assignedTo = "Department: " + assignment.getDepartment().getName();
//        } else if (assignment.getEmployee() != null) {
//            assignedTo = "Employee: " + assignment.getEmployee().getStaffName();
//        } else {
//            assignedTo = "Unknown";
//        }
//        
//        boolean hasResults = resultService.existsByAssignmentId(assignmentId);
//        
//        if (hasResults) {
//            assignment.setIsActive(false);
//            assignment.setUpdatedAt(LocalDateTime.now());
//            kpiAssignmentRepository.save(assignment);
//            
//            templateService.decrementUsageCount(assignment.getTemplate().getId());
//            
//            auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "DEACTIVATE", 
//                "Deactivated assignment (has existing KPI results) for template: " + templateName);
//            
//            result.put("success", true);
//            result.put("deactivated", true);
//            result.put("message", "Cannot delete - KPI values already exist. Assignment has been deactivated instead.");
//            return result;
//        }
//        
//        templateService.decrementUsageCount(assignment.getTemplate().getId());
//        assignmentService.deleteAssignment(assignmentId);
//        
//        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "UNASSIGN", 
//            "Unassigned template: " + templateName + " (v" + templateVersion + ") from " + assignedTo);
//        
//        result.put("success", true);
//        result.put("deactivated", false);
//        //result.put("message", "Template unassigned successfully");
//        return result;
//    }
//    
//    public KpiAssignmentResponseDTO getAssignmentById(Long assignmentId) {
//        KpiAssignmentEntity assignment = assignmentService.getAssignmentById(assignmentId);
//        if (assignment == null) {
//            return null;
//        }
//        
//        return KpiAssignmentResponseDTO.builder()
//                .id(assignment.getId())
//                .assignmentType(assignment.getAssignmentType().toString())
//                .templateId(assignment.getTemplate().getId())
//                .templateName(assignment.getTemplate().getName())
//                .templateVersion(assignment.getTemplateVersion())
//                .positionId(assignment.getPosition() != null ? assignment.getPosition().getId() : null)
//                .positionName(assignment.getPositionName())
//                .departmentId(assignment.getDepartment() != null ? assignment.getDepartment().getId() : null)
//                .departmentName(assignment.getDepartmentName())
//                .employeeId(assignment.getEmployee() != null ? assignment.getEmployee().getId() : null)
//                .employeeName(assignment.getEmployeeName())
//                .employeeStaffNo(assignment.getEmployee() != null ? assignment.getEmployee().getStaffNo() : null)
//                .createdAt(assignment.getCreatedAt())
//                .build();
//    }
//    
//    @Transactional(readOnly = true)
//    public List<DepartmentDto> getAllDepartmentsForFilter() {
//        UserEntity currentUser = getCurrentUser();
//        boolean isAdminUser = isAdmin();
//        
//        List<DepartmentEntity> departments;
//        
//        if (isAdminUser || hasAnyPermission("KPI:VIEW_ALL_KPI")) {
//            departments = departmentRepository.findAll();
//        } else if (hasAnyPermission("KPI:VIEW_DEPARTMENT_KPI") && currentUser.getDepartment() != null) {
//            departments = List.of(currentUser.getDepartment());
//        } else {
//            if (currentUser.getDepartment() != null) {
//                departments = List.of(currentUser.getDepartment());
//            } else {
//                departments = new ArrayList<>();
//            }
//        }
//        
//        return departments.stream()
//            .map(d -> DepartmentDto.builder()
//                .id(d.getId())
//                .code(d.getCode())
//                .name(d.getName())
//                .isActive(d.getIsActive())
//                .build())
//            .collect(Collectors.toList());
//    }
//
//    @Transactional(readOnly = true)
//    public List<PositionDto> getPositionsByDepartment(Long departmentId) {
//        UserEntity currentUser = getCurrentUser();
//        boolean isAdminUser = isAdmin();
//        
//        if (!isAdminUser && !hasAnyPermission("KPI:VIEW_ALL_KPI")) {
//            if (hasAnyPermission("KPI:VIEW_DEPARTMENT_KPI")) {
//                if (currentUser.getDepartment() == null || 
//                    !currentUser.getDepartment().getId().equals(departmentId)) {
//                    throw new RuntimeException("You don't have permission to view positions in this department");
//                }
//            } else if (hasAnyPermission("KPI:VIEW_TEAM_KPI", "KPI:UPDATE_KPI_ACTUAL")) {
//                Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
//                if (subordinateIds.isEmpty()) {
//                    return new ArrayList<>();
//                }
//                List<PositionDto> accessiblePositions = positionRepository.findDistinctByEmployeeIds(subordinateIds).stream()
//                    .map(p -> PositionDto.builder()
//                        .id(p.getId())
//                        .name(p.getName())
//                        .levelCode(p.getLevelCode() != null ? p.getLevelCode().toString() : null)
//                        .description(p.getDescription())
//                        .isSystem(p.getIsSystem())
//                        .isActive(p.getIsActive())
//                        .build())
//                    .collect(Collectors.toList());
//                return accessiblePositions;
//            } else {
//                throw new RuntimeException("You don't have permission to view positions");
//            }
//        }
//        
//        List<PositionEntity> positions = positionRepository.findByDepartmentId(departmentId);
//        
//        return positions.stream()
//            .map(p -> PositionDto.builder()
//                .id(p.getId())
//                .name(p.getName())
//                .levelCode(p.getLevelCode() != null ? p.getLevelCode().toString() : null)
//                .description(p.getDescription())
//                .isSystem(p.getIsSystem())
//                .isActive(p.getIsActive())
//                .build())
//            .collect(Collectors.toList());
//    }
//
//    @Transactional(readOnly = true)
//    public List<EmployeeFilterDTO> getEmployeesByPosition(Long positionId) {
//        UserEntity currentUser = getCurrentUser();
//        boolean isAdminUser = isAdmin();
//        
//        List<UserEntity> employees = userRepository.findByPositionId(positionId);
//        
//        List<UserEntity> accessibleEmployees;
//        if (isAdminUser || hasAnyPermission("KPI:VIEW_ALL_KPI")) {
//            accessibleEmployees = employees;
//        } else if (hasAnyPermission("KPI:VIEW_DEPARTMENT_KPI")) {
//            if (currentUser.getDepartment() != null) {
//                accessibleEmployees = employees.stream()
//                    .filter(emp -> emp.getDepartment() != null && 
//                                  emp.getDepartment().getId().equals(currentUser.getDepartment().getId()))
//                    .collect(Collectors.toList());
//            } else {
//                accessibleEmployees = new ArrayList<>();
//            }
//        } else if (hasAnyPermission("KPI:VIEW_TEAM_KPI", "KPI:UPDATE_KPI_ACTUAL")) {
//            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
//            subordinateIds.add(currentUser.getId());
//            accessibleEmployees = employees.stream()
//                .filter(emp -> subordinateIds.contains(emp.getId()))
//                .collect(Collectors.toList());
//        } else {
//            accessibleEmployees = new ArrayList<>();
//        }
//        
//        return accessibleEmployees.stream()
//            .map(this::convertToEmployeeFilterDTO)
//            .collect(Collectors.toList());
//    }
//
//    
//    
//    
//    
//    // ==================== GET ACTIVE ASSIGNMENT FOR EMPLOYEE IN CYCLE ====================
//    
//    private KpiAssignmentEntity getActiveAssignmentForEmployeeInCycle(UserEntity employee, Long cycleId) {
//        if (employee == null || cycleId == null) {
//            return null;
//        }
//        
//        Optional<KpiAssignmentEntity> individual = kpiAssignmentRepository
//            .findActiveByEmployeeIdAndCycleId(employee.getId(), cycleId);
//        
//        if (individual.isPresent()) {
//            return individual.get();
//        }
//        
//        if (employee.getPosition() != null) {
//            Optional<KpiAssignmentEntity> position = kpiAssignmentRepository
//                .findActiveByPositionIdAndCycleId(employee.getPosition().getId(), cycleId);
//            if (position.isPresent()) {
//                return position.get();
//            }
//        }
//        
//        return null;
//    }
//
//    // ==================== GET CLEAN NAMES ====================
//    
//    private String getCleanDepartmentName(UserEntity employee) {
//        if (employee == null || employee.getDepartment() == null) return null;
//        String name = employee.getDepartment().getName();
//        return name != null ? name.replaceAll("^\\d+-\\s*", "") : null;
//    }
//    
//    private String getCleanPositionName(UserEntity employee) {
//        if (employee == null || employee.getPosition() == null) return null;
//        String name = employee.getPosition().getName();
//        return name != null ? name.replaceAll("^\\d+-\\s*", "") : null;
//    }
//    
//    
//    
//    
//    
//    
//    // ==================== CREATE KPI TEMPLATE ====================
//
////    @Transactional
////    public KpiResponseDTO createKpiTemplate(KpiTemplateRequestDTO request) {
////        boolean templateExists = kpiTemplateRepository.existsByName(request.getName());
////        if (templateExists) {
////            throw new RuntimeException("Template name '" + request.getName() + "' already exists. Please use a different name.");
////        }
////        
////        BigDecimal totalWeight = request.getKpiDetails().stream()
////                .map(KpiDetailDTO::getWeightPercent)
////                .reduce(BigDecimal.ZERO, BigDecimal::add);
////        
////        if (totalWeight.compareTo(new BigDecimal("100")) != 0) {
////            throw new RuntimeException("Total weight must be exactly 100%. Current: " + totalWeight);
////        }
////        
////        long uniqueKpiCount = request.getKpiDetails().stream()
////                .map(KpiDetailDTO::getKpiName)
////                .distinct()
////                .count();
////        
////        if (uniqueKpiCount != request.getKpiDetails().size()) {
////            throw new RuntimeException("Duplicate KPI names found in the template");
////        }
////        
////        KpiTemplateEntity template = modelMapper.map(request, KpiTemplateEntity.class);
////        
////        UserEntity admin = userRepository.findById(request.getCreatedByAdminId())
////                .orElseThrow(() -> new RuntimeException("Admin not found"));
////        template.setCreatedByAdmin(admin);
////        template.setVersion(1);
////        template.setStatus(TemplateStatus.ACTIVE);
////        template.setIsLatest(true);
////        
////        KpiTemplateEntity savedTemplate = templateService.save(template);
////        
////        List<KpiTemplateDetailEntity> details = request.getKpiDetails().stream()
////                .map(dto -> {
////                    KpiTemplateDetailEntity detail = modelMapper.map(dto, KpiTemplateDetailEntity.class);
////                    
////                    KpiCategoryEntity category = categoryService.getCategoryByName(dto.getCategoryName());
////                    detail.setCategory(category);
////                    detail.setCategoryName(category.getName());
////                    
////                    KpiUnitEntity unit = unitService.getUnitByName(dto.getUnitName());
////                    detail.setUnit(unit);
////                    detail.setUnitName(unit.getName());
////                    
////                    if (dto.getPriorityLevel() != null) {
////                        try {
////                            detail.setPriorityLevel(PriorityLevel.valueOf(dto.getPriorityLevel()));
////                        } catch (IllegalArgumentException e) {
////                            throw new RuntimeException("Invalid priority level: " + dto.getPriorityLevel());
////                        }
////                    }
////                    
////                    detail.setTemplate(savedTemplate);
////                    return detail;
////                }).collect(Collectors.toList());
////        
////        detailService.saveAll(details);
////        
////        if (request.getPositionId() != null) {
////            assignTemplateToPosition(savedTemplate.getId(), request.getPositionId());
////        }
////        if (request.getDepartmentId() != null) {
////            assignTemplateToDepartment(savedTemplate.getId(), request.getDepartmentId());
////        }
////        
////        auditLogService.logSuccess(admin, "KPI_TEMPLATE", "CREATE", 
////            "Created KPI template: " + savedTemplate.getName() + " (v" + savedTemplate.getVersion() + ")");
////        
////        return KpiResponseDTO.builder()
////                .id(savedTemplate.getId())
////                .name(savedTemplate.getName())
////                .version(savedTemplate.getVersion())
////                .status(savedTemplate.getStatus().toString())
////                .isLatest(savedTemplate.getIsLatest())
////                .createdByAdminName(admin.getStaffName())
////                .createdAt(savedTemplate.getCreatedAt())
////                .totalKpis(details.size())
////                .totalWeight(totalWeight)
////                .build();
////    }
//    
//    @Transactional
//    public KpiResponseDTO createKpiTemplate(KpiTemplateRequestDTO request) {
//        boolean templateExists = kpiTemplateRepository.existsByName(request.getName());
//        if (templateExists) {
//            throw new RuntimeException("Template name '" + request.getName() + "' already exists. Please use a different name.");
//        }
//        
//        BigDecimal totalWeight = request.getKpiDetails().stream()
//                .map(KpiDetailDTO::getWeightPercent)
//                .reduce(BigDecimal.ZERO, BigDecimal::add);
//        
//        if (totalWeight.compareTo(new BigDecimal("100")) != 0) {
//            throw new RuntimeException("Total weight must be exactly 100%. Current: " + totalWeight);
//        }
//        
//        long uniqueKpiCount = request.getKpiDetails().stream()
//                .map(KpiDetailDTO::getKpiName)
//                .distinct()
//                .count();
//        
//        if (uniqueKpiCount != request.getKpiDetails().size()) {
//            throw new RuntimeException("Duplicate KPI names found in the template");
//        }
//        
//        // ✅ Create template WITHOUT ModelMapper to be safe
//        KpiTemplateEntity template = new KpiTemplateEntity();
//        template.setName(request.getName());
//        
//        UserEntity admin = userRepository.findById(request.getCreatedByAdminId())
//                .orElseThrow(() -> new RuntimeException("Admin not found"));
//        template.setCreatedByAdmin(admin);
//        template.setVersion(1);
//        template.setStatus(TemplateStatus.ACTIVE);
//        template.setIsLatest(true);
//        
//        // ✅ Save template first
//        KpiTemplateEntity savedTemplate = templateService.save(template);
//        
//        // ✅ CRITICAL: Force flush to ensure ID is generated
//        kpiTemplateRepository.flush();
//        
//        log.info("Template saved with ID: {}", savedTemplate.getId());
//        
//        // ✅ Create details MANUALLY (don't use ModelMapper)
//        List<KpiTemplateDetailEntity> details = new ArrayList<>();
//        for (KpiDetailDTO dto : request.getKpiDetails()) {
//            KpiTemplateDetailEntity detail = new KpiTemplateDetailEntity();
//            detail.setKpiName(dto.getKpiName());
//            detail.setWeightPercent(dto.getWeightPercent());
//            detail.setTargetValue(dto.getTargetValue());
//            detail.setSortOrder(dto.getSortOrder());
//            detail.setKpiDescription(dto.getKpiDescription());
//            
//            // Set category
//            KpiCategoryEntity category = categoryService.getCategoryByName(dto.getCategoryName());
//            detail.setCategory(category);
//            detail.setCategoryName(category.getName());
//            
//            // Set unit
//            KpiUnitEntity unit = unitService.getUnitByName(dto.getUnitName());
//            detail.setUnit(unit);
//            detail.setUnitName(unit.getName());
//            
//            // Set priority level
//            if (dto.getPriorityLevel() != null) {
//                try {
//                    detail.setPriorityLevel(PriorityLevel.valueOf(dto.getPriorityLevel()));
//                } catch (IllegalArgumentException e) {
//                    throw new RuntimeException("Invalid priority level: " + dto.getPriorityLevel());
//                }
//            }
//            
//            // ✅ Set the template (THIS IS THE KEY!)
//            detail.setTemplate(savedTemplate);
//            
//            // ✅ Verify the template reference is set
//            if (detail.getTemplate() == null) {
//                throw new RuntimeException("Template reference is null for detail: " + dto.getKpiName());
//            }
//            if (detail.getTemplate().getId() == null) {
//                throw new RuntimeException("Template ID is null for detail: " + dto.getKpiName());
//            }
//            
//            log.info("Detail '{}' has template ID: {}", dto.getKpiName(), detail.getTemplate().getId());
//            details.add(detail);
//        }
//        
//        // ✅ Save all details
//        detailService.saveAll(details);
//        
//        // Optional assignments
//        if (request.getPositionId() != null) {
//            assignTemplateToPosition(savedTemplate.getId(), request.getPositionId());
//        }
//        if (request.getDepartmentId() != null) {
//            assignTemplateToDepartment(savedTemplate.getId(), request.getDepartmentId());
//        }
//        
//        auditLogService.logSuccess(admin, "KPI_TEMPLATE", "CREATE", 
//            "Created KPI template: " + savedTemplate.getName() + " (v" + savedTemplate.getVersion() + ")");
//        
//        return KpiResponseDTO.builder()
//                .id(savedTemplate.getId())
//                .name(savedTemplate.getName())
//                .version(savedTemplate.getVersion())
//                .status(savedTemplate.getStatus().toString())
//                .isLatest(savedTemplate.getIsLatest())
//                .createdByAdminName(admin.getStaffName())
//                .createdAt(savedTemplate.getCreatedAt())
//                .totalKpis(details.size())
//                .totalWeight(totalWeight)
//                .build();
//    }
//
//    @Transactional
//    public KpiResponseDTO updateKpiTemplate(Long templateId, KpiTemplateRequestDTO request) {
//        KpiTemplateEntity template = templateService.getById(templateId);
//        
//        KpiTemplateEntity newVersion = templateService.createNewVersion(templateId);
//        newVersion.setName(request.getName());
//        templateService.save(newVersion);
//        
//        detailService.deleteByTemplateId(newVersion.getId());
//        List<KpiTemplateDetailEntity> details = request.getKpiDetails().stream()
//                .map(dto -> {
//                    KpiTemplateDetailEntity detail = new KpiTemplateDetailEntity();
//                    detail.setKpiName(dto.getKpiName());
//                    detail.setWeightPercent(dto.getWeightPercent());
//                    detail.setTargetValue(dto.getTargetValue());
//                    detail.setCategory(categoryService.getCategoryByName(dto.getCategoryName()));
//                    detail.setUnit(unitService.getUnitByName(dto.getUnitName()));
//                    detail.setTemplate(newVersion);
//                    return detail;
//                }).collect(Collectors.toList());
//        
//        detailService.saveAll(details);
//        
//        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "CREATE_NEW_VERSION", 
//            "Created new version v" + newVersion.getVersion() + " from template: " + template.getName());
//        
//        return KpiResponseDTO.builder()
//                .id(newVersion.getId())
//                .name(newVersion.getName())
//                .version(newVersion.getVersion())
//                .status(newVersion.getStatus().toString())
//                .isLatest(newVersion.getIsLatest())
//                .createdByAdminName(newVersion.getCreatedByAdmin() != null ? 
//                        newVersion.getCreatedByAdmin().getStaffName() : null)
//                .createdAt(newVersion.getCreatedAt())
//                .totalKpis(details.size())
//                //.message("New version created successfully")
//                .build();
//    }
//    
//    @Transactional
//    public KpiResponseDTO updateCurrentVersion(Long templateId, KpiTemplateRequestDTO request) {
//        KpiTemplateEntity template = templateService.getById(templateId);
//        
//        boolean hasResults = resultDetailService.existsByTemplateId(templateId);
//        
//        if (hasResults) {
//            throw new RuntimeException(
//                "Cannot edit '" + template.getName() + "' - KPI values already exist.\n" +
//                "Use 'Create New Version' to make changes."
//            );
//        }
//        
//        else if (isTemplateLocked(templateId)) {
//            throw new RuntimeException("Cannot edit template because it is used in an active appraisal cycle");
//        }
//        
//        template.setName(request.getName());
//        templateService.save(template);
//        
//        detailService.deleteByTemplateId(templateId);
//        List<KpiTemplateDetailEntity> details = createDetailsFromRequest(request.getKpiDetails(), template);
//        detailService.saveAll(details);
//        
//        BigDecimal totalWeight = details.stream()
//                .map(KpiTemplateDetailEntity::getWeightPercent)
//                .filter(w -> w != null)
//                .reduce(BigDecimal.ZERO, BigDecimal::add);
//        
//        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "UPDATE_CURRENT", 
//            "Updated current version of template: " + template.getName() + " (v" + template.getVersion() + ")");
//        
//        return KpiResponseDTO.builder()
//                .id(template.getId())
//                .name(template.getName())
//                .version(template.getVersion())
//                .status(template.getStatus().toString())
//                .isLatest(template.getIsLatest())
//                .createdByAdminName(template.getCreatedByAdmin() != null ? 
//                        template.getCreatedByAdmin().getStaffName() : null)
//                .createdAt(template.getCreatedAt())
//                .totalKpis(details.size())
//                .totalWeight(totalWeight)
//                .hasResults(hasResults)
//                //.message("Template updated successfully (version unchanged)")
//                .build();
//    }
//
//    // ==================== GET TEAM MEMBERS ====================
//
//    @Transactional(readOnly = true)
//    public List<EmployeeFilterDTO> getTeamMembersForAssignment() {
//        UserEntity currentUser = getCurrentUser();
//        
//        if (currentUser == null) {
//            log.error("No current user found");
//            return new ArrayList<>();
//        }
//        
//        log.info("Fetching assignment list for User: {} (ID: {})", currentUser.getStaffName(), currentUser.getId());
//        
//        boolean isAdminUser = isAdmin();
//        boolean isTeamManager = hasPermission("KPI:ASSIGN_TEAM_KPI");
//        
//        List<UserEntity> finalEmployees;
//        
//        if (isAdminUser) {
//            finalEmployees = userRepository.findAllEmployeesWithPositionAndDepartment();
//        } 
//        else if (isTeamManager) {
//            List<UserEntity> teamMembers = reportingLineRepository.findSubordinatesByManagerId(currentUser.getId());
//            finalEmployees = (teamMembers != null && !teamMembers.isEmpty()) ? teamMembers : Collections.emptyList();
//        } 
//        else {
//            finalEmployees = Collections.emptyList();
//        }
//        
//        return finalEmployees.stream()
//                .filter(e -> e.getIsActive() != null && e.getIsActive())
//                .map(this::convertToEmployeeFilterDTO)
//                .collect(Collectors.toList());
//    }
//
//    private EmployeeFilterDTO convertToEmployeeFilterDTO(UserEntity e) {
//        return EmployeeFilterDTO.builder()
//                .id(e.getId())
//                .staffNo(e.getStaffNo())
//                .staffName(e.getStaffName())
//                .email(e.getEmail())
//                .positionId(e.getPosition() != null ? e.getPosition().getId() : null)
//                .positionName(e.getPosition() != null ? e.getPosition().getName() : null)
//                .departmentId(e.getDepartment() != null ? e.getDepartment().getId() : null)
//                .departmentName(e.getDepartment() != null ? e.getDepartment().getName() : null)
//                .isActive(e.getIsActive())
//                .build();
//    }
//
//    // ==================== ASSIGN TEMPLATE ====================
//
//    @Transactional
//    public KpiAssignmentResponseDTO assignTemplate(KpiAssignmentRequestDTO request) {
//        KpiTemplateEntity template = templateService.getById(request.getTemplateId());
//        
//        KpiAssignmentEntity assignment = new KpiAssignmentEntity();
//        assignment.setAssignmentType(AssignmentType.valueOf(request.getAssignmentType()));
//        assignment.setTemplate(template);
//        assignment.setTemplateVersion(template.getVersion());
//        
//        switch (assignment.getAssignmentType()) {
//            case POSITION:
//                PositionEntity position = positionRepository.findById(request.getPositionId())
//                        .orElseThrow(() -> new RuntimeException("Position not found with id: " + request.getPositionId()));
//                assignment.setPosition(position);
//                assignment.setPositionName(position.getName());
//                break;
//                
//            case DEPARTMENT:
//                DepartmentEntity department = departmentRepository.findById(request.getDepartmentId())
//                        .orElseThrow(() -> new RuntimeException("Department not found with id: " + request.getDepartmentId()));
//                assignment.setDepartment(department);
//                assignment.setDepartmentName(department.getName());
//                break;
//                
//            case INDIVIDUAL:
//                UserEntity employee = userRepository.findById(request.getEmployeeId())
//                        .orElseThrow(() -> new RuntimeException("Employee not found with id: " + request.getEmployeeId()));
//                assignment.setEmployee(employee);
//                assignment.setEmployeeName(employee.getStaffName());
//                break;
//                
//            default:
//                throw new RuntimeException("Unknown assignment type: " + request.getAssignmentType());
//        }
//        
//        KpiAssignmentEntity saved = assignmentService.createAssignment(assignment);
//        templateService.incrementUsageCount(template.getId());
//        
//        AppraisalCycleEntity currentCycle = cycleService.getCurrentActiveCycleOrNull();
//        Long assignedCycleId = null;
//        String assignedCycleName = null;
//        
//        if (currentCycle != null) {
//            try {
//                cycleService.assignTemplateToCycleIfNotExists(currentCycle.getId(), template.getId(), getCurrentUser());
//                assignedCycleId = currentCycle.getId();
//                assignedCycleName = currentCycle.getName();
//                log.info("Assigned template {} to current active cycle: {}", 
//                         template.getName(), currentCycle.getName());
//            } catch (Exception e) {
//                log.info("Template {} already assigned to cycle: {}", template.getName(), currentCycle.getName());
//                assignedCycleId = currentCycle.getId();
//                assignedCycleName = currentCycle.getName();
//            }
//        } else {
//            log.warn("No active cycle found for auto-assignment of template: {}", template.getName());
//        }
//        
//        String assignedTo = request.getAssignmentType() + " ID: " + 
//            (request.getPositionId() != null ? request.getPositionId() : 
//             request.getDepartmentId() != null ? request.getDepartmentId() : 
//             request.getEmployeeId());
//        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "ASSIGN", 
//            "Assigned template: " + template.getName() + " (v" + template.getVersion() + ") to " + assignedTo);
//        
//        return KpiAssignmentResponseDTO.builder()
//                .id(saved.getId())
//                .assignmentType(saved.getAssignmentType().toString())
//                .templateId(template.getId())
//                .templateName(template.getName())
//                .templateVersion(template.getVersion())
//                .positionId(saved.getPosition() != null ? saved.getPosition().getId() : null)
//                .positionName(saved.getPositionName())
//                .departmentId(saved.getDepartment() != null ? saved.getDepartment().getId() : null)
//                .departmentName(saved.getDepartmentName())
//                .employeeId(saved.getEmployee() != null ? saved.getEmployee().getId() : null)
//                .employeeName(saved.getEmployeeName())
//                .createdAt(saved.getCreatedAt())
//                .isActive(saved.getIsActive() != null ? saved.getIsActive() : true)
//                .cycleId(assignedCycleId)
//                .cycleName(assignedCycleName)
//                .hasCustomDetails(false)
//                .customKpiCount(0)
//                .build();
//    }
//
//    // ==================== GET TEMPLATES BY DEPARTMENT ====================
//    @Transactional(readOnly = true)
//    public List<DepartmentTemplateGroupDTO> getTemplatesByDepartment(Long departmentId, Long cycleId) {
//        // ... permission check ...
//        
//        List<DepartmentTemplateGroupDTO> result = new ArrayList<>();
//        
//        // Get ALL department results (one per assignment/template)
//        List<KpiResultEntity> departmentResults = kpiResultRepository
//                .findAllByDepartmentIdAndCycleId(departmentId, cycleId);
//        
//        // Track which assignments already have results
//        Set<Long> assignmentIdsWithResults = departmentResults.stream()
//                .map(r -> r.getAssignment().getId())
//                .collect(Collectors.toSet());
//        
//        // Add existing results
//        for (KpiResultEntity resultEntity : departmentResults) {
//            result.add(convertToDepartmentDTO(resultEntity));
//        }
//        
//        // Get active department assignments
//        List<KpiAssignmentEntity> activeAssignments = getActiveDepartmentAssignments(departmentId, cycleId);
//        
//        // Add placeholders for assignments without results
//        activeAssignments.stream()
//                .filter(assignment -> !assignmentIdsWithResults.contains(assignment.getId()))
//                .map(this::createDepartmentPlaceholderDTO)
//                .forEach(result::add);
//        
//        return result;
//    }
////    @Transactional(readOnly = true)
////    public List<DepartmentTemplateGroupDTO> getTemplatesByDepartment(Long departmentId, Long cycleId) {
////        log.info("Getting templates for department: {}, cycle: {}", departmentId, cycleId);
////        
////        UserEntity currentUser = getCurrentUser();
////        boolean isAdminUser = isAdmin();
////        
////        if (!isAdminUser) {
////            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
////            List<Long> allowedDeptIds = new ArrayList<>();
////            for (Long subId : subordinateIds) {
////                Optional<UserEntity> subordinate = userRepository.findById(subId);
////                if (subordinate.isPresent() && subordinate.get().getDepartment() != null) {
////                    allowedDeptIds.add(subordinate.get().getDepartment().getId());
////                }
////            }
////            allowedDeptIds = allowedDeptIds.stream().distinct().collect(Collectors.toList());
////            
////            if (!allowedDeptIds.contains(departmentId)) {
////                throw new RuntimeException("You don't have permission to view this department");
////            }
////        }
////        
////        DepartmentEntity department = departmentRepository.findById(departmentId)
////                .orElseThrow(() -> new RuntimeException("Department not found with id: " + departmentId));
////        
////        AppraisalCycleEntity cycle = cycleService.getCycleById(cycleId);
////        
////        KpiAssignmentEntity activeAssignment = assignmentService.getActiveAssignmentForDepartment(departmentId, cycleId);
////        if (activeAssignment == null) {
////            log.warn("No active assignment found for department ID: {}", departmentId);
////            return new ArrayList<>();
////        }
////        
////        KpiTemplateEntity template = activeAssignment.getTemplate();
////        List<UserEntity> employees = userRepository.findByDepartmentId(departmentId);
////        log.info("Found {} employees in department: {}", employees.size(), department.getName());
////        
////        String sql = "SELECT * FROM kpi_template_detail WHERE template_id = ? ORDER BY sort_order ASC";
////        Query nativeQuery = entityManager.createNativeQuery(sql, KpiTemplateDetailEntity.class);
////        nativeQuery.setParameter(1, template.getId());
////        
////        @SuppressWarnings("unchecked")
////        List<KpiTemplateDetailEntity> templateDetails = nativeQuery.getResultList();
////        
////        if (templateDetails == null || templateDetails.isEmpty()) {
////            log.error("Template {} has NO KPI details!", template.getName());
////            return new ArrayList<>();
////        }
////        
////        List<EmployeeKpiDTO> kpiDetails = new ArrayList<>();
////        
////        for (KpiTemplateDetailEntity detail : templateDetails) {
////            BigDecimal avgActualValue = BigDecimal.ZERO;
////            BigDecimal totalActual = BigDecimal.ZERO;
////            int count = 0;
////            
////            for (UserEntity employee : employees) {
////                KpiResultEntity result = resultService.getByEmployeeAndCycleAndTemplate(
////                    employee.getId(), cycleId, template.getId());
////                
////                if (result != null) {
////                    KpiResultDetailEntity resultDetail = resultDetailService.getByResultIdAndTemplateDetailId(
////                        result.getId(), detail.getId());
////                    
////                    if (resultDetail != null && resultDetail.getActualValue() != null) {
////                        totalActual = totalActual.add(resultDetail.getActualValue());
////                        count++;
////                    }
////                }
////            }
////            
////            if (count > 0) {
////                avgActualValue = totalActual.divide(new BigDecimal(count), 2, java.math.RoundingMode.HALF_UP);
////            }
////            
////            String categoryName = "";
////            if (detail.getCategory() != null) {
////                categoryName = detail.getCategory().getName();
////            } else if (detail.getCategoryName() != null && !detail.getCategoryName().isEmpty()) {
////                categoryName = detail.getCategoryName();
////            }
////            
////            String unitName = "";
////            if (detail.getUnit() != null) {
////                unitName = detail.getUnit().getName();
////            } else if (detail.getUnitName() != null && !detail.getUnitName().isEmpty()) {
////                unitName = detail.getUnitName();
////            }
////            
////            BigDecimal targetValue = detail.getTargetValue();
////            BigDecimal scorePercent = BigDecimal.ZERO;
////            if (targetValue != null && targetValue.compareTo(BigDecimal.ZERO) > 0) {
////                scorePercent = avgActualValue.multiply(new BigDecimal("100"))
////                    .divide(targetValue, 2, java.math.RoundingMode.HALF_UP);
////                if (scorePercent.compareTo(new BigDecimal("100")) > 0) {
////                    scorePercent = new BigDecimal("100");
////                }
////            }
////            
////            BigDecimal weightedScore = scorePercent.multiply(detail.getWeightPercent())
////                .divide(new BigDecimal("100"), 2, java.math.RoundingMode.HALF_UP);
////            
////            EmployeeKpiDTO kpiDTO = EmployeeKpiDTO.builder()
////                    .detailId(detail.getId())
////                    .kpiName(detail.getKpiName())
////                    .categoryName(categoryName)
////                    .targetValue(targetValue)
////                    .unitName(unitName)
////                    .weightPercent(detail.getWeightPercent())
////                    .actualValue(avgActualValue)
////                    .scorePercent(scorePercent)
////                    .weightedScore(weightedScore)
////                    .build();
////            kpiDetails.add(kpiDTO);
////        }
////        
////        DepartmentTemplateGroupDTO group = new DepartmentTemplateGroupDTO();
////        group.setTemplateId(template.getId());
////        group.setTemplateName(template.getName());
////        group.setTemplateVersion(template.getVersion());
////        group.setEffectiveStartDate(template.getEffectiveStartDate());
////        group.setEffectiveEndDate(template.getEffectiveEndDate());
////        group.setIsEditable(true);
////        group.setKpis(kpiDetails);
////        
////        List<DepartmentTemplateGroupDTO> result = new ArrayList<>();
////        result.add(group);
////        
////        return result;
////    }
//    
////    @Transactional(readOnly = true)
////    public List<DepartmentTemplateGroupDTO> getTemplatesByDepartment(Long departmentId, Long cycleId) {
////        log.info("Getting templates for department: {}, cycle: {}", departmentId, cycleId);
////        
////        UserEntity currentUser = getCurrentUser();
////        boolean isAdminUser = isAdmin();
////        
////        if (!isAdminUser) {
////            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
////            List<Long> allowedDeptIds = new ArrayList<>();
////            for (Long subId : subordinateIds) {
////                Optional<UserEntity> subordinate = userRepository.findById(subId);
////                if (subordinate.isPresent() && subordinate.get().getDepartment() != null) {
////                    allowedDeptIds.add(subordinate.get().getDepartment().getId());
////                }
////            }
////            allowedDeptIds = allowedDeptIds.stream().distinct().collect(Collectors.toList());
////            
////            if (!allowedDeptIds.contains(departmentId)) {
////                throw new RuntimeException("You don't have permission to view this department");
////            }
////        }
////        
////        DepartmentEntity department = departmentRepository.findById(departmentId)
////                .orElseThrow(() -> new RuntimeException("Department not found with id: " + departmentId));
////        
////        AppraisalCycleEntity cycle = cycleService.getCycleById(cycleId);
////        
////        KpiAssignmentEntity activeAssignment = assignmentService.getActiveAssignmentForDepartment(departmentId, cycleId);
////        if (activeAssignment == null) {
////            log.warn("No active assignment found for department ID: {}", departmentId);
////            return new ArrayList<>();
////        }
////        
////        KpiTemplateEntity template = activeAssignment.getTemplate();
////        List<UserEntity> employees = userRepository.findByDepartmentId(departmentId);
////        log.info("Found {} employees in department: {}", employees.size(), department.getName());
////        
////        // ✅ CHECK IF CUSTOM DETAILS EXIST FOR THIS ASSIGNMENT
////        List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(activeAssignment.getId());
////        boolean hasCustomDetails = customDetails != null && !customDetails.isEmpty();
////        
////        List<EmployeeKpiDTO> kpiDetails = new ArrayList<>();
////        
////        if (hasCustomDetails) {
////            // ✅ USE CUSTOM DETAILS DIRECTLY - they contain all KPI information
////            log.info("Department assignment has {} custom details (using them directly)", customDetails.size());
////            
////            // Get department result if exists
////            KpiResultEntity departmentResult = resultService.getByDepartmentAndCycle(departmentId, cycleId);
////            
////            for (KpiCustomDetailEntity customDetail : customDetails) {
////                BigDecimal actualValue = BigDecimal.ZERO;
////                
////                // Find the actual value from department result if exists
////                if (departmentResult != null && departmentResult.getResultDetails() != null) {
////                    KpiResultDetailEntity resultDetail = departmentResult.getResultDetails().stream()
////                            .filter(rd -> rd.getCustomDetail() != null && rd.getCustomDetail().getId().equals(customDetail.getId()))
////                            .findFirst()
////                            .orElse(null);
////                    
////                    if (resultDetail != null && resultDetail.getActualValue() != null) {
////                        actualValue = resultDetail.getActualValue();
////                    }
////                }
////                
////                // If no department result, try to aggregate from employees (fallback)
////                if (departmentResult == null) {
////                    BigDecimal totalActual = BigDecimal.ZERO;
////                    int count = 0;
////                    
////                    for (UserEntity employee : employees) {
////                        KpiResultEntity result = resultService.getByEmployeeAndCycleAndTemplate(
////                            employee.getId(), cycleId, template.getId());
////                        
////                        if (result != null && result.getResultDetails() != null) {
////                            KpiResultDetailEntity resultDetail = result.getResultDetails().stream()
////                                    .filter(rd -> rd.getCustomDetail() != null && rd.getCustomDetail().getId().equals(customDetail.getId()))
////                                    .findFirst()
////                                    .orElse(null);
////                            
////                            if (resultDetail != null && resultDetail.getActualValue() != null) {
////                                totalActual = totalActual.add(resultDetail.getActualValue());
////                                count++;
////                            }
////                        }
////                    }
////                    
////                    if (count > 0) {
////                        actualValue = totalActual.divide(new BigDecimal(count), 2, RoundingMode.HALF_UP);
////                    }
////                }
////                
////                String categoryName = customDetail.getCategory() != null ? customDetail.getCategory() : "";
////                String unitName = customDetail.getUnit() != null ? customDetail.getUnit() : "";
////                
////                BigDecimal targetValue = customDetail.getTargetValue();
////                BigDecimal weightPercent = customDetail.getWeightPercent();
////                BigDecimal scorePercent = BigDecimal.ZERO;
////                BigDecimal weightedScore = BigDecimal.ZERO;
////                
////                if (targetValue != null && targetValue.compareTo(BigDecimal.ZERO) > 0) {
////                    scorePercent = actualValue.multiply(new BigDecimal("100"))
////                        .divide(targetValue, 2, RoundingMode.HALF_UP);
////                    if (scorePercent.compareTo(new BigDecimal("100")) > 0) {
////                        scorePercent = new BigDecimal("100");
////                    }
////                    if (weightPercent != null) {
////                        weightedScore = scorePercent.multiply(weightPercent)
////                            .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
////                    }
////                }
////                
////                EmployeeKpiDTO kpiDTO = EmployeeKpiDTO.builder()
////                        .detailId(customDetail.getId())
////                        .kpiName(customDetail.getKpiName())
////                        .categoryName(categoryName)
////                        .targetValue(targetValue)
////                        .unitName(unitName)
////                        .weightPercent(weightPercent)
////                        .actualValue(actualValue)
////                        .scorePercent(scorePercent)
////                        .weightedScore(weightedScore)
////                        .isCustom(true)
////                        .build();
////                kpiDetails.add(kpiDTO);
////            }
////        } else {
////            // ✅ USE TEMPLATE DETAILS (no custom modifications)
////            log.info("Department using template details directly");
////            
////            String sql = "SELECT * FROM kpi_template_detail WHERE template_id = ? ORDER BY sort_order ASC";
////            Query nativeQuery = entityManager.createNativeQuery(sql, KpiTemplateDetailEntity.class);
////            nativeQuery.setParameter(1, template.getId());
////            
////            @SuppressWarnings("unchecked")
////            List<KpiTemplateDetailEntity> templateDetails = nativeQuery.getResultList();
////            
////            if (templateDetails == null || templateDetails.isEmpty()) {
////                log.error("Template {} has NO KPI details!", template.getName());
////                return new ArrayList<>();
////            }
////            
////            // Get department result if exists
////            KpiResultEntity departmentResult = resultService.getByDepartmentAndCycle(departmentId, cycleId);
////            
////            for (KpiTemplateDetailEntity detail : templateDetails) {
////                BigDecimal actualValue = BigDecimal.ZERO;
////                
////                // Find the actual value from department result if exists
////                if (departmentResult != null && departmentResult.getResultDetails() != null) {
////                    KpiResultDetailEntity resultDetail = departmentResult.getResultDetails().stream()
////                            .filter(rd -> rd.getTemplateDetail() != null && rd.getTemplateDetail().getId().equals(detail.getId()))
////                            .findFirst()
////                            .orElse(null);
////                    
////                    if (resultDetail != null && resultDetail.getActualValue() != null) {
////                        actualValue = resultDetail.getActualValue();
////                    }
////                }
////                
////                // If no department result, aggregate from employees
////                if (departmentResult == null) {
////                    BigDecimal totalActual = BigDecimal.ZERO;
////                    int count = 0;
////                    
////                    for (UserEntity employee : employees) {
////                        KpiResultEntity result = resultService.getByEmployeeAndCycleAndTemplate(
////                            employee.getId(), cycleId, template.getId());
////                        
////                        if (result != null && result.getResultDetails() != null) {
////                            KpiResultDetailEntity resultDetail = result.getResultDetails().stream()
////                                    .filter(rd -> rd.getTemplateDetail() != null && rd.getTemplateDetail().getId().equals(detail.getId()))
////                                    .findFirst()
////                                    .orElse(null);
////                            
////                            if (resultDetail != null && resultDetail.getActualValue() != null) {
////                                totalActual = totalActual.add(resultDetail.getActualValue());
////                                count++;
////                            }
////                        }
////                    }
////                    
////                    if (count > 0) {
////                        actualValue = totalActual.divide(new BigDecimal(count), 2, RoundingMode.HALF_UP);
////                    }
////                }
////                
////                String categoryName = "";
////                if (detail.getCategory() != null) {
////                    categoryName = detail.getCategory().getName();
////                } else if (detail.getCategoryName() != null && !detail.getCategoryName().isEmpty()) {
////                    categoryName = detail.getCategoryName();
////                }
////                
////                String unitName = "";
////                if (detail.getUnit() != null) {
////                    unitName = detail.getUnit().getName();
////                } else if (detail.getUnitName() != null && !detail.getUnitName().isEmpty()) {
////                    unitName = detail.getUnitName();
////                }
////                
////                BigDecimal targetValue = detail.getTargetValue();
////                BigDecimal weightPercent = detail.getWeightPercent();
////                BigDecimal scorePercent = BigDecimal.ZERO;
////                BigDecimal weightedScore = BigDecimal.ZERO;
////                
////                if (targetValue != null && targetValue.compareTo(BigDecimal.ZERO) > 0) {
////                    scorePercent = actualValue.multiply(new BigDecimal("100"))
////                        .divide(targetValue, 2, RoundingMode.HALF_UP);
////                    if (scorePercent.compareTo(new BigDecimal("100")) > 0) {
////                        scorePercent = new BigDecimal("100");
////                    }
////                    if (weightPercent != null) {
////                        weightedScore = scorePercent.multiply(weightPercent)
////                            .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
////                    }
////                }
////                
////                EmployeeKpiDTO kpiDTO = EmployeeKpiDTO.builder()
////                        .detailId(detail.getId())
////                        .kpiName(detail.getKpiName())
////                        .categoryName(categoryName)
////                        .targetValue(targetValue)
////                        .unitName(unitName)
////                        .weightPercent(weightPercent)
////                        .actualValue(actualValue)
////                        .scorePercent(scorePercent)
////                        .weightedScore(weightedScore)
////                        .isCustom(false)
////                        .build();
////                kpiDetails.add(kpiDTO);
////            }
////        }
////        
////        DepartmentTemplateGroupDTO group = new DepartmentTemplateGroupDTO();
////        group.setTemplateId(template.getId());
////        group.setTemplateName(template.getName());
////        group.setTemplateVersion(template.getVersion());
////        group.setEffectiveStartDate(template.getEffectiveStartDate());
////        group.setEffectiveEndDate(template.getEffectiveEndDate());
////        group.setIsEditable(true);
////        group.setHasCustomDetails(hasCustomDetails);
////        group.setCustomKpiCount(hasCustomDetails ? customDetails.size() : 0);
////        group.setKpis(kpiDetails);
////        
////        List<DepartmentTemplateGroupDTO> result = new ArrayList<>();
////        result.add(group);
////        
////        return result;
////    }
//    
//
//    // ==================== GET POSITION KPIs ====================
//
//    @Transactional(readOnly = true)
//    public List<EmployeeKpiTemplateGroupDTO> getPositionKpisForUpdateGrouped(Long positionId, Long cycleId) {
//        log.info("Getting KPIs for position: {}, cycle: {}", positionId, cycleId);
//        
//        UserEntity currentUser = getCurrentUser();
//        boolean isAdminUser = isAdmin();
//        
//        if (!isAdminUser) {
//            boolean hasTeamPermission = hasAnyPermission("KPI:VIEW_TEAM_KPI", "KPI:ASSIGN_TEAM_KPI", "KPI:UPDATE_KPI_ACTUAL");
//            if (!hasTeamPermission) {
//                throw new RuntimeException("You don't have permission to view team KPIs");
//            }
//        }
//        
//        List<UserEntity> employees = userRepository.findByPositionId(positionId);
//        
//        List<UserEntity> accessibleEmployees;
//        if (isAdminUser) {
//            accessibleEmployees = employees;
//        } else {
//            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
//            subordinateIds.add(currentUser.getId());
//            
//            accessibleEmployees = employees.stream()
//                .filter(emp -> subordinateIds.contains(emp.getId()))
//                .collect(Collectors.toList());
//        }
//        
//        if (accessibleEmployees.isEmpty()) {
//            log.warn("No accessible employees found for position: {}", positionId);
//            return new ArrayList<>();
//        }
//        
//        List<EmployeeKpiTemplateGroupDTO> allResults = new ArrayList<>();
//        
//        for (UserEntity employee : accessibleEmployees) {
//            List<EmployeeKpiTemplateGroupDTO> employeeKpis = getEmployeeKpisForUpdateGrouped(employee.getId(), cycleId);
//            allResults.addAll(employeeKpis);
//        }
//        
//        log.info("Returning {} KPI groups for {} employees in position: {}", 
//                 allResults.size(), accessibleEmployees.size(), positionId);
//        
//        return allResults;
//    }
//    
//    @Transactional(readOnly = true)
//    public List<PositionDto> getAllPositionsForFilter() {
//        UserEntity currentUser = getCurrentUser();
//        boolean isAdminUser = isAdmin();
//        
//        List<PositionEntity> positions;
//        
//        if (isAdminUser) {
//            positions = positionRepository.findAll();
//        } else {
//            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
//            if (!subordinateIds.isEmpty()) {
//                positions = positionRepository.findDistinctByEmployeeIds(subordinateIds);
//            } else {
//                positions = new ArrayList<>();
//            }
//        }
//        
//        return positions.stream()
//                .map(p -> PositionDto.builder()
//                        .id(p.getId())
//                        .name(p.getName())
//                        .levelCode(p.getLevelCode() != null ? p.getLevelCode().toString() : null)
//                        .description(p.getDescription())
//                        .isSystem(p.getIsSystem())
//                        .isActive(p.getIsActive())
//                        .build())
//                .collect(Collectors.toList());
//    }
//   
//    // ==================== GET EMPLOYEE KPIs FOR VIEW ====================
//
////    @Transactional(readOnly = true)
////    public List<EmployeeKpiTemplateGroupDTO> getEmployeeKpisForViewGrouped(Long employeeId, Long cycleId) {
////        UserEntity currentUser = getCurrentUser();
////        UserEntity employee = userRepository.findByIdWithPositionAndDepartment(employeeId)
////                .orElseThrow(() -> new RuntimeException("Employee not found"));
////        
////        if (!isAdmin() && !canUpdateActualValues(currentUser, employee)) {
////            throw new RuntimeException("You don't have permission to view this employee's KPIs");
////        }
////        
////        List<EmployeeKpiTemplateGroupDTO> result = new ArrayList<>();
////        
////        KpiAssignmentEntity activeAssignment = getActiveAssignmentForEmployeeInCycle(employee, cycleId);
////        
////        if (activeAssignment == null) {
////            log.warn("No active assignment found for employee: {} in cycle: {}", employee.getStaffName(), cycleId);
////            return result;
////        }
////        
////        List<KpiResultEntity> allResults = resultService.getAllByEmployeeAndCycleOrdered(employeeId, cycleId);
////        																						
////        Long activeTemplateId = activeAssignment.getTemplate().getId();
////        List<KpiResultEntity> filteredResults = allResults.stream()
////                .filter(r -> r.getTemplate() != null && r.getTemplate().getId().equals(activeTemplateId))
////                .collect(Collectors.toList());
////        
////        for (KpiResultEntity resultEntity : filteredResults) {
////            result.add(convertToDTOReadOnly(resultEntity, employee)); 
////        }
////        
////        // ✅ REMOVED: The auto-placeholder creation for locked results
////        // Now ONLY show existing results, no auto-creation of new measurements
////        
////        // ✅ Only create placeholder if there are NO results at all (first time)
////        if (filteredResults.isEmpty()) {
////            int nextMeasurementNumber = resultService.getNextMeasurementNumber(employeeId, cycleId);
////            result.add(createPlaceholderDTOReadOnly(activeAssignment, employee, nextMeasurementNumber, cycleId));
////        }
////        
////        return result;
////    }
//    //org
////    @Transactional(readOnly = true)
////    public List<EmployeeKpiTemplateGroupDTO> getEmployeeKpisForViewGrouped(Long employeeId, Long cycleId) {
////        UserEntity currentUser = getCurrentUser();
////        UserEntity employee = userRepository.findByIdWithPositionAndDepartment(employeeId)
////                .orElseThrow(() -> new RuntimeException("Employee not found"));
////        
////        if (!isAdmin() && !canUpdateActualValues(currentUser, employee)) {
////            throw new RuntimeException("You don't have permission to view this employee's KPIs");
////        }
////        
////        List<EmployeeKpiTemplateGroupDTO> result = new ArrayList<>();
////        
////        // ✅ Get ALL results for this employee in this cycle (includes locked and unlocked)
////        List<KpiResultEntity> allResults = resultService.getAllByEmployeeAndCycleOrdered(employeeId, cycleId);
////        
////        if (allResults.isEmpty()) {
////            // ✅ No results at all - create placeholder
////            KpiAssignmentEntity activeAssignment = getActiveAssignmentForEmployeeInCycle(employee, cycleId);
////            if (activeAssignment != null) {
////                int nextMeasurementNumber = resultService.getNextMeasurementNumber(employeeId, cycleId);
////                result.add(createPlaceholderDTOReadOnly(activeAssignment, employee, nextMeasurementNumber, cycleId));
////            }
////            return result;
////        }
////        
////        // ✅ Convert ALL results (locked and unlocked) to DTOs
////        for (KpiResultEntity resultEntity : allResults) {
////            result.add(convertToDTOReadOnly(resultEntity, employee));
////        }
////        
////        return result;
////    }
//    @Transactional(readOnly = true)
//    public List<EmployeeKpiTemplateGroupDTO> getEmployeeKpisForViewGrouped(Long employeeId, Long cycleId) {
//        UserEntity currentUser = getCurrentUser();
//        UserEntity employee = userRepository.findByIdWithPositionAndDepartment(employeeId)
//                .orElseThrow(() -> new RuntimeException("Employee not found"));
//        
//        if (!isAdmin() && !canUpdateActualValues(currentUser, employee)) {
//            throw new RuntimeException("You don't have permission to view this employee's KPIs");
//        }
//        
//        List<EmployeeKpiTemplateGroupDTO> result = new ArrayList<>();
//        
//        // ✅ 1. Get ALL existing results for this employee in this cycle
//        List<KpiResultEntity> allResults = resultService.getAllByEmployeeAndCycleOrdered(employeeId, cycleId);
//        
//        // Track which assignments already have results
//        Set<Long> assignmentIdsWithResults = allResults.stream()
//                .map(r -> r.getAssignment().getId())
//                .collect(Collectors.toSet());
//        
//        // ✅ 2. Add all existing results to response
//        for (KpiResultEntity resultEntity : allResults) {
//            result.add(convertToDTOReadOnly(resultEntity, employee));
//        }
//        
//        // ✅ 3. Get active assignments for employee (in priority order)
//        List<KpiAssignmentEntity> activeAssignments = getActiveAssignmentsForEmployeeInCycle(employee, cycleId);
//        
//        // ✅ 4. Filter out assignments that already have results
//        List<KpiAssignmentEntity> newAssignments = activeAssignments.stream()
//                .filter(assignment -> !assignmentIdsWithResults.contains(assignment.getId()))
//                .collect(Collectors.toList());
//        
//        // ✅ 5. Create placeholder DTOs for new assignments
//        for (KpiAssignmentEntity assignment : newAssignments) {
//            int nextMeasurementNumber = resultService.getNextMeasurementNumber(employeeId, cycleId);
//            EmployeeKpiTemplateGroupDTO placeholderDTO = createPlaceholderDTOForAssignment(
//                assignment, employee, nextMeasurementNumber, cycleId
//            );
//            result.add(placeholderDTO);
//        }
//        
//        log.info("Returning {} KPI groups for employee: {} ({} results, {} new assignments)", 
//                 result.size(), employee.getStaffName(), allResults.size(), newAssignments.size());
//        
//        return result;
//    }
//
//    @Transactional(readOnly = true)
//    public List<EmployeeKpiTemplateGroupDTO> getPositionKpisForViewGrouped(Long positionId, Long cycleId) {
//        log.info("Getting KPIs for position: {}, cycle: {}", positionId, cycleId);
//        
//        UserEntity currentUser = getCurrentUser();
//        boolean isAdminUser = isAdmin();
//        
//        if (!isAdminUser) {
//            boolean hasTeamPermission = hasAnyPermission( "KPI:ASSIGN_TEAM_KPI", "KPI:UPDATE_KPI_ACTUAL",
//            		"KPI:VIEW_OWN_KPI","KPI:VIEW_TEAM_KPI","KPI:VIEW_DEPARTMENT_KPI","KPI:VIEW_ALL_KPI");
//            if (!hasTeamPermission) {
//                throw new RuntimeException("You don't have permission to view team KPIs");
//            }
//        }
//        
//        List<UserEntity> employees = userRepository.findByPositionId(positionId);
//        
//        List<UserEntity> accessibleEmployees;
//        if (isAdminUser) {
//            accessibleEmployees = employees;
//        } else {
//            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
//            subordinateIds.add(currentUser.getId());
//            
//            accessibleEmployees = employees.stream()
//                .filter(emp -> subordinateIds.contains(emp.getId()))
//                .collect(Collectors.toList());
//        }
//        
//        if (accessibleEmployees.isEmpty()) {
//            log.warn("No accessible employees found for position: {}", positionId);
//            return new ArrayList<>();
//        }
//        
//        List<EmployeeKpiTemplateGroupDTO> allResults = new ArrayList<>();
//        
//        for (UserEntity employee : accessibleEmployees) {
//            List<EmployeeKpiTemplateGroupDTO> employeeKpis = getEmployeeKpisForViewGrouped(employee.getId(), cycleId);
//            allResults.addAll(employeeKpis);
//        }
//        
//        log.info("Returning {} KPI groups for {} employees in position: {}", 
//                 allResults.size(), accessibleEmployees.size(), positionId);
//        
//        return allResults;
//    }
//
//    // ==================== GET EMPLOYEE KPIs FOR UPDATE ====================
//
////    @Transactional
////    public List<EmployeeKpiTemplateGroupDTO> getEmployeeKpisForUpdateGrouped(Long employeeId, Long cycleId) {
////        UserEntity currentUser = getCurrentUser();
////        UserEntity employee = userRepository.findByIdWithPositionAndDepartment(employeeId)
////                .orElseThrow(() -> new RuntimeException("Employee not found"));
////        
////        if (!isAdmin() && !canUpdateActualValues(currentUser, employee)) {
////            throw new RuntimeException("You don't have permission to update this employee's KPIs");
////        }
////        
////        List<EmployeeKpiTemplateGroupDTO> result = new ArrayList<>();
////        
////        List<KpiResultEntity> allResults = resultService.getAllByEmployeeAndCycleOrdered(employeeId, cycleId);
////        
////        for (KpiResultEntity resultEntity : allResults) {
////            result.add(convertToDTOForUpdate(resultEntity, employee));
////        }
////        
////        boolean hasUnlockedResult = allResults.stream().anyMatch(r -> !r.isLocked());
////        
////        if (!hasUnlockedResult) {
////            KpiAssignmentEntity activeAssignment = getActiveAssignmentForEmployeeInCycle(employee, cycleId);
////            
////            if (activeAssignment != null) {
////                boolean isTemplateActive = cycleTemplateAssignmentRepository
////                    .existsByCycleIdAndTemplateId(cycleId, activeAssignment.getTemplate().getId());
////                
////                if (isTemplateActive) {
////                    KpiResultEntity newResult = resultService.createNewMeasurement(employeeId, cycleId, activeAssignment);
////                    List<KpiResultDetailEntity> details = createResultDetailsFromTemplate(newResult, activeAssignment);
////                    resultDetailService.saveAll(details);
////                    result.add(convertToDTOForUpdate(newResult, employee));
////                }
////            }
////        }
////        
////        log.info("Returning {} template groups for employee: {} ({} locked, {} unlocked)", 
////                 result.size(), employee.getStaffName(),
////                 result.stream().filter(EmployeeKpiTemplateGroupDTO::isLocked).count(),
////                 result.stream().filter(r -> !r.isLocked()).count());
////        
////        return result;
////    }
//    @Transactional
//    public List<EmployeeKpiTemplateGroupDTO> getEmployeeKpisForUpdateGrouped(Long employeeId, Long cycleId) {
//        UserEntity currentUser = getCurrentUser();
//        UserEntity employee = userRepository.findByIdWithPositionAndDepartment(employeeId)
//                .orElseThrow(() -> new RuntimeException("Employee not found"));
//        
//        if (!isAdmin() && !canUpdateActualValues(currentUser, employee)) {
//            throw new RuntimeException("You don't have permission to update this employee's KPIs");
//        }
//        
//        List<EmployeeKpiTemplateGroupDTO> result = new ArrayList<>();
//        
//        List<KpiResultEntity> allResults = resultService.getAllByEmployeeAndCycleOrdered(employeeId, cycleId);
//        
//        for (KpiResultEntity resultEntity : allResults) {
//            result.add(convertToDTOForUpdate(resultEntity, employee));
//        }
//        
//        // ✅ Only create new measurement if there are NO results at all (first time)
//        if (allResults.isEmpty()) {
//            KpiAssignmentEntity activeAssignment = getActiveAssignmentForEmployeeInCycle(employee, cycleId);
//            
//            if (activeAssignment != null) {
//                boolean isTemplateActive = cycleTemplateAssignmentRepository
//                    .existsByCycleIdAndTemplateId(cycleId, activeAssignment.getTemplate().getId());
//                
//                if (isTemplateActive) {
//                    KpiResultEntity newResult = resultService.createNewMeasurement(employeeId, cycleId, activeAssignment);
//                    List<KpiResultDetailEntity> details = createResultDetailsFromTemplate(newResult, activeAssignment);
//                    resultDetailService.saveAll(details);
//                    result.add(convertToDTOForUpdate(newResult, employee));
//                }
//            }
//        }
//        
//        log.info("Returning {} template groups for employee: {} ({} locked, {} unlocked)", 
//                 result.size(), employee.getStaffName(),
//                 result.stream().filter(EmployeeKpiTemplateGroupDTO::isLocked).count(),
//                 result.stream().filter(r -> !r.isLocked()).count());
//        
//        return result;
//    }
//
//    // ==================== READ-ONLY CONVERTER ====================
//
//    private EmployeeKpiTemplateGroupDTO convertToDTOReadOnly(KpiResultEntity result, UserEntity employee) {
//        Long templateId = result.getTemplate().getId();
//        boolean isLocked = result.isLocked();
//        
//        List<KpiResultDetailEntity> existingDetails = result.getResultDetails();
//        
//        boolean hasCustomDetails = existingDetails != null && existingDetails.stream()
//                .anyMatch(d -> d.isCustom());
//        
//        List<EmployeeKpiDTO> kpiList;
//        BigDecimal totalWeight;
//        int totalKpiCount;
//        
//        if (hasCustomDetails && result.getAssignment() != null) {
//            List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(result.getAssignment().getId());
//            kpiList = buildKpisFromCustomDetails(result, customDetails, existingDetails, employee);
//            totalWeight = customDetails.stream()
//                    .map(KpiCustomDetailEntity::getWeightPercent)
//                    .filter(w -> w != null)
//                    .reduce(BigDecimal.ZERO, BigDecimal::add);
//            totalKpiCount = customDetails.size();
//        } else {
//            List<KpiTemplateDetailEntity> templateDetails = detailService.getByTemplateId(templateId);
//            kpiList = buildKpisFromTemplateDetails(result, templateDetails, existingDetails, employee);
//            totalWeight = templateDetails.stream()
//                    .map(KpiTemplateDetailEntity::getWeightPercent)
//                    .filter(w -> w != null)
//                    .reduce(BigDecimal.ZERO, BigDecimal::add);
//            totalKpiCount = templateDetails.size();
//        }
//        
//        boolean hasActualValues = kpiList.stream().anyMatch(k -> k.getHasActualValue() != null && k.getHasActualValue());
//        String assignmentTypeLabel = result.getAssignment() != null ? result.getAssignment().getAssignmentType().toString() : "INDIVIDUAL";
//        int measurementCount = resultService.getMeasurementCount(employee.getId(), 
//                result.getAppraisalCycle() != null ? result.getAppraisalCycle().getId() : null);
//        
//        return EmployeeKpiTemplateGroupDTO.builder()
//                .templateId(templateId)
//                .resultId(result.getId())
//                .templateName(result.getTemplate().getName() + " (" + assignmentTypeLabel + ")")
//                .templateVersion(result.getTemplateVersion())
//                .templateStatus(result.getTemplate().getStatus() != null ? result.getTemplate().getStatus().toString() : "UNKNOWN")
//                .effectiveStartDate(result.getTemplate().getEffectiveStartDate())
//                .effectiveEndDate(result.getTemplate().getEffectiveEndDate())
//                .hasActualValues(hasActualValues)
//                .isEditable(!isLocked)
//                .isLatestVersion(result.getTemplate().getIsLatest() != null ? result.getTemplate().getIsLatest() : false)
//                .totalScore(result.getTotalScore() != null ? result.getTotalScore() : BigDecimal.ZERO)
//                .ratingValue(result.getRatingValue() != null ? result.getRatingValue() : 0)
//                .ratingLabel(result.getRatingLabel() != null ? result.getRatingLabel() : "No Data")
//                .lastUpdatedDate(result.getUpdatedAt() != null ? result.getUpdatedAt().toLocalDate() : null)
//                .totalKpiCount(totalKpiCount)
//                .totalWeight(totalWeight)
//                .kpis(kpiList)
//                .measurementNumber(result.getMeasurementNumber())
//                .measurementCount(measurementCount)
//                .isLocked(isLocked)
//                .lockReason(result.getLockReason())
//                .lockedAt(result.getLockedAt())
//                .lockedBy(result.getLockedBy() != null ? result.getLockedBy().getStaffName() : null)
//                .canEdit(!isLocked)
//                .canUnlock(isAdmin() && isLocked)
//                .assignmentType(assignmentTypeLabel)
//                .hasCustomDetails(hasCustomDetails)
//                .customKpiCount(hasCustomDetails ? totalKpiCount : 0)
//                .measurementStartedAt(result.getMeasurementStartedAt())
//                .measurementCompletedAt(result.getMeasurementCompletedAt())
//                .employeeId(employee.getId())
//                .employeeName(employee.getStaffName())
//                .employeePosition(getCleanPositionName(employee))
//                .employeeDepartment(getCleanDepartmentName(employee))
//                .employeeEmail(employee.getEmail())
//                .build();
//    }
//
//    // ==================== UPDATE CONVERTER ====================
//
//    private EmployeeKpiTemplateGroupDTO convertToDTOForUpdate(KpiResultEntity result, UserEntity employee) {
//        List<KpiResultDetailEntity> details = result.getResultDetails();
//        
//        if (details == null || details.isEmpty()) {
//            details = createResultDetailsFromTemplate(result, result.getAssignment());
//            resultDetailService.saveAll(details);
//            result.calculateTotalScore();
//            resultService.save(result);
//        }
//        
//        boolean hasActualValues = details.stream()
//                .anyMatch(d -> d.getActualValue() != null && d.getActualValue().compareTo(BigDecimal.ZERO) > 0);
//        
//        String assignmentTypeLabel = result.getAssignment().getAssignmentType().toString();
//        int measurementCount = resultService.getMeasurementCount(employee.getId(), result.getAppraisalCycle().getId());
//        boolean isEditable = !result.isLocked();
//        
//        return EmployeeKpiTemplateGroupDTO.builder()
//                .templateId(result.getTemplate().getId())
//                .resultId(result.getId())
//                .templateName(result.getTemplate().getName() + " (" + assignmentTypeLabel + ")")
//                .templateVersion(result.getTemplateVersion())
//                .templateStatus(result.getTemplate().getStatus().toString())
//                .effectiveStartDate(result.getTemplate().getEffectiveStartDate())
//                .effectiveEndDate(result.getTemplate().getEffectiveEndDate())
//                .hasActualValues(hasActualValues)
//                .isEditable(isEditable)
//                .isLatestVersion(result.getTemplate().getIsLatest())
//                .totalScore(result.getTotalScore())
//                .ratingValue(result.getRatingValue())
//                .ratingLabel(result.getRatingLabel())
//                .lastUpdatedDate(result.getUpdatedAt() != null ? result.getUpdatedAt().toLocalDate() : null)
//                .totalKpiCount(details.size())
//                .totalWeight(result.getTemplate().getTotalWeight())
//                .kpis(details.stream().map(this::toEmployeeKpiDTO).collect(Collectors.toList()))
//                .measurementNumber(result.getMeasurementNumber())
//                .measurementCount(measurementCount)
//                .isLocked(result.isLocked())
//                .lockReason(result.getLockReason())
//                .lockedAt(result.getLockedAt())
//                .lockedBy(result.getLockedBy() != null ? result.getLockedBy().getStaffName() : null)
//                .canEdit(isEditable)
//                .canUnlock(isAdmin() && result.isLocked())
//                .assignmentType(assignmentTypeLabel)
//                .measurementStartedAt(result.getMeasurementStartedAt())
//                .measurementCompletedAt(result.getMeasurementCompletedAt())
//                .employeeId(employee.getId())
//                .employeeName(employee.getStaffName())
//                .employeePosition(getCleanPositionName(employee))
//                .employeeDepartment(getCleanDepartmentName(employee))
//                .employeeEmail(employee.getEmail())
//                .build();
//    }
//
//    // ==================== PLACEHOLDER DTO ====================
//
//    private EmployeeKpiTemplateGroupDTO createPlaceholderDTOReadOnly(KpiAssignmentEntity assignment, UserEntity employee, int measurementNumber, Long cycleId) {
//        KpiTemplateEntity template = assignment.getTemplate();
//        List<EmployeeKpiDTO> emptyKpis;
//        BigDecimal totalWeight;
//        int totalKpiCount;
//        boolean hasCustomDetails;
//        
//        List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignment.getId());
//        hasCustomDetails = customDetails != null && !customDetails.isEmpty();
//        
//        if (hasCustomDetails) {
//            emptyKpis = customDetails.stream().map(cd -> EmployeeKpiDTO.builder()
//                    .detailId(cd.getId())
//                    .kpiName(cd.getKpiName())
//                    .categoryName(cd.getCategory() != null ? cd.getCategory() : "")
//                    .targetValue(cd.getTargetValue())
//                    .unitName(cd.getUnit() != null ? cd.getUnit() : "")
//                    .weightPercent(cd.getWeightPercent())
//                    .actualValue(BigDecimal.ZERO)
//                    .scorePercent(BigDecimal.ZERO)
//                    .weightedScore(BigDecimal.ZERO)
//                    .hasActualValue(false)
//                    .isCustom(true)
//                    .isEditable(true)
//                    .employeeId(employee.getId())
//                    .employeeName(employee.getStaffName())
//                    .employeePosition(getCleanPositionName(employee))
//                    .employeeDepartment(getCleanDepartmentName(employee))
//                    .employeeEmail(employee.getEmail())
//                    .measurementNumber(measurementNumber)
//                    .measurementLocked(false)
//                    .build()
//            ).collect(Collectors.toList());
//            totalWeight = customDetails.stream()
//                    .map(KpiCustomDetailEntity::getWeightPercent)
//                    .filter(w -> w != null)
//                    .reduce(BigDecimal.ZERO, BigDecimal::add);
//            totalKpiCount = customDetails.size();
//        } else {
//            List<KpiTemplateDetailEntity> templateDetails = detailService.getByTemplateId(template.getId());
//            emptyKpis = templateDetails.stream().map(td -> {
//                String catName = td.getCategory() != null ? td.getCategory().getName() : 
//                                 (td.getCategoryName() != null ? td.getCategoryName() : "");
//                String unitName = td.getUnit() != null ? td.getUnit().getName() : 
//                                 (td.getUnitName() != null ? td.getUnitName() : "");
//                return EmployeeKpiDTO.builder()
//                        .detailId(td.getId())
//                        .kpiName(td.getKpiName())
//                        .categoryName(catName)
//                        .targetValue(td.getTargetValue())
//                        .unitName(unitName)
//                        .weightPercent(td.getWeightPercent())
//                        .actualValue(BigDecimal.ZERO)
//                        .scorePercent(BigDecimal.ZERO)
//                        .weightedScore(BigDecimal.ZERO)
//                        .hasActualValue(false)
//                        .isCustom(false)
//                        .isEditable(true)
//                        .employeeId(employee.getId())
//                        .employeeName(employee.getStaffName())
//                        .employeePosition(getCleanPositionName(employee))
//                        .employeeDepartment(getCleanDepartmentName(employee))
//                        .employeeEmail(employee.getEmail())
//                        .measurementNumber(measurementNumber)
//                        .measurementLocked(false)
//                        .build();
//            }).collect(Collectors.toList());
//            totalWeight = templateDetails.stream()
//                    .map(KpiTemplateDetailEntity::getWeightPercent)
//                    .filter(w -> w != null)
//                    .reduce(BigDecimal.ZERO, BigDecimal::add);
//            totalKpiCount = templateDetails.size();
//        }
//        
//        String assignmentTypeLabel = assignment.getAssignmentType().toString();
//        int totalMeasurements = resultService.getMeasurementCount(employee.getId(), cycleId);
//        
//        return EmployeeKpiTemplateGroupDTO.builder()
//                .templateId(template.getId())
//                .resultId(null)
//                .templateName(template.getName() + " (" + assignmentTypeLabel + ")")
//                .templateVersion(template.getVersion())
//                .templateStatus(template.getStatus().toString())
//                .effectiveStartDate(template.getEffectiveStartDate())
//                .effectiveEndDate(template.getEffectiveEndDate())
//                .hasActualValues(false)
//                .isEditable(true)
//                .isLatestVersion(template.getIsLatest() != null ? template.getIsLatest() : false)
//                .totalScore(BigDecimal.ZERO)
//                .ratingValue(0)
//                .ratingLabel("Not Started")
//                .totalKpiCount(totalKpiCount)
//                .totalWeight(totalWeight)
//                .kpis(emptyKpis)
//                .measurementNumber(measurementNumber)
//                .measurementCount(totalMeasurements)
//                .isLocked(false)
//                .canEdit(true)
//                .canUnlock(false)
//                .assignmentType(assignmentTypeLabel)
//                .hasCustomDetails(hasCustomDetails)
//                .customKpiCount(hasCustomDetails ? totalKpiCount : 0)
//                .employeeId(employee.getId())
//                .employeeName(employee.getStaffName())
//                .employeePosition(getCleanPositionName(employee))
//                .employeeDepartment(getCleanDepartmentName(employee))
//                .employeeEmail(employee.getEmail())
//                .build();
//    }
//
//    // ==================== BUILD KPIs FROM TEMPLATE DETAILS ====================
//
//    private List<EmployeeKpiDTO> buildKpisFromTemplateDetails(
//            KpiResultEntity result, 
//            List<KpiTemplateDetailEntity> templateDetails, 
//            List<KpiResultDetailEntity> existingDetails, 
//            UserEntity employee) {
//        
//        Map<Long, KpiResultDetailEntity> detailMap = new HashMap<>();
//        if (existingDetails != null) {
//            for (KpiResultDetailEntity detail : existingDetails) {
//                if (detail.getTemplateDetail() != null) {
//                    detailMap.put(detail.getTemplateDetail().getId(), detail);
//                }
//            }
//        }
//        
//        return templateDetails.stream().map(td -> {
//            KpiResultDetailEntity existing = detailMap.get(td.getId());
//            BigDecimal actualValue = (existing != null && existing.getActualValue() != null) ? existing.getActualValue() : BigDecimal.ZERO;
//            BigDecimal scorePercent = BigDecimal.ZERO;
//            BigDecimal weightedScore = BigDecimal.ZERO;
//            
//            if (td.getTargetValue() != null && td.getTargetValue().compareTo(BigDecimal.ZERO) > 0) {
//                scorePercent = actualValue.multiply(BigDecimal.valueOf(100))
//                        .divide(td.getTargetValue(), 2, RoundingMode.HALF_UP);
//                if (scorePercent.compareTo(BigDecimal.valueOf(100)) > 0) {
//                    scorePercent = BigDecimal.valueOf(100);
//                }
//                weightedScore = scorePercent.multiply(td.getWeightPercent())
//                        .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
//            }
//            
//            String categoryName = td.getCategory() != null ? td.getCategory().getName() : 
//                                 (td.getCategoryName() != null ? td.getCategoryName() : "");
//            String unitName = td.getUnit() != null ? td.getUnit().getName() : 
//                             (td.getUnitName() != null ? td.getUnitName() : "");
//            
//            return EmployeeKpiDTO.builder()
//                    .detailId(td.getId())
//                    .kpiName(td.getKpiName())
//                    .categoryName(categoryName)
//                    .targetValue(td.getTargetValue())
//                    .unitName(unitName)
//                    .weightPercent(td.getWeightPercent())
//                    .actualValue(actualValue)
//                    .scorePercent(scorePercent)
//                    .weightedScore(weightedScore)
//                    .hasActualValue(actualValue.compareTo(BigDecimal.ZERO) > 0)
//                    .isCustom(false)
//                    .employeeId(employee.getId())
//                    .employeeName(employee.getStaffName())
//                    .measurementNumber(result.getMeasurementNumber())
//                    .measurementLocked(result.isLocked())
//                    .build();
//        }).collect(Collectors.toList());
//    }
//
//    // ==================== BUILD KPIs FROM CUSTOM DETAILS ====================
//
//    private List<EmployeeKpiDTO> buildKpisFromCustomDetails(
//            KpiResultEntity result, 
//            List<KpiCustomDetailEntity> customDetails, 
//            List<KpiResultDetailEntity> existingDetails, 
//            UserEntity employee) {
//        
//        Map<Long, KpiResultDetailEntity> detailMap = new HashMap<>();
//        if (existingDetails != null) {
//            for (KpiResultDetailEntity detail : existingDetails) {
//                if (detail.getCustomDetail() != null) {
//                    detailMap.put(detail.getCustomDetail().getId(), detail);
//                }
//            }
//        }
//        
//        return customDetails.stream().map(cd -> {
//            KpiResultDetailEntity existing = detailMap.get(cd.getId());
//            BigDecimal actualValue = (existing != null && existing.getActualValue() != null) ? existing.getActualValue() : BigDecimal.ZERO;
//            BigDecimal scorePercent = BigDecimal.ZERO;
//            BigDecimal weightedScore = BigDecimal.ZERO;
//            
//            if (cd.getTargetValue() != null && cd.getTargetValue().compareTo(BigDecimal.ZERO) > 0) {
//                scorePercent = actualValue.multiply(BigDecimal.valueOf(100))
//                        .divide(cd.getTargetValue(), 2, RoundingMode.HALF_UP);
//                if (scorePercent.compareTo(BigDecimal.valueOf(100)) > 0) {
//                    scorePercent = BigDecimal.valueOf(100);
//                }
//                weightedScore = scorePercent.multiply(cd.getWeightPercent())
//                        .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
//            }
//            
//            return EmployeeKpiDTO.builder()
//                    .detailId(cd.getId())
//                    .kpiName(cd.getKpiName())
//                    .categoryName(cd.getCategory() != null ? cd.getCategory() : "")
//                    .targetValue(cd.getTargetValue())
//                    .unitName(cd.getUnit() != null ? cd.getUnit() : "")
//                    .weightPercent(cd.getWeightPercent())
//                    .actualValue(actualValue)
//                    .scorePercent(scorePercent)
//                    .weightedScore(weightedScore)
//                    .hasActualValue(actualValue.compareTo(BigDecimal.ZERO) > 0)
//                    .isCustom(true)
//                    .employeeId(employee.getId())
//                    .employeeName(employee.getStaffName())
//                    .measurementNumber(result.getMeasurementNumber())
//                    .measurementLocked(result.isLocked())
//                    .build();
//        }).collect(Collectors.toList());
//    }
//
//    // ==================== CREATE RESULT DETAILS FROM TEMPLATE ====================
//
//    private List<KpiResultDetailEntity> createResultDetailsFromTemplate(KpiResultEntity result, KpiAssignmentEntity assignment) {
//        List<KpiResultDetailEntity> details = new ArrayList<>();
//        
//        KpiTemplateEntity template = assignment.getTemplate();
//        List<KpiTemplateDetailEntity> templateDetails = detailService.getByTemplateId(template.getId());
//        
//        for (KpiTemplateDetailEntity templateDetail : templateDetails) {
//            KpiResultDetailEntity detail = new KpiResultDetailEntity();
//            detail.setResult(result);
//            detail.setTemplateDetail(templateDetail);
//            detail.setActualValue(BigDecimal.ZERO);
//            detail.setScorePercent(BigDecimal.ZERO);
//            detail.setWeightedScore(BigDecimal.ZERO);
//            details.add(detail);
//        }
//        
//        log.info("Created {} KPI result details from template: {}", details.size(), template.getName());
//        return details;
//    }
//
//    // ==================== TO EMPLOYEE KPI DTO ====================
//
//    private EmployeeKpiDTO toEmployeeKpiDTO(KpiResultDetailEntity detail) {
//        Long employeeId = null;
//        String employeeName = null;
//        String employeePosition = null;
//        String employeeDepartment = null;
//        String employeeEmail = null;
//        
//        if (detail.getResult() != null && detail.getResult().getEmployee() != null) {
//            UserEntity employee = detail.getResult().getEmployee();
//            employeeId = employee.getId();
//            employeeName = employee.getStaffName();
//            employeeEmail = employee.getEmail();
//            
//            if (employee.getPosition() != null) {
//                String posName = employee.getPosition().getName();
//                if (posName != null) {
//                    employeePosition = posName.replaceAll("^\\d+-\\s*", "");
//                }
//            }
//            
//            if (employee.getDepartment() != null) {
//                String deptName = employee.getDepartment().getName();
//                if (deptName != null) {
//                    employeeDepartment = deptName.replaceAll("^\\d+-\\s*", "");
//                }
//            }
//        }
//        
//        String categoryName = "";
//        if (detail.getTemplateDetail() != null) {
//            if (detail.getTemplateDetail().getCategory() != null) {
//                categoryName = detail.getTemplateDetail().getCategory().getName();
//            } else if (detail.getTemplateDetail().getCategoryName() != null) {
//                categoryName = detail.getTemplateDetail().getCategoryName();
//            }
//        } else if (detail.getCategoryName() != null) {
//            categoryName = detail.getCategoryName();
//        }
//        
//        String unitName = "";
//        if (detail.getTemplateDetail() != null) {
//            if (detail.getTemplateDetail().getUnit() != null) {
//                unitName = detail.getTemplateDetail().getUnit().getName();
//            } else if (detail.getTemplateDetail().getUnitName() != null) {
//                unitName = detail.getTemplateDetail().getUnitName();
//            }
//        } else if (detail.getUnitName() != null) {
//            unitName = detail.getUnitName();
//        }
//        
//        return EmployeeKpiDTO.builder()
//                .detailId(detail.getId())
//                .kpiName(detail.getKpiName())
//                .categoryName(categoryName)
//                .targetValue(detail.getTargetValue())
//                .unitName(unitName)
//                .actualValue(detail.getActualValue() != null ? detail.getActualValue() : BigDecimal.ZERO)
//                .weightPercent(detail.getWeightPercent())
//                .scorePercent(detail.getScorePercent() != null ? detail.getScorePercent() : BigDecimal.ZERO)
//                .weightedScore(detail.getWeightedScore() != null ? detail.getWeightedScore() : BigDecimal.ZERO)
//                .templateId(detail.getTemplateDetail() != null ? 
//                            detail.getTemplateDetail().getTemplate().getId() : null)
//                .templateVersion(detail.getTemplateDetail() != null ? 
//                                detail.getTemplateDetail().getTemplate().getVersion() : null)
//                .isEditable(true)
//                .hasActualValue(detail.getActualValue() != null && 
//                               detail.getActualValue().compareTo(BigDecimal.ZERO) > 0)
//                .employeeId(employeeId)
//                .employeeName(employeeName)
//                .employeePosition(employeePosition)
//                .employeeDepartment(employeeDepartment)
//                .employeeEmail(employeeEmail)
//                .measurementNumber(detail.getResult() != null ? detail.getResult().getMeasurementNumber() : null)
//                .measurementLocked(detail.getResult() != null ? detail.getResult().isLocked() : false)
//                .build();
//    }
//
//    // ==================== UPDATE ACTUAL VALUES ====================
//
//    @Transactional
//    public KpiActualUpdateResponseDTO updateActualValues(KpiActualUpdateRequestDTO request) {
//        log.info("=== UPDATE ACTUAL VALUES START ===");
//        log.info("Employee ID: {}, Cycle ID: {}, Template ID: {}", 
//                 request.getEmployeeId(), request.getAppraisalCycleId(), request.getTemplateId());
//        
//        UserEntity currentUser = getCurrentUser();
//        AppraisalCycleEntity cycle = cycleService.getCycleById(request.getAppraisalCycleId());
//        KpiTemplateEntity template = templateService.getById(request.getTemplateId());
//        
//        if (request.getEmployeeId() == null || request.getEmployeeId() == 0) {
//            log.info("Processing DEPARTMENT-LEVEL update for template: {}", template.getName());
//            return updateDepartmentActualValues(request, cycle, template, currentUser);
//        }
//        
//        log.info("Processing EMPLOYEE-LEVEL update");
//        return updateEmployeeActualValues(request, cycle, template, currentUser);
//    }
//    private KpiActualUpdateResponseDTO updateEmployeeActualValues(
//            KpiActualUpdateRequestDTO request,
//            AppraisalCycleEntity cycle,
//            KpiTemplateEntity template,
//            UserEntity currentUser) {
//        
//        log.info("=== EMPLOYEE UPDATE START ===");
//        
//        // 1. Get employee
//        UserEntity employee = userRepository.findById(request.getEmployeeId())
//                .orElseThrow(() -> new RuntimeException("Employee not found"));
//        
//        // 2. Check permission
//        if (!canUpdateActualValues(currentUser, employee)) {
//            throw new RuntimeException("No permission to update");
//        }
//        
//        // 3. Get assignment
//        KpiAssignmentEntity assignment = getAssignmentForTemplateAndEmployee(template, employee);
//        if (assignment == null) {
//            throw new RuntimeException("No assignment found");
//        }
//        
//        // 4. Get or create RESULT in kpi_result table
//        KpiResultEntity result = resultService.getOrCreateResult(
//            employee.getId(), cycle.getId(), assignment.getId(), template.getId(), template.getVersion());
//        
//        if (result.isLocked()) {
//            throw new RuntimeException("Cannot update: This KPI result is locked.");
//        }
//        
//        // 5. Get existing result details
//        List<KpiResultDetailEntity> existingDetails = resultDetailService.getByResultId(result.getId());
//        
//        // 6. Process each incoming detail
//        List<KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO> updatedDetails = new ArrayList<>();
//        boolean hasChanges = false;
//        
//        for (KpiActualDetailDTO detailDto : request.getKpiActualDetails()) {
//            Long incomingId = detailDto.getCustomDetailId();
//            if (incomingId == null) {
//                incomingId = detailDto.getTemplateDetailId();
//            }
//            
//            if (incomingId == null) continue;
//            
//            // ✅ Check if this ID exists in kpi_custom_detail table
//            Optional<KpiCustomDetailEntity> customDetailOpt = customDetailService.findById(incomingId);
//            
//            KpiResultDetailEntity detail = null;
//            
//            if (customDetailOpt.isPresent()) {
//                // ✅ Case 1: ID exists in custom_detail - use custom_detail_id
//                KpiCustomDetailEntity customDetail = customDetailOpt.get();
//                
//                // Try to find existing detail by custom_detail_id
//                detail = existingDetails.stream()
//                        .filter(d -> d.getCustomDetail() != null && 
//                                     d.getCustomDetail().getId().equals(customDetail.getId()))
//                        .findFirst()
//                        .orElse(null);
//                
//                if (detail == null) {
//                    // Create new result detail with custom_detail_id
//                    detail = new KpiResultDetailEntity();
//                    detail.setResult(result);
//                    detail.setCustomDetail(customDetail);
//                    detail.setActualValue(BigDecimal.ZERO);
//                    detail.setScorePercent(BigDecimal.ZERO);
//                    detail.setWeightedScore(BigDecimal.ZERO);
//                    existingDetails.add(detail);
//                }
//                
//                log.info("Saved with CUSTOM_DETAIL_ID: {}", customDetail.getId());
//                
//            } else {
//                // ✅ Case 2: ID not in custom_detail - use template_detail_id
//                Optional<KpiTemplateDetailEntity> templateDetailOpt = detailService.findById(incomingId);
//                
//                if (templateDetailOpt.isPresent()) {
//                    KpiTemplateDetailEntity templateDetail = templateDetailOpt.get();
//                    
//                    // Try to find existing detail by template_detail_id
//                    detail = existingDetails.stream()
//                            .filter(d -> d.getTemplateDetail() != null && 
//                                         d.getTemplateDetail().getId().equals(templateDetail.getId()))
//                            .findFirst()
//                            .orElse(null);
//                    
//                    if (detail == null) {
//                        // Create new result detail with template_detail_id
//                        detail = new KpiResultDetailEntity();
//                        detail.setResult(result);
//                        detail.setTemplateDetail(templateDetail);
//                        detail.setActualValue(BigDecimal.ZERO);
//                        detail.setScorePercent(BigDecimal.ZERO);
//                        detail.setWeightedScore(BigDecimal.ZERO);
//                        existingDetails.add(detail);
//                    }
//                    
//                    log.info("Saved with TEMPLATE_DETAIL_ID: {}", templateDetail.getId());
//                } else {
//                    log.warn("ID {} not found in any table", incomingId);
//                    continue;
//                }
//            }
//            
//            // 7. Update actual value
//            BigDecimal oldActual = detail.getActualValue() != null ? detail.getActualValue() : BigDecimal.ZERO;
//            BigDecimal newActual = detailDto.getActualValue() != null ? detailDto.getActualValue() : BigDecimal.ZERO;
//            
//            if (oldActual.compareTo(newActual) != 0) {
//                detail.setActualValue(newActual);
//                
//                // Calculate score percent
//                BigDecimal target = detail.getTargetValue();
//                if (target != null && target.compareTo(BigDecimal.ZERO) > 0) {
//                    BigDecimal scorePercent = newActual.multiply(new BigDecimal("100"))
//                            .divide(target, 2, BigDecimal.ROUND_HALF_UP);
//                    if (scorePercent.compareTo(new BigDecimal("100")) > 0) {
//                        scorePercent = new BigDecimal("100");
//                    }
//                    detail.setScorePercent(scorePercent);
//                    
//                    // Calculate weighted score
//                    BigDecimal weightPercent = detail.getWeightPercent();
//                    if (weightPercent != null) {
//                        BigDecimal weightedScore = scorePercent.multiply(weightPercent)
//                                .divide(new BigDecimal("100"), 2, BigDecimal.ROUND_HALF_UP);
//                        detail.setWeightedScore(weightedScore);
//                    }
//                }
//                
//                detail.setUpdatedAt(LocalDateTime.now());
//                resultDetailService.save(detail);
//                
//                updatedDetails.add(KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO.builder()
//                        .detailId(detail.getId())
//                        .kpiName(detail.getKpiName())
//                        .oldActualValue(oldActual)
//                        .newActualValue(newActual)
//                        .build());
//                
//                hasChanges = true;
//            }
//        }
//        
//        if (!hasChanges) {
//            return KpiActualUpdateResponseDTO.builder()
//                    .success(true)
//                    .message("No changes were made")
//                    .employeeId(employee.getId())
//                    .employeeName(employee.getStaffName())
//                    .build();
//        }
//        
//        // 8. Recalculate total score and save to RESULT table
//        BigDecimal totalScore = BigDecimal.ZERO;
//        for (KpiResultDetailEntity d : existingDetails) {
//            if (d.getWeightedScore() != null) {
//                totalScore = totalScore.add(d.getWeightedScore());
//            }
//        }
//        
//        result.setTotalScore(totalScore);
//        
//        // Set rating
//        int scoreValue = totalScore.intValue();
//        if (scoreValue >= 86) {
//            result.setRatingValue(5);
//            result.setRatingLabel("Outstanding");
//        } else if (scoreValue >= 71) {
//            result.setRatingValue(4);
//            result.setRatingLabel("Good");
//        } else if (scoreValue >= 60) {
//            result.setRatingValue(3);
//            result.setRatingLabel("Meet Requirement");
//        } else if (scoreValue >= 40) {
//            result.setRatingValue(2);
//            result.setRatingLabel("Needs Improvement");
//        } else {
//            result.setRatingValue(1);
//            result.setRatingLabel("Unsatisfactory");
//        }
//        
//        result.setUpdatedAt(LocalDateTime.now());
//        resultService.save(result);
//        
//        log.info("Total score saved to RESULT table: {}", totalScore);
//        
//        return KpiActualUpdateResponseDTO.builder()
//                .success(true)
//                //.message(String.format("Successfully updated %d KPI values", updatedDetails.size()))
//                .employeeId(employee.getId())
//                .employeeName(employee.getStaffName())
//                .appraisalCycleId(cycle.getId())
//                .appraisalCycleName(cycle.getName())
//                .totalScore(totalScore)
//                .performanceRating(result.getRatingLabel())
//                .ratingValue(result.getRatingValue())
//                .updatedAt(LocalDateTime.now())
//                .updatedDetails(updatedDetails)
//                .build();
//    }
//
////    private KpiActualUpdateResponseDTO updateEmployeeActualValues(
////            KpiActualUpdateRequestDTO request,
////            AppraisalCycleEntity cycle,
////            KpiTemplateEntity template,
////            UserEntity currentUser) {
////        
////        log.info("=== EMPLOYEE UPDATE START ===");
////        log.info("Employee ID: {}, Cycle: {}, Template: {}", 
////                 request.getEmployeeId(), cycle.getName(), template.getName());
////        
////        UserEntity employee = userRepository.findById(request.getEmployeeId())
////                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + request.getEmployeeId()));
////        
////        if (!canUpdateActualValues(currentUser, employee)) {
////            throw new RuntimeException("You don't have permission to update actual values for this employee");
////        }
////        
////        KpiAssignmentEntity assignment = getAssignmentForTemplateAndEmployee(template, employee);
////        if (assignment == null) {
////            throw new RuntimeException("No KPI assignment found for template: " + template.getName());
////        }
////        
////        KpiResultEntity result = resultService.getOrCreateResult(
////            employee.getId(), cycle.getId(), assignment.getId(), template.getId(), template.getVersion());
////        
////        if (result.isLocked()) {
////            throw new RuntimeException("Cannot update: This KPI result is locked.");
////        }
////        
////        List<KpiResultDetailEntity> existingDetails = resultDetailService.getByResultId(result.getId());
////        
////        if (existingDetails == null || existingDetails.isEmpty()) {
////            existingDetails = createResultDetailsFromTemplate(result, assignment);
////            resultDetailService.saveAll(existingDetails);
////        }
////        
//////        List<KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO> updatedDetails = new ArrayList<>();
//////        boolean hasChanges = false;
//////        
//////        for (KpiActualDetailDTO detailDto : request.getKpiActualDetails()) {
//////            KpiResultDetailEntity detail = existingDetails.stream()
//////                    .filter(d -> d.getId().equals(detailDto.getTemplateDetailId()))
//////                    .findFirst()
//////                    .orElse(null);
//////            
//////            if (detail == null) {
//////                detail = existingDetails.stream()
//////                        .filter(d -> {
//////                            Long dbTemplateDetailId = d.getTemplateDetail() != null ? d.getTemplateDetail().getId() : null;
//////                            return dbTemplateDetailId != null && dbTemplateDetailId.equals(detailDto.getTemplateDetailId());
//////                        })
//////                        .findFirst()
//////                        .orElse(null);
//////            }
//////            
//////            if (detail == null) continue;
////        List<KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO> updatedDetails = new ArrayList<>();
////        boolean hasChanges = false;
////        
////        for (KpiActualDetailDTO detailDto : request.getKpiActualDetails()) {
////            KpiResultDetailEntity detail = null;
////            
////            // ✅ Try to find by customDetailId (from kpi_custom_detail)
////            if (detailDto.getCustomDetailId() != null) {
////                detail = existingDetails.stream()
////                        .filter(d -> d.getCustomDetail() != null && 
////                                     d.getCustomDetail().getId().equals(detailDto.getCustomDetailId()))
////                        .findFirst()
////                        .orElse(null);
////            }
////            
////            // Fallback: try by templateDetailId
////            if (detail == null && detailDto.getTemplateDetailId() != null) {
////                detail = existingDetails.stream()
////                        .filter(d -> d.getTemplateDetail() != null && 
////                                     d.getTemplateDetail().getId().equals(detailDto.getTemplateDetailId()))
////                        .findFirst()
////                        .orElse(null);
////            }
////            
////            // Fallback: try by result detail ID
////            if (detail == null && detailDto.getTemplateDetailId() != null) {
////                detail = existingDetails.stream()
////                        .filter(d -> d.getId().equals(detailDto.getTemplateDetailId()))
////                        .findFirst()
////                        .orElse(null);
////            }
////            
////            if (detail == null) {
////                log.warn("No matching detail found for customDetailId: {}, templateDetailId: {}", 
////                         detailDto.getCustomDetailId(), detailDto.getTemplateDetailId());
////                continue;
////            }
////            
////            BigDecimal oldActual = detail.getActualValue();
////            BigDecimal newActual = detailDto.getActualValue();
////            
////            if (oldActual != null && newActual != null && oldActual.compareTo(newActual) == 0) {
////                continue;
////            }
////            
////            BigDecimal target = detail.getTargetValue();
////            BigDecimal newScore = resultDetailService.calculateScorePercent(newActual, target);
////            BigDecimal newWeighted = resultDetailService.calculateWeightedScore(newScore, detail.getWeightPercent());
////            
////            detail.setActualValue(newActual);
////            detail.setScorePercent(newScore);
////            detail.setWeightedScore(newWeighted);
////            detail.setUpdatedAt(LocalDateTime.now());
////            
////            resultDetailService.save(detail);
////            
////            updatedDetails.add(KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO.builder()
////                    .detailId(detail.getId())
////                    .kpiName(detail.getKpiName())
////                    .oldActualValue(oldActual)
////                    .newActualValue(newActual)
////                    .build());
////            
////            hasChanges = true;
////        }
////        
////        if (!hasChanges) {
////            return KpiActualUpdateResponseDTO.builder()
////                    .success(true)
////                    .message("No changes were made")
////                    .employeeId(employee.getId())
////                    .employeeName(employee.getStaffName())
////                    .build();
////        }
////        
////        List<KpiResultDetailEntity> updatedDetailsList = resultDetailService.getByResultId(result.getId());
////        BigDecimal newTotalScore = resultDetailService.recalculateTotalScore(updatedDetailsList);
////        
////        int ratingValue = calculateRatingValue(newTotalScore);
////        String ratingLabel = getRatingLabel(ratingValue);
////        
////        result.setTotalScore(newTotalScore);
////        result.setRatingValue(ratingValue);
////        result.setRatingLabel(ratingLabel);
////        result.setUpdatedAt(LocalDateTime.now());
////        
////        resultService.save(result);
////        
////        return KpiActualUpdateResponseDTO.builder()
////                .success(true)
////                //.message(String.format("Successfully updated %d KPI values", updatedDetails.size()))
////                .employeeId(employee.getId())
////                .employeeName(employee.getStaffName())
////                .appraisalCycleId(cycle.getId())
////                .appraisalCycleName(cycle.getName())
////                .totalScore(newTotalScore)
////                .performanceRating(ratingLabel)
////                .ratingValue(ratingValue)
////                .updatedAt(LocalDateTime.now())
////                .updatedDetails(updatedDetails)
////                .build();
////    }
//
////    private KpiActualUpdateResponseDTO updateDepartmentActualValues(
////            KpiActualUpdateRequestDTO request,
////            AppraisalCycleEntity cycle,
////            KpiTemplateEntity template,
////            UserEntity currentUser) {
////        
////        log.info("=== DEPARTMENT UPDATE START ===");
////        
////        KpiAssignmentEntity assignment = kpiAssignmentRepository
////            .findByTemplateAndAssignmentType(template, AssignmentType.DEPARTMENT)
////            .orElseThrow(() -> new RuntimeException("Template is not assigned to any department"));
////        
////        DepartmentEntity department = assignment.getDepartment();
////        if (department == null) {
////            throw new RuntimeException("Department not found for this assignment");
////        }
////        
////        log.info("Updating department KPI for: {}", department.getName());
////        
////        KpiResultEntity departmentResult = resultService.getOrCreateResultForDepartment(
////            department.getId(), cycle.getId(), assignment.getId(), template.getId(), template.getVersion());
////        
////        if (departmentResult.isLocked()) {
////            throw new RuntimeException("Department KPI results are locked and cannot be edited");
////        }
////        
////        List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignment.getId());
////        
////        // If no custom details, create from template
////        if (customDetails.isEmpty() && template.getKpiDetails() != null && !template.getKpiDetails().isEmpty()) {
////            log.info("No custom details, creating from template details");
////            List<KpiCustomDetailEntity> newCustomDetails = new ArrayList<>();
////            for (KpiTemplateDetailEntity td : template.getKpiDetails()) {
////                KpiCustomDetailEntity newCustom = new KpiCustomDetailEntity();
////                newCustom.setAssignment(assignment);
////                newCustom.setKpiName(td.getKpiName());
////                newCustom.setCategory(td.getCategoryName());
////                newCustom.setTargetValue(td.getTargetValue());
////                newCustom.setUnit(td.getUnitName());
////                newCustom.setWeightPercent(td.getWeightPercent());
////                newCustom.setSortOrder(td.getSortOrder());
////                newCustomDetails.add(newCustom);
////            }
////            customDetailService.saveAll(newCustomDetails);
////            customDetails = newCustomDetails;  // ✅ Update reference
////        }
////        
////        log.info("Found {} custom details", customDetails.size());
////        
////        // ✅ Create a map for faster lookup by ID
////        Map<Long, KpiCustomDetailEntity> customDetailMap = customDetails.stream()
////            .collect(Collectors.toMap(KpiCustomDetailEntity::getId, cd -> cd));
////        
////        if (departmentResult.getId() != null) {
////            resultDetailService.deleteByResultId(departmentResult.getId());
////            departmentResult.getResultDetails().clear();
////        }
////        
////        List<KpiResultDetailEntity> newDetails = new ArrayList<>();
////        List<KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO> updatedDetails = new ArrayList<>();
////        
////        // ✅ Match by customDetailId from request
////        for (KpiActualDetailDTO detailDTO : request.getKpiActualDetails()) {
////            Long customDetailId = detailDTO.getCustomDetailId();  // ✅ Use customDetailId
////            Long templateDetailId = detailDTO.getTemplateDetailId();
////            
////            KpiCustomDetailEntity customDetail = null;
////            
////            // Try to find by customDetailId first
////            if (customDetailId != null) {
////                customDetail = customDetailMap.get(customDetailId);
////            }
////            
////            // If not found by customDetailId, try by index (fallback for backward compatibility)
////            if (customDetail == null && templateDetailId != null && templateDetailId < customDetails.size()) {
////                customDetail = customDetails.get(templateDetailId.intValue());
////                log.warn("Using index-based matching for custom detail, consider using customDetailId");
////            }
////            
////            if (customDetail == null) {
////                log.warn("Custom detail not found for id: {}, skipping", customDetailId);
////                continue;
////            }
////            
////            KpiResultDetailEntity detail = new KpiResultDetailEntity();
////            detail.setResult(departmentResult);
////            detail.setCustomDetail(customDetail);
////            detail.setActualValue(detailDTO.getActualValue());
////            detail.calculateScorePercent();
////            detail.calculateWeightedScore();
////            
////            newDetails.add(detail);
////            log.info("Added detail for KPI: {}, actual: {}", customDetail.getKpiName(), detailDTO.getActualValue());
////            
////            updatedDetails.add(KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO.builder()
////                    .detailId(customDetail.getId())
////                    .kpiName(customDetail.getKpiName())
////                    .newActualValue(detailDTO.getActualValue())
////                    .build());
////        }
////        
////        if (!newDetails.isEmpty()) {
////            resultDetailService.saveAll(newDetails);
////            departmentResult.getResultDetails().addAll(newDetails);
////        }
////        
////        departmentResult.calculateTotalScore();
////        log.info("Total score calculated: {}", departmentResult.getTotalScore());
////        
////        KpiResultEntity saved = kpiResultRepository.save(departmentResult);
////        log.info("Department result saved with ID: {}", saved.getId());
////        
////        BigDecimal totalScore = saved.getTotalScore() != null ? saved.getTotalScore() : BigDecimal.ZERO;
////        Integer ratingValue = saved.getRatingValue() != null ? saved.getRatingValue() : 0;
////        String ratingLabel = saved.getRatingLabel() != null ? saved.getRatingLabel() : "No Data";
////        
////        return KpiActualUpdateResponseDTO.builder()
////                .success(true)
////                //.message("Department KPI updated successfully for: " + department.getName())
////                .appraisalCycleId(cycle.getId())
////                .appraisalCycleName(cycle.getName())
////                .totalScore(totalScore)
////                .performanceRating(ratingLabel)
////                .ratingValue(ratingValue)
////                .updatedAt(LocalDateTime.now())
////                .updatedDetails(updatedDetails)
////                .build();
////    }
//    
//    private KpiActualUpdateResponseDTO updateDepartmentActualValues(
//            KpiActualUpdateRequestDTO request,
//            AppraisalCycleEntity cycle,
//            KpiTemplateEntity template,
//            UserEntity currentUser) {
//        
//        log.info("=== DEPARTMENT UPDATE START ===");
//        
//        // Get department ID from request
//        Long departmentId = request.getDepartmentId();
//        if (departmentId == null) {
//            throw new RuntimeException("Department ID is required");
//        }
//        
//        DepartmentEntity department = departmentRepository.findById(departmentId)
//            .orElseThrow(() -> new RuntimeException("Department not found with id: " + departmentId));
//        
//        // ✅ Get ONLY ACTIVE assignment for this template and department
//        KpiAssignmentEntity assignment = kpiAssignmentRepository
//            .findByDepartmentIdAndAssignmentTypeAndTemplateIdAndIsActiveTrue(
//                departmentId, 
//                AssignmentType.DEPARTMENT, 
//                template.getId())
//            .orElseThrow(() -> new RuntimeException(
//                String.format("No active assignment found for template '%s' in department '%s'", 
//                    template.getName(), department.getName())));
//        
//        log.info("Using assignment ID: {} for department: {} template: {}", 
//            assignment.getId(), department.getName(), template.getName());
//        
//        // Get or create result for THIS assignment
//        KpiResultEntity departmentResult = resultService.getOrCreateResultForDepartment(
//            department.getId(), cycle.getId(), assignment.getId(), template.getId(), template.getVersion());
//        
//        if (departmentResult.isLocked()) {
//            throw new RuntimeException("Department KPI results are locked and cannot be edited");
//        }
//        
//        // Get custom details for this assignment
//        List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignment.getId());
//        
//        // If no custom details, create from template
//        if (customDetails.isEmpty() && template.getKpiDetails() != null && !template.getKpiDetails().isEmpty()) {
//            log.info("No custom details, creating from template details");
//            List<KpiCustomDetailEntity> newCustomDetails = new ArrayList<>();
//            for (KpiTemplateDetailEntity td : template.getKpiDetails()) {
//                KpiCustomDetailEntity newCustom = new KpiCustomDetailEntity();
//                newCustom.setAssignment(assignment);
//                newCustom.setKpiName(td.getKpiName());
//                newCustom.setCategory(td.getCategoryName());
//                newCustom.setTargetValue(td.getTargetValue());
//                newCustom.setUnit(td.getUnitName());
//                newCustom.setWeightPercent(td.getWeightPercent());
//                newCustom.setSortOrder(td.getSortOrder());
//                newCustomDetails.add(newCustom);
//            }
//            customDetailService.saveAll(newCustomDetails);
//            customDetails = newCustomDetails;
//        }
//        
//        log.info("Found {} custom details for assignment ID: {}", customDetails.size(), assignment.getId());
//        
//        // Create map for lookup by custom detail ID
//        Map<Long, KpiCustomDetailEntity> customDetailMap = customDetails.stream()
//            .collect(Collectors.toMap(KpiCustomDetailEntity::getId, cd -> cd));
//        
//        // Get existing details for THIS result
//        List<KpiResultDetailEntity> existingDetails = resultDetailService.getByResultId(departmentResult.getId());
//        Map<Long, KpiResultDetailEntity> existingDetailMap = existingDetails.stream()
//            .filter(d -> d.getCustomDetail() != null)
//            .collect(Collectors.toMap(d -> d.getCustomDetail().getId(), d -> d));
//        
//        // Update or create details
//        List<KpiResultDetailEntity> detailsToSave = new ArrayList<>();
//        List<KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO> updatedDetails = new ArrayList<>();
//        
//        for (KpiActualDetailDTO detailDTO : request.getKpiActualDetails()) {
//            Long customDetailId = detailDTO.getCustomDetailId();
//            
//            KpiCustomDetailEntity customDetail = customDetailMap.get(customDetailId);
//            if (customDetail == null) {
//                log.warn("Custom detail not found for id: {}", customDetailId);
//                continue;
//            }
//            
//            KpiResultDetailEntity detail = existingDetailMap.get(customDetail.getId());
//            
//            if (detail == null) {
//                detail = new KpiResultDetailEntity();
//                detail.setResult(departmentResult);
//                detail.setCustomDetail(customDetail);
//            }
//            
//            detail.setActualValue(detailDTO.getActualValue());
//            detail.calculateScorePercent();
//            detail.calculateWeightedScore();
//            
//            detailsToSave.add(detail);
//            
//            updatedDetails.add(KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO.builder()
//                    .detailId(customDetail.getId())
//                    .kpiName(customDetail.getKpiName())
//                    .newActualValue(detailDTO.getActualValue())
//                    .build());
//        }
//        
//        // Save details and add to result's collection
//        if (!detailsToSave.isEmpty()) {
//            resultDetailService.saveAll(detailsToSave);
//            departmentResult.getResultDetails().clear();
//            departmentResult.getResultDetails().addAll(detailsToSave);
//            kpiResultRepository.save(departmentResult);
//        }
//        
//        // Calculate total score
//        departmentResult.calculateTotalScore();
//        log.info("Total score calculated: {}", departmentResult.getTotalScore());
//        
//        // Final save
//        KpiResultEntity saved = kpiResultRepository.save(departmentResult);
//        
//        BigDecimal totalScore = saved.getTotalScore() != null ? saved.getTotalScore() : BigDecimal.ZERO;
//        Integer ratingValue = saved.getRatingValue() != null ? saved.getRatingValue() : 0;
//        String ratingLabel = saved.getRatingLabel() != null ? saved.getRatingLabel() : "No Data";
//        
//        return KpiActualUpdateResponseDTO.builder()
//                .success(true)
//                .appraisalCycleId(cycle.getId())
//                .appraisalCycleName(cycle.getName())
//                .totalScore(totalScore)
//                .performanceRating(ratingLabel)
//                .ratingValue(ratingValue)
//                .updatedAt(LocalDateTime.now())
//                .updatedDetails(updatedDetails)
//                .build();
//    }
//
//    // ==================== HELPER METHODS ====================
//
//    private boolean canUpdateActualValues(UserEntity manager, UserEntity employee) {
//        if (manager == null) return false;
//        
//        if (isAdmin()) {
//            return true;
//        }
//        
//        if (hasAnyPermission("KPI:ASSIGN_TEAM_KPI", "KPI:UPDATE_KPI_ACTUAL","KPI:UPDATE_ALL_KPI_ACTUAL",
//        		"KPI:VIEW_OWN_KPI","KPI:VIEW_TEAM_KPI","KPI:VIEW_DEPARTMENT_KPI","KPI:VIEW_ALL_KPI")) {
//            //return reportingLineRepository.isManagerOf(manager.getId(), employee.getId());
//            return true;
//        }
//        
//        if (manager.getId().equals(employee.getId())) {
//            return false;
//        }
//        
//        return reportingLineRepository.isManagerOf(manager.getId(), employee.getId());
//    }
//
//    private UserEntity getCurrentUser() {
//        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
//        if (authentication == null || !authentication.isAuthenticated()) {
//            log.error("No authenticated user found in SecurityContext");
//            return null;
//        }
//        
//        String email = authentication.getName();
//        return userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("User not found: " + email));
//    }
//
//    private int calculateRatingValue(BigDecimal totalScore) {
//        if (totalScore == null) return 0;
//        int score = totalScore.intValue();
//        if (score >= 86) return 5;
//        if (score >= 71) return 4;
//        if (score >= 60) return 3;
//        if (score >= 40) return 2;
//        return 1;
//    }
//
//    private String getRatingLabel(int rating) {
//        switch (rating) {
//            case 5: return "Outstanding";
//            case 4: return "Good";
//            case 3: return "Meet Requirement";
//            case 2: return "Needs Improvement";
//            case 1: return "Unsatisfactory";
//            default: return "No Data";
//        }
//    }
//
//    private void assignTemplateToPosition(Long templateId, Long positionId) {
//        KpiAssignmentRequestDTO request = new KpiAssignmentRequestDTO();
//        request.setTemplateId(templateId);
//        request.setAssignmentType("POSITION");
//        request.setPositionId(positionId);
//        assignTemplate(request);
//    }
//    
//    private void assignTemplateToDepartment(Long templateId, Long departmentId) {
//        KpiAssignmentRequestDTO request = new KpiAssignmentRequestDTO();
//        request.setTemplateId(templateId);
//        request.setAssignmentType("DEPARTMENT");
//        request.setDepartmentId(departmentId);
//        assignTemplate(request);
//    }
//
//    private KpiAssignmentEntity getAssignmentForTemplateAndEmployee(KpiTemplateEntity template, UserEntity employee) {
//        List<KpiAssignmentEntity> individualAssignments = kpiAssignmentRepository.findAllByEmployeeId(employee.getId());
//        for (KpiAssignmentEntity assignment : individualAssignments) {
//            if (assignment.getTemplate() != null && assignment.getTemplate().getId().equals(template.getId())) {
//                return assignment;
//            }
//        }
//        
//        if (employee.getPosition() != null) {
//            List<KpiAssignmentEntity> positionAssignments = kpiAssignmentRepository.findAllByPositionId(employee.getPosition().getId());
//            for (KpiAssignmentEntity assignment : positionAssignments) {
//                if (assignment.getTemplate() != null && assignment.getTemplate().getId().equals(template.getId())) {
//                    return assignment;
//                }
//            }
//        }
//        
//        return null;
//    }
//
//    private List<KpiTemplateDetailEntity> createDetailsFromRequest(List<KpiDetailDTO> detailDTOs, KpiTemplateEntity template) {
//        return detailDTOs.stream()
//                .map(dto -> {
//                    KpiTemplateDetailEntity detail = new KpiTemplateDetailEntity();
//                    detail.setKpiName(dto.getKpiName());
//                    detail.setWeightPercent(dto.getWeightPercent());
//                    detail.setTargetValue(dto.getTargetValue());
//                    
//                    KpiCategoryEntity category = categoryService.getCategoryByName(dto.getCategoryName());
//                    detail.setCategory(category);
//                    detail.setCategoryName(category.getName());
//                    
//                    KpiUnitEntity unit = unitService.getUnitByName(dto.getUnitName());
//                    detail.setUnit(unit);
//                    detail.setUnitName(unit.getName());
//                    
//                    if (dto.getPriorityLevel() != null) {
//                        detail.setPriorityLevel(PriorityLevel.valueOf(dto.getPriorityLevel()));
//                    }
//                    
//                    if (dto.getSortOrder() != null) {
//                        detail.setSortOrder(dto.getSortOrder());
//                    }
//                    
//                    detail.setTemplate(template);
//                    return detail;
//                })
//                .collect(Collectors.toList());
//    }
//
//    public void assignTemplateToCycleIfNotExists(Long cycleId, Long templateId, UserEntity assignedBy) {
//        boolean alreadyAssigned = cycleTemplateAssignmentRepository
//            .existsByCycleIdAndTemplateId(cycleId, templateId);
//        
//        if (alreadyAssigned) {
//            log.info("Template {} is already assigned to cycle {}, skipping assignment", templateId, cycleId);
//            return;
//        }
//        
//        CycleTemplateAssignmentEntity assignment = new CycleTemplateAssignmentEntity();
//        assignment.setCycle(appraisalCycleRepository.findById(cycleId)
//                .orElseThrow(() -> new RuntimeException("Cycle not found")));
//        assignment.setTemplate(templateService.getById(templateId));
//        assignment.setAssignedBy(assignedBy);
//        assignment.setAssignedDate(LocalDate.now());
//        assignment.setIsActive(true);
//        
//        cycleTemplateAssignmentRepository.save(assignment);
//        log.info("Assigned template {} to cycle {}", templateId, cycleId);
//    }
//    
//    @Transactional(readOnly = true)
//    public Map<String, Object> getTemplatesPaginated(
//            int page, 
//            int size, 
//            String statusFilter, 
//            String searchTerm) {
//        
//        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
//        Page<KpiTemplateEntity> templatePage;
//        
//        TemplateStatus status = null;
//        if (statusFilter != null && !statusFilter.equals("ALL") && !statusFilter.equals("undefined")) {
//            try {
//                status = TemplateStatus.valueOf(statusFilter);
//            } catch (IllegalArgumentException e) {
//                // Invalid status, ignore
//            }
//        }
//        
//        if (searchTerm != null && !searchTerm.isEmpty()) {
//            if (status != null) {
//                templatePage = kpiTemplateRepository.findByStatusAndNameContainingIgnoreCaseWithFetch(
//                    status, searchTerm, pageable);
//            } else {
//                templatePage = kpiTemplateRepository.findByNameContainingIgnoreCaseWithFetch(searchTerm, pageable);
//            }
//        } else {
//            if (status != null) {
//                templatePage = kpiTemplateRepository.findByStatusWithFetch(status, pageable);
//            } else {
//                templatePage = kpiTemplateRepository.findAllWithFetch(pageable);
//            }
//        }
//        
//        List<KpiResponseDTO> content = templatePage.getContent().stream()
//                .map(template -> {
//                    List<KpiTemplateDetailEntity> details = detailService.getByTemplateId(template.getId());
//                    int kpiCount = details != null ? details.size() : 0;
//                    
//                    BigDecimal totalWeight = BigDecimal.ZERO;
//                    if (details != null && !details.isEmpty()) {
//                        totalWeight = details.stream()
//                                .map(KpiTemplateDetailEntity::getWeightPercent)
//                                .filter(w -> w != null)
//                                .reduce(BigDecimal.ZERO, BigDecimal::add);
//                    }
//                    
//                    boolean hasResults = resultDetailService.existsByTemplateId(template.getId());
//                    
//                    String createdByName = "System";
//                    if (template.getCreatedByAdmin() != null) {
//                        createdByName = template.getCreatedByAdmin().getStaffName();
//                    }
//                    
//                    return KpiResponseDTO.builder()
//                            .id(template.getId())
//                            .name(template.getName())
//                            .version(template.getVersion())
//                            .status(template.getStatus().toString())
//                            .isLatest(template.getIsLatest())
//                            .createdAt(template.getCreatedAt())
//                            .createdByAdminName(createdByName)
//                            .totalKpis(kpiCount)
//                            .totalWeight(totalWeight)
//                            .hasResults(hasResults)
//                            .build();
//                })
//                .collect(Collectors.toList());
//        
//        Map<String, Long> statusCounts = new HashMap<>();
//        statusCounts.put("ACTIVE", kpiTemplateRepository.countByStatus(TemplateStatus.ACTIVE));
//        statusCounts.put("INACTIVE", kpiTemplateRepository.countByStatus(TemplateStatus.INACTIVE));
//        statusCounts.put("ARCHIVED", kpiTemplateRepository.countByStatus(TemplateStatus.ARCHIVED));
//        statusCounts.put("TOTAL", kpiTemplateRepository.count());
//        
//        Map<String, Object> response = new HashMap<>();
//        response.put("content", content);
//        response.put("totalElements", templatePage.getTotalElements());
//        response.put("totalPages", templatePage.getTotalPages());
//        response.put("currentPage", templatePage.getNumber());
//        response.put("pageSize", templatePage.getSize());
//        response.put("statusCounts", statusCounts);
//        
//        return response;
//    }
//
//    // ==================== ADDITIONAL METHODS (Keep all your existing methods) ====================
//    
//    // The following methods are from your original file - keep them as is:
//    // - getTeamMembers()
//    // - getAvailableCycles()
//    // - getDepartmentsForFilter()
//    // - getPositionsForFilter()
//    // - getEmployeesForFilter()
//    // - getAllEmployeesForFilter()
//    // - bulkUpdateActualValues()
//    // - getActiveTemplatesForEmployee()
//    // - getResultLockStatus()
//    // - lockTemplate()
//    // - unlockTemplate()
//    // - isTemplateLocked()
//    // - getCycleEditStatus()
//    // - adminLockResult()
//    // - adminUnlockResult()
//    // - autoLockResultsByCycle()
//    // - adminBulkUnlockByCycle()
//    // - getAllTemplates()
//    // - getTemplateById()
//    // - getActiveTemplates()
//    // - getInactiveTemplates()
//    // - deleteTemplate()
//    // - restoreTemplate()
//    // - activateTemplate()
//    // - deactivateTemplate()
//    // - cloneToNewVersion()
//    // - getVersionHistory()
//    // - exportKpiTemplate()
//    // - getKpiHistory()
//    // - getSuggestedWeightRange()
//    // - getEmployeeKpiSummary()
//    // - validateKpiWeight()
//    // - getTemplateLibrary()
//    // - getDepartmentKpiComparison()
//    // - getAssignmentsByEmployee()
//    // - getAssignmentByPosition()
//    // - getAssignmentByDepartment()
//    // - getAllCategories()
//    // - getAllUnits()
//    // - getAllAssignments()
//    // - getAssignmentsByType()
//    // - searchAssignments()
//    // - unassignTemplate()
//    // - getAssignmentById()
//    // - getAllDepartmentsForFilter()
//    // - getPositionsByDepartment()
//    // - getEmployeesByPosition()
//    /// Helper method  * Get active assignments for employee in priority order:
//
//    private List<KpiAssignmentEntity> getActiveAssignmentsForEmployeeInCycle(UserEntity employee, Long cycleId) {
//        List<KpiAssignmentEntity> assignments = new ArrayList<>();
//        
//        // ✅ Check for Individual assignment first (highest priority)
//        Optional<KpiAssignmentEntity> individualAssignment = kpiAssignmentRepository
//                .findActiveByEmployeeIdAndCycleId(employee.getId(), cycleId);
//        
//        if (individualAssignment.isPresent()) {
//            assignments.add(individualAssignment.get());
//            log.info("Found individual assignment for employee: {}", employee.getStaffName());
//            return assignments; // Individual takes precedence
//        }
//        
//        // ✅ Check for Position assignment (if no individual)
//        if (employee.getPosition() != null) {
//            Optional<KpiAssignmentEntity> positionAssignment = kpiAssignmentRepository
//                    .findActiveByPositionIdAndCycleId(employee.getPosition().getId(), cycleId);
//            if (positionAssignment.isPresent()) {
//                assignments.add(positionAssignment.get());
//                log.info("Found position assignment for employee: {} via position: {}", 
//                         employee.getStaffName(), employee.getPosition().getName());
//                return assignments;
//            }
//        }
//        
//        // ✅ Check for Department assignment (if no position or individual)
//        if (employee.getDepartment() != null) {
//            Optional<KpiAssignmentEntity> departmentAssignment = kpiAssignmentRepository
//                    .findActiveByDepartmentIdAndCycleId(employee.getDepartment().getId(), cycleId);
//            if (departmentAssignment.isPresent()) {
//                assignments.add(departmentAssignment.get());
//                log.info("Found department assignment for employee: {} via department: {}", 
//                         employee.getStaffName(), employee.getDepartment().getName());
//                return assignments;
//            }
//        }
//        
//        log.warn("No active assignment found for employee: {} in cycle: {}", employee.getStaffName(), cycleId);
//        return assignments;
//    }
//    /**
//     * Create placeholder DTO for an assignment (new, no results yet)
//     * Checks if assignment has custom details, if yes use them, otherwise use template details
//     */
//    private EmployeeKpiTemplateGroupDTO createPlaceholderDTOForAssignment(
//            KpiAssignmentEntity assignment, 
//            UserEntity employee, 
//            int measurementNumber, 
//            Long cycleId) {
//        
//        KpiTemplateEntity template = assignment.getTemplate();
//        List<EmployeeKpiDTO> kpiList;
//        BigDecimal totalWeight;
//        int totalKpiCount;
//        boolean hasCustomDetails;
//        
//        // ✅ CHECK if this assignment has custom details in kpi_custom_detail table
//        List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignment.getId());
//        hasCustomDetails = customDetails != null && !customDetails.isEmpty();
//        
//        if (hasCustomDetails) {
//            // ✅ USE CUSTOM DETAILS (they contain all KPI information)
//            log.info("Assignment {} has {} custom details, using them for placeholder", 
//                     assignment.getId(), customDetails.size());
//            
//            kpiList = customDetails.stream().map(cd -> EmployeeKpiDTO.builder()
//                    .detailId(cd.getId())
//                    .kpiName(cd.getKpiName())
//                    .categoryName(cd.getCategory() != null ? cd.getCategory() : "")
//                    .targetValue(cd.getTargetValue())
//                    .unitName(cd.getUnit() != null ? cd.getUnit() : "")
//                    .weightPercent(cd.getWeightPercent())
//                    .actualValue(BigDecimal.ZERO)
//                    .scorePercent(BigDecimal.ZERO)
//                    .weightedScore(BigDecimal.ZERO)
//                    .hasActualValue(false)
//                    .isCustom(true)
//                    .isEditable(true)
//                    .employeeId(employee.getId())
//                    .employeeName(employee.getStaffName())
//                    .employeePosition(getCleanPositionName(employee))
//                    .employeeDepartment(getCleanDepartmentName(employee))
//                    .employeeEmail(employee.getEmail())
//                    .measurementNumber(measurementNumber)
//                    .measurementLocked(false)
//                    .build()
//            ).collect(Collectors.toList());
//            
//            totalWeight = customDetails.stream()
//                    .map(KpiCustomDetailEntity::getWeightPercent)
//                    .filter(w -> w != null)
//                    .reduce(BigDecimal.ZERO, BigDecimal::add);
//            totalKpiCount = customDetails.size();
//            
//        } else {
//            // ✅ USE ORIGINAL TEMPLATE DETAILS (no custom modifications)
//            log.info("Assignment {} has NO custom details, using template details", assignment.getId());
//            
//            List<KpiTemplateDetailEntity> templateDetails = detailService.getByTemplateId(template.getId());
//            
//            if (templateDetails == null || templateDetails.isEmpty()) {
//                log.error("Template {} has no KPI details!", template.getId());
//                return null;
//            }
//            
//            kpiList = templateDetails.stream().map(td -> {
//                String catName = td.getCategory() != null ? td.getCategory().getName() : 
//                                (td.getCategoryName() != null ? td.getCategoryName() : "");
//                String unitName = td.getUnit() != null ? td.getUnit().getName() : 
//                                (td.getUnitName() != null ? td.getUnitName() : "");
//                
//                return EmployeeKpiDTO.builder()
//                        .detailId(td.getId())
//                        .kpiName(td.getKpiName())
//                        .categoryName(catName)
//                        .targetValue(td.getTargetValue())
//                        .unitName(unitName)
//                        .weightPercent(td.getWeightPercent())
//                        .actualValue(BigDecimal.ZERO)
//                        .scorePercent(BigDecimal.ZERO)
//                        .weightedScore(BigDecimal.ZERO)
//                        .hasActualValue(false)
//                        .isCustom(false)
//                        .isEditable(true)
//                        .employeeId(employee.getId())
//                        .employeeName(employee.getStaffName())
//                        .employeePosition(getCleanPositionName(employee))
//                        .employeeDepartment(getCleanDepartmentName(employee))
//                        .employeeEmail(employee.getEmail())
//                        .measurementNumber(measurementNumber)
//                        .measurementLocked(false)
//                        .build();
//            }).collect(Collectors.toList());
//            
//            totalWeight = templateDetails.stream()
//                    .map(KpiTemplateDetailEntity::getWeightPercent)
//                    .filter(w -> w != null)
//                    .reduce(BigDecimal.ZERO, BigDecimal::add);
//            totalKpiCount = templateDetails.size();
//        }
//        
//        String assignmentTypeLabel = assignment.getAssignmentType().toString();
//        int totalMeasurements = resultService.getMeasurementCount(employee.getId(), cycleId);
//        AppraisalCycleEntity cycle = cycleService.getCycleById(cycleId);
//        boolean isCycleActive = "ACTIVE".equals(cycle.getStatus());
//        
//        return EmployeeKpiTemplateGroupDTO.builder()
//                .templateId(template.getId())
//                .resultId(null)  // No result yet
//                .templateName(template.getName() + " (" + assignmentTypeLabel + ")")
//                .templateVersion(template.getVersion())
//                .templateStatus(template.getStatus().toString())
//                .effectiveStartDate(template.getEffectiveStartDate())
//                .effectiveEndDate(template.getEffectiveEndDate())
//                .hasActualValues(false)
//                .isEditable(isCycleActive)  // Can edit if cycle is active
//                .isLatestVersion(template.getIsLatest() != null ? template.getIsLatest() : false)
//                .totalScore(BigDecimal.ZERO)
//                .ratingValue(0)
//                .ratingLabel("Not Started")
//                .totalKpiCount(totalKpiCount)
//                .totalWeight(totalWeight)
//                .kpis(kpiList)
//                .measurementNumber(measurementNumber)
//                .measurementCount(totalMeasurements)
//                .isLocked(false)
//                .canEdit(isCycleActive)
//                .canUnlock(false)
//                .assignmentType(assignmentTypeLabel)
//                .hasCustomDetails(hasCustomDetails)
//                .customKpiCount(hasCustomDetails ? totalKpiCount : 0)
//                .employeeId(employee.getId())
//                .employeeName(employee.getStaffName())
//                .employeePosition(getCleanPositionName(employee))
//                .employeeDepartment(getCleanDepartmentName(employee))
//                .employeeEmail(employee.getEmail())
//                .build();
//    }
//    
//
//  ///Department
//  private List<KpiAssignmentEntity> getActiveDepartmentAssignments(Long departmentId, Long cycleId) {
//      List<KpiAssignmentEntity> activeAssignments = new ArrayList<>();
//      List<KpiAssignmentEntity> departmentAssignments = assignmentService.getAllByDepartmentId(departmentId);
//      
//      for (KpiAssignmentEntity assignment : departmentAssignments) {
//          if (assignment.getAssignmentType() != AssignmentType.DEPARTMENT) continue;
//          if (assignment.getIsActive() == null || !assignment.getIsActive()) continue;
//          
//          KpiTemplateEntity template = assignment.getTemplate();
//          if (template == null || template.getStatus() != TemplateStatus.ACTIVE) continue;
//          
//          boolean isInCycle = cycleTemplateAssignmentRepository
//                  .existsByCycleIdAndTemplateId(cycleId, template.getId());
//          
//          if (isInCycle) activeAssignments.add(assignment);
//      }
//      return activeAssignments;
//  }
//
//  private DepartmentTemplateGroupDTO convertToDepartmentDTO(KpiResultEntity result) {
//      KpiTemplateEntity template = result.getTemplate();
//      KpiAssignmentEntity assignment = result.getAssignment();
//      List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignment.getId());
//      boolean hasCustomDetails = customDetails != null && !customDetails.isEmpty();
//      List<EmployeeKpiDTO> kpiDetails = new ArrayList<>();
//      
//      if (hasCustomDetails) {
//          for (KpiCustomDetailEntity cd : customDetails) {
//              KpiResultDetailEntity rd = result.getResultDetails().stream()
//                      .filter(d -> d.getCustomDetail() != null && d.getCustomDetail().getId().equals(cd.getId()))
//                      .findFirst().orElse(null);
//              
//              kpiDetails.add(EmployeeKpiDTO.builder()
//                      .detailId(cd.getId()).kpiName(cd.getKpiName())
//                      .categoryName(cd.getCategory() != null ? cd.getCategory() : "")
//                      .targetValue(cd.getTargetValue()).unitName(cd.getUnit() != null ? cd.getUnit() : "")
//                      .weightPercent(cd.getWeightPercent())
//                      .actualValue(rd != null && rd.getActualValue() != null ? rd.getActualValue() : BigDecimal.ZERO)
//                      .scorePercent(rd != null && rd.getScorePercent() != null ? rd.getScorePercent() : BigDecimal.ZERO)
//                      .weightedScore(rd != null && rd.getWeightedScore() != null ? rd.getWeightedScore() : BigDecimal.ZERO)
//                      .hasActualValue(rd != null && rd.getActualValue() != null && rd.getActualValue().compareTo(BigDecimal.ZERO) != 0)
//                      .isCustom(true).build());
//          }
//      } else {
//          List<KpiTemplateDetailEntity> templateDetails = detailService.getByTemplateId(template.getId());
//          for (KpiTemplateDetailEntity td : templateDetails) {
//              KpiResultDetailEntity rd = result.getResultDetails().stream()
//                      .filter(d -> d.getTemplateDetail() != null && d.getTemplateDetail().getId().equals(td.getId()))
//                      .findFirst().orElse(null);
//              
//              String categoryName = td.getCategory() != null ? td.getCategory().getName() : 
//                                   (td.getCategoryName() != null ? td.getCategoryName() : "");
//              String unitName = td.getUnit() != null ? td.getUnit().getName() : 
//                               (td.getUnitName() != null ? td.getUnitName() : "");
//              
//              kpiDetails.add(EmployeeKpiDTO.builder()
//                      .detailId(td.getId()).kpiName(td.getKpiName())
//                      .categoryName(categoryName).targetValue(td.getTargetValue())
//                      .unitName(unitName).weightPercent(td.getWeightPercent())
//                      .actualValue(rd != null && rd.getActualValue() != null ? rd.getActualValue() : BigDecimal.ZERO)
//                      .scorePercent(rd != null && rd.getScorePercent() != null ? rd.getScorePercent() : BigDecimal.ZERO)
//                      .weightedScore(rd != null && rd.getWeightedScore() != null ? rd.getWeightedScore() : BigDecimal.ZERO)
//                      .hasActualValue(rd != null && rd.getActualValue() != null && rd.getActualValue().compareTo(BigDecimal.ZERO) != 0)
//                      .isCustom(false).build());
//          }
//      }
//      
//      boolean hasActualValues = kpiDetails.stream().anyMatch(k -> k.getHasActualValue() != null && k.getHasActualValue());
//      boolean isEditable = !result.isLocked() && (result.getAppraisalCycle() == null || "ACTIVE".equals(result.getAppraisalCycle().getStatus()));
//      
//      return DepartmentTemplateGroupDTO.builder()
//              .templateId(template.getId()).resultId(result.getId())
//              .templateName(template.getName()).templateVersion(template.getVersion())
//              .effectiveStartDate(template.getEffectiveStartDate())
//              .effectiveEndDate(template.getEffectiveEndDate())
//              .isEditable(isEditable).kpis(kpiDetails)
//              .totalScore(result.getTotalScore() != null ? result.getTotalScore() : BigDecimal.ZERO)
//              .ratingValue(result.getRatingValue()).ratingLabel(result.getRatingLabel() != null ? result.getRatingLabel() : "No Data")
//              .isLocked(result.isLocked()).hasActualValues(hasActualValues)
//              .lastUpdatedAt(result.getUpdatedAt())
//              .hasCustomDetails(hasCustomDetails)
//              .customKpiCount(hasCustomDetails ? customDetails.size() : 0)
//              .build();
//  }
//
//  private DepartmentTemplateGroupDTO createDepartmentPlaceholderDTO(KpiAssignmentEntity assignment) {
//      KpiTemplateEntity template = assignment.getTemplate();
//      List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignment.getId());
//      boolean hasCustomDetails = customDetails != null && !customDetails.isEmpty();
//      List<EmployeeKpiDTO> kpiDetails = new ArrayList<>();
//      
//      if (hasCustomDetails) {
//          for (KpiCustomDetailEntity cd : customDetails) {
//              kpiDetails.add(EmployeeKpiDTO.builder()
//                      .detailId(cd.getId()).kpiName(cd.getKpiName())
//                      .categoryName(cd.getCategory() != null ? cd.getCategory() : "")
//                      .targetValue(cd.getTargetValue()).unitName(cd.getUnit() != null ? cd.getUnit() : "")
//                      .weightPercent(cd.getWeightPercent())
//                      .actualValue(BigDecimal.ZERO).scorePercent(BigDecimal.ZERO).weightedScore(BigDecimal.ZERO)
//                      .hasActualValue(false).isCustom(true).build());
//          }
//      } else {
//          List<KpiTemplateDetailEntity> templateDetails = detailService.getByTemplateId(template.getId());
//          for (KpiTemplateDetailEntity td : templateDetails) {
//              String categoryName = td.getCategory() != null ? td.getCategory().getName() : 
//                                   (td.getCategoryName() != null ? td.getCategoryName() : "");
//              String unitName = td.getUnit() != null ? td.getUnit().getName() : 
//                               (td.getUnitName() != null ? td.getUnitName() : "");
//              
//              kpiDetails.add(EmployeeKpiDTO.builder()
//                      .detailId(td.getId()).kpiName(td.getKpiName())
//                      .categoryName(categoryName).targetValue(td.getTargetValue())
//                      .unitName(unitName).weightPercent(td.getWeightPercent())
//                      .actualValue(BigDecimal.ZERO).scorePercent(BigDecimal.ZERO).weightedScore(BigDecimal.ZERO)
//                      .hasActualValue(false).isCustom(false).build());
//          }
//      }
//      
//      return DepartmentTemplateGroupDTO.builder()
//              .templateId(template.getId()).resultId(null)
//              .templateName(template.getName()).templateVersion(template.getVersion())
//              .effectiveStartDate(template.getEffectiveStartDate())
//              .effectiveEndDate(template.getEffectiveEndDate())
//              .isEditable(true).kpis(kpiDetails)
//              .totalScore(BigDecimal.ZERO).ratingValue(0).ratingLabel("Not Started")
//              .isLocked(false).hasActualValues(false).lastUpdatedAt(null)
//              .hasCustomDetails(hasCustomDetails)
//              .customKpiCount(hasCustomDetails ? customDetails.size() : 0)
//              .build();
//  }
//}




package com.spring.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.dto.ActiveTemplateDTO;
import com.spring.dto.CycleStatusDTO;
import com.spring.dto.DepartmentDto;
import com.spring.dto.DepartmentKpiComparisonDTO;
import com.spring.dto.DepartmentTemplateGroupDTO;
import com.spring.dto.EmployeeFilterDTO;
import com.spring.dto.EmployeeKpiDTO;
import com.spring.dto.EmployeeKpiTemplateGroupDTO;
import com.spring.dto.KpiActualUpdateRequestDTO;
import com.spring.dto.KpiActualUpdateRequestDTO.KpiActualDetailDTO;
import com.spring.dto.KpiActualUpdateResponseDTO;
import com.spring.dto.KpiAssignmentRequestDTO;
import com.spring.dto.KpiAssignmentResponseDTO;
import com.spring.dto.KpiDetailDTO;
import com.spring.dto.KpiResponseDTO;
import com.spring.dto.KpiSummaryDashboardDTO;
import com.spring.dto.KpiTemplateRequestDTO;
import com.spring.dto.LockResponseDTO;
import com.spring.dto.LockStatusDTO;
import com.spring.dto.PositionDto;
import com.spring.dto.TeamMemberDTO;
import com.spring.model.AppraisalCycleEntity;
import com.spring.model.AssignmentType;
import com.spring.model.CycleTemplateAssignmentEntity;
import com.spring.model.DepartmentEntity;
import com.spring.model.KpiAssignmentEntity;
import com.spring.model.KpiCategoryEntity;
import com.spring.model.KpiCustomDetailEntity;
import com.spring.model.KpiResultDetailEntity;
import com.spring.model.KpiResultEntity;
import com.spring.model.KpiTemplateDetailEntity;
import com.spring.model.KpiTemplateEntity;
import com.spring.model.KpiUnitEntity;
import com.spring.model.PositionEntity;
import com.spring.model.PriorityLevel;
import com.spring.model.TemplateStatus;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalCycleRepository;
import com.spring.repository.CycleTemplateAssignmentRepository;
import com.spring.repository.DepartmentRepository;
import com.spring.repository.KpiAssignmentRepository;
import com.spring.repository.KpiCategoryRepository;
import com.spring.repository.KpiCustomDetailRepository;
import com.spring.repository.KpiResultDetailRepository;
import com.spring.repository.KpiResultRepository;
import com.spring.repository.KpiTemplateRepository;
import com.spring.repository.KpiUnitRepository;
import com.spring.repository.PositionRepository;
import com.spring.repository.ReportingLineRepository;
import com.spring.repository.UserRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class KpiManagementService {
    
    private final KpiTemplateService templateService;
    private final KpiTemplateDetailService detailService;
    private final KpiAssignmentService assignmentService;
    private final KpiResultService resultService;
    private final KpiResultDetailService resultDetailService;
    private final KpiCustomDetailService customDetailService;
    private final KpiCategoryService categoryService;
    private final KpiUnitService unitService;
    private final KpiTemplateRepository kpiTemplateRepository;
    private final KpiResultDetailRepository kpiResultDetailRepository;
    private final KpiCategoryRepository categoryRepository;
    private final KpiUnitRepository unitRepository;
    private final UserRepository userRepository;
    private final KpiCustomDetailRepository customDetailRepository;
    private final KpiResultRepository kpiResultRepository;
    private final PositionRepository positionRepository;
    private final DepartmentRepository departmentRepository;
    private final AuditLogService auditLogService;
    private final ReportingLineRepository reportingLineRepository;
    private final AppraisalCycleRepository appraisalCycleRepository;
    private final KpiAssignmentRepository kpiAssignmentRepository;
    private final CycleTemplateAssignmentRepository cycleTemplateAssignmentRepository;
    private final CycleService cycleService;
    private final EntityManager entityManager;
    private final ModelMapper modelMapper;  // ✅ ADDED ModelMapper

    // ==================== PERMISSION HELPER METHODS ====================

    private boolean hasPermission(String permission) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream()
            .anyMatch(grantedAuthority -> grantedAuthority.getAuthority().equals(permission));
    }

    private boolean hasAnyPermission(String... permissions) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream()
            .anyMatch(grantedAuthority -> {
                for (String permission : permissions) {
                    if (grantedAuthority.getAuthority().equals(permission)) {
                        return true;
                    }
                }
                return false;
            });
    }

    private boolean isAdmin() {
        return hasAnyPermission("ROLE_ADMIN", "ADMIN");
    }
    
    // ==================== Get Team Members ====================
    @Transactional(readOnly = true)
    public List<TeamMemberDTO> getTeamMembers() {
        UserEntity currentUser = getCurrentUser();
        if (currentUser == null) {
            log.warn("No current user found for getTeamMembers");
            return new ArrayList<>();
        }
        
        List<UserEntity> employees = new ArrayList<>();
        boolean isAdminUser = isAdmin();
        
        if (isAdminUser) {
            employees = userRepository.findAllEmployeesWithPositionAndDepartment();
            log.info("Admin user {} fetching all employees (total: {})", 
                     currentUser.getEmail(), employees.size());
        } else {
            employees = reportingLineRepository.findSubordinatesByManagerId(currentUser.getId());
            log.info("Manager user {} fetching team members (count: {})", 
                     currentUser.getEmail(), employees.size());
        }
        
        AppraisalCycleEntity currentCycle = cycleService.getCurrentActiveCycleOrNull();
        Long activeCycleId = currentCycle != null ? currentCycle.getId() : null;
        String activeCycleName = currentCycle != null ? currentCycle.getName() : "No Active Cycle";
        
        log.info("Current active cycle: {} (ID: {})", activeCycleName, activeCycleId);
        
        final Long cycleIdForQuery = activeCycleId;
        
        return employees.stream().map(emp -> {
            TeamMemberDTO dto = new TeamMemberDTO();
            dto.setId(emp.getId());
            dto.setStaffNo(emp.getStaffNo());
            dto.setStaffName(emp.getStaffName());
            dto.setEmail(emp.getEmail());
            dto.setPositionName(emp.getPosition() != null ? emp.getPosition().getName() : null);
            dto.setDepartmentName(emp.getDepartment() != null ? emp.getDepartment().getName() : null);
            
            if (cycleIdForQuery != null) {
                try {
                    KpiAssignmentEntity activeAssignment = assignmentService.getActiveAssignmentForEmployee(emp);
                    
                    if (activeAssignment != null && activeAssignment.getTemplate() != null) {
                        KpiResultEntity result = resultService.getByEmployeeAndCycleAndTemplate(
                            emp.getId(), cycleIdForQuery, activeAssignment.getTemplate().getId());
                        
                        if (result != null) {
                            dto.setLastUpdateDate(result.getUpdatedAt());
                            dto.setTotalScore(result.getTotalScore());
                            int rating = calculateRatingValue(result.getTotalScore());
                            dto.setRatingLabel(getRatingLabel(rating));
                            dto.setCycleName(activeCycleName);
                            dto.setTemplateName(activeAssignment.getTemplate().getName());
                        } else {
                            dto.setTotalScore(BigDecimal.ZERO);
                            dto.setRatingLabel("Not Started");
                            dto.setCycleName(activeCycleName);
                            dto.setTemplateName(activeAssignment.getTemplate().getName());
                        }
                    } else {
                        log.debug("No active assignment found for employee: {}", emp.getStaffName());
                        dto.setTotalScore(BigDecimal.ZERO);
                        dto.setRatingLabel("No Assignment");
                        dto.setCycleName(activeCycleName);
                    }
                } catch (Exception e) {
                    log.warn("Could not fetch result for employee {} in cycle {}: {}", 
                             emp.getId(), cycleIdForQuery, e.getMessage());
                    dto.setTotalScore(BigDecimal.ZERO);
                    dto.setRatingLabel("Error");
                    dto.setCycleName(activeCycleName);
                }
            } else {
                log.warn("No active cycle found for team member display");
                dto.setTotalScore(BigDecimal.ZERO);
                dto.setRatingLabel("No Active Cycle");
                dto.setCycleName("No Active Cycle");
            }
            
            return dto;
        }).collect(Collectors.toList());
    }
    
    // ==================== Get Available Cycles ====================
    @Transactional(readOnly = true)
    public List<AppraisalCycleEntity> getAvailableCycles() {
        return appraisalCycleRepository.findAllOrderByStartDateDesc();
    }
    
    // ==================== Get Departments for Filter ====================
    @Transactional(readOnly = true)
    public List<DepartmentDto> getDepartmentsForFilter() {
        UserEntity currentUser = getCurrentUser();
        List<DepartmentEntity> departments;
        
        boolean isAdminUser = isAdmin();
        
        if (isAdminUser) {
            departments = departmentRepository.findAll();
        } else {
            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
            if (!subordinateIds.isEmpty()) {
                departments = departmentRepository.findDistinctByEmployeeIds(subordinateIds);
            } else {
                departments = new ArrayList<>();
            }
        }
        
        return departments.stream()
                .map(d -> DepartmentDto.builder()
                        .id(d.getId())
                        .code(d.getCode())
                        .name(d.getName())
                        .parentDepartmentId(d.getParentDepartment() != null ? d.getParentDepartment().getId() : null)
                        .parentDepartmentName(d.getParentDepartment() != null ? d.getParentDepartment().getName() : null)
                        .isActive(d.getIsActive())
                        .build())
                .collect(Collectors.toList());
    }
    
    // ==================== Get Positions for Filter ====================
    @Transactional(readOnly = true)
    public List<PositionDto> getPositionsForFilter(Long departmentId) {
        UserEntity currentUser = getCurrentUser();
        List<PositionEntity> positions;
        
        boolean isAdminUser = isAdmin();
        
        if (isAdminUser) {
            if (departmentId != null) {
                positions = positionRepository.findByDepartmentId(departmentId);
            } else {
                positions = positionRepository.findAll();
            }
        } else {
            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
            if (!subordinateIds.isEmpty()) {
                if (departmentId != null) {
                    positions = positionRepository.findByDepartmentIdAndEmployeeIds(departmentId, subordinateIds);
                } else {
                    positions = positionRepository.findDistinctByEmployeeIds(subordinateIds);
                }
            } else {
                positions = new ArrayList<>();
            }
        }
        
        return positions.stream()
                .map(p -> PositionDto.builder()
                        .id(p.getId())
                        .name(p.getName())
                        .levelCode(p.getLevelCode() != null ? p.getLevelCode().toString() : null)
                        .description(p.getDescription())
                        .isSystem(p.getIsSystem())
                        .isActive(p.getIsActive())
                        .build())
                .collect(Collectors.toList());
    }

    // ==================== Get Employees for Filter ====================
    @Transactional(readOnly = true)
    public List<EmployeeFilterDTO> getEmployeesForFilter(Long positionId) {
        UserEntity currentUser = getCurrentUser();
        List<UserEntity> employees;
        
        boolean isAdminUser = isAdmin();
        
        if (isAdminUser) {
            if (positionId != null) {
                employees = userRepository.findByPositionId(positionId);
            } else {
                employees = userRepository.findAllEmployeesWithPositionAndDepartment();
            }
        } else {
            employees = reportingLineRepository.findSubordinatesByManagerId(currentUser.getId());
            if (positionId != null && !employees.isEmpty()) {
                employees = employees.stream()
                        .filter(e -> e.getPosition() != null && e.getPosition().getId().equals(positionId))
                        .collect(Collectors.toList());
            }
        }
        
        return employees.stream()
                .map(e -> EmployeeFilterDTO.builder()
                        .id(e.getId())
                        .staffNo(e.getStaffNo())
                        .staffName(e.getStaffName())
                        .email(e.getEmail())
                        .gender(e.getGender() != null ? e.getGender().toString() : null)
                        .positionId(e.getPosition() != null ? e.getPosition().getId() : null)
                        .positionName(e.getPosition() != null ? e.getPosition().getName() : null)
                        .levelCode(e.getPosition() != null && e.getPosition().getLevelCode() != null ? 
                                   e.getPosition().getLevelCode().toString() : null)
                        .departmentId(e.getDepartment() != null ? e.getDepartment().getId() : null)
                        .departmentName(e.getDepartment() != null ? e.getDepartment().getName() : null)
                        .isActive(e.getIsActive())
                        .staffType(e.getStaffType() != null ? e.getStaffType().toString() : null)
                        .build())
                .collect(Collectors.toList());
    }
    
    // ==================== Get All Employees for Filter ====================
    public List<EmployeeFilterDTO> getAllEmployeesForFilter() {
        if (!isAdmin()) {
            log.warn("Non-admin user tried to access all employees filter");
            return Collections.emptyList();
        }
        
        return userRepository.findAllEmployeesWithPositionAndDepartment().stream()
                .map(this::convertToEmployeeFilterDTO)
                .collect(Collectors.toList());
    }
    
    // ==================== Bulk Update Actual Values ====================
    @Transactional
    public List<KpiActualUpdateResponseDTO> bulkUpdateActualValues(List<KpiActualUpdateRequestDTO> requests) {
        List<KpiActualUpdateResponseDTO> responses = new ArrayList<>();
        
        for (KpiActualUpdateRequestDTO request : requests) {
            try {
                KpiActualUpdateResponseDTO response = updateActualValues(request);
                responses.add(response);
            } catch (Exception e) {
                log.error("Failed to update for employee: {}, error: {}", request.getEmployeeId(), e.getMessage());
                responses.add(KpiActualUpdateResponseDTO.builder()
                        .success(false)
                        .employeeId(request.getEmployeeId())
                        .message("Failed: " + e.getMessage())
                        .build());
            }
        }
        
        return responses;
    }

    // ==================== Get Active Templates for Employee ====================
    @Transactional(readOnly = true)
    public List<ActiveTemplateDTO> getActiveTemplatesForEmployee(Long employeeId, Long cycleId) {
        UserEntity employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        AppraisalCycleEntity cycle = cycleService.getCycleById(cycleId);
        
        List<KpiTemplateEntity> templates = getActiveTemplatesForEmployee(employee, cycle);
        
        List<ActiveTemplateDTO> result = new ArrayList<>();
        
        for (KpiTemplateEntity template : templates) {
            KpiAssignmentEntity assignment = getAssignmentForTemplateAndEmployee(template, employee);
            KpiResultEntity resultEntity = assignment != null ? 
                resultService.getByEmployeeAndCycleAndTemplate(employeeId, cycleId, template.getId()) : null;
            
            List<KpiResultDetailEntity> details = resultEntity != null ? 
                resultDetailService.getByResultId(resultEntity.getId()) : new ArrayList<>();
            
            long completedCount = details.stream()
                    .filter(d -> d.getActualValue() != null && d.getActualValue().compareTo(BigDecimal.ZERO) > 0)
                    .count();
            
            result.add(ActiveTemplateDTO.builder()
                    .templateId(template.getId())
                    .templateName(template.getName())
                    .templateVersion(template.getVersion())
                    .effectiveStartDate(template.getEffectiveStartDate())
                    .effectiveEndDate(template.getEffectiveEndDate())
                    .isActive(template.getStatus() == TemplateStatus.ACTIVE)
                    .isLatestVersion(template.getIsLatest())
                    .hasResult(resultEntity != null)
                    .hasActualValues(resultEntity != null && resultEntity.getTotalScore() != null && 
                                    resultEntity.getTotalScore().compareTo(BigDecimal.ZERO) > 0)
                    .resultId(resultEntity != null ? resultEntity.getId() : null)
                    .totalScore(resultEntity != null ? resultEntity.getTotalScore() : BigDecimal.ZERO)
                    .totalKpiCount(details.size())
                    .completedKpiCount((int) completedCount)
                    .build());
        }
        
        return result;
    }

    // ==================== Lock/Unlock Template Methods ====================
    @Transactional(readOnly = true)
    public LockStatusDTO getResultLockStatus(Long resultId) {
        KpiResultEntity result = resultService.getById(resultId);
        UserEntity currentUser = getCurrentUser();
        boolean isAdminUser = isAdmin();
        
        boolean isCycleActive = result.getAppraisalCycle() != null && 
                                "ACTIVE".equals(result.getAppraisalCycle().getStatus());
        
        boolean canEdit = !result.isLocked() && isCycleActive;
        boolean canUnlock = isAdminUser && result.isLocked();
        boolean canLock = isAdminUser && !result.isLocked();
        
        return LockStatusDTO.builder()
                .resultId(result.getId())
                .isLocked(result.isLocked())
                .lockedAt(result.getLockedAt())
                .lockedBy(result.getLockedBy() != null ? result.getLockedBy().getStaffName() : null)
                .lockReason(result.getLockReason())
                .unlockedAt(result.getUnlockedAt())
                .unlockedBy(result.getUnlockedBy() != null ? result.getUnlockedBy().getStaffName() : null)
                .unlockReason(result.getUnlockReason())
                .canEdit(canEdit)
                .canUnlock(canUnlock)
                .canLock(canLock)
                .isCycleActive(isCycleActive)
                .cycleStatus(result.getAppraisalCycle() != null ? result.getAppraisalCycle().getStatus() : null)
                .build();
    }
    
    @Transactional
    public void lockTemplate(Long templateId, String reason) {
        log.info("Locking template: {}, reason: {}", templateId, reason);
        
        KpiTemplateEntity template = templateService.getById(templateId);
        
        if (template.getStatus() == TemplateStatus.ARCHIVED) {
            throw new RuntimeException("Cannot lock an archived template");
        }
        
        if (template.getStatus() == TemplateStatus.LOCKED) {
            throw new RuntimeException("Template is already locked");
        }
        
        templateService.lockTemplate(templateId, reason);
        
        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "LOCK", 
            "Locked template: " + template.getName() + " (v" + template.getVersion() + "). Reason: " + reason);
    }

    @Transactional
    public void unlockTemplate(Long templateId, String reason) {
        log.info("Unlocking template: {}, reason: {}", templateId, reason);
        
        KpiTemplateEntity template = templateService.getById(templateId);
        
        if (template.getStatus() != TemplateStatus.LOCKED) {
            throw new RuntimeException("Template is not locked. Current status: " + template.getStatus());
        }
        
        templateService.unlockTemplate(templateId, reason);
        
        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "UNLOCK", 
            "Unlocked template: " + template.getName() + " (v" + template.getVersion() + "). Reason: " + reason);
    }

    @Transactional(readOnly = true)
    public boolean isTemplateLocked(Long templateId) {
        return templateService.isTemplateLocked(templateId);
    }

    // ==================== Cycle Status ====================
    @Transactional(readOnly = true)
    public CycleStatusDTO getCycleEditStatus(Long cycleId) {
        AppraisalCycleEntity cycle = cycleService.getCycleById(cycleId);
        UserEntity currentUser = getCurrentUser();
        boolean isAdminUser = isAdmin();
        
        boolean canEdit = false;
        boolean canUnlock = false;
        String message;
        
        switch (cycle.getStatus()) {
            case "ACTIVE":
                canEdit = true;
                message = "Cycle is active. You can edit KPI values.";
                break;
            case "COMPLETED":
                canEdit = isAdminUser;
                canUnlock = isAdminUser;
                message = isAdminUser ? 
                    "Cycle is completed. As admin, you can unlock results to edit." :
                    "Cycle is completed. Contact admin to make changes.";
                break;
            case "LOCKED":
                canEdit = isAdminUser;
                canUnlock = isAdminUser;
                message = isAdminUser ?
                    "Cycle is locked. As admin, you can unlock results to edit." :
                    "Cycle is locked. Contact admin to make changes.";
                break;
            case "PENDING":
                message = "Cycle has not started yet. No edits allowed.";
                break;
            case "ARCHIVED":
                message = "Cycle is archived. No further changes allowed.";
                break;
            default:
                message = "Unknown cycle status.";
        }
        
        return CycleStatusDTO.builder()
                .cycleId(cycle.getId())
                .cycleName(cycle.getName())
                .status(cycle.getStatus())
                .startDate(cycle.getStartDate())
                .endDate(cycle.getEndDate())
                .canEdit(canEdit)
                .canUnlock(canUnlock)
                .isAdmin(isAdminUser)
                .message(message)
                .build();
    }

    // ==================== Admin Lock/Unlock Methods ====================
    @Transactional
    public LockResponseDTO adminLockResult(Long resultId, String reason) {
        UserEntity currentUser = getCurrentUser();
        
        if (!isAdmin()) {
            throw new RuntimeException("Only admin can lock KPI results");
        }
        
        KpiResultEntity result = resultService.getById(resultId);
        
        if (result.isLocked()) {
            throw new RuntimeException("Result is already locked");
        }
        
        result.lock(currentUser, reason);
        resultService.save(result);
        
        auditLogService.logSuccess(currentUser, "KPI_RESULT", "MANUAL_LOCK",
                String.format("Manually locked result ID: %d. Reason: %s", resultId, reason));
        
        return LockResponseDTO.builder()
                .success(true)
                .resultId(resultId)
                .action("LOCK")
                //.message("Result locked successfully")
                .performedAt(LocalDateTime.now())
                .performedBy(currentUser.getStaffName())
                .build();
    }

    @Transactional
    public LockResponseDTO adminUnlockResult(Long resultId, String reason) {
        UserEntity currentUser = getCurrentUser();
        
        if (!isAdmin()) {
            throw new RuntimeException("Only admin can unlock KPI results");
        }
        
        KpiResultEntity result = resultService.getById(resultId);
        
        if (!result.isLocked()) {
            throw new RuntimeException("Result is not locked");
        }
        
        result.unlock(currentUser, reason);
        resultService.save(result);
        
        auditLogService.logSuccess(currentUser, "KPI_RESULT", "MANUAL_UNLOCK",
                String.format("Manually unlocked result ID: %d. Reason: %s", resultId, reason));
        
        return LockResponseDTO.builder()
                .success(true)
                .resultId(resultId)
                .action("UNLOCK")
                //.message("Result unlocked successfully")
                .performedAt(LocalDateTime.now())
                .performedBy(currentUser.getStaffName())
                .build();
    }

    @Transactional
    public void autoLockResultsByCycle(Long cycleId, String reason) {
        List<KpiResultEntity> results = resultService.getAllByCycleId(cycleId);
        UserEntity systemUser = userRepository.findById(1L)
                .orElseThrow(() -> new RuntimeException("System user not found"));
        
        int lockedCount = 0;
        
        for (KpiResultEntity result : results) {
            if (!result.isLocked()) {
                result.lock(systemUser, reason);
                resultService.save(result);
                lockedCount++;
            }
        }
        
        log.info("Auto-locked {} results for cycle ID: {}", lockedCount, cycleId);
        
        auditLogService.logSuccess(systemUser, "KPI_RESULT", "AUTO_LOCK",
                String.format("Auto-locked %d results for cycle ID: %d. Reason: %s", 
                             lockedCount, cycleId, reason));
    }

    @Transactional
    public int adminBulkUnlockByCycle(Long cycleId, String reason) {
        UserEntity currentUser = getCurrentUser();
        
        if (!isAdmin()) {
            throw new RuntimeException("Only admin can bulk unlock");
        }
        
        List<KpiResultEntity> results = resultService.getAllByCycleId(cycleId);
        int unlockedCount = 0;
        
        for (KpiResultEntity result : results) {
            if (result.isLocked()) {
                result.unlock(currentUser, reason);
                resultService.save(result);
                unlockedCount++;
            }
        }
        
        auditLogService.logSuccess(currentUser, "KPI_RESULT", "BULK_UNLOCK",
                String.format("Bulk unlocked %d results for cycle ID: %d. Reason: %s", 
                             unlockedCount, cycleId, reason));
        
        return unlockedCount;
    }

    // ==================== Additional Helper Methods ====================
    
    private List<KpiTemplateEntity> getActiveTemplatesForEmployee(UserEntity employee, AppraisalCycleEntity cycle) {
        List<KpiTemplateEntity> templates = new ArrayList<>();
        
        List<KpiAssignmentEntity> individualAssignments = kpiAssignmentRepository.findAllByEmployeeId(employee.getId());
        for (KpiAssignmentEntity assignment : individualAssignments) {
            KpiTemplateEntity template = assignment.getTemplate();
            if (isTemplateActiveInCycle(template, cycle)) {
                templates.add(template);
            }
        }
        
        if (employee.getPosition() != null) {
            List<KpiAssignmentEntity> positionAssignments = kpiAssignmentRepository.findAllByPositionId(employee.getPosition().getId());
            for (KpiAssignmentEntity assignment : positionAssignments) {
                KpiTemplateEntity template = assignment.getTemplate();
                if (isTemplateActiveInCycle(template, cycle)) {
                    if (templates.stream().noneMatch(t -> t.getId().equals(template.getId()))) {
                        templates.add(template);
                    }
                }
            }
        }
        
        if (employee.getDepartment() != null) {
            List<KpiAssignmentEntity> departmentAssignments = kpiAssignmentRepository.findAllByDepartmentId(employee.getDepartment().getId());
            for (KpiAssignmentEntity assignment : departmentAssignments) {
                KpiTemplateEntity template = assignment.getTemplate();
                if (isTemplateActiveInCycle(template, cycle)) {
                    if (templates.stream().noneMatch(t -> t.getId().equals(template.getId()))) {
                        templates.add(template);
                    }
                }
            }
        }
        
        templates.sort((a, b) -> b.getVersion().compareTo(a.getVersion()));
        
        return templates;
    }

    private boolean isTemplateActiveInCycle(KpiTemplateEntity template, AppraisalCycleEntity cycle) {
        if (template == null || cycle == null) return false;
        if (template.getStatus() != TemplateStatus.ACTIVE) return false;
        
        List<CycleTemplateAssignmentEntity> cycleAssignments = cycleTemplateAssignmentRepository
            .findByTemplateId(template.getId());
        
        boolean isInCycle = cycleAssignments.stream()
            .anyMatch(cta -> cta.getCycle().getId().equals(cycle.getId()) && 
                            cta.getIsActive() != null && 
                            cta.getIsActive());
        
        if (!isInCycle) return false;
        
        LocalDate today = LocalDate.now();
        if (template.getEffectiveStartDate() != null && template.getEffectiveStartDate().isAfter(today)) {
            return false;
        }
        if (template.getEffectiveEndDate() != null && template.getEffectiveEndDate().isBefore(today)) {
            return false;
        }
        
        return true;
    }

    // ==================== Template Management Methods ====================
    
    public List<KpiResponseDTO> getAllTemplates() {
        List<KpiTemplateEntity> allTemplates = templateService.getAllTemplatesIncludingArchived();
        
        return allTemplates.stream()
                .map(t -> {
                    UserEntity createdBy = t.getCreatedByAdmin();
                    String createdByName = "System";
                    if (createdBy != null) {
                        createdByName = createdBy.getStaffName();
                    }
                    
                    List<KpiTemplateDetailEntity> details = detailService.getByTemplateId(t.getId());
                    int kpiCount = details.size();
                    
                    BigDecimal totalWeight = details.stream()
                            .map(KpiTemplateDetailEntity::getWeightPercent)
                            .filter(w -> w != null)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    
                    boolean hasResults = resultDetailService.existsByTemplateId(t.getId());
                    
                    return KpiResponseDTO.builder()
                            .id(t.getId())
                            .name(t.getName())
                            .version(t.getVersion())
                            .status(t.getStatus().toString())
                            .isLatest(t.getIsLatest())
                            .createdAt(t.getCreatedAt())
                            .createdByAdminName(createdByName)
                            .totalKpis(kpiCount)
                            .totalWeight(totalWeight)
                            .kpiDetails(details)
                            .hasResults(hasResults)
                            .build();
                })
                .collect(Collectors.toList());
    }

//    public KpiResponseDTO getTemplateById(Long templateId) {
//        KpiTemplateEntity template = templateService.getByIdWithDetails(templateId);
//        List<KpiTemplateDetailEntity> kpiDetails = template.getKpiDetails();
//        int kpiCount = kpiDetails != null ? kpiDetails.size() : 0;
//        
//        BigDecimal totalWeight = BigDecimal.ZERO;
//        if (kpiDetails != null) {
//            totalWeight = kpiDetails.stream()
//                    .map(KpiTemplateDetailEntity::getWeightPercent)
//                    .filter(w -> w != null)
//                    .reduce(BigDecimal.ZERO, BigDecimal::add);
//        }
//        
//        boolean hasResults = resultDetailService.existsByTemplateId(templateId);
//        
//        return KpiResponseDTO.builder()
//                .id(template.getId())
//                .name(template.getName())
//                .version(template.getVersion())
//                .status(template.getStatus().toString())
//                .isLatest(template.getIsLatest())
//                .createdByAdminName(template.getCreatedByAdmin() != null ? 
//                        template.getCreatedByAdmin().getStaffName() : null)
//                .createdAt(template.getCreatedAt())
//                .totalKpis(kpiCount)
//                .totalWeight(totalWeight)
//                .kpiDetails(kpiDetails)
//                .hasResults(hasResults)
//                .build();
//    }
    
    public KpiResponseDTO getTemplateById(Long templateId) {
        KpiTemplateEntity template = templateService.getByIdWithDetails(templateId);
        List<KpiTemplateDetailEntity> kpiDetails = template.getKpiDetails();
        int kpiCount = kpiDetails != null ? kpiDetails.size() : 0;
        
        BigDecimal totalWeight = BigDecimal.ZERO;
        if (kpiDetails != null) {
            totalWeight = kpiDetails.stream()
                    .map(KpiTemplateDetailEntity::getWeightPercent)
                    .filter(w -> w != null)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
        }
        
        // ✅ CRITICAL FIX: Ensure categoryName and unitName are populated
        if (kpiDetails != null) {
            for (KpiTemplateDetailEntity detail : kpiDetails) {
                // Set categoryName from category entity if missing
                if ((detail.getCategoryName() == null || detail.getCategoryName().isEmpty()) 
                        && detail.getCategory() != null) {
                    detail.setCategoryName(detail.getCategory().getName());
                    log.info("Fixed categoryName for detail {}: '{}'", 
                             detail.getId(), detail.getCategoryName());
                }
                
                // Set unitName from unit entity if missing
                if ((detail.getUnitName() == null || detail.getUnitName().isEmpty()) 
                        && detail.getUnit() != null) {
                    detail.setUnitName(detail.getUnit().getName());
                    log.info("Fixed unitName for detail {}: '{}'", 
                             detail.getId(), detail.getUnitName());
                }
            }
        }
        
        boolean hasResults = resultDetailService.existsByTemplateId(templateId);
        
        return KpiResponseDTO.builder()
                .id(template.getId())
                .name(template.getName())
                .version(template.getVersion())
                .status(template.getStatus().toString())
                .isLatest(template.getIsLatest())
                .createdByAdminName(template.getCreatedByAdmin() != null ? 
                        template.getCreatedByAdmin().getStaffName() : null)
                .createdAt(template.getCreatedAt())
                .totalKpis(kpiCount)
                .totalWeight(totalWeight)
                .kpiDetails(kpiDetails)
                .hasResults(hasResults)
                .build();
    }

    @Transactional(readOnly = true)
    public List<KpiResponseDTO> getActiveTemplates() {
        List<KpiTemplateEntity> activeTemplates = templateService.getByStatus(TemplateStatus.ACTIVE);
        
        return activeTemplates.stream()
                .map(t -> {
                    List<KpiTemplateDetailEntity> details = detailService.getByTemplateId(t.getId());
                    BigDecimal totalWeight = details.stream()
                            .map(KpiTemplateDetailEntity::getWeightPercent)
                            .filter(w -> w != null)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    
                    return KpiResponseDTO.builder()
                            .id(t.getId())
                            .name(t.getName())
                            .version(t.getVersion())
                            .status(t.getStatus().toString())
                            .isLatest(t.getIsLatest())
                            .createdAt(t.getCreatedAt())
                            .createdByAdminName(t.getCreatedByAdmin() != null ? 
                                    t.getCreatedByAdmin().getStaffName() : "System")
                            .totalKpis(details.size())
                            .totalWeight(totalWeight)
                            .kpiDetails(details)
                            .build();
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<KpiResponseDTO> getInactiveTemplates() {
        List<KpiTemplateEntity> inactiveTemplates = templateService.getByStatus(TemplateStatus.INACTIVE);
        
        return inactiveTemplates.stream()
                .map(t -> {
                    List<KpiTemplateDetailEntity> details = detailService.getByTemplateId(t.getId());
                    BigDecimal totalWeight = details.stream()
                            .map(KpiTemplateDetailEntity::getWeightPercent)
                            .filter(w -> w != null)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    
                    return KpiResponseDTO.builder()
                            .id(t.getId())
                            .name(t.getName())
                            .version(t.getVersion())
                            .status(t.getStatus().toString())
                            .isLatest(t.getIsLatest())
                            .createdAt(t.getCreatedAt())
                            .createdByAdminName(t.getCreatedByAdmin() != null ? 
                                    t.getCreatedByAdmin().getStaffName() : "System")
                            .totalKpis(details.size())
                            .totalWeight(totalWeight)
                            .kpiDetails(details)
                            .build();
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteTemplate(Long templateId) {
        KpiTemplateEntity template = templateService.getById(templateId);
        
        long assignmentCount = assignmentService.getByTemplateId(templateId).size();
        if (assignmentCount > 0) {
            throw new RuntimeException("Cannot delete template because it is assigned to " + 
                    assignmentCount + " position(s)/department(s)/employee(s)");
        }
        
        template.setStatus(TemplateStatus.ARCHIVED);
        template.setIsLatest(false);
        templateService.save(template);
        
        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "ARCHIVE", 
            "Archived (soft deleted) template: " + template.getName() + " (v" + template.getVersion() + ")");
    }
    
    @Transactional
    public void restoreTemplate(Long templateId) {
        log.info("Restoring template: {}", templateId);
        
        KpiTemplateEntity template = templateService.getById(templateId);
        
        if (template.getStatus() != TemplateStatus.ARCHIVED) {
            throw new RuntimeException("Only archived templates can be restored. Current status: " + template.getStatus());
        }
        
        template.setStatus(TemplateStatus.INACTIVE);
        templateService.save(template);
        
        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "RESTORE", 
            "Restored template: " + template.getName() + " (v" + template.getVersion() + ") from ARCHIVED");
    }

    @Transactional
    public void activateTemplate(Long templateId) {
        KpiTemplateEntity template = templateService.getById(templateId);
        
        if (template.getStatus() == TemplateStatus.ACTIVE) {
            throw new RuntimeException("Template is already ACTIVE");
        }
        if (template.getStatus() == TemplateStatus.ARCHIVED) {
            throw new RuntimeException("Cannot activate archived template");
        }
        
        template.setStatus(TemplateStatus.ACTIVE);
        templateService.save(template);
        
        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "ACTIVATE", 
            "Activated template: " + template.getName() + " (v" + template.getVersion() + ")");
    }

    @Transactional
    public void deactivateTemplate(Long templateId) {
        KpiTemplateEntity template = templateService.getById(templateId);
        
        if (template.getStatus() != TemplateStatus.ACTIVE) {
            throw new RuntimeException("Only ACTIVE templates can be deactivated");
        }
        
        long assignmentCount = assignmentService.getByTemplateId(templateId).size();
        if (assignmentCount > 0) {
            throw new RuntimeException("Cannot deactivate template because it is assigned to " + 
                    assignmentCount + " position(s)/department(s)/employee(s)");
        }
        
        template.setStatus(TemplateStatus.INACTIVE);
        templateService.save(template);
        
        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "DEACTIVATE", 
            "Deactivated template: " + template.getName() + " (v" + template.getVersion() + ")");
    }

    @Transactional
    public KpiResponseDTO cloneToNewVersion(Long sourceTemplateId, String newName) {
        KpiTemplateEntity source = templateService.getById(sourceTemplateId);
        
        KpiTemplateEntity newVersion = new KpiTemplateEntity();
        newVersion.setName(newName != null && !newName.isEmpty() ? newName : source.getName());
        newVersion.setVersion(source.getVersion() + 1);
        newVersion.setStatus(TemplateStatus.ACTIVE);
        newVersion.setIsLatest(true);
        newVersion.setParentTemplate(source);
        newVersion.setCategory(source.getCategory());
        newVersion.setCreatedByAdmin(source.getCreatedByAdmin());
        
        source.setIsLatest(false);
        templateService.save(source);
        
        KpiTemplateEntity saved = templateService.save(newVersion);
        
        List<KpiTemplateDetailEntity> sourceDetails = detailService.getByTemplateId(sourceTemplateId);
        List<KpiTemplateDetailEntity> clonedDetails = sourceDetails.stream()
                .map(detail -> cloneDetail(detail, saved))
                .collect(Collectors.toList());
        detailService.saveAll(clonedDetails);
        
        BigDecimal totalWeight = clonedDetails.stream()
                .map(KpiTemplateDetailEntity::getWeightPercent)
                .filter(w -> w != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "CLONE", 
            "Cloned template from v" + source.getVersion() + " to new version v" + saved.getVersion());
        
        return KpiResponseDTO.builder()
                .id(saved.getId())
                .name(saved.getName())
                .version(saved.getVersion())
                .status(saved.getStatus().toString())
                .isLatest(saved.getIsLatest())
                .createdByAdminName(saved.getCreatedByAdmin() != null ? 
                        saved.getCreatedByAdmin().getStaffName() : null)
                .createdAt(saved.getCreatedAt())
                .totalKpis(clonedDetails.size())
                .totalWeight(totalWeight)
                //.message("New version created successfully")
                .build();
    }

    public List<KpiResponseDTO> getVersionHistory(Long templateId) {
        KpiTemplateEntity template = templateService.getById(templateId);
        Long rootId = template.getParentTemplate() != null ? template.getParentTemplate().getId() : templateId;
        
        return templateService.getVersionHistory(rootId).stream()
                .map(t -> {
                    List<KpiTemplateDetailEntity> details = detailService.getByTemplateId(t.getId());
                    BigDecimal totalWeight = details.stream()
                            .map(KpiTemplateDetailEntity::getWeightPercent)
                            .filter(w -> w != null)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    
                    return KpiResponseDTO.builder()
                            .id(t.getId())
                            .name(t.getName())
                            .version(t.getVersion())
                            .status(t.getStatus().toString())
                            .isLatest(t.getIsLatest())
                            .createdAt(t.getCreatedAt())
                            .totalKpis(details.size())
                            .totalWeight(totalWeight)
                            .build();
                })
                .collect(Collectors.toList());
    }

    private KpiTemplateDetailEntity cloneDetail(KpiTemplateDetailEntity source, KpiTemplateEntity newTemplate) {
        KpiTemplateDetailEntity clone = new KpiTemplateDetailEntity();
        clone.setKpiName(source.getKpiName());
        clone.setWeightPercent(source.getWeightPercent());
        clone.setTargetValue(source.getTargetValue());
        clone.setCategory(source.getCategory());
        clone.setCategoryName(source.getCategoryName());
        clone.setUnit(source.getUnit());
        clone.setUnitName(source.getUnitName());
        clone.setPriorityLevel(source.getPriorityLevel());
        clone.setSortOrder(source.getSortOrder());
        clone.setKpiDescription(source.getKpiDescription());
        clone.setCalculationFormula(source.getCalculationFormula());
        clone.setTemplate(newTemplate);
        return clone;
    }

    // ==================== EPMS-4.06 to 4.13 Methods ====================
    
    public List<KpiTemplateDetailEntity> exportKpiTemplate(Long templateId) {
        return detailService.getByTemplateId(templateId);
    }
    
    public List<KpiTemplateEntity> getKpiHistory(Long templateId) {
        KpiTemplateEntity template = templateService.getById(templateId);
        if (template.getParentTemplate() == null) {
            return templateService.getVersionHistory(templateId);
        } else {
            return templateService.getVersionHistory(template.getParentTemplate().getId());
        }
    }
    
    public String getSuggestedWeightRange(String priorityLevel) {
        switch (priorityLevel.toUpperCase()) {
            case "CRITICAL": return "20% to 35%";
            case "HIGH": return "10% to 15%";
            case "MEDIUM": return "10%";
            case "LOWER": return "5%";
            default: return "1% to 100%";
        }
    }
    
    public KpiSummaryDashboardDTO getEmployeeKpiSummary(Long employeeId, Long cycleId) {
        KpiResultEntity result = resultService.getByEmployeeAndCycle(employeeId, cycleId);
        
        if (result == null) {
            return KpiSummaryDashboardDTO.builder()
                    .employeeId(employeeId)
                    .totalScore(BigDecimal.ZERO)
                    .performanceRating("No Data")
                    .build();
        }
        
        List<KpiResultDetailEntity> details = resultDetailService.getByResultId(result.getId());
        
        List<KpiSummaryDashboardDTO.KpiProgressDTO> progressList = details.stream()
                .map(d -> {
                    String kpiName = "KPI";
                    BigDecimal targetValue = BigDecimal.ZERO;
                    if (d.getCustomDetail() != null) {
                        kpiName = d.getCustomDetail().getKpiName();
                        targetValue = d.getCustomDetail().getTargetValue();
                    } else if (d.getTemplateDetail() != null) {
                        kpiName = d.getTemplateDetail().getKpiName();
                        targetValue = d.getTemplateDetail().getTargetValue();
                    }
                    return KpiSummaryDashboardDTO.KpiProgressDTO.builder()
                            .kpiName(kpiName)
                            .targetValue(targetValue)
                            .actualValue(d.getActualValue())
                            .scorePercent(d.getScorePercent())
                            .progressPercentage(d.getScorePercent() != null ? d.getScorePercent().intValue() : 0)
                            .build();
                })
                .collect(Collectors.toList());
        
        String rating = getPerformanceRating(result.getTotalScore());
        
        return KpiSummaryDashboardDTO.builder()
                .employeeId(employeeId)
                .totalScore(result.getTotalScore())
                .performanceRating(rating)
                .kpiProgressList(progressList)
                .build();
    }
    
    private String getPerformanceRating(BigDecimal score) {
        if (score == null) return "No Data";
        int s = score.intValue();
        if (s >= 90) return "Outstanding";
        if (s >= 71) return "Good";
        if (s >= 60) return "Meet Requirement";
        if (s >= 40) return "Needs Improvement";
        return "Unsatisfactory";
    }
    
    public void validateKpiWeight(Long templateId) {
        detailService.validateTotalWeight(templateId);
    }
    
    public List<KpiResponseDTO> getTemplateLibrary() {
        return templateService.getAllActiveTemplates().stream()
                .map(t -> {
                    int kpiCount = detailService.getByTemplateId(t.getId()).size();
                    return KpiResponseDTO.builder()
                            .id(t.getId())
                            .name(t.getName())
                            .version(t.getVersion())
                            .totalKpis(kpiCount)
                            .build();
                })
                .collect(Collectors.toList());
    }
    
    public List<DepartmentKpiComparisonDTO> getDepartmentKpiComparison(Long cycleId) {
        List<Object[]> results = resultService.getAverageScoresByDepartment(cycleId);
        
        return results.stream()
                .map(r -> DepartmentKpiComparisonDTO.builder()
                        .departmentId((Long) r[0])
                        .averageKpiScore((BigDecimal) r[1])
                        .build())
                .collect(Collectors.toList());
    }

    public List<KpiAssignmentResponseDTO> getAssignmentsByEmployee(Long employeeId) {
        List<KpiAssignmentEntity> assignments = assignmentService.getAllByEmployeeIdInherited(employeeId);
        
        return assignments.stream()
                .map(a -> KpiAssignmentResponseDTO.builder()
                        .id(a.getId())
                        .assignmentType(a.getAssignmentType().toString())
                        .templateId(a.getTemplate().getId())
                        .templateName(a.getTemplate().getName())
                        .templateVersion(a.getTemplateVersion())
                        .positionId(a.getPosition() != null ? a.getPosition().getId() : null)
                        .positionName(a.getPositionName())
                        .departmentId(a.getDepartment() != null ? a.getDepartment().getId() : null)
                        .departmentName(a.getDepartmentName())
                        .employeeId(a.getEmployee() != null ? a.getEmployee().getId() : null)
                        .employeeName(a.getEmployeeName())
                        .createdAt(a.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }
    
    public KpiAssignmentResponseDTO getAssignmentByPosition(Long positionId) {
        KpiAssignmentEntity assignment = assignmentService.getByPositionId(positionId);
        if (assignment == null) {
            return null;
        }
        
        return KpiAssignmentResponseDTO.builder()
                .id(assignment.getId())
                .assignmentType(assignment.getAssignmentType().toString())
                .templateId(assignment.getTemplate().getId())
                .templateName(assignment.getTemplate().getName())
                .templateVersion(assignment.getTemplateVersion())
                .positionId(assignment.getPosition() != null ? assignment.getPosition().getId() : null)
                .positionName(assignment.getPositionName())
                .createdAt(assignment.getCreatedAt())
                .build();
    }
    
    public KpiAssignmentResponseDTO getAssignmentByDepartment(Long departmentId) {
        KpiAssignmentEntity assignment = assignmentService.getByDepartmentId(departmentId);
        if (assignment == null) {
            return null;
        }
        
        return KpiAssignmentResponseDTO.builder()
                .id(assignment.getId())
                .assignmentType(assignment.getAssignmentType().toString())
                .templateId(assignment.getTemplate().getId())
                .templateName(assignment.getTemplate().getName())
                .templateVersion(assignment.getTemplateVersion())
                .departmentId(assignment.getDepartment() != null ? assignment.getDepartment().getId() : null)
                .departmentName(assignment.getDepartmentName())
                .createdAt(assignment.getCreatedAt())
                .build();
    }
    
    public List<KpiCategoryEntity> getAllCategories() {
        return categoryService.getAllCategories();
    }
    
    public List<KpiUnitEntity> getAllUnits() {
        return unitService.getAllUnits();
    }
    
    public List<KpiAssignmentResponseDTO> getAllAssignments() {
        List<KpiAssignmentEntity> assignments = assignmentService.getAllAssignments();
        
        Set<Long> assignmentIdsWithResults = new HashSet<>(kpiResultRepository.findAllAssignmentIdsWithResults());
        
        return assignments.stream()
                .filter(a -> a.getTemplate() != null)
                .map(a -> KpiAssignmentResponseDTO.builder()
                        .id(a.getId())
                        .assignmentType(a.getAssignmentType().toString())
                        .templateId(a.getTemplate().getId())
                        .templateName(a.getTemplate().getName())
                        .templateVersion(a.getTemplateVersion())
                        .positionId(a.getPosition() != null ? a.getPosition().getId() : null)
                        .positionName(a.getPositionName())
                        .departmentId(a.getDepartment() != null ? a.getDepartment().getId() : null)
                        .departmentName(a.getDepartmentName())
                        .employeeId(a.getEmployee() != null ? a.getEmployee().getId() : null)
                        .employeeName(a.getEmployeeName())
                        .employeeStaffNo(a.getEmployee() != null ? a.getEmployee().getStaffNo() : null)
                        .createdAt(a.getCreatedAt())
                        .isActive(a.getIsActive())
                        .hasResult(assignmentIdsWithResults.contains(a.getId()))
                        .build())
                .collect(Collectors.toList());
    }
    
    public List<KpiAssignmentResponseDTO> getAssignmentsByType(AssignmentType assignmentType) {
        List<KpiAssignmentEntity> assignments = assignmentService.getByAssignmentType(assignmentType);
        
        return assignments.stream()
                .filter(a -> a.getTemplate() != null)
                .map(a -> KpiAssignmentResponseDTO.builder()
                        .id(a.getId())
                        .assignmentType(a.getAssignmentType().toString())
                        .templateId(a.getTemplate().getId())
                        .templateName(a.getTemplate().getName())
                        .templateVersion(a.getTemplateVersion())
                        .positionId(a.getPosition() != null ? a.getPosition().getId() : null)
                        .positionName(a.getPositionName())
                        .departmentId(a.getDepartment() != null ? a.getDepartment().getId() : null)
                        .departmentName(a.getDepartmentName())
                        .employeeId(a.getEmployee() != null ? a.getEmployee().getId() : null)
                        .employeeName(a.getEmployeeName())
                        .employeeStaffNo(a.getEmployee() != null ? a.getEmployee().getStaffNo() : null)
                        .createdAt(a.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }
    
    public List<KpiAssignmentResponseDTO> searchAssignments(String keyword) {
        List<KpiAssignmentEntity> assignments = assignmentService.searchAssignments(keyword);
        
        return assignments.stream()
                .map(a -> KpiAssignmentResponseDTO.builder()
                        .id(a.getId())
                        .assignmentType(a.getAssignmentType().toString())
                        .templateId(a.getTemplate().getId())
                        .templateName(a.getTemplate().getName())
                        .templateVersion(a.getTemplateVersion())
                        .positionId(a.getPosition() != null ? a.getPosition().getId() : null)
                        .positionName(a.getPositionName())
                        .departmentId(a.getDepartment() != null ? a.getDepartment().getId() : null)
                        .departmentName(a.getDepartmentName())
                        .employeeId(a.getEmployee() != null ? a.getEmployee().getId() : null)
                        .employeeName(a.getEmployeeName())
                        .employeeStaffNo(a.getEmployee() != null ? a.getEmployee().getStaffNo() : null)
                        .createdAt(a.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }
    
    @Transactional
    public Map<String, Object> unassignTemplate(Long assignmentId) {
        Map<String, Object> result = new HashMap<>();
        
        KpiAssignmentEntity assignment = assignmentService.getAssignmentById(assignmentId);
        if (assignment == null) {
            result.put("success", false);
            result.put("message", "Assignment not found with id: " + assignmentId);
            return result;
        }
        
        String templateName = assignment.getTemplate().getName();
        Integer templateVersion = assignment.getTemplateVersion();
        
        String assignedTo;
        if (assignment.getPosition() != null) {
            assignedTo = "Position: " + assignment.getPosition().getName();
        } else if (assignment.getDepartment() != null) {
            assignedTo = "Department: " + assignment.getDepartment().getName();
        } else if (assignment.getEmployee() != null) {
            assignedTo = "Employee: " + assignment.getEmployee().getStaffName();
        } else {
            assignedTo = "Unknown";
        }
        
        boolean hasResults = resultService.existsByAssignmentId(assignmentId);
        
        if (hasResults) {
            assignment.setIsActive(false);
            assignment.setUpdatedAt(LocalDateTime.now());
            kpiAssignmentRepository.save(assignment);
            
            templateService.decrementUsageCount(assignment.getTemplate().getId());
            
            auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "DEACTIVATE", 
                "Deactivated assignment (has existing KPI results) for template: " + templateName);
            
            result.put("success", true);
            result.put("deactivated", true);
            result.put("message", "Cannot delete - KPI values already exist. Assignment has been deactivated instead.");
            return result;
        }
        
        templateService.decrementUsageCount(assignment.getTemplate().getId());
        assignmentService.deleteAssignment(assignmentId);
        
        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "UNASSIGN", 
            "Unassigned template: " + templateName + " (v" + templateVersion + ") from " + assignedTo);
        
        result.put("success", true);
        result.put("deactivated", false);
        //result.put("message", "Template unassigned successfully");
        return result;
    }
    
    public KpiAssignmentResponseDTO getAssignmentById(Long assignmentId) {
        KpiAssignmentEntity assignment = assignmentService.getAssignmentById(assignmentId);
        if (assignment == null) {
            return null;
        }
        
        return KpiAssignmentResponseDTO.builder()
                .id(assignment.getId())
                .assignmentType(assignment.getAssignmentType().toString())
                .templateId(assignment.getTemplate().getId())
                .templateName(assignment.getTemplate().getName())
                .templateVersion(assignment.getTemplateVersion())
                .positionId(assignment.getPosition() != null ? assignment.getPosition().getId() : null)
                .positionName(assignment.getPositionName())
                .departmentId(assignment.getDepartment() != null ? assignment.getDepartment().getId() : null)
                .departmentName(assignment.getDepartmentName())
                .employeeId(assignment.getEmployee() != null ? assignment.getEmployee().getId() : null)
                .employeeName(assignment.getEmployeeName())
                .employeeStaffNo(assignment.getEmployee() != null ? assignment.getEmployee().getStaffNo() : null)
                .createdAt(assignment.getCreatedAt())
                .build();
    }
    
    @Transactional(readOnly = true)
    public List<DepartmentDto> getAllDepartmentsForFilter() {
        UserEntity currentUser = getCurrentUser();
        boolean isAdminUser = isAdmin();
        
        List<DepartmentEntity> departments;
        
        if (isAdminUser || hasAnyPermission("KPI:VIEW_ALL_KPI")) {
            departments = departmentRepository.findAll();
        } else if (hasAnyPermission("KPI:VIEW_DEPARTMENT_KPI") && currentUser.getDepartment() != null) {
            departments = List.of(currentUser.getDepartment());
        } else {
            if (currentUser.getDepartment() != null) {
                departments = List.of(currentUser.getDepartment());
            } else {
                departments = new ArrayList<>();
            }
        }
        
        return departments.stream()
            .map(d -> DepartmentDto.builder()
                .id(d.getId())
                .code(d.getCode())
                .name(d.getName())
                .isActive(d.getIsActive())
                .build())
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PositionDto> getPositionsByDepartment(Long departmentId) {
        UserEntity currentUser = getCurrentUser();
        boolean isAdminUser = isAdmin();
        
        if (!isAdminUser && !hasAnyPermission("KPI:VIEW_ALL_KPI")) {
            if (hasAnyPermission("KPI:VIEW_DEPARTMENT_KPI")) {
                if (currentUser.getDepartment() == null || 
                    !currentUser.getDepartment().getId().equals(departmentId)) {
                    throw new RuntimeException("You don't have permission to view positions in this department");
                }
            } else if (hasAnyPermission("KPI:VIEW_TEAM_KPI", "KPI:UPDATE_KPI_ACTUAL")) {
                Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
                if (subordinateIds.isEmpty()) {
                    return new ArrayList<>();
                }
                List<PositionDto> accessiblePositions = positionRepository.findDistinctByEmployeeIds(subordinateIds).stream()
                    .map(p -> PositionDto.builder()
                        .id(p.getId())
                        .name(p.getName())
                        .levelCode(p.getLevelCode() != null ? p.getLevelCode().toString() : null)
                        .description(p.getDescription())
                        .isSystem(p.getIsSystem())
                        .isActive(p.getIsActive())
                        .build())
                    .collect(Collectors.toList());
                return accessiblePositions;
            } else {
                throw new RuntimeException("You don't have permission to view positions");
            }
        }
        
        List<PositionEntity> positions = positionRepository.findByDepartmentId(departmentId);
        
        return positions.stream()
            .map(p -> PositionDto.builder()
                .id(p.getId())
                .name(p.getName())
                .levelCode(p.getLevelCode() != null ? p.getLevelCode().toString() : null)
                .description(p.getDescription())
                .isSystem(p.getIsSystem())
                .isActive(p.getIsActive())
                .build())
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<EmployeeFilterDTO> getEmployeesByPosition(Long positionId) {
        UserEntity currentUser = getCurrentUser();
        boolean isAdminUser = isAdmin();
        
        List<UserEntity> employees = userRepository.findByPositionId(positionId);
        
        List<UserEntity> accessibleEmployees;
        if (isAdminUser || hasAnyPermission("KPI:VIEW_ALL_KPI")) {
            accessibleEmployees = employees;
        } else if (hasAnyPermission("KPI:VIEW_DEPARTMENT_KPI")) {
            if (currentUser.getDepartment() != null) {
                accessibleEmployees = employees.stream()
                    .filter(emp -> emp.getDepartment() != null && 
                                  emp.getDepartment().getId().equals(currentUser.getDepartment().getId()))
                    .collect(Collectors.toList());
            } else {
                accessibleEmployees = new ArrayList<>();
            }
        } else if (hasAnyPermission("KPI:VIEW_TEAM_KPI", "KPI:UPDATE_KPI_ACTUAL")) {
            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
            subordinateIds.add(currentUser.getId());
            accessibleEmployees = employees.stream()
                .filter(emp -> subordinateIds.contains(emp.getId()))
                .collect(Collectors.toList());
        } else {
            accessibleEmployees = new ArrayList<>();
        }
        
        return accessibleEmployees.stream()
            .map(this::convertToEmployeeFilterDTO)
            .collect(Collectors.toList());
    }

    
    
    
    
    // ==================== GET ACTIVE ASSIGNMENT FOR EMPLOYEE IN CYCLE ====================
    
    private KpiAssignmentEntity getActiveAssignmentForEmployeeInCycle(UserEntity employee, Long cycleId) {
        if (employee == null || cycleId == null) {
            return null;
        }
        
        Optional<KpiAssignmentEntity> individual = kpiAssignmentRepository
            .findActiveByEmployeeIdAndCycleId(employee.getId(), cycleId);
        
        if (individual.isPresent()) {
            return individual.get();
        }
        
        if (employee.getPosition() != null) {
            Optional<KpiAssignmentEntity> position = kpiAssignmentRepository
                .findActiveByPositionIdAndCycleId(employee.getPosition().getId(), cycleId);
            if (position.isPresent()) {
                return position.get();
            }
        }
        
        return null;
    }

    // ==================== GET CLEAN NAMES ====================
    
    private String getCleanDepartmentName(UserEntity employee) {
        if (employee == null || employee.getDepartment() == null) return null;
        String name = employee.getDepartment().getName();
        return name != null ? name.replaceAll("^\\d+-\\s*", "") : null;
    }
    
    private String getCleanPositionName(UserEntity employee) {
        if (employee == null || employee.getPosition() == null) return null;
        String name = employee.getPosition().getName();
        return name != null ? name.replaceAll("^\\d+-\\s*", "") : null;
    }
    
    
    
    
    
    
    // ==================== CREATE KPI TEMPLATE ====================

    @Transactional
    public KpiResponseDTO createKpiTemplate(KpiTemplateRequestDTO request) {
        boolean templateExists = kpiTemplateRepository.existsByName(request.getName());
        if (templateExists) {
            throw new RuntimeException("Template name '" + request.getName() + "' already exists. Please use a different name.");
        }
        
        BigDecimal totalWeight = request.getKpiDetails().stream()
                .map(KpiDetailDTO::getWeightPercent)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        if (totalWeight.compareTo(new BigDecimal("100")) != 0) {
            throw new RuntimeException("Total weight must be exactly 100%. Current: " + totalWeight);
        }
        
        long uniqueKpiCount = request.getKpiDetails().stream()
                .map(KpiDetailDTO::getKpiName)
                .distinct()
                .count();
        
        if (uniqueKpiCount != request.getKpiDetails().size()) {
            throw new RuntimeException("Duplicate KPI names found in the template");
        }
        
        KpiTemplateEntity template = modelMapper.map(request, KpiTemplateEntity.class);
        
        UserEntity admin = userRepository.findById(request.getCreatedByAdminId())
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        template.setCreatedByAdmin(admin);
        template.setVersion(1);
        template.setStatus(TemplateStatus.ACTIVE);
        template.setIsLatest(true);
        
        KpiTemplateEntity savedTemplate = templateService.save(template);
        
        List<KpiTemplateDetailEntity> details = request.getKpiDetails().stream()
                .map(dto -> {
                    KpiTemplateDetailEntity detail = modelMapper.map(dto, KpiTemplateDetailEntity.class);
                    
                    KpiCategoryEntity category = categoryService.getCategoryByName(dto.getCategoryName());
                    detail.setCategory(category);
                    detail.setCategoryName(category.getName());
                    
                    KpiUnitEntity unit = unitService.getUnitByName(dto.getUnitName());
                    detail.setUnit(unit);
                    detail.setUnitName(unit.getName());
                    
                    if (dto.getPriorityLevel() != null) {
                        try {
                            detail.setPriorityLevel(PriorityLevel.valueOf(dto.getPriorityLevel()));
                        } catch (IllegalArgumentException e) {
                            throw new RuntimeException("Invalid priority level: " + dto.getPriorityLevel());
                        }
                    }
                    
                    detail.setTemplate(savedTemplate);
                    return detail;
                }).collect(Collectors.toList());
        
        detailService.saveAll(details);
        
        if (request.getPositionId() != null) {
            assignTemplateToPosition(savedTemplate.getId(), request.getPositionId());
        }
        if (request.getDepartmentId() != null) {
            assignTemplateToDepartment(savedTemplate.getId(), request.getDepartmentId());
        }
        
        auditLogService.logSuccess(admin, "KPI_TEMPLATE", "CREATE", 
            "Created KPI template: " + savedTemplate.getName() + " (v" + savedTemplate.getVersion() + ")");
        
        return KpiResponseDTO.builder()
                .id(savedTemplate.getId())
                .name(savedTemplate.getName())
                .version(savedTemplate.getVersion())
                .status(savedTemplate.getStatus().toString())
                .isLatest(savedTemplate.getIsLatest())
                .createdByAdminName(admin.getStaffName())
                .createdAt(savedTemplate.getCreatedAt())
                .totalKpis(details.size())
                .totalWeight(totalWeight)
                .build();
    }

    @Transactional
    public KpiResponseDTO updateKpiTemplate(Long templateId, KpiTemplateRequestDTO request) {
        KpiTemplateEntity template = templateService.getById(templateId);
        
        KpiTemplateEntity newVersion = templateService.createNewVersion(templateId);
        newVersion.setName(request.getName());
        templateService.save(newVersion);
        
        detailService.deleteByTemplateId(newVersion.getId());
        List<KpiTemplateDetailEntity> details = request.getKpiDetails().stream()
                .map(dto -> {
                    KpiTemplateDetailEntity detail = new KpiTemplateDetailEntity();
                    detail.setKpiName(dto.getKpiName());
                    detail.setWeightPercent(dto.getWeightPercent());
                    detail.setTargetValue(dto.getTargetValue());
                    detail.setCategory(categoryService.getCategoryByName(dto.getCategoryName()));
                    detail.setUnit(unitService.getUnitByName(dto.getUnitName()));
                    detail.setTemplate(newVersion);
                    return detail;
                }).collect(Collectors.toList());
        
        detailService.saveAll(details);
        
        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "CREATE_NEW_VERSION", 
            "Created new version v" + newVersion.getVersion() + " from template: " + template.getName());
        
        return KpiResponseDTO.builder()
                .id(newVersion.getId())
                .name(newVersion.getName())
                .version(newVersion.getVersion())
                .status(newVersion.getStatus().toString())
                .isLatest(newVersion.getIsLatest())
                .createdByAdminName(newVersion.getCreatedByAdmin() != null ? 
                        newVersion.getCreatedByAdmin().getStaffName() : null)
                .createdAt(newVersion.getCreatedAt())
                .totalKpis(details.size())
                //.message("New version created successfully")
                .build();
    }
    
    @Transactional
    public KpiResponseDTO updateCurrentVersion(Long templateId, KpiTemplateRequestDTO request) {
        KpiTemplateEntity template = templateService.getById(templateId);
        
        boolean hasResults = resultDetailService.existsByTemplateId(templateId);
        
        if (hasResults) {
            throw new RuntimeException(
                "Cannot edit '" + template.getName() + "' - KPI values already exist.\n" +
                "Use 'Create New Version' to make changes."
            );
        }
        
        else if (isTemplateLocked(templateId)) {
            throw new RuntimeException("Cannot edit template because it is used in an active appraisal cycle");
        }
        
        template.setName(request.getName());
        templateService.save(template);
        
        detailService.deleteByTemplateId(templateId);
        List<KpiTemplateDetailEntity> details = createDetailsFromRequest(request.getKpiDetails(), template);
        detailService.saveAll(details);
        
        BigDecimal totalWeight = details.stream()
                .map(KpiTemplateDetailEntity::getWeightPercent)
                .filter(w -> w != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "UPDATE_CURRENT", 
            "Updated current version of template: " + template.getName() + " (v" + template.getVersion() + ")");
        
        return KpiResponseDTO.builder()
                .id(template.getId())
                .name(template.getName())
                .version(template.getVersion())
                .status(template.getStatus().toString())
                .isLatest(template.getIsLatest())
                .createdByAdminName(template.getCreatedByAdmin() != null ? 
                        template.getCreatedByAdmin().getStaffName() : null)
                .createdAt(template.getCreatedAt())
                .totalKpis(details.size())
                .totalWeight(totalWeight)
                .hasResults(hasResults)
                //.message("Template updated successfully (version unchanged)")
                .build();
    }

    // ==================== GET TEAM MEMBERS ====================

    @Transactional(readOnly = true)
    public List<EmployeeFilterDTO> getTeamMembersForAssignment() {
        UserEntity currentUser = getCurrentUser();
        
        if (currentUser == null) {
            log.error("No current user found");
            return new ArrayList<>();
        }
        
        log.info("Fetching assignment list for User: {} (ID: {})", currentUser.getStaffName(), currentUser.getId());
        
        boolean isAdminUser = isAdmin();
        boolean isTeamManager = hasPermission("KPI:ASSIGN_TEAM_KPI");
        
        List<UserEntity> finalEmployees;
        
        if (isAdminUser) {
            finalEmployees = userRepository.findAllEmployeesWithPositionAndDepartment();
        } 
        else if (isTeamManager) {
            List<UserEntity> teamMembers = reportingLineRepository.findSubordinatesByManagerId(currentUser.getId());
            finalEmployees = (teamMembers != null && !teamMembers.isEmpty()) ? teamMembers : Collections.emptyList();
        } 
        else {
            finalEmployees = Collections.emptyList();
        }
        
        return finalEmployees.stream()
                .filter(e -> e.getIsActive() != null && e.getIsActive())
                .map(this::convertToEmployeeFilterDTO)
                .collect(Collectors.toList());
    }

    private EmployeeFilterDTO convertToEmployeeFilterDTO(UserEntity e) {
        return EmployeeFilterDTO.builder()
                .id(e.getId())
                .staffNo(e.getStaffNo())
                .staffName(e.getStaffName())
                .email(e.getEmail())
                .positionId(e.getPosition() != null ? e.getPosition().getId() : null)
                .positionName(e.getPosition() != null ? e.getPosition().getName() : null)
                .departmentId(e.getDepartment() != null ? e.getDepartment().getId() : null)
                .departmentName(e.getDepartment() != null ? e.getDepartment().getName() : null)
                .isActive(e.getIsActive())
                .build();
    }

    // ==================== ASSIGN TEMPLATE ====================

    @Transactional
    public KpiAssignmentResponseDTO assignTemplate(KpiAssignmentRequestDTO request) {
        KpiTemplateEntity template = templateService.getById(request.getTemplateId());
        
        KpiAssignmentEntity assignment = new KpiAssignmentEntity();
        assignment.setAssignmentType(AssignmentType.valueOf(request.getAssignmentType()));
        assignment.setTemplate(template);
        assignment.setTemplateVersion(template.getVersion());
        
        switch (assignment.getAssignmentType()) {
            case POSITION:
                PositionEntity position = positionRepository.findById(request.getPositionId())
                        .orElseThrow(() -> new RuntimeException("Position not found with id: " + request.getPositionId()));
                assignment.setPosition(position);
                assignment.setPositionName(position.getName());
                break;
                
            case DEPARTMENT:
                DepartmentEntity department = departmentRepository.findById(request.getDepartmentId())
                        .orElseThrow(() -> new RuntimeException("Department not found with id: " + request.getDepartmentId()));
                assignment.setDepartment(department);
                assignment.setDepartmentName(department.getName());
                break;
                
            case INDIVIDUAL:
                UserEntity employee = userRepository.findById(request.getEmployeeId())
                        .orElseThrow(() -> new RuntimeException("Employee not found with id: " + request.getEmployeeId()));
                assignment.setEmployee(employee);
                assignment.setEmployeeName(employee.getStaffName());
                break;
                
            default:
                throw new RuntimeException("Unknown assignment type: " + request.getAssignmentType());
        }
        
        KpiAssignmentEntity saved = assignmentService.createAssignment(assignment);
        templateService.incrementUsageCount(template.getId());
        
        AppraisalCycleEntity currentCycle = cycleService.getCurrentActiveCycleOrNull();
        Long assignedCycleId = null;
        String assignedCycleName = null;
        
        if (currentCycle != null) {
            try {
                cycleService.assignTemplateToCycleIfNotExists(currentCycle.getId(), template.getId(), getCurrentUser());
                assignedCycleId = currentCycle.getId();
                assignedCycleName = currentCycle.getName();
                log.info("Assigned template {} to current active cycle: {}", 
                         template.getName(), currentCycle.getName());
            } catch (Exception e) {
                log.info("Template {} already assigned to cycle: {}", template.getName(), currentCycle.getName());
                assignedCycleId = currentCycle.getId();
                assignedCycleName = currentCycle.getName();
            }
        } else {
            log.warn("No active cycle found for auto-assignment of template: {}", template.getName());
        }
        
        String assignedTo = request.getAssignmentType() + " ID: " + 
            (request.getPositionId() != null ? request.getPositionId() : 
             request.getDepartmentId() != null ? request.getDepartmentId() : 
             request.getEmployeeId());
        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "ASSIGN", 
            "Assigned template: " + template.getName() + " (v" + template.getVersion() + ") to " + assignedTo);
        
        return KpiAssignmentResponseDTO.builder()
                .id(saved.getId())
                .assignmentType(saved.getAssignmentType().toString())
                .templateId(template.getId())
                .templateName(template.getName())
                .templateVersion(template.getVersion())
                .positionId(saved.getPosition() != null ? saved.getPosition().getId() : null)
                .positionName(saved.getPositionName())
                .departmentId(saved.getDepartment() != null ? saved.getDepartment().getId() : null)
                .departmentName(saved.getDepartmentName())
                .employeeId(saved.getEmployee() != null ? saved.getEmployee().getId() : null)
                .employeeName(saved.getEmployeeName())
                .createdAt(saved.getCreatedAt())
                .isActive(saved.getIsActive() != null ? saved.getIsActive() : true)
                .cycleId(assignedCycleId)
                .cycleName(assignedCycleName)
                .hasCustomDetails(false)
                .customKpiCount(0)
                .build();
    }

    // ==================== GET TEMPLATES BY DEPARTMENT ====================

//    @Transactional(readOnly = true)
//    public List<DepartmentTemplateGroupDTO> getTemplatesByDepartment(Long departmentId, Long cycleId) {
//        log.info("Getting templates for department: {}, cycle: {}", departmentId, cycleId);
//        
//        UserEntity currentUser = getCurrentUser();
//        boolean isAdminUser = isAdmin();
//        
//        if (!isAdminUser) {
//            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
//            List<Long> allowedDeptIds = new ArrayList<>();
//            for (Long subId : subordinateIds) {
//                Optional<UserEntity> subordinate = userRepository.findById(subId);
//                if (subordinate.isPresent() && subordinate.get().getDepartment() != null) {
//                    allowedDeptIds.add(subordinate.get().getDepartment().getId());
//                }
//            }
//            allowedDeptIds = allowedDeptIds.stream().distinct().collect(Collectors.toList());
//            
//            if (!allowedDeptIds.contains(departmentId)) {
//                throw new RuntimeException("You don't have permission to view this department");
//            }
//        }
//        
//        DepartmentEntity department = departmentRepository.findById(departmentId)
//                .orElseThrow(() -> new RuntimeException("Department not found with id: " + departmentId));
//        
//        AppraisalCycleEntity cycle = cycleService.getCycleById(cycleId);
//        
//        KpiAssignmentEntity activeAssignment = assignmentService.getActiveAssignmentForDepartment(departmentId, cycleId);
//        if (activeAssignment == null) {
//            log.warn("No active assignment found for department ID: {}", departmentId);
//            return new ArrayList<>();
//        }
//        
//        KpiTemplateEntity template = activeAssignment.getTemplate();
//        List<UserEntity> employees = userRepository.findByDepartmentId(departmentId);
//        log.info("Found {} employees in department: {}", employees.size(), department.getName());
//        
//        String sql = "SELECT * FROM kpi_template_detail WHERE template_id = ? ORDER BY sort_order ASC";
//        Query nativeQuery = entityManager.createNativeQuery(sql, KpiTemplateDetailEntity.class);
//        nativeQuery.setParameter(1, template.getId());
//        
//        @SuppressWarnings("unchecked")
//        List<KpiTemplateDetailEntity> templateDetails = nativeQuery.getResultList();
//        
//        if (templateDetails == null || templateDetails.isEmpty()) {
//            log.error("Template {} has NO KPI details!", template.getName());
//            return new ArrayList<>();
//        }
//        
//        List<EmployeeKpiDTO> kpiDetails = new ArrayList<>();
//        
//        for (KpiTemplateDetailEntity detail : templateDetails) {
//            BigDecimal avgActualValue = BigDecimal.ZERO;
//            BigDecimal totalActual = BigDecimal.ZERO;
//            int count = 0;
//            
//            for (UserEntity employee : employees) {
//                KpiResultEntity result = resultService.getByEmployeeAndCycleAndTemplate(
//                    employee.getId(), cycleId, template.getId());
//                
//                if (result != null) {
//                    KpiResultDetailEntity resultDetail = resultDetailService.getByResultIdAndTemplateDetailId(
//                        result.getId(), detail.getId());
//                    
//                    if (resultDetail != null && resultDetail.getActualValue() != null) {
//                        totalActual = totalActual.add(resultDetail.getActualValue());
//                        count++;
//                    }
//                }
//            }
//            
//            if (count > 0) {
//                avgActualValue = totalActual.divide(new BigDecimal(count), 2, java.math.RoundingMode.HALF_UP);
//            }
//            
//            String categoryName = "";
//            if (detail.getCategory() != null) {
//                categoryName = detail.getCategory().getName();
//            } else if (detail.getCategoryName() != null && !detail.getCategoryName().isEmpty()) {
//                categoryName = detail.getCategoryName();
//            }
//            
//            String unitName = "";
//            if (detail.getUnit() != null) {
//                unitName = detail.getUnit().getName();
//            } else if (detail.getUnitName() != null && !detail.getUnitName().isEmpty()) {
//                unitName = detail.getUnitName();
//            }
//            
//            BigDecimal targetValue = detail.getTargetValue();
//            BigDecimal scorePercent = BigDecimal.ZERO;
//            if (targetValue != null && targetValue.compareTo(BigDecimal.ZERO) > 0) {
//                scorePercent = avgActualValue.multiply(new BigDecimal("100"))
//                    .divide(targetValue, 2, java.math.RoundingMode.HALF_UP);
//                if (scorePercent.compareTo(new BigDecimal("100")) > 0) {
//                    scorePercent = new BigDecimal("100");
//                }
//            }
//            
//            BigDecimal weightedScore = scorePercent.multiply(detail.getWeightPercent())
//                .divide(new BigDecimal("100"), 2, java.math.RoundingMode.HALF_UP);
//            
//            EmployeeKpiDTO kpiDTO = EmployeeKpiDTO.builder()
//                    .detailId(detail.getId())
//                    .kpiName(detail.getKpiName())
//                    .categoryName(categoryName)
//                    .targetValue(targetValue)
//                    .unitName(unitName)
//                    .weightPercent(detail.getWeightPercent())
//                    .actualValue(avgActualValue)
//                    .scorePercent(scorePercent)
//                    .weightedScore(weightedScore)
//                    .build();
//            kpiDetails.add(kpiDTO);
//        }
//        
//        DepartmentTemplateGroupDTO group = new DepartmentTemplateGroupDTO();
//        group.setTemplateId(template.getId());
//        group.setTemplateName(template.getName());
//        group.setTemplateVersion(template.getVersion());
//        group.setEffectiveStartDate(template.getEffectiveStartDate());
//        group.setEffectiveEndDate(template.getEffectiveEndDate());
//        group.setIsEditable(true);
//        group.setKpis(kpiDetails);
//        
//        List<DepartmentTemplateGroupDTO> result = new ArrayList<>();
//        result.add(group);
//        
//        return result;
//    }
    
    //org
//    @Transactional(readOnly = true)
//    public List<DepartmentTemplateGroupDTO> getTemplatesByDepartment(Long departmentId, Long cycleId) {
//        log.info("Getting templates for department: {}, cycle: {}", departmentId, cycleId);
//        
//        UserEntity currentUser = getCurrentUser();
//        boolean isAdminUser = isAdmin();
//        
//        if (!isAdminUser) {
//            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
//            List<Long> allowedDeptIds = new ArrayList<>();
//            for (Long subId : subordinateIds) {
//                Optional<UserEntity> subordinate = userRepository.findById(subId);
//                if (subordinate.isPresent() && subordinate.get().getDepartment() != null) {
//                    allowedDeptIds.add(subordinate.get().getDepartment().getId());
//                }
//            }
//            allowedDeptIds = allowedDeptIds.stream().distinct().collect(Collectors.toList());
//            
//            if (!allowedDeptIds.contains(departmentId)) {
//                throw new RuntimeException("You don't have permission to view this department");
//            }
//        }
//        
//        DepartmentEntity department = departmentRepository.findById(departmentId)
//                .orElseThrow(() -> new RuntimeException("Department not found with id: " + departmentId));
//        
//        AppraisalCycleEntity cycle = cycleService.getCycleById(cycleId);
//        
//        KpiAssignmentEntity activeAssignment = assignmentService.getActiveAssignmentForDepartment(departmentId, cycleId);
//        if (activeAssignment == null) {
//            log.warn("No active assignment found for department ID: {}", departmentId);
//            return new ArrayList<>();
//        }
//        
//        KpiTemplateEntity template = activeAssignment.getTemplate();
//        List<UserEntity> employees = userRepository.findByDepartmentId(departmentId);
//        log.info("Found {} employees in department: {}", employees.size(), department.getName());
//        
//        // ✅ CHECK IF CUSTOM DETAILS EXIST FOR THIS ASSIGNMENT
//        List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(activeAssignment.getId());
//        boolean hasCustomDetails = customDetails != null && !customDetails.isEmpty();
//        
//        List<EmployeeKpiDTO> kpiDetails = new ArrayList<>();
//        
//        if (hasCustomDetails) {
//            // ✅ USE CUSTOM DETAILS DIRECTLY - they contain all KPI information
//            log.info("Department assignment has {} custom details (using them directly)", customDetails.size());
//            
//            // Get department result if exists
//            KpiResultEntity departmentResult = resultService.getByDepartmentAndCycle(departmentId, cycleId);
//            
//            for (KpiCustomDetailEntity customDetail : customDetails) {
//                BigDecimal actualValue = BigDecimal.ZERO;
//                
//                // Find the actual value from department result if exists
//                if (departmentResult != null && departmentResult.getResultDetails() != null) {
//                    KpiResultDetailEntity resultDetail = departmentResult.getResultDetails().stream()
//                            .filter(rd -> rd.getCustomDetail() != null && rd.getCustomDetail().getId().equals(customDetail.getId()))
//                            .findFirst()
//                            .orElse(null);
//                    
//                    if (resultDetail != null && resultDetail.getActualValue() != null) {
//                        actualValue = resultDetail.getActualValue();
//                    }
//                }
//                
//                // If no department result, try to aggregate from employees (fallback)
//                if (departmentResult == null) {
//                    BigDecimal totalActual = BigDecimal.ZERO;
//                    int count = 0;
//                    
//                    for (UserEntity employee : employees) {
//                        KpiResultEntity result = resultService.getByEmployeeAndCycleAndTemplate(
//                            employee.getId(), cycleId, template.getId());
//                        
//                        if (result != null && result.getResultDetails() != null) {
//                            KpiResultDetailEntity resultDetail = result.getResultDetails().stream()
//                                    .filter(rd -> rd.getCustomDetail() != null && rd.getCustomDetail().getId().equals(customDetail.getId()))
//                                    .findFirst()
//                                    .orElse(null);
//                            
//                            if (resultDetail != null && resultDetail.getActualValue() != null) {
//                                totalActual = totalActual.add(resultDetail.getActualValue());
//                                count++;
//                            }
//                        }
//                    }
//                    
//                    if (count > 0) {
//                        actualValue = totalActual.divide(new BigDecimal(count), 2, RoundingMode.HALF_UP);
//                    }
//                }
//                
//                String categoryName = customDetail.getCategory() != null ? customDetail.getCategory() : "";
//                String unitName = customDetail.getUnit() != null ? customDetail.getUnit() : "";
//                
//                BigDecimal targetValue = customDetail.getTargetValue();
//                BigDecimal weightPercent = customDetail.getWeightPercent();
//                BigDecimal scorePercent = BigDecimal.ZERO;
//                BigDecimal weightedScore = BigDecimal.ZERO;
//                
//                if (targetValue != null && targetValue.compareTo(BigDecimal.ZERO) > 0) {
//                    scorePercent = actualValue.multiply(new BigDecimal("100"))
//                        .divide(targetValue, 2, RoundingMode.HALF_UP);
//                    if (scorePercent.compareTo(new BigDecimal("100")) > 0) {
//                        scorePercent = new BigDecimal("100");
//                    }
//                    if (weightPercent != null) {
//                        weightedScore = scorePercent.multiply(weightPercent)
//                            .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
//                    }
//                }
//                
//                EmployeeKpiDTO kpiDTO = EmployeeKpiDTO.builder()
//                        .detailId(customDetail.getId())
//                        .kpiName(customDetail.getKpiName())
//                        .categoryName(categoryName)
//                        .targetValue(targetValue)
//                        .unitName(unitName)
//                        .weightPercent(weightPercent)
//                        .actualValue(actualValue)
//                        .scorePercent(scorePercent)
//                        .weightedScore(weightedScore)
//                        .isCustom(true)
//                        .build();
//                kpiDetails.add(kpiDTO);
//            }
//        } else {
//            // ✅ USE TEMPLATE DETAILS (no custom modifications)
//            log.info("Department using template details directly");
//            
//            String sql = "SELECT * FROM kpi_template_detail WHERE template_id = ? ORDER BY sort_order ASC";
//            Query nativeQuery = entityManager.createNativeQuery(sql, KpiTemplateDetailEntity.class);
//            nativeQuery.setParameter(1, template.getId());
//            
//            @SuppressWarnings("unchecked")
//            List<KpiTemplateDetailEntity> templateDetails = nativeQuery.getResultList();
//            
//            if (templateDetails == null || templateDetails.isEmpty()) {
//                log.error("Template {} has NO KPI details!", template.getName());
//                return new ArrayList<>();
//            }
//            
//            // Get department result if exists
//            KpiResultEntity departmentResult = resultService.getByDepartmentAndCycle(departmentId, cycleId);
//            
//            for (KpiTemplateDetailEntity detail : templateDetails) {
//                BigDecimal actualValue = BigDecimal.ZERO;
//                
//                // Find the actual value from department result if exists
//                if (departmentResult != null && departmentResult.getResultDetails() != null) {
//                    KpiResultDetailEntity resultDetail = departmentResult.getResultDetails().stream()
//                            .filter(rd -> rd.getTemplateDetail() != null && rd.getTemplateDetail().getId().equals(detail.getId()))
//                            .findFirst()
//                            .orElse(null);
//                    
//                    if (resultDetail != null && resultDetail.getActualValue() != null) {
//                        actualValue = resultDetail.getActualValue();
//                    }
//                }
//                
//                // If no department result, aggregate from employees
//                if (departmentResult == null) {
//                    BigDecimal totalActual = BigDecimal.ZERO;
//                    int count = 0;
//                    
//                    for (UserEntity employee : employees) {
//                        KpiResultEntity result = resultService.getByEmployeeAndCycleAndTemplate(
//                            employee.getId(), cycleId, template.getId());
//                        
//                        if (result != null && result.getResultDetails() != null) {
//                            KpiResultDetailEntity resultDetail = result.getResultDetails().stream()
//                                    .filter(rd -> rd.getTemplateDetail() != null && rd.getTemplateDetail().getId().equals(detail.getId()))
//                                    .findFirst()
//                                    .orElse(null);
//                            
//                            if (resultDetail != null && resultDetail.getActualValue() != null) {
//                                totalActual = totalActual.add(resultDetail.getActualValue());
//                                count++;
//                            }
//                        }
//                    }
//                    
//                    if (count > 0) {
//                        actualValue = totalActual.divide(new BigDecimal(count), 2, RoundingMode.HALF_UP);
//                    }
//                }
//                
//                String categoryName = "";
//                if (detail.getCategory() != null) {
//                    categoryName = detail.getCategory().getName();
//                } else if (detail.getCategoryName() != null && !detail.getCategoryName().isEmpty()) {
//                    categoryName = detail.getCategoryName();
//                }
//                
//                String unitName = "";
//                if (detail.getUnit() != null) {
//                    unitName = detail.getUnit().getName();
//                } else if (detail.getUnitName() != null && !detail.getUnitName().isEmpty()) {
//                    unitName = detail.getUnitName();
//                }
//                
//                BigDecimal targetValue = detail.getTargetValue();
//                BigDecimal weightPercent = detail.getWeightPercent();
//                BigDecimal scorePercent = BigDecimal.ZERO;
//                BigDecimal weightedScore = BigDecimal.ZERO;
//                
//                if (targetValue != null && targetValue.compareTo(BigDecimal.ZERO) > 0) {
//                    scorePercent = actualValue.multiply(new BigDecimal("100"))
//                        .divide(targetValue, 2, RoundingMode.HALF_UP);
//                    if (scorePercent.compareTo(new BigDecimal("100")) > 0) {
//                        scorePercent = new BigDecimal("100");
//                    }
//                    if (weightPercent != null) {
//                        weightedScore = scorePercent.multiply(weightPercent)
//                            .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
//                    }
//                }
//                
//                EmployeeKpiDTO kpiDTO = EmployeeKpiDTO.builder()
//                        .detailId(detail.getId())
//                        .kpiName(detail.getKpiName())
//                        .categoryName(categoryName)
//                        .targetValue(targetValue)
//                        .unitName(unitName)
//                        .weightPercent(weightPercent)
//                        .actualValue(actualValue)
//                        .scorePercent(scorePercent)
//                        .weightedScore(weightedScore)
//                        .isCustom(false)
//                        .build();
//                kpiDetails.add(kpiDTO);
//            }
//        }
//        
//        DepartmentTemplateGroupDTO group = new DepartmentTemplateGroupDTO();
//        group.setTemplateId(template.getId());
//        group.setTemplateName(template.getName());
//        group.setTemplateVersion(template.getVersion());
//        group.setEffectiveStartDate(template.getEffectiveStartDate());
//        group.setEffectiveEndDate(template.getEffectiveEndDate());
//        group.setIsEditable(true);
//        group.setHasCustomDetails(hasCustomDetails);
//        group.setCustomKpiCount(hasCustomDetails ? customDetails.size() : 0);
//        group.setKpis(kpiDetails);
//        
//        List<DepartmentTemplateGroupDTO> result = new ArrayList<>();
//        result.add(group);
//        
//        return result;
//    }
    
//    @Transactional(readOnly = true)
//    public List<DepartmentTemplateGroupDTO> getTemplatesByDepartment(Long departmentId, Long cycleId) {
//        UserEntity currentUser = getCurrentUser();
//        
//        // Permission check
//        if (!isAdmin()) {
//            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
//            List<Long> allowedDeptIds = new ArrayList<>();
//            for (Long subId : subordinateIds) {
//                Optional<UserEntity> subordinate = userRepository.findById(subId);
//                if (subordinate.isPresent() && subordinate.get().getDepartment() != null) {
//                    allowedDeptIds.add(subordinate.get().getDepartment().getId());
//                }
//            }
//            allowedDeptIds = allowedDeptIds.stream().distinct().collect(Collectors.toList());
//            if (!allowedDeptIds.contains(departmentId)) {
//                throw new RuntimeException("You don't have permission to view this department");
//            }
//        }
//        
//        DepartmentEntity department = departmentRepository.findById(departmentId)
//                .orElseThrow(() -> new RuntimeException("Department not found"));
//        
//        List<DepartmentTemplateGroupDTO> result = new ArrayList<>();
//        
//        // Get existing department results
//        List<KpiResultEntity> departmentResults = kpiResultRepository
//                .findAllByDepartmentIdAndCycleId(departmentId, cycleId);
//        
//        Set<Long> assignmentIdsWithResults = departmentResults.stream()
//                .map(r -> r.getAssignment().getId())
//                .collect(Collectors.toSet());
//        
//        // Add existing results
//        for (KpiResultEntity resultEntity : departmentResults) {
//            result.add(convertToDepartmentDTO(resultEntity));
//        }
//        
//        // Get active department assignments
//        List<KpiAssignmentEntity> activeAssignments = getActiveDepartmentAssignments(departmentId, cycleId);
//        
//        // Filter assignments without results and add placeholders
//        activeAssignments.stream()
//                .filter(assignment -> !assignmentIdsWithResults.contains(assignment.getId()))
//                .map(this::createDepartmentPlaceholderDTO)
//                .forEach(result::add);
//        
//        return result;
//    }
    
//    @Transactional(readOnly = true)
//    public List<DepartmentTemplateGroupDTO> getTemplatesByDepartment(Long departmentId, Long cycleId) {
//        UserEntity currentUser = getCurrentUser();
//        
//        // Permission check
//        if (!isAdmin()) {
//            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
//            List<Long> allowedDeptIds = new ArrayList<>();
//            for (Long subId : subordinateIds) {
//                Optional<UserEntity> subordinate = userRepository.findById(subId);
//                if (subordinate.isPresent() && subordinate.get().getDepartment() != null) {
//                    allowedDeptIds.add(subordinate.get().getDepartment().getId());
//                }
//            }
//            allowedDeptIds = allowedDeptIds.stream().distinct().collect(Collectors.toList());
//            if (!allowedDeptIds.contains(departmentId)) {
//                throw new RuntimeException("You don't have permission to view this department");
//            }
//        }
//        
//        DepartmentEntity department = departmentRepository.findById(departmentId)
//                .orElseThrow(() -> new RuntimeException("Department not found"));
//        
//        List<DepartmentTemplateGroupDTO> result = new ArrayList<>();
//        
//        // Get ALL department results (historical data) - NOT just active
//        List<KpiResultEntity> departmentResults = kpiResultRepository
//                .findAllByDepartmentIdAndCycleId(departmentId, cycleId);
//        
//        // Add ALL historical results - this gives you the complete history
//        for (KpiResultEntity resultEntity : departmentResults) {
//            result.add(convertToDepartmentDTO(resultEntity));
//        }
//        
//        // Optional: Get active assignments that have NO results yet
//        // (for newly added KPIs that haven't been filled out)
//        Set<Long> assignmentIdsWithResults = departmentResults.stream()
//                .map(r -> r.getAssignment().getId())
//                .collect(Collectors.toSet());
//        
//        List<KpiAssignmentEntity> activeAssignments = getActiveDepartmentAssignments(departmentId, cycleId);
//        
//        // Only add placeholders for assignments without ANY historical results
//        activeAssignments.stream()
//                .filter(assignment -> !assignmentIdsWithResults.contains(assignment.getId()))
//                .map(this::createDepartmentPlaceholderDTO)
//                .forEach(result::add);
//        
//        return result;
//    }

    @Transactional(readOnly = true)
    public List<DepartmentTemplateGroupDTO> getTemplatesByDepartment(Long departmentId, Long cycleId) {
        // ... permission check ...
        
        List<DepartmentTemplateGroupDTO> result = new ArrayList<>();
        
        // Get ALL department results (one per assignment/template)
        List<KpiResultEntity> departmentResults = kpiResultRepository
                .findAllByDepartmentIdAndCycleId(departmentId, cycleId);
        
        // Track which assignments already have results
        Set<Long> assignmentIdsWithResults = departmentResults.stream()
                .map(r -> r.getAssignment().getId())
                .collect(Collectors.toSet());
        
        // Add existing results
        for (KpiResultEntity resultEntity : departmentResults) {
            result.add(convertToDepartmentDTO(resultEntity));
        }
        
        // Get active department assignments
        List<KpiAssignmentEntity> activeAssignments = getActiveDepartmentAssignments(departmentId, cycleId);
        
        // Add placeholders for assignments without results
        activeAssignments.stream()
                .filter(assignment -> !assignmentIdsWithResults.contains(assignment.getId()))
                .map(this::createDepartmentPlaceholderDTO)
                .forEach(result::add);
        
        return result;
    }
    // ==================== GET POSITION KPIs ====================

    @Transactional(readOnly = true)
    public List<EmployeeKpiTemplateGroupDTO> getPositionKpisForUpdateGrouped(Long positionId, Long cycleId) {
        log.info("Getting KPIs for position: {}, cycle: {}", positionId, cycleId);
        
        UserEntity currentUser = getCurrentUser();
        boolean isAdminUser = isAdmin();
        
        if (!isAdminUser) {
            boolean hasTeamPermission = hasAnyPermission("KPI:VIEW_TEAM_KPI", "KPI:ASSIGN_TEAM_KPI", "KPI:UPDATE_KPI_ACTUAL");
            if (!hasTeamPermission) {
                throw new RuntimeException("You don't have permission to view team KPIs");
            }
        }
        
        List<UserEntity> employees = userRepository.findByPositionId(positionId);
        
        List<UserEntity> accessibleEmployees;
        if (isAdminUser) {
            accessibleEmployees = employees;
        } else {
            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
            subordinateIds.add(currentUser.getId());
            
            accessibleEmployees = employees.stream()
                .filter(emp -> subordinateIds.contains(emp.getId()))
                .collect(Collectors.toList());
        }
        
        if (accessibleEmployees.isEmpty()) {
            log.warn("No accessible employees found for position: {}", positionId);
            return new ArrayList<>();
        }
        
        List<EmployeeKpiTemplateGroupDTO> allResults = new ArrayList<>();
        
        for (UserEntity employee : accessibleEmployees) {
            List<EmployeeKpiTemplateGroupDTO> employeeKpis = getEmployeeKpisForUpdateGrouped(employee.getId(), cycleId);
            allResults.addAll(employeeKpis);
        }
        
        log.info("Returning {} KPI groups for {} employees in position: {}", 
                 allResults.size(), accessibleEmployees.size(), positionId);
        
        return allResults;
    }
    
    @Transactional(readOnly = true)
    public List<PositionDto> getAllPositionsForFilter() {
        UserEntity currentUser = getCurrentUser();
        boolean isAdminUser = isAdmin();
        
        List<PositionEntity> positions;
        
        if (isAdminUser) {
            positions = positionRepository.findAll();
        } else {
            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
            if (!subordinateIds.isEmpty()) {
                positions = positionRepository.findDistinctByEmployeeIds(subordinateIds);
            } else {
                positions = new ArrayList<>();
            }
        }
        
        return positions.stream()
                .map(p -> PositionDto.builder()
                        .id(p.getId())
                        .name(p.getName())
                        .levelCode(p.getLevelCode() != null ? p.getLevelCode().toString() : null)
                        .description(p.getDescription())
                        .isSystem(p.getIsSystem())
                        .isActive(p.getIsActive())
                        .build())
                .collect(Collectors.toList());
    }
   
    // ==================== GET EMPLOYEE KPIs FOR VIEW ====================

//    @Transactional(readOnly = true)
//    public List<EmployeeKpiTemplateGroupDTO> getEmployeeKpisForViewGrouped(Long employeeId, Long cycleId) {
//        UserEntity currentUser = getCurrentUser();
//        UserEntity employee = userRepository.findByIdWithPositionAndDepartment(employeeId)
//                .orElseThrow(() -> new RuntimeException("Employee not found"));
//        
//        if (!isAdmin() && !canUpdateActualValues(currentUser, employee)) {
//            throw new RuntimeException("You don't have permission to view this employee's KPIs");
//        }
//        
//        List<EmployeeKpiTemplateGroupDTO> result = new ArrayList<>();
//        
//        KpiAssignmentEntity activeAssignment = getActiveAssignmentForEmployeeInCycle(employee, cycleId);
//        
//        if (activeAssignment == null) {
//            log.warn("No active assignment found for employee: {} in cycle: {}", employee.getStaffName(), cycleId);
//            return result;
//        }
//        
//        List<KpiResultEntity> allResults = resultService.getAllByEmployeeAndCycleOrdered(employeeId, cycleId);
//        																						
//        Long activeTemplateId = activeAssignment.getTemplate().getId();
//        List<KpiResultEntity> filteredResults = allResults.stream()
//                .filter(r -> r.getTemplate() != null && r.getTemplate().getId().equals(activeTemplateId))
//                .collect(Collectors.toList());
//        
//        for (KpiResultEntity resultEntity : filteredResults) {
//            result.add(convertToDTOReadOnly(resultEntity, employee)); 
//        }
//        
//        // ✅ REMOVED: The auto-placeholder creation for locked results
//        // Now ONLY show existing results, no auto-creation of new measurements
//        
//        // ✅ Only create placeholder if there are NO results at all (first time)
//        if (filteredResults.isEmpty()) {
//            int nextMeasurementNumber = resultService.getNextMeasurementNumber(employeeId, cycleId);
//            result.add(createPlaceholderDTOReadOnly(activeAssignment, employee, nextMeasurementNumber, cycleId));
//        }
//        
//        return result;
//    }
    
    //org
//    @Transactional(readOnly = true)
//    public List<EmployeeKpiTemplateGroupDTO> getEmployeeKpisForViewGrouped(Long employeeId, Long cycleId) {
//        UserEntity currentUser = getCurrentUser();
//        UserEntity employee = userRepository.findByIdWithPositionAndDepartment(employeeId)
//                .orElseThrow(() -> new RuntimeException("Employee not found"));
//        
//        if (!isAdmin() && !canUpdateActualValues(currentUser, employee)) {
//            throw new RuntimeException("You don't have permission to view this employee's KPIs");
//        }
//        
//        List<EmployeeKpiTemplateGroupDTO> result = new ArrayList<>();
//        
//        // ✅ Get ALL results for this employee in this cycle (includes locked and unlocked)
//        List<KpiResultEntity> allResults = resultService.getAllByEmployeeAndCycleOrdered(employeeId, cycleId);
//        
//        if (allResults.isEmpty()) {
//            // ✅ No results at all - create placeholder
//            KpiAssignmentEntity activeAssignment = getActiveAssignmentForEmployeeInCycle(employee, cycleId);
//            if (activeAssignment != null) {
//                int nextMeasurementNumber = resultService.getNextMeasurementNumber(employeeId, cycleId);
//                result.add(createPlaceholderDTOReadOnly(activeAssignment, employee, nextMeasurementNumber, cycleId));
//            }
//            return result;
//        }
//        
//        // ✅ Convert ALL results (locked and unlocked) to DTOs
//        for (KpiResultEntity resultEntity : allResults) {
//            result.add(convertToDTOReadOnly(resultEntity, employee));
//        }
//        
//        return result;
//    }
    
    @Transactional(readOnly = true)
    public List<EmployeeKpiTemplateGroupDTO> getEmployeeKpisForViewGrouped(Long employeeId, Long cycleId) {
        UserEntity currentUser = getCurrentUser();
        UserEntity employee = userRepository.findByIdWithPositionAndDepartment(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        
        if (!isAdmin() && !canUpdateActualValues(currentUser, employee)) {
            throw new RuntimeException("You don't have permission to view this employee's KPIs");
        }
        
        List<EmployeeKpiTemplateGroupDTO> result = new ArrayList<>();
        
        // ✅ 1. Get ALL existing results for this employee in this cycle
        List<KpiResultEntity> allResults = resultService.getAllByEmployeeAndCycleOrdered(employeeId, cycleId);
        
        // Track which assignments already have results
        Set<Long> assignmentIdsWithResults = allResults.stream()
                .map(r -> r.getAssignment().getId())
                .collect(Collectors.toSet());
        
        // ✅ 2. Add all existing results to response
        for (KpiResultEntity resultEntity : allResults) {
            result.add(convertToDTOReadOnly(resultEntity, employee));
        }
        
        // ✅ 3. Get active assignments for employee (in priority order)
        List<KpiAssignmentEntity> activeAssignments = getActiveAssignmentsForEmployeeInCycle(employee, cycleId);
        
        // ✅ 4. Filter out assignments that already have results
        List<KpiAssignmentEntity> newAssignments = activeAssignments.stream()
                .filter(assignment -> !assignmentIdsWithResults.contains(assignment.getId()))
                .collect(Collectors.toList());
        
        // ✅ 5. Create placeholder DTOs for new assignments
        for (KpiAssignmentEntity assignment : newAssignments) {
            int nextMeasurementNumber = resultService.getNextMeasurementNumber(employeeId, cycleId);
            EmployeeKpiTemplateGroupDTO placeholderDTO = createPlaceholderDTOForAssignment(
                assignment, employee, nextMeasurementNumber, cycleId
            );
            result.add(placeholderDTO);
        }
        
        log.info("Returning {} KPI groups for employee: {} ({} results, {} new assignments)", 
                 result.size(), employee.getStaffName(), allResults.size(), newAssignments.size());
        
        return result;
    }

    @Transactional(readOnly = true)
    public List<EmployeeKpiTemplateGroupDTO> getPositionKpisForViewGrouped(Long positionId, Long cycleId) {
        log.info("Getting KPIs for position: {}, cycle: {}", positionId, cycleId);
        
        UserEntity currentUser = getCurrentUser();
        boolean isAdminUser = isAdmin();
        
        if (!isAdminUser) {
            boolean hasTeamPermission = hasAnyPermission( "KPI:ASSIGN_TEAM_KPI", "KPI:UPDATE_KPI_ACTUAL",
            		"KPI:VIEW_OWN_KPI","KPI:VIEW_TEAM_KPI","KPI:VIEW_DEPARTMENT_KPI","KPI:VIEW_ALL_KPI");
            if (!hasTeamPermission) {
                throw new RuntimeException("You don't have permission to view team KPIs");
            }
        }
        
        List<UserEntity> employees = userRepository.findByPositionId(positionId);
        
        List<UserEntity> accessibleEmployees;
        if (isAdminUser) {
            accessibleEmployees = employees;
        } else {
            Set<Long> subordinateIds = reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId());
            subordinateIds.add(currentUser.getId());
            
            accessibleEmployees = employees.stream()
                .filter(emp -> subordinateIds.contains(emp.getId()))
                .collect(Collectors.toList());
        }
        
        if (accessibleEmployees.isEmpty()) {
            log.warn("No accessible employees found for position: {}", positionId);
            return new ArrayList<>();
        }
        
        List<EmployeeKpiTemplateGroupDTO> allResults = new ArrayList<>();
        
        for (UserEntity employee : accessibleEmployees) {
            List<EmployeeKpiTemplateGroupDTO> employeeKpis = getEmployeeKpisForViewGrouped(employee.getId(), cycleId);
            allResults.addAll(employeeKpis);
        }
        
        log.info("Returning {} KPI groups for {} employees in position: {}", 
                 allResults.size(), accessibleEmployees.size(), positionId);
        
        return allResults;
    }

    // ==================== GET EMPLOYEE KPIs FOR UPDATE ====================

//    @Transactional
//    public List<EmployeeKpiTemplateGroupDTO> getEmployeeKpisForUpdateGrouped(Long employeeId, Long cycleId) {
//        UserEntity currentUser = getCurrentUser();
//        UserEntity employee = userRepository.findByIdWithPositionAndDepartment(employeeId)
//                .orElseThrow(() -> new RuntimeException("Employee not found"));
//        
//        if (!isAdmin() && !canUpdateActualValues(currentUser, employee)) {
//            throw new RuntimeException("You don't have permission to update this employee's KPIs");
//        }
//        
//        List<EmployeeKpiTemplateGroupDTO> result = new ArrayList<>();
//        
//        List<KpiResultEntity> allResults = resultService.getAllByEmployeeAndCycleOrdered(employeeId, cycleId);
//        
//        for (KpiResultEntity resultEntity : allResults) {
//            result.add(convertToDTOForUpdate(resultEntity, employee));
//        }
//        
//        boolean hasUnlockedResult = allResults.stream().anyMatch(r -> !r.isLocked());
//        
//        if (!hasUnlockedResult) {
//            KpiAssignmentEntity activeAssignment = getActiveAssignmentForEmployeeInCycle(employee, cycleId);
//            
//            if (activeAssignment != null) {
//                boolean isTemplateActive = cycleTemplateAssignmentRepository
//                    .existsByCycleIdAndTemplateId(cycleId, activeAssignment.getTemplate().getId());
//                
//                if (isTemplateActive) {
//                    KpiResultEntity newResult = resultService.createNewMeasurement(employeeId, cycleId, activeAssignment);
//                    List<KpiResultDetailEntity> details = createResultDetailsFromTemplate(newResult, activeAssignment);
//                    resultDetailService.saveAll(details);
//                    result.add(convertToDTOForUpdate(newResult, employee));
//                }
//            }
//        }
//        
//        log.info("Returning {} template groups for employee: {} ({} locked, {} unlocked)", 
//                 result.size(), employee.getStaffName(),
//                 result.stream().filter(EmployeeKpiTemplateGroupDTO::isLocked).count(),
//                 result.stream().filter(r -> !r.isLocked()).count());
//        
//        return result;
//    }
    @Transactional
    public List<EmployeeKpiTemplateGroupDTO> getEmployeeKpisForUpdateGrouped(Long employeeId, Long cycleId) {
        UserEntity currentUser = getCurrentUser();
        UserEntity employee = userRepository.findByIdWithPositionAndDepartment(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        
        if (!isAdmin() && !canUpdateActualValues(currentUser, employee)) {
            throw new RuntimeException("You don't have permission to update this employee's KPIs");
        }
        
        List<EmployeeKpiTemplateGroupDTO> result = new ArrayList<>();
        
        List<KpiResultEntity> allResults = resultService.getAllByEmployeeAndCycleOrdered(employeeId, cycleId);
        
        for (KpiResultEntity resultEntity : allResults) {
            result.add(convertToDTOForUpdate(resultEntity, employee));
        }
        
        // ✅ Only create new measurement if there are NO results at all (first time)
        if (allResults.isEmpty()) {
            KpiAssignmentEntity activeAssignment = getActiveAssignmentForEmployeeInCycle(employee, cycleId);
            
            if (activeAssignment != null) {
                boolean isTemplateActive = cycleTemplateAssignmentRepository
                    .existsByCycleIdAndTemplateId(cycleId, activeAssignment.getTemplate().getId());
                
                if (isTemplateActive) {
                    KpiResultEntity newResult = resultService.createNewMeasurement(employeeId, cycleId, activeAssignment);
                    List<KpiResultDetailEntity> details = createResultDetailsFromTemplate(newResult, activeAssignment);
                    resultDetailService.saveAll(details);
                    result.add(convertToDTOForUpdate(newResult, employee));
                }
            }
        }
        
        log.info("Returning {} template groups for employee: {} ({} locked, {} unlocked)", 
                 result.size(), employee.getStaffName(),
                 result.stream().filter(EmployeeKpiTemplateGroupDTO::isLocked).count(),
                 result.stream().filter(r -> !r.isLocked()).count());
        
        return result;
    }

    // ==================== READ-ONLY CONVERTER ====================

    private EmployeeKpiTemplateGroupDTO convertToDTOReadOnly(KpiResultEntity result, UserEntity employee) {
        Long templateId = result.getTemplate().getId();
        boolean isLocked = result.isLocked();
        
        List<KpiResultDetailEntity> existingDetails = result.getResultDetails();
        
        boolean hasCustomDetails = existingDetails != null && existingDetails.stream()
                .anyMatch(d -> d.isCustom());
        
        List<EmployeeKpiDTO> kpiList;
        BigDecimal totalWeight;
        int totalKpiCount;
        
        if (hasCustomDetails && result.getAssignment() != null) {
            List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(result.getAssignment().getId());
            kpiList = buildKpisFromCustomDetails(result, customDetails, existingDetails, employee);
            totalWeight = customDetails.stream()
                    .map(KpiCustomDetailEntity::getWeightPercent)
                    .filter(w -> w != null)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            totalKpiCount = customDetails.size();
        } else {
            List<KpiTemplateDetailEntity> templateDetails = detailService.getByTemplateId(templateId);
            kpiList = buildKpisFromTemplateDetails(result, templateDetails, existingDetails, employee);
            totalWeight = templateDetails.stream()
                    .map(KpiTemplateDetailEntity::getWeightPercent)
                    .filter(w -> w != null)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            totalKpiCount = templateDetails.size();
        }
        
        boolean hasActualValues = kpiList.stream().anyMatch(k -> k.getHasActualValue() != null && k.getHasActualValue());
        String assignmentTypeLabel = result.getAssignment() != null ? result.getAssignment().getAssignmentType().toString() : "INDIVIDUAL";
        int measurementCount = resultService.getMeasurementCount(employee.getId(), 
                result.getAppraisalCycle() != null ? result.getAppraisalCycle().getId() : null);
        
        return EmployeeKpiTemplateGroupDTO.builder()
                .templateId(templateId)
                .resultId(result.getId())
                .templateName(result.getTemplate().getName() + " (" + assignmentTypeLabel + ")")
                .templateVersion(result.getTemplateVersion())
                .templateStatus(result.getTemplate().getStatus() != null ? result.getTemplate().getStatus().toString() : "UNKNOWN")
                .effectiveStartDate(result.getTemplate().getEffectiveStartDate())
                .effectiveEndDate(result.getTemplate().getEffectiveEndDate())
                .hasActualValues(hasActualValues)
                .isEditable(!isLocked)
                .isLatestVersion(result.getTemplate().getIsLatest() != null ? result.getTemplate().getIsLatest() : false)
                .totalScore(result.getTotalScore() != null ? result.getTotalScore() : BigDecimal.ZERO)
                .ratingValue(result.getRatingValue() != null ? result.getRatingValue() : 0)
                .ratingLabel(result.getRatingLabel() != null ? result.getRatingLabel() : "No Data")
                .lastUpdatedDate(result.getUpdatedAt() != null ? result.getUpdatedAt().toLocalDate() : null)
                .totalKpiCount(totalKpiCount)
                .totalWeight(totalWeight)
                .kpis(kpiList)
                .measurementNumber(result.getMeasurementNumber())
                .measurementCount(measurementCount)
                .isLocked(isLocked)
                .lockReason(result.getLockReason())
                .lockedAt(result.getLockedAt())
                .lockedBy(result.getLockedBy() != null ? result.getLockedBy().getStaffName() : null)
                .canEdit(!isLocked)
                .canUnlock(isAdmin() && isLocked)
                .assignmentType(assignmentTypeLabel)
                .hasCustomDetails(hasCustomDetails)
                .customKpiCount(hasCustomDetails ? totalKpiCount : 0)
                .measurementStartedAt(result.getMeasurementStartedAt())
                .measurementCompletedAt(result.getMeasurementCompletedAt())
                .employeeId(employee.getId())
                .employeeName(employee.getStaffName())
                .employeePosition(getCleanPositionName(employee))
                .employeeDepartment(getCleanDepartmentName(employee))
                .employeeEmail(employee.getEmail())
                .build();
    }

    // ==================== UPDATE CONVERTER ====================

    private EmployeeKpiTemplateGroupDTO convertToDTOForUpdate(KpiResultEntity result, UserEntity employee) {
        List<KpiResultDetailEntity> details = result.getResultDetails();
        
        if (details == null || details.isEmpty()) {
            details = createResultDetailsFromTemplate(result, result.getAssignment());
            resultDetailService.saveAll(details);
            result.calculateTotalScore();
            resultService.save(result);
        }
        
        boolean hasActualValues = details.stream()
                .anyMatch(d -> d.getActualValue() != null && d.getActualValue().compareTo(BigDecimal.ZERO) > 0);
        
        String assignmentTypeLabel = result.getAssignment().getAssignmentType().toString();
        int measurementCount = resultService.getMeasurementCount(employee.getId(), result.getAppraisalCycle().getId());
        boolean isEditable = !result.isLocked();
        
        return EmployeeKpiTemplateGroupDTO.builder()
                .templateId(result.getTemplate().getId())
                .resultId(result.getId())
                .templateName(result.getTemplate().getName() + " (" + assignmentTypeLabel + ")")
                .templateVersion(result.getTemplateVersion())
                .templateStatus(result.getTemplate().getStatus().toString())
                .effectiveStartDate(result.getTemplate().getEffectiveStartDate())
                .effectiveEndDate(result.getTemplate().getEffectiveEndDate())
                .hasActualValues(hasActualValues)
                .isEditable(isEditable)
                .isLatestVersion(result.getTemplate().getIsLatest())
                .totalScore(result.getTotalScore())
                .ratingValue(result.getRatingValue())
                .ratingLabel(result.getRatingLabel())
                .lastUpdatedDate(result.getUpdatedAt() != null ? result.getUpdatedAt().toLocalDate() : null)
                .totalKpiCount(details.size())
                .totalWeight(result.getTemplate().getTotalWeight())
                .kpis(details.stream().map(this::toEmployeeKpiDTO).collect(Collectors.toList()))
                .measurementNumber(result.getMeasurementNumber())
                .measurementCount(measurementCount)
                .isLocked(result.isLocked())
                .lockReason(result.getLockReason())
                .lockedAt(result.getLockedAt())
                .lockedBy(result.getLockedBy() != null ? result.getLockedBy().getStaffName() : null)
                .canEdit(isEditable)
                .canUnlock(isAdmin() && result.isLocked())
                .assignmentType(assignmentTypeLabel)
                .measurementStartedAt(result.getMeasurementStartedAt())
                .measurementCompletedAt(result.getMeasurementCompletedAt())
                .employeeId(employee.getId())
                .employeeName(employee.getStaffName())
                .employeePosition(getCleanPositionName(employee))
                .employeeDepartment(getCleanDepartmentName(employee))
                .employeeEmail(employee.getEmail())
                .build();
    }

    // ==================== PLACEHOLDER DTO ====================

    private EmployeeKpiTemplateGroupDTO createPlaceholderDTOReadOnly(KpiAssignmentEntity assignment, UserEntity employee, int measurementNumber, Long cycleId) {
        KpiTemplateEntity template = assignment.getTemplate();
        List<EmployeeKpiDTO> emptyKpis;
        BigDecimal totalWeight;
        int totalKpiCount;
        boolean hasCustomDetails;
        
        List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignment.getId());
        hasCustomDetails = customDetails != null && !customDetails.isEmpty();
        
        if (hasCustomDetails) {
            emptyKpis = customDetails.stream().map(cd -> EmployeeKpiDTO.builder()
                    .detailId(cd.getId())
                    .kpiName(cd.getKpiName())
                    .categoryName(cd.getCategory() != null ? cd.getCategory() : "")
                    .targetValue(cd.getTargetValue())
                    .unitName(cd.getUnit() != null ? cd.getUnit() : "")
                    .weightPercent(cd.getWeightPercent())
                    .actualValue(BigDecimal.ZERO)
                    .scorePercent(BigDecimal.ZERO)
                    .weightedScore(BigDecimal.ZERO)
                    .hasActualValue(false)
                    .isCustom(true)
                    .isEditable(true)
                    .employeeId(employee.getId())
                    .employeeName(employee.getStaffName())
                    .employeePosition(getCleanPositionName(employee))
                    .employeeDepartment(getCleanDepartmentName(employee))
                    .employeeEmail(employee.getEmail())
                    .measurementNumber(measurementNumber)
                    .measurementLocked(false)
                    .build()
            ).collect(Collectors.toList());
            totalWeight = customDetails.stream()
                    .map(KpiCustomDetailEntity::getWeightPercent)
                    .filter(w -> w != null)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            totalKpiCount = customDetails.size();
        } else {
            List<KpiTemplateDetailEntity> templateDetails = detailService.getByTemplateId(template.getId());
            emptyKpis = templateDetails.stream().map(td -> {
                String catName = td.getCategory() != null ? td.getCategory().getName() : 
                                 (td.getCategoryName() != null ? td.getCategoryName() : "");
                String unitName = td.getUnit() != null ? td.getUnit().getName() : 
                                 (td.getUnitName() != null ? td.getUnitName() : "");
                return EmployeeKpiDTO.builder()
                        .detailId(td.getId())
                        .kpiName(td.getKpiName())
                        .categoryName(catName)
                        .targetValue(td.getTargetValue())
                        .unitName(unitName)
                        .weightPercent(td.getWeightPercent())
                        .actualValue(BigDecimal.ZERO)
                        .scorePercent(BigDecimal.ZERO)
                        .weightedScore(BigDecimal.ZERO)
                        .hasActualValue(false)
                        .isCustom(false)
                        .isEditable(true)
                        .employeeId(employee.getId())
                        .employeeName(employee.getStaffName())
                        .employeePosition(getCleanPositionName(employee))
                        .employeeDepartment(getCleanDepartmentName(employee))
                        .employeeEmail(employee.getEmail())
                        .measurementNumber(measurementNumber)
                        .measurementLocked(false)
                        .build();
            }).collect(Collectors.toList());
            totalWeight = templateDetails.stream()
                    .map(KpiTemplateDetailEntity::getWeightPercent)
                    .filter(w -> w != null)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            totalKpiCount = templateDetails.size();
        }
        
        String assignmentTypeLabel = assignment.getAssignmentType().toString();
        int totalMeasurements = resultService.getMeasurementCount(employee.getId(), cycleId);
        
        return EmployeeKpiTemplateGroupDTO.builder()
                .templateId(template.getId())
                .resultId(null)
                .templateName(template.getName() + " (" + assignmentTypeLabel + ")")
                .templateVersion(template.getVersion())
                .templateStatus(template.getStatus().toString())
                .effectiveStartDate(template.getEffectiveStartDate())
                .effectiveEndDate(template.getEffectiveEndDate())
                .hasActualValues(false)
                .isEditable(true)
                .isLatestVersion(template.getIsLatest() != null ? template.getIsLatest() : false)
                .totalScore(BigDecimal.ZERO)
                .ratingValue(0)
                .ratingLabel("Not Started")
                .totalKpiCount(totalKpiCount)
                .totalWeight(totalWeight)
                .kpis(emptyKpis)
                .measurementNumber(measurementNumber)
                .measurementCount(totalMeasurements)
                .isLocked(false)
                .canEdit(true)
                .canUnlock(false)
                .assignmentType(assignmentTypeLabel)
                .hasCustomDetails(hasCustomDetails)
                .customKpiCount(hasCustomDetails ? totalKpiCount : 0)
                .employeeId(employee.getId())
                .employeeName(employee.getStaffName())
                .employeePosition(getCleanPositionName(employee))
                .employeeDepartment(getCleanDepartmentName(employee))
                .employeeEmail(employee.getEmail())
                .build();
    }

    // ==================== BUILD KPIs FROM TEMPLATE DETAILS ====================

    private List<EmployeeKpiDTO> buildKpisFromTemplateDetails(
            KpiResultEntity result, 
            List<KpiTemplateDetailEntity> templateDetails, 
            List<KpiResultDetailEntity> existingDetails, 
            UserEntity employee) {
        
        Map<Long, KpiResultDetailEntity> detailMap = new HashMap<>();
        if (existingDetails != null) {
            for (KpiResultDetailEntity detail : existingDetails) {
                if (detail.getTemplateDetail() != null) {
                    detailMap.put(detail.getTemplateDetail().getId(), detail);
                }
            }
        }
        
        return templateDetails.stream().map(td -> {
            KpiResultDetailEntity existing = detailMap.get(td.getId());
            BigDecimal actualValue = (existing != null && existing.getActualValue() != null) ? existing.getActualValue() : BigDecimal.ZERO;
            BigDecimal scorePercent = BigDecimal.ZERO;
            BigDecimal weightedScore = BigDecimal.ZERO;
            
            if (td.getTargetValue() != null && td.getTargetValue().compareTo(BigDecimal.ZERO) > 0) {
                scorePercent = actualValue.multiply(BigDecimal.valueOf(100))
                        .divide(td.getTargetValue(), 2, RoundingMode.HALF_UP);
                if (scorePercent.compareTo(BigDecimal.valueOf(100)) > 0) {
                    scorePercent = BigDecimal.valueOf(100);
                }
                weightedScore = scorePercent.multiply(td.getWeightPercent())
                        .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            }
            
            String categoryName = td.getCategory() != null ? td.getCategory().getName() : 
                                 (td.getCategoryName() != null ? td.getCategoryName() : "");
            String unitName = td.getUnit() != null ? td.getUnit().getName() : 
                             (td.getUnitName() != null ? td.getUnitName() : "");
            
            return EmployeeKpiDTO.builder()
                    .detailId(td.getId())
                    .kpiName(td.getKpiName())
                    .categoryName(categoryName)
                    .targetValue(td.getTargetValue())
                    .unitName(unitName)
                    .weightPercent(td.getWeightPercent())
                    .actualValue(actualValue)
                    .scorePercent(scorePercent)
                    .weightedScore(weightedScore)
                    .hasActualValue(actualValue.compareTo(BigDecimal.ZERO) > 0)
                    .isCustom(false)
                    .employeeId(employee.getId())
                    .employeeName(employee.getStaffName())
                    .measurementNumber(result.getMeasurementNumber())
                    .measurementLocked(result.isLocked())
                    .build();
        }).collect(Collectors.toList());
    }

    // ==================== BUILD KPIs FROM CUSTOM DETAILS ====================

    private List<EmployeeKpiDTO> buildKpisFromCustomDetails(
            KpiResultEntity result, 
            List<KpiCustomDetailEntity> customDetails, 
            List<KpiResultDetailEntity> existingDetails, 
            UserEntity employee) {
        
        Map<Long, KpiResultDetailEntity> detailMap = new HashMap<>();
        if (existingDetails != null) {
            for (KpiResultDetailEntity detail : existingDetails) {
                if (detail.getCustomDetail() != null) {
                    detailMap.put(detail.getCustomDetail().getId(), detail);
                }
            }
        }
        
        return customDetails.stream().map(cd -> {
            KpiResultDetailEntity existing = detailMap.get(cd.getId());
            BigDecimal actualValue = (existing != null && existing.getActualValue() != null) ? existing.getActualValue() : BigDecimal.ZERO;
            BigDecimal scorePercent = BigDecimal.ZERO;
            BigDecimal weightedScore = BigDecimal.ZERO;
            
            if (cd.getTargetValue() != null && cd.getTargetValue().compareTo(BigDecimal.ZERO) > 0) {
                scorePercent = actualValue.multiply(BigDecimal.valueOf(100))
                        .divide(cd.getTargetValue(), 2, RoundingMode.HALF_UP);
                if (scorePercent.compareTo(BigDecimal.valueOf(100)) > 0) {
                    scorePercent = BigDecimal.valueOf(100);
                }
                weightedScore = scorePercent.multiply(cd.getWeightPercent())
                        .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            }
            
            return EmployeeKpiDTO.builder()
                    .detailId(cd.getId())
                    .kpiName(cd.getKpiName())
                    .categoryName(cd.getCategory() != null ? cd.getCategory() : "")
                    .targetValue(cd.getTargetValue())
                    .unitName(cd.getUnit() != null ? cd.getUnit() : "")
                    .weightPercent(cd.getWeightPercent())
                    .actualValue(actualValue)
                    .scorePercent(scorePercent)
                    .weightedScore(weightedScore)
                    .hasActualValue(actualValue.compareTo(BigDecimal.ZERO) > 0)
                    .isCustom(true)
                    .employeeId(employee.getId())
                    .employeeName(employee.getStaffName())
                    .measurementNumber(result.getMeasurementNumber())
                    .measurementLocked(result.isLocked())
                    .build();
        }).collect(Collectors.toList());
    }

    // ==================== CREATE RESULT DETAILS FROM TEMPLATE ====================

    private List<KpiResultDetailEntity> createResultDetailsFromTemplate(KpiResultEntity result, KpiAssignmentEntity assignment) {
        List<KpiResultDetailEntity> details = new ArrayList<>();
        
        KpiTemplateEntity template = assignment.getTemplate();
        List<KpiTemplateDetailEntity> templateDetails = detailService.getByTemplateId(template.getId());
        
        for (KpiTemplateDetailEntity templateDetail : templateDetails) {
            KpiResultDetailEntity detail = new KpiResultDetailEntity();
            detail.setResult(result);
            detail.setTemplateDetail(templateDetail);
            detail.setActualValue(BigDecimal.ZERO);
            detail.setScorePercent(BigDecimal.ZERO);
            detail.setWeightedScore(BigDecimal.ZERO);
            details.add(detail);
        }
        
        log.info("Created {} KPI result details from template: {}", details.size(), template.getName());
        return details;
    }

    // ==================== TO EMPLOYEE KPI DTO ====================

    private EmployeeKpiDTO toEmployeeKpiDTO(KpiResultDetailEntity detail) {
        Long employeeId = null;
        String employeeName = null;
        String employeePosition = null;
        String employeeDepartment = null;
        String employeeEmail = null;
        
        if (detail.getResult() != null && detail.getResult().getEmployee() != null) {
            UserEntity employee = detail.getResult().getEmployee();
            employeeId = employee.getId();
            employeeName = employee.getStaffName();
            employeeEmail = employee.getEmail();
            
            if (employee.getPosition() != null) {
                String posName = employee.getPosition().getName();
                if (posName != null) {
                    employeePosition = posName.replaceAll("^\\d+-\\s*", "");
                }
            }
            
            if (employee.getDepartment() != null) {
                String deptName = employee.getDepartment().getName();
                if (deptName != null) {
                    employeeDepartment = deptName.replaceAll("^\\d+-\\s*", "");
                }
            }
        }
        
        String categoryName = "";
        if (detail.getTemplateDetail() != null) {
            if (detail.getTemplateDetail().getCategory() != null) {
                categoryName = detail.getTemplateDetail().getCategory().getName();
            } else if (detail.getTemplateDetail().getCategoryName() != null) {
                categoryName = detail.getTemplateDetail().getCategoryName();
            }
        } else if (detail.getCategoryName() != null) {
            categoryName = detail.getCategoryName();
        }
        
        String unitName = "";
        if (detail.getTemplateDetail() != null) {
            if (detail.getTemplateDetail().getUnit() != null) {
                unitName = detail.getTemplateDetail().getUnit().getName();
            } else if (detail.getTemplateDetail().getUnitName() != null) {
                unitName = detail.getTemplateDetail().getUnitName();
            }
        } else if (detail.getUnitName() != null) {
            unitName = detail.getUnitName();
        }
        
        return EmployeeKpiDTO.builder()
                .detailId(detail.getId())
                .kpiName(detail.getKpiName())
                .categoryName(categoryName)
                .targetValue(detail.getTargetValue())
                .unitName(unitName)
                .actualValue(detail.getActualValue() != null ? detail.getActualValue() : BigDecimal.ZERO)
                .weightPercent(detail.getWeightPercent())
                .scorePercent(detail.getScorePercent() != null ? detail.getScorePercent() : BigDecimal.ZERO)
                .weightedScore(detail.getWeightedScore() != null ? detail.getWeightedScore() : BigDecimal.ZERO)
                .templateId(detail.getTemplateDetail() != null ? 
                            detail.getTemplateDetail().getTemplate().getId() : null)
                .templateVersion(detail.getTemplateDetail() != null ? 
                                detail.getTemplateDetail().getTemplate().getVersion() : null)
                .isEditable(true)
                .hasActualValue(detail.getActualValue() != null && 
                               detail.getActualValue().compareTo(BigDecimal.ZERO) > 0)
                .employeeId(employeeId)
                .employeeName(employeeName)
                .employeePosition(employeePosition)
                .employeeDepartment(employeeDepartment)
                .employeeEmail(employeeEmail)
                .measurementNumber(detail.getResult() != null ? detail.getResult().getMeasurementNumber() : null)
                .measurementLocked(detail.getResult() != null ? detail.getResult().isLocked() : false)
                .build();
    }

    // ==================== UPDATE ACTUAL VALUES ====================

    @Transactional
    public KpiActualUpdateResponseDTO updateActualValues(KpiActualUpdateRequestDTO request) {
        log.info("=== UPDATE ACTUAL VALUES START ===");
        log.info("Employee ID: {}, Cycle ID: {}, Template ID: {}", 
                 request.getEmployeeId(), request.getAppraisalCycleId(), request.getTemplateId());
        
        UserEntity currentUser = getCurrentUser();
        AppraisalCycleEntity cycle = cycleService.getCycleById(request.getAppraisalCycleId());
        KpiTemplateEntity template = templateService.getById(request.getTemplateId());
        
        if (request.getEmployeeId() == null || request.getEmployeeId() == 0) {
            log.info("Processing DEPARTMENT-LEVEL update for template: {}", template.getName());
            return updateDepartmentActualValues(request, cycle, template, currentUser);
        }
        
        log.info("Processing EMPLOYEE-LEVEL update");
        return updateEmployeeActualValues(request, cycle, template, currentUser);
    }
    private KpiActualUpdateResponseDTO updateEmployeeActualValues(
            KpiActualUpdateRequestDTO request,
            AppraisalCycleEntity cycle,
            KpiTemplateEntity template,
            UserEntity currentUser) {
        
        log.info("=== EMPLOYEE UPDATE START ===");
        
        // 1. Get employee
        UserEntity employee = userRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        
        // 2. Check permission
        if (!canUpdateActualValues(currentUser, employee)) {
            throw new RuntimeException("No permission to update");
        }
        
        // 3. Get assignment
        KpiAssignmentEntity assignment = getAssignmentForTemplateAndEmployee(template, employee);
        if (assignment == null) {
            throw new RuntimeException("No assignment found");
        }
        
        // 4. Get or create RESULT in kpi_result table
        KpiResultEntity result = resultService.getOrCreateResult(
            employee.getId(), cycle.getId(), assignment.getId(), template.getId(), template.getVersion());
        
        if (result.isLocked()) {
            throw new RuntimeException("Cannot update: This KPI result is locked.");
        }
        
        // 5. Get existing result details
        List<KpiResultDetailEntity> existingDetails = resultDetailService.getByResultId(result.getId());
        
        // 6. Process each incoming detail
        List<KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO> updatedDetails = new ArrayList<>();
        boolean hasChanges = false;
        
        for (KpiActualDetailDTO detailDto : request.getKpiActualDetails()) {
            Long incomingId = detailDto.getCustomDetailId();
            if (incomingId == null) {
                incomingId = detailDto.getTemplateDetailId();
            }
            
            if (incomingId == null) continue;
            
            // ✅ Check if this ID exists in kpi_custom_detail table
            Optional<KpiCustomDetailEntity> customDetailOpt = customDetailService.findById(incomingId);
            
            KpiResultDetailEntity detail = null;
            
            if (customDetailOpt.isPresent()) {
                // ✅ Case 1: ID exists in custom_detail - use custom_detail_id
                KpiCustomDetailEntity customDetail = customDetailOpt.get();
                
                // Try to find existing detail by custom_detail_id
                detail = existingDetails.stream()
                        .filter(d -> d.getCustomDetail() != null && 
                                     d.getCustomDetail().getId().equals(customDetail.getId()))
                        .findFirst()
                        .orElse(null);
                
                if (detail == null) {
                    // Create new result detail with custom_detail_id
                    detail = new KpiResultDetailEntity();
                    detail.setResult(result);
                    detail.setCustomDetail(customDetail);
                    detail.setActualValue(BigDecimal.ZERO);
                    detail.setScorePercent(BigDecimal.ZERO);
                    detail.setWeightedScore(BigDecimal.ZERO);
                    existingDetails.add(detail);
                }
                
                log.info("Saved with CUSTOM_DETAIL_ID: {}", customDetail.getId());
                
            } else {
                // ✅ Case 2: ID not in custom_detail - use template_detail_id
                Optional<KpiTemplateDetailEntity> templateDetailOpt = detailService.findById(incomingId);
                
                if (templateDetailOpt.isPresent()) {
                    KpiTemplateDetailEntity templateDetail = templateDetailOpt.get();
                    
                    // Try to find existing detail by template_detail_id
                    detail = existingDetails.stream()
                            .filter(d -> d.getTemplateDetail() != null && 
                                         d.getTemplateDetail().getId().equals(templateDetail.getId()))
                            .findFirst()
                            .orElse(null);
                    
                    if (detail == null) {
                        // Create new result detail with template_detail_id
                        detail = new KpiResultDetailEntity();
                        detail.setResult(result);
                        detail.setTemplateDetail(templateDetail);
                        detail.setActualValue(BigDecimal.ZERO);
                        detail.setScorePercent(BigDecimal.ZERO);
                        detail.setWeightedScore(BigDecimal.ZERO);
                        existingDetails.add(detail);
                    }
                    
                    log.info("Saved with TEMPLATE_DETAIL_ID: {}", templateDetail.getId());
                } else {
                    log.warn("ID {} not found in any table", incomingId);
                    continue;
                }
            }
            
            // 7. Update actual value
            BigDecimal oldActual = detail.getActualValue() != null ? detail.getActualValue() : BigDecimal.ZERO;
            BigDecimal newActual = detailDto.getActualValue() != null ? detailDto.getActualValue() : BigDecimal.ZERO;
            
            if (oldActual.compareTo(newActual) != 0) {
                detail.setActualValue(newActual);
                
                // Calculate score percent
                BigDecimal target = detail.getTargetValue();
                if (target != null && target.compareTo(BigDecimal.ZERO) > 0) {
                    BigDecimal scorePercent = newActual.multiply(new BigDecimal("100"))
                            .divide(target, 2, BigDecimal.ROUND_HALF_UP);
                    if (scorePercent.compareTo(new BigDecimal("100")) > 0) {
                        scorePercent = new BigDecimal("100");
                    }
                    detail.setScorePercent(scorePercent);
                    
                    // Calculate weighted score
                    BigDecimal weightPercent = detail.getWeightPercent();
                    if (weightPercent != null) {
                        BigDecimal weightedScore = scorePercent.multiply(weightPercent)
                                .divide(new BigDecimal("100"), 2, BigDecimal.ROUND_HALF_UP);
                        detail.setWeightedScore(weightedScore);
                    }
                }
                
                detail.setUpdatedAt(LocalDateTime.now());
                resultDetailService.save(detail);
                
                updatedDetails.add(KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO.builder()
                        .detailId(detail.getId())
                        .kpiName(detail.getKpiName())
                        .oldActualValue(oldActual)
                        .newActualValue(newActual)
                        .build());
                
                hasChanges = true;
            }
        }
        
        if (!hasChanges) {
            return KpiActualUpdateResponseDTO.builder()
                    .success(true)
                    .message("No changes were made")
                    .employeeId(employee.getId())
                    .employeeName(employee.getStaffName())
                    .build();
        }
        
        // 8. Recalculate total score and save to RESULT table
        BigDecimal totalScore = BigDecimal.ZERO;
        for (KpiResultDetailEntity d : existingDetails) {
            if (d.getWeightedScore() != null) {
                totalScore = totalScore.add(d.getWeightedScore());
            }
        }
        
        result.setTotalScore(totalScore);
        
        // Set rating
        int scoreValue = totalScore.intValue();
        if (scoreValue >= 86) {
            result.setRatingValue(5);
            result.setRatingLabel("Outstanding");
        } else if (scoreValue >= 71) {
            result.setRatingValue(4);
            result.setRatingLabel("Good");
        } else if (scoreValue >= 60) {
            result.setRatingValue(3);
            result.setRatingLabel("Meet Requirement");
        } else if (scoreValue >= 40) {
            result.setRatingValue(2);
            result.setRatingLabel("Needs Improvement");
        } else {
            result.setRatingValue(1);
            result.setRatingLabel("Unsatisfactory");
        }
        
        result.setUpdatedAt(LocalDateTime.now());
        resultService.save(result);
        
        log.info("Total score saved to RESULT table: {}", totalScore);
        
        return KpiActualUpdateResponseDTO.builder()
                .success(true)
                //.message(String.format("Successfully updated %d KPI values", updatedDetails.size()))
                .employeeId(employee.getId())
                .employeeName(employee.getStaffName())
                .appraisalCycleId(cycle.getId())
                .appraisalCycleName(cycle.getName())
                .totalScore(totalScore)
                .performanceRating(result.getRatingLabel())
                .ratingValue(result.getRatingValue())
                .updatedAt(LocalDateTime.now())
                .updatedDetails(updatedDetails)
                .build();
    }

//    private KpiActualUpdateResponseDTO updateEmployeeActualValues(
//            KpiActualUpdateRequestDTO request,
//            AppraisalCycleEntity cycle,
//            KpiTemplateEntity template,
//            UserEntity currentUser) {
//        
//        log.info("=== EMPLOYEE UPDATE START ===");
//        log.info("Employee ID: {}, Cycle: {}, Template: {}", 
//                 request.getEmployeeId(), cycle.getName(), template.getName());
//        
//        UserEntity employee = userRepository.findById(request.getEmployeeId())
//                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + request.getEmployeeId()));
//        
//        if (!canUpdateActualValues(currentUser, employee)) {
//            throw new RuntimeException("You don't have permission to update actual values for this employee");
//        }
//        
//        KpiAssignmentEntity assignment = getAssignmentForTemplateAndEmployee(template, employee);
//        if (assignment == null) {
//            throw new RuntimeException("No KPI assignment found for template: " + template.getName());
//        }
//        
//        KpiResultEntity result = resultService.getOrCreateResult(
//            employee.getId(), cycle.getId(), assignment.getId(), template.getId(), template.getVersion());
//        
//        if (result.isLocked()) {
//            throw new RuntimeException("Cannot update: This KPI result is locked.");
//        }
//        
//        List<KpiResultDetailEntity> existingDetails = resultDetailService.getByResultId(result.getId());
//        
//        if (existingDetails == null || existingDetails.isEmpty()) {
//            existingDetails = createResultDetailsFromTemplate(result, assignment);
//            resultDetailService.saveAll(existingDetails);
//        }
//        
////        List<KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO> updatedDetails = new ArrayList<>();
////        boolean hasChanges = false;
////        
////        for (KpiActualDetailDTO detailDto : request.getKpiActualDetails()) {
////            KpiResultDetailEntity detail = existingDetails.stream()
////                    .filter(d -> d.getId().equals(detailDto.getTemplateDetailId()))
////                    .findFirst()
////                    .orElse(null);
////            
////            if (detail == null) {
////                detail = existingDetails.stream()
////                        .filter(d -> {
////                            Long dbTemplateDetailId = d.getTemplateDetail() != null ? d.getTemplateDetail().getId() : null;
////                            return dbTemplateDetailId != null && dbTemplateDetailId.equals(detailDto.getTemplateDetailId());
////                        })
////                        .findFirst()
////                        .orElse(null);
////            }
////            
////            if (detail == null) continue;
//        List<KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO> updatedDetails = new ArrayList<>();
//        boolean hasChanges = false;
//        
//        for (KpiActualDetailDTO detailDto : request.getKpiActualDetails()) {
//            KpiResultDetailEntity detail = null;
//            
//            // ✅ Try to find by customDetailId (from kpi_custom_detail)
//            if (detailDto.getCustomDetailId() != null) {
//                detail = existingDetails.stream()
//                        .filter(d -> d.getCustomDetail() != null && 
//                                     d.getCustomDetail().getId().equals(detailDto.getCustomDetailId()))
//                        .findFirst()
//                        .orElse(null);
//            }
//            
//            // Fallback: try by templateDetailId
//            if (detail == null && detailDto.getTemplateDetailId() != null) {
//                detail = existingDetails.stream()
//                        .filter(d -> d.getTemplateDetail() != null && 
//                                     d.getTemplateDetail().getId().equals(detailDto.getTemplateDetailId()))
//                        .findFirst()
//                        .orElse(null);
//            }
//            
//            // Fallback: try by result detail ID
//            if (detail == null && detailDto.getTemplateDetailId() != null) {
//                detail = existingDetails.stream()
//                        .filter(d -> d.getId().equals(detailDto.getTemplateDetailId()))
//                        .findFirst()
//                        .orElse(null);
//            }
//            
//            if (detail == null) {
//                log.warn("No matching detail found for customDetailId: {}, templateDetailId: {}", 
//                         detailDto.getCustomDetailId(), detailDto.getTemplateDetailId());
//                continue;
//            }
//            
//            BigDecimal oldActual = detail.getActualValue();
//            BigDecimal newActual = detailDto.getActualValue();
//            
//            if (oldActual != null && newActual != null && oldActual.compareTo(newActual) == 0) {
//                continue;
//            }
//            
//            BigDecimal target = detail.getTargetValue();
//            BigDecimal newScore = resultDetailService.calculateScorePercent(newActual, target);
//            BigDecimal newWeighted = resultDetailService.calculateWeightedScore(newScore, detail.getWeightPercent());
//            
//            detail.setActualValue(newActual);
//            detail.setScorePercent(newScore);
//            detail.setWeightedScore(newWeighted);
//            detail.setUpdatedAt(LocalDateTime.now());
//            
//            resultDetailService.save(detail);
//            
//            updatedDetails.add(KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO.builder()
//                    .detailId(detail.getId())
//                    .kpiName(detail.getKpiName())
//                    .oldActualValue(oldActual)
//                    .newActualValue(newActual)
//                    .build());
//            
//            hasChanges = true;
//        }
//        
//        if (!hasChanges) {
//            return KpiActualUpdateResponseDTO.builder()
//                    .success(true)
//                    .message("No changes were made")
//                    .employeeId(employee.getId())
//                    .employeeName(employee.getStaffName())
//                    .build();
//        }
//        
//        List<KpiResultDetailEntity> updatedDetailsList = resultDetailService.getByResultId(result.getId());
//        BigDecimal newTotalScore = resultDetailService.recalculateTotalScore(updatedDetailsList);
//        
//        int ratingValue = calculateRatingValue(newTotalScore);
//        String ratingLabel = getRatingLabel(ratingValue);
//        
//        result.setTotalScore(newTotalScore);
//        result.setRatingValue(ratingValue);
//        result.setRatingLabel(ratingLabel);
//        result.setUpdatedAt(LocalDateTime.now());
//        
//        resultService.save(result);
//        
//        return KpiActualUpdateResponseDTO.builder()
//                .success(true)
//                //.message(String.format("Successfully updated %d KPI values", updatedDetails.size()))
//                .employeeId(employee.getId())
//                .employeeName(employee.getStaffName())
//                .appraisalCycleId(cycle.getId())
//                .appraisalCycleName(cycle.getName())
//                .totalScore(newTotalScore)
//                .performanceRating(ratingLabel)
//                .ratingValue(ratingValue)
//                .updatedAt(LocalDateTime.now())
//                .updatedDetails(updatedDetails)
//                .build();
//    }

//    private KpiActualUpdateResponseDTO updateDepartmentActualValues(
//            KpiActualUpdateRequestDTO request,
//            AppraisalCycleEntity cycle,
//            KpiTemplateEntity template,
//            UserEntity currentUser) {
//        
//        log.info("=== DEPARTMENT UPDATE START ===");
//        log.info("Template: {}, Cycle: {}", template.getName(), cycle.getName());
//        
//        // 1. Get the department assignment for this template
//        KpiAssignmentEntity assignment = kpiAssignmentRepository
//            .findByTemplateAndAssignmentType(template, AssignmentType.DEPARTMENT)
//            .orElseThrow(() -> new RuntimeException("Template is not assigned to any department"));
//        
//        DepartmentEntity department = assignment.getDepartment();
//        if (department == null) {
//            throw new RuntimeException("Department not found for this assignment");
//        }
//        
//        log.info("Updating department KPI for: {}", department.getName());
//        
//        // 2. Get or create result for this department, cycle, and assignment
//        KpiResultEntity departmentResult = resultService.getOrCreateResultForDepartment(
//            department.getId(), cycle.getId(), assignment.getId(), template.getId(), template.getVersion());
//        
//        if (departmentResult.isLocked()) {
//            throw new RuntimeException("Department KPI results are locked and cannot be edited");
//        }
//        
//        // 3. Get custom details for this assignment
//        List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignment.getId());
//        
//        // If no custom details, create from template
//        if (customDetails.isEmpty() && template.getKpiDetails() != null && !template.getKpiDetails().isEmpty()) {
//            log.info("No custom details, creating from template details");
//            List<KpiCustomDetailEntity> newCustomDetails = new ArrayList<>();
//            for (KpiTemplateDetailEntity td : template.getKpiDetails()) {
//                KpiCustomDetailEntity newCustom = new KpiCustomDetailEntity();
//                newCustom.setAssignment(assignment);
//                newCustom.setKpiName(td.getKpiName());
//                newCustom.setCategory(td.getCategoryName());
//                newCustom.setTargetValue(td.getTargetValue());
//                newCustom.setUnit(td.getUnitName());
//                newCustom.setWeightPercent(td.getWeightPercent());
//                newCustom.setSortOrder(td.getSortOrder());
//                newCustomDetails.add(newCustom);
//            }
//            customDetailService.saveAll(newCustomDetails);
//            customDetails = newCustomDetails;
//        }
//        
//        log.info("Found {} custom details", customDetails.size());
//        
//        // 4. Create map for faster lookup
//        Map<Long, KpiCustomDetailEntity> customDetailMap = customDetails.stream()
//            .collect(Collectors.toMap(KpiCustomDetailEntity::getId, cd -> cd));
//        
//        // 5. Get existing details for this result (DO NOT DELETE!)
//        List<KpiResultDetailEntity> existingDetails = resultDetailService.getByResultId(departmentResult.getId());
//        Map<Long, KpiResultDetailEntity> existingDetailMap = existingDetails.stream()
//            .filter(d -> d.getCustomDetail() != null)
//            .collect(Collectors.toMap(d -> d.getCustomDetail().getId(), d -> d));
//        
//        // 6. Update or create details based on request
//        List<KpiResultDetailEntity> detailsToSave = new ArrayList<>();
//        List<KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO> updatedDetails = new ArrayList<>();
//        
//        for (KpiActualDetailDTO detailDTO : request.getKpiActualDetails()) {
//            Long customDetailId = detailDTO.getCustomDetailId();
//            Long templateDetailId = detailDTO.getTemplateDetailId();
//            
//            KpiCustomDetailEntity customDetail = null;
//            
//            // Try to find by customDetailId first
//            if (customDetailId != null) {
//                customDetail = customDetailMap.get(customDetailId);
//            }
//            
//            // Fallback for backward compatibility
//            if (customDetail == null && templateDetailId != null && templateDetailId < customDetails.size()) {
//                customDetail = customDetails.get(templateDetailId.intValue());
//                log.warn("Using index-based matching for custom detail, consider using customDetailId");
//            }
//            
//            if (customDetail == null) {
//                log.warn("Custom detail not found for id: {}, skipping", customDetailId);
//                continue;
//            }
//            
//            // Check if detail already exists
//            KpiResultDetailEntity detail = existingDetailMap.get(customDetail.getId());
//            
//            if (detail == null) {
//                // Create new detail
//                detail = new KpiResultDetailEntity();
//                detail.setResult(departmentResult);
//                detail.setCustomDetail(customDetail);
//                detail.setActualValue(detailDTO.getActualValue());
//                detail.calculateScorePercent();
//                detail.calculateWeightedScore();
//                log.info("Created new detail for KPI: {}, actual: {}", customDetail.getKpiName(), detailDTO.getActualValue());
//            } else {
//                // Update existing detail
//                BigDecimal oldValue = detail.getActualValue();
//                detail.setActualValue(detailDTO.getActualValue());
//                detail.calculateScorePercent();
//                detail.calculateWeightedScore();
//                detail.setUpdatedAt(LocalDateTime.now());
//                log.info("Updated detail for KPI: {}, old: {}, new: {}", customDetail.getKpiName(), oldValue, detailDTO.getActualValue());
//            }
//            
//            detailsToSave.add(detail);
//            
//            updatedDetails.add(KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO.builder()
//                    .detailId(customDetail.getId())
//                    .kpiName(customDetail.getKpiName())
//                    .newActualValue(detailDTO.getActualValue())
//                    .build());
//        }
//        
//        // 7. Save all details
//        if (!detailsToSave.isEmpty()) {
//            resultDetailService.saveAll(detailsToSave);
//            
//            // Update the result's details collection
//            departmentResult.getResultDetails().clear();
//            departmentResult.getResultDetails().addAll(detailsToSave);
//        }
//        
//        // 8. Recalculate total score
//        departmentResult.calculateTotalScore();
//        log.info("Total score calculated: {}", departmentResult.getTotalScore());
//        
//        // 9. Save the result
//        KpiResultEntity saved = kpiResultRepository.save(departmentResult);
//        log.info("Department result saved with ID: {}", saved.getId());
//        
//        BigDecimal totalScore = saved.getTotalScore() != null ? saved.getTotalScore() : BigDecimal.ZERO;
//        Integer ratingValue = saved.getRatingValue() != null ? saved.getRatingValue() : 0;
//        String ratingLabel = saved.getRatingLabel() != null ? saved.getRatingLabel() : "No Data";
//        
//        return KpiActualUpdateResponseDTO.builder()
//                .success(true)
//                .appraisalCycleId(cycle.getId())
//                .appraisalCycleName(cycle.getName())
//                .totalScore(totalScore)
//                .performanceRating(ratingLabel)
//                .ratingValue(ratingValue)
//                .updatedAt(LocalDateTime.now())
//                .updatedDetails(updatedDetails)
//                .build();
//    }
//    private KpiActualUpdateResponseDTO updateDepartmentActualValues(
//            KpiActualUpdateRequestDTO request,
//            AppraisalCycleEntity cycle,
//            KpiTemplateEntity template,
//            UserEntity currentUser) {
//        
//        log.info("=== DEPARTMENT UPDATE START ===");
//        
//        // Get assignment for this template
//        KpiAssignmentEntity assignment = kpiAssignmentRepository
//            .findByTemplateAndAssignmentType(template, AssignmentType.DEPARTMENT)
//            .orElseThrow(() -> new RuntimeException("Template is not assigned to any department"));
//        
//        DepartmentEntity department = assignment.getDepartment();
//        if (department == null) {
//            throw new RuntimeException("Department not found for this assignment");
//        }
//        
//        log.info("Updating department KPI for: {} with template: {}", department.getName(), template.getName());
//        
//        // ✅ Get OR Create result for THIS SPECIFIC assignment (NOT shared)
//        KpiResultEntity departmentResult = resultService.getOrCreateResultForDepartment(
//            department.getId(), cycle.getId(), assignment.getId(), template.getId(), template.getVersion());
//        
//        if (departmentResult.isLocked()) {
//            throw new RuntimeException("Department KPI results are locked and cannot be edited");
//        }
//        
//        // Get custom details for this assignment
//        List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignment.getId());
//        
//        // If no custom details, create from template
//        if (customDetails.isEmpty() && template.getKpiDetails() != null && !template.getKpiDetails().isEmpty()) {
//            log.info("No custom details, creating from template details");
//            List<KpiCustomDetailEntity> newCustomDetails = new ArrayList<>();
//            for (KpiTemplateDetailEntity td : template.getKpiDetails()) {
//                KpiCustomDetailEntity newCustom = new KpiCustomDetailEntity();
//                newCustom.setAssignment(assignment);
//                newCustom.setKpiName(td.getKpiName());
//                newCustom.setCategory(td.getCategoryName());
//                newCustom.setTargetValue(td.getTargetValue());
//                newCustom.setUnit(td.getUnitName());
//                newCustom.setWeightPercent(td.getWeightPercent());
//                newCustom.setSortOrder(td.getSortOrder());
//                newCustomDetails.add(newCustom);
//            }
//            customDetailService.saveAll(newCustomDetails);
//            customDetails = newCustomDetails;
//        }
//        
//        // Create map for lookup
//        Map<Long, KpiCustomDetailEntity> customDetailMap = customDetails.stream()
//            .collect(Collectors.toMap(KpiCustomDetailEntity::getId, cd -> cd));
//        
//        // Get existing details for THIS result
//        List<KpiResultDetailEntity> existingDetails = resultDetailService.getByResultId(departmentResult.getId());
//        Map<Long, KpiResultDetailEntity> existingDetailMap = existingDetails.stream()
//            .filter(d -> d.getCustomDetail() != null)
//            .collect(Collectors.toMap(d -> d.getCustomDetail().getId(), d -> d));
//        
//        // Update or create details
//        List<KpiResultDetailEntity> detailsToSave = new ArrayList<>();
//        List<KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO> updatedDetails = new ArrayList<>();
//        
//        for (KpiActualDetailDTO detailDTO : request.getKpiActualDetails()) {
//            Long customDetailId = detailDTO.getCustomDetailId();
//            
//            KpiCustomDetailEntity customDetail = customDetailMap.get(customDetailId);
//            if (customDetail == null) {
//                log.warn("Custom detail not found for id: {}", customDetailId);
//                continue;
//            }
//            
//            KpiResultDetailEntity detail = existingDetailMap.get(customDetail.getId());
//            
//            if (detail == null) {
//                detail = new KpiResultDetailEntity();
//                detail.setResult(departmentResult);
//                detail.setCustomDetail(customDetail);
//            }
//            
//            detail.setActualValue(detailDTO.getActualValue());
//            detail.calculateScorePercent();
//            detail.calculateWeightedScore();
//            
//            detailsToSave.add(detail);
//            
//            updatedDetails.add(KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO.builder()
//                    .detailId(customDetail.getId())
//                    .kpiName(customDetail.getKpiName())
//                    .newActualValue(detailDTO.getActualValue())
//                    .build());
//        }
//        
//        // Save details
//        if (!detailsToSave.isEmpty()) {
//            resultDetailService.saveAll(detailsToSave);
//            departmentResult.getResultDetails().clear();
//            departmentResult.getResultDetails().addAll(detailsToSave);
//        }
//        
//        // Recalculate and save
//        departmentResult.calculateTotalScore();
//        KpiResultEntity saved = kpiResultRepository.save(departmentResult);
//        
//        return KpiActualUpdateResponseDTO.builder()
//                .success(true)
//                .appraisalCycleId(cycle.getId())
//                .appraisalCycleName(cycle.getName())
//                .totalScore(saved.getTotalScore() != null ? saved.getTotalScore() : BigDecimal.ZERO)
//                .performanceRating(saved.getRatingLabel() != null ? saved.getRatingLabel() : "No Data")
//                .ratingValue(saved.getRatingValue() != null ? saved.getRatingValue() : 0)
//                .updatedAt(LocalDateTime.now())
//                .updatedDetails(updatedDetails)
//                .build();
//    }
    
    
//    private KpiActualUpdateResponseDTO updateDepartmentActualValues(
//            KpiActualUpdateRequestDTO request,
//            AppraisalCycleEntity cycle,
//            KpiTemplateEntity template,
//            UserEntity currentUser) {
//        
//        log.info("=== DEPARTMENT UPDATE START ===");
//        
//        // Get assignment for this template
//        KpiAssignmentEntity assignment = kpiAssignmentRepository
//            .findByTemplateAndAssignmentType(template, AssignmentType.DEPARTMENT)
//            .orElseThrow(() -> new RuntimeException("Template is not assigned to any department"));
//        
//        DepartmentEntity department = assignment.getDepartment();
//        if (department == null) {
//            throw new RuntimeException("Department not found for this assignment");
//        }
//        
//        log.info("Updating department KPI for: {} with template: {}", department.getName(), template.getName());
//        
//        // ✅ Get OR Create result for THIS SPECIFIC assignment (NOT shared)
//        KpiResultEntity departmentResult = resultService.getOrCreateResultForDepartment(
//            department.getId(), cycle.getId(), assignment.getId(), template.getId(), template.getVersion());
//        
//        if (departmentResult.isLocked()) {
//            throw new RuntimeException("Department KPI results are locked and cannot be edited");
//        }
//        
//        // Get custom details for this assignment
//        List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignment.getId());
//        
//        // If no custom details, create from template
//        if (customDetails.isEmpty() && template.getKpiDetails() != null && !template.getKpiDetails().isEmpty()) {
//            log.info("No custom details, creating from template details");
//            List<KpiCustomDetailEntity> newCustomDetails = new ArrayList<>();
//            for (KpiTemplateDetailEntity td : template.getKpiDetails()) {
//                KpiCustomDetailEntity newCustom = new KpiCustomDetailEntity();
//                newCustom.setAssignment(assignment);
//                newCustom.setKpiName(td.getKpiName());
//                newCustom.setCategory(td.getCategoryName());
//                newCustom.setTargetValue(td.getTargetValue());
//                newCustom.setUnit(td.getUnitName());
//                newCustom.setWeightPercent(td.getWeightPercent());
//                newCustom.setSortOrder(td.getSortOrder());
//                newCustomDetails.add(newCustom);
//            }
//            customDetailService.saveAll(newCustomDetails);
//            customDetails = newCustomDetails;
//        }
//        
//        // Create map for lookup
//        Map<Long, KpiCustomDetailEntity> customDetailMap = customDetails.stream()
//            .collect(Collectors.toMap(KpiCustomDetailEntity::getId, cd -> cd));
//        
//        // Get existing details for THIS result
//        List<KpiResultDetailEntity> existingDetails = resultDetailService.getByResultId(departmentResult.getId());
//        Map<Long, KpiResultDetailEntity> existingDetailMap = existingDetails.stream()
//            .filter(d -> d.getCustomDetail() != null)
//            .collect(Collectors.toMap(d -> d.getCustomDetail().getId(), d -> d));
//        
//        // Update or create details
//        List<KpiResultDetailEntity> detailsToSave = new ArrayList<>();
//        List<KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO> updatedDetails = new ArrayList<>();
//        
//        for (KpiActualDetailDTO detailDTO : request.getKpiActualDetails()) {
//            Long customDetailId = detailDTO.getCustomDetailId();
//            
//            KpiCustomDetailEntity customDetail = customDetailMap.get(customDetailId);
//            if (customDetail == null) {
//                log.warn("Custom detail not found for id: {}", customDetailId);
//                continue;
//            }
//            
//            KpiResultDetailEntity detail = existingDetailMap.get(customDetail.getId());
//            
//            if (detail == null) {
//                detail = new KpiResultDetailEntity();
//                detail.setResult(departmentResult);
//                detail.setCustomDetail(customDetail);
//            }
//            
//            detail.setActualValue(detailDTO.getActualValue());
//            detail.calculateScorePercent();
//            detail.calculateWeightedScore();
//            
//            detailsToSave.add(detail);
//            
//            updatedDetails.add(KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO.builder()
//                    .detailId(customDetail.getId())
//                    .kpiName(customDetail.getKpiName())
//                    .newActualValue(detailDTO.getActualValue())
//                    .build());
//        }
//        
//        // ✅ CRITICAL FIX: Save details and ALSO add them to the result's collection BEFORE calculating total score
//        if (!detailsToSave.isEmpty()) {
//            // First, save all details to DB
//            resultDetailService.saveAll(detailsToSave);
//            
//            // ✅ IMPORTANT: Clear and re-add to the result's collection in the persistence context
//            departmentResult.getResultDetails().clear();
//            for (KpiResultDetailEntity detail : detailsToSave) {
//                // Make sure each detail has a reference back to the result
//                detail.setResult(departmentResult);
//                departmentResult.getResultDetails().add(detail);
//            }
//            
//            // ✅ Force Hibernate to sync the collection
//            kpiResultRepository.save(departmentResult);
//        }
//        
//        // ✅ Now calculate total score (this will iterate over resultDetails collection)
//        departmentResult.calculateTotalScore();
//        log.info("Total score calculated: {}", departmentResult.getTotalScore());
//        
//        // ✅ Final save
//        KpiResultEntity saved = kpiResultRepository.save(departmentResult);
//        
//        return KpiActualUpdateResponseDTO.builder()
//                .success(true)
//                .appraisalCycleId(cycle.getId())
//                .appraisalCycleName(cycle.getName())
//                .totalScore(saved.getTotalScore() != null ? saved.getTotalScore() : BigDecimal.ZERO)
//                .performanceRating(saved.getRatingLabel() != null ? saved.getRatingLabel() : "No Data")
//                .ratingValue(saved.getRatingValue() != null ? saved.getRatingValue() : 0)
//                .updatedAt(LocalDateTime.now())
//                .updatedDetails(updatedDetails)
//                .build();
//    }
    
    private KpiActualUpdateResponseDTO updateDepartmentActualValues(
            KpiActualUpdateRequestDTO request,
            AppraisalCycleEntity cycle,
            KpiTemplateEntity template,
            UserEntity currentUser) {
        
        log.info("=== DEPARTMENT UPDATE START ===");
        
        // Get department ID from request
        Long departmentId = request.getDepartmentId();
        if (departmentId == null) {
            throw new RuntimeException("Department ID is required");
        }
        
        DepartmentEntity department = departmentRepository.findById(departmentId)
            .orElseThrow(() -> new RuntimeException("Department not found with id: " + departmentId));
        
        // ✅ Get ONLY ACTIVE assignment for this template and department
        KpiAssignmentEntity assignment = kpiAssignmentRepository
            .findByDepartmentIdAndAssignmentTypeAndTemplateIdAndIsActiveTrue(
                departmentId, 
                AssignmentType.DEPARTMENT, 
                template.getId())
            .orElseThrow(() -> new RuntimeException(
                String.format("No active assignment found for template '%s' in department '%s'", 
                    template.getName(), department.getName())));
        
        log.info("Using assignment ID: {} for department: {} template: {}", 
            assignment.getId(), department.getName(), template.getName());
        
        // Get or create result for THIS assignment
        KpiResultEntity departmentResult = resultService.getOrCreateResultForDepartment(
            department.getId(), cycle.getId(), assignment.getId(), template.getId(), template.getVersion());
        
        if (departmentResult.isLocked()) {
            throw new RuntimeException("Department KPI results are locked and cannot be edited");
        }
        
        // Get custom details for this assignment
        List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignment.getId());
        
        // If no custom details, create from template
        if (customDetails.isEmpty() && template.getKpiDetails() != null && !template.getKpiDetails().isEmpty()) {
            log.info("No custom details, creating from template details");
            List<KpiCustomDetailEntity> newCustomDetails = new ArrayList<>();
            for (KpiTemplateDetailEntity td : template.getKpiDetails()) {
                KpiCustomDetailEntity newCustom = new KpiCustomDetailEntity();
                newCustom.setAssignment(assignment);
                newCustom.setKpiName(td.getKpiName());
                newCustom.setCategory(td.getCategoryName());
                newCustom.setTargetValue(td.getTargetValue());
                newCustom.setUnit(td.getUnitName());
                newCustom.setWeightPercent(td.getWeightPercent());
                newCustom.setSortOrder(td.getSortOrder());
                newCustomDetails.add(newCustom);
            }
            customDetailService.saveAll(newCustomDetails);
            customDetails = newCustomDetails;
        }
        
        log.info("Found {} custom details for assignment ID: {}", customDetails.size(), assignment.getId());
        
        // Create map for lookup by custom detail ID
        Map<Long, KpiCustomDetailEntity> customDetailMap = customDetails.stream()
            .collect(Collectors.toMap(KpiCustomDetailEntity::getId, cd -> cd));
        
        // Get existing details for THIS result
        List<KpiResultDetailEntity> existingDetails = resultDetailService.getByResultId(departmentResult.getId());
        Map<Long, KpiResultDetailEntity> existingDetailMap = existingDetails.stream()
            .filter(d -> d.getCustomDetail() != null)
            .collect(Collectors.toMap(d -> d.getCustomDetail().getId(), d -> d));
        
        // Update or create details
        List<KpiResultDetailEntity> detailsToSave = new ArrayList<>();
        List<KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO> updatedDetails = new ArrayList<>();
        
        for (KpiActualDetailDTO detailDTO : request.getKpiActualDetails()) {
            Long customDetailId = detailDTO.getCustomDetailId();
            
            KpiCustomDetailEntity customDetail = customDetailMap.get(customDetailId);
            if (customDetail == null) {
                log.warn("Custom detail not found for id: {}", customDetailId);
                continue;
            }
            
            KpiResultDetailEntity detail = existingDetailMap.get(customDetail.getId());
            
            if (detail == null) {
                detail = new KpiResultDetailEntity();
                detail.setResult(departmentResult);
                detail.setCustomDetail(customDetail);
            }
            
            detail.setActualValue(detailDTO.getActualValue());
            detail.calculateScorePercent();
            detail.calculateWeightedScore();
            
            detailsToSave.add(detail);
            
            updatedDetails.add(KpiActualUpdateResponseDTO.UpdatedKpiDetailDTO.builder()
                    .detailId(customDetail.getId())
                    .kpiName(customDetail.getKpiName())
                    .newActualValue(detailDTO.getActualValue())
                    .build());
        }
        
        // Save details and add to result's collection
        if (!detailsToSave.isEmpty()) {
            resultDetailService.saveAll(detailsToSave);
            departmentResult.getResultDetails().clear();
            departmentResult.getResultDetails().addAll(detailsToSave);
            kpiResultRepository.save(departmentResult);
        }
        
        // Calculate total score
        departmentResult.calculateTotalScore();
        log.info("Total score calculated: {}", departmentResult.getTotalScore());
        
        // Final save
        KpiResultEntity saved = kpiResultRepository.save(departmentResult);
        
        BigDecimal totalScore = saved.getTotalScore() != null ? saved.getTotalScore() : BigDecimal.ZERO;
        Integer ratingValue = saved.getRatingValue() != null ? saved.getRatingValue() : 0;
        String ratingLabel = saved.getRatingLabel() != null ? saved.getRatingLabel() : "No Data";
        
        return KpiActualUpdateResponseDTO.builder()
                .success(true)
                .appraisalCycleId(cycle.getId())
                .appraisalCycleName(cycle.getName())
                .totalScore(totalScore)
                .performanceRating(ratingLabel)
                .ratingValue(ratingValue)
                .updatedAt(LocalDateTime.now())
                .updatedDetails(updatedDetails)
                .build();
    }

    // ==================== HELPER METHODS ====================

    private boolean canUpdateActualValues(UserEntity manager, UserEntity employee) {
        if (manager == null) return false;
        
        if (isAdmin()) {
            return true;
        }
        
        if (hasAnyPermission("KPI:ASSIGN_TEAM_KPI", "KPI:UPDATE_KPI_ACTUAL","KPI:UPDATE_ALL_KPI_ACTUAL",
        		"KPI:VIEW_OWN_KPI","KPI:VIEW_TEAM_KPI","KPI:VIEW_DEPARTMENT_KPI","KPI:VIEW_ALL_KPI")) {
            //return reportingLineRepository.isManagerOf(manager.getId(), employee.getId());
            return true;
        }
        
        if (manager.getId().equals(employee.getId())) {
            return false;
        }
        
        return reportingLineRepository.isManagerOf(manager.getId(), employee.getId());
    }

    private UserEntity getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            log.error("No authenticated user found in SecurityContext");
            return null;
        }
        
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));
    }

    private int calculateRatingValue(BigDecimal totalScore) {
        if (totalScore == null) return 0;
        int score = totalScore.intValue();
        if (score >= 86) return 5;
        if (score >= 71) return 4;
        if (score >= 60) return 3;
        if (score >= 40) return 2;
        return 1;
    }

    private String getRatingLabel(int rating) {
        switch (rating) {
            case 5: return "Outstanding";
            case 4: return "Good";
            case 3: return "Meet Requirement";
            case 2: return "Needs Improvement";
            case 1: return "Unsatisfactory";
            default: return "No Data";
        }
    }

    private void assignTemplateToPosition(Long templateId, Long positionId) {
        KpiAssignmentRequestDTO request = new KpiAssignmentRequestDTO();
        request.setTemplateId(templateId);
        request.setAssignmentType("POSITION");
        request.setPositionId(positionId);
        assignTemplate(request);
    }
    
    private void assignTemplateToDepartment(Long templateId, Long departmentId) {
        KpiAssignmentRequestDTO request = new KpiAssignmentRequestDTO();
        request.setTemplateId(templateId);
        request.setAssignmentType("DEPARTMENT");
        request.setDepartmentId(departmentId);
        assignTemplate(request);
    }

    private KpiAssignmentEntity getAssignmentForTemplateAndEmployee(KpiTemplateEntity template, UserEntity employee) {
        List<KpiAssignmentEntity> individualAssignments = kpiAssignmentRepository.findAllByEmployeeId(employee.getId());
        for (KpiAssignmentEntity assignment : individualAssignments) {
            if (assignment.getTemplate() != null && assignment.getTemplate().getId().equals(template.getId())) {
                return assignment;
            }
        }
        
        if (employee.getPosition() != null) {
            List<KpiAssignmentEntity> positionAssignments = kpiAssignmentRepository.findAllByPositionId(employee.getPosition().getId());
            for (KpiAssignmentEntity assignment : positionAssignments) {
                if (assignment.getTemplate() != null && assignment.getTemplate().getId().equals(template.getId())) {
                    return assignment;
                }
            }
        }
        
        return null;
    }

    private List<KpiTemplateDetailEntity> createDetailsFromRequest(List<KpiDetailDTO> detailDTOs, KpiTemplateEntity template) {
        return detailDTOs.stream()
                .map(dto -> {
                    KpiTemplateDetailEntity detail = new KpiTemplateDetailEntity();
                    detail.setKpiName(dto.getKpiName());
                    detail.setWeightPercent(dto.getWeightPercent());
                    detail.setTargetValue(dto.getTargetValue());
                    
                    KpiCategoryEntity category = categoryService.getCategoryByName(dto.getCategoryName());
                    detail.setCategory(category);
                    detail.setCategoryName(category.getName());
                    
                    KpiUnitEntity unit = unitService.getUnitByName(dto.getUnitName());
                    detail.setUnit(unit);
                    detail.setUnitName(unit.getName());
                    
                    if (dto.getPriorityLevel() != null) {
                        detail.setPriorityLevel(PriorityLevel.valueOf(dto.getPriorityLevel()));
                    }
                    
                    if (dto.getSortOrder() != null) {
                        detail.setSortOrder(dto.getSortOrder());
                    }
                    
                    detail.setTemplate(template);
                    return detail;
                })
                .collect(Collectors.toList());
    }

    public void assignTemplateToCycleIfNotExists(Long cycleId, Long templateId, UserEntity assignedBy) {
        boolean alreadyAssigned = cycleTemplateAssignmentRepository
            .existsByCycleIdAndTemplateId(cycleId, templateId);
        
        if (alreadyAssigned) {
            log.info("Template {} is already assigned to cycle {}, skipping assignment", templateId, cycleId);
            return;
        }
        
        CycleTemplateAssignmentEntity assignment = new CycleTemplateAssignmentEntity();
        assignment.setCycle(appraisalCycleRepository.findById(cycleId)
                .orElseThrow(() -> new RuntimeException("Cycle not found")));
        assignment.setTemplate(templateService.getById(templateId));
        assignment.setAssignedBy(assignedBy);
        assignment.setAssignedDate(LocalDate.now());
        assignment.setIsActive(true);
        
        cycleTemplateAssignmentRepository.save(assignment);
        log.info("Assigned template {} to cycle {}", templateId, cycleId);
    }
    
    @Transactional(readOnly = true)
    public Map<String, Object> getTemplatesPaginated(
            int page, 
            int size, 
            String statusFilter, 
            String searchTerm) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<KpiTemplateEntity> templatePage;
        
        TemplateStatus status = null;
        if (statusFilter != null && !statusFilter.equals("ALL") && !statusFilter.equals("undefined")) {
            try {
                status = TemplateStatus.valueOf(statusFilter);
            } catch (IllegalArgumentException e) {
                // Invalid status, ignore
            }
        }
        
        if (searchTerm != null && !searchTerm.isEmpty()) {
            if (status != null) {
                templatePage = kpiTemplateRepository.findByStatusAndNameContainingIgnoreCaseWithFetch(
                    status, searchTerm, pageable);
            } else {
                templatePage = kpiTemplateRepository.findByNameContainingIgnoreCaseWithFetch(searchTerm, pageable);
            }
        } else {
            if (status != null) {
                templatePage = kpiTemplateRepository.findByStatusWithFetch(status, pageable);
            } else {
                templatePage = kpiTemplateRepository.findAllWithFetch(pageable);
            }
        }
        
        List<KpiResponseDTO> content = templatePage.getContent().stream()
                .map(template -> {
                    List<KpiTemplateDetailEntity> details = detailService.getByTemplateId(template.getId());
                    int kpiCount = details != null ? details.size() : 0;
                    
                    BigDecimal totalWeight = BigDecimal.ZERO;
                    if (details != null && !details.isEmpty()) {
                        totalWeight = details.stream()
                                .map(KpiTemplateDetailEntity::getWeightPercent)
                                .filter(w -> w != null)
                                .reduce(BigDecimal.ZERO, BigDecimal::add);
                    }
                    
                    boolean hasResults = resultDetailService.existsByTemplateId(template.getId());
                    
                    String createdByName = "System";
                    if (template.getCreatedByAdmin() != null) {
                        createdByName = template.getCreatedByAdmin().getStaffName();
                    }
                    
                    return KpiResponseDTO.builder()
                            .id(template.getId())
                            .name(template.getName())
                            .version(template.getVersion())
                            .status(template.getStatus().toString())
                            .isLatest(template.getIsLatest())
                            .createdAt(template.getCreatedAt())
                            .createdByAdminName(createdByName)
                            .totalKpis(kpiCount)
                            .totalWeight(totalWeight)
                            .hasResults(hasResults)
                            .build();
                })
                .collect(Collectors.toList());
        
        Map<String, Long> statusCounts = new HashMap<>();
        statusCounts.put("ACTIVE", kpiTemplateRepository.countByStatus(TemplateStatus.ACTIVE));
        statusCounts.put("INACTIVE", kpiTemplateRepository.countByStatus(TemplateStatus.INACTIVE));
        statusCounts.put("ARCHIVED", kpiTemplateRepository.countByStatus(TemplateStatus.ARCHIVED));
        statusCounts.put("TOTAL", kpiTemplateRepository.count());
        
        Map<String, Object> response = new HashMap<>();
        response.put("content", content);
        response.put("totalElements", templatePage.getTotalElements());
        response.put("totalPages", templatePage.getTotalPages());
        response.put("currentPage", templatePage.getNumber());
        response.put("pageSize", templatePage.getSize());
        response.put("statusCounts", statusCounts);
        
        return response;
    }

    // ==================== ADDITIONAL METHODS (Keep all your existing methods) ====================
    
    // The following methods are from your original file - keep them as is:
    // - getTeamMembers()
    // - getAvailableCycles()
    // - getDepartmentsForFilter()
    // - getPositionsForFilter()
    // - getEmployeesForFilter()
    // - getAllEmployeesForFilter()
    // - bulkUpdateActualValues()
    // - getActiveTemplatesForEmployee()
    // - getResultLockStatus()
    // - lockTemplate()
    // - unlockTemplate()
    // - isTemplateLocked()
    // - getCycleEditStatus()
    // - adminLockResult()
    // - adminUnlockResult()
    // - autoLockResultsByCycle()
    // - adminBulkUnlockByCycle()
    // - getAllTemplates()
    // - getTemplateById()
    // - getActiveTemplates()
    // - getInactiveTemplates()
    // - deleteTemplate()
    // - restoreTemplate()
    // - activateTemplate()
    // - deactivateTemplate()
    // - cloneToNewVersion()
    // - getVersionHistory()
    // - exportKpiTemplate()
    // - getKpiHistory()
    // - getSuggestedWeightRange()
    // - getEmployeeKpiSummary()
    // - validateKpiWeight()
    // - getTemplateLibrary()
    // - getDepartmentKpiComparison()
    // - getAssignmentsByEmployee()
    // - getAssignmentByPosition()
    // - getAssignmentByDepartment()
    // - getAllCategories()
    // - getAllUnits()
    // - getAllAssignments()
    // - getAssignmentsByType()
    // - searchAssignments()
    // - unassignTemplate()
    // - getAssignmentById()
    // - getAllDepartmentsForFilter()
    // - getPositionsByDepartment()
    // - getEmployeesByPosition()
    
    /// Helper method  * Get active assignments for employee in priority order:

private List<KpiAssignmentEntity> getActiveAssignmentsForEmployeeInCycle(UserEntity employee, Long cycleId) {
    List<KpiAssignmentEntity> assignments = new ArrayList<>();
    
    // ✅ Check for Individual assignment first (highest priority)
    Optional<KpiAssignmentEntity> individualAssignment = kpiAssignmentRepository
            .findActiveByEmployeeIdAndCycleId(employee.getId(), cycleId);
    
    if (individualAssignment.isPresent()) {
        assignments.add(individualAssignment.get());
        log.info("Found individual assignment for employee: {}", employee.getStaffName());
        return assignments; // Individual takes precedence
    }
    
    // ✅ Check for Position assignment (if no individual)
    if (employee.getPosition() != null) {
        Optional<KpiAssignmentEntity> positionAssignment = kpiAssignmentRepository
                .findActiveByPositionIdAndCycleId(employee.getPosition().getId(), cycleId);
        if (positionAssignment.isPresent()) {
            assignments.add(positionAssignment.get());
            log.info("Found position assignment for employee: {} via position: {}", 
                     employee.getStaffName(), employee.getPosition().getName());
            return assignments;
        }
    }
    
    // ✅ Check for Department assignment (if no position or individual)
    if (employee.getDepartment() != null) {
        Optional<KpiAssignmentEntity> departmentAssignment = kpiAssignmentRepository
                .findActiveByDepartmentIdAndCycleId(employee.getDepartment().getId(), cycleId);
        if (departmentAssignment.isPresent()) {
            assignments.add(departmentAssignment.get());
            log.info("Found department assignment for employee: {} via department: {}", 
                     employee.getStaffName(), employee.getDepartment().getName());
            return assignments;
        }
    }
    
    log.warn("No active assignment found for employee: {} in cycle: {}", employee.getStaffName(), cycleId);
    return assignments;
}
/**
 * Create placeholder DTO for an assignment (new, no results yet)
 * Checks if assignment has custom details, if yes use them, otherwise use template details
 */
private EmployeeKpiTemplateGroupDTO createPlaceholderDTOForAssignment(
        KpiAssignmentEntity assignment, 
        UserEntity employee, 
        int measurementNumber, 
        Long cycleId) {
    
    KpiTemplateEntity template = assignment.getTemplate();
    List<EmployeeKpiDTO> kpiList;
    BigDecimal totalWeight;
    int totalKpiCount;
    boolean hasCustomDetails;
    
    // ✅ CHECK if this assignment has custom details in kpi_custom_detail table
    List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignment.getId());
    hasCustomDetails = customDetails != null && !customDetails.isEmpty();
    
    if (hasCustomDetails) {
        // ✅ USE CUSTOM DETAILS (they contain all KPI information)
        log.info("Assignment {} has {} custom details, using them for placeholder", 
                 assignment.getId(), customDetails.size());
        
        kpiList = customDetails.stream().map(cd -> EmployeeKpiDTO.builder()
                .detailId(cd.getId())
                .kpiName(cd.getKpiName())
                .categoryName(cd.getCategory() != null ? cd.getCategory() : "")
                .targetValue(cd.getTargetValue())
                .unitName(cd.getUnit() != null ? cd.getUnit() : "")
                .weightPercent(cd.getWeightPercent())
                .actualValue(BigDecimal.ZERO)
                .scorePercent(BigDecimal.ZERO)
                .weightedScore(BigDecimal.ZERO)
                .hasActualValue(false)
                .isCustom(true)
                .isEditable(true)
                .employeeId(employee.getId())
                .employeeName(employee.getStaffName())
                .employeePosition(getCleanPositionName(employee))
                .employeeDepartment(getCleanDepartmentName(employee))
                .employeeEmail(employee.getEmail())
                .measurementNumber(measurementNumber)
                .measurementLocked(false)
                .build()
        ).collect(Collectors.toList());
        
        totalWeight = customDetails.stream()
                .map(KpiCustomDetailEntity::getWeightPercent)
                .filter(w -> w != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        totalKpiCount = customDetails.size();
        
    } else {
        // ✅ USE ORIGINAL TEMPLATE DETAILS (no custom modifications)
        log.info("Assignment {} has NO custom details, using template details", assignment.getId());
        
        List<KpiTemplateDetailEntity> templateDetails = detailService.getByTemplateId(template.getId());
        
        if (templateDetails == null || templateDetails.isEmpty()) {
            log.error("Template {} has no KPI details!", template.getId());
            return null;
        }
        
        kpiList = templateDetails.stream().map(td -> {
            String catName = td.getCategory() != null ? td.getCategory().getName() : 
                            (td.getCategoryName() != null ? td.getCategoryName() : "");
            String unitName = td.getUnit() != null ? td.getUnit().getName() : 
                            (td.getUnitName() != null ? td.getUnitName() : "");
            
            return EmployeeKpiDTO.builder()
                    .detailId(td.getId())
                    .kpiName(td.getKpiName())
                    .categoryName(catName)
                    .targetValue(td.getTargetValue())
                    .unitName(unitName)
                    .weightPercent(td.getWeightPercent())
                    .actualValue(BigDecimal.ZERO)
                    .scorePercent(BigDecimal.ZERO)
                    .weightedScore(BigDecimal.ZERO)
                    .hasActualValue(false)
                    .isCustom(false)
                    .isEditable(true)
                    .employeeId(employee.getId())
                    .employeeName(employee.getStaffName())
                    .employeePosition(getCleanPositionName(employee))
                    .employeeDepartment(getCleanDepartmentName(employee))
                    .employeeEmail(employee.getEmail())
                    .measurementNumber(measurementNumber)
                    .measurementLocked(false)
                    .build();
        }).collect(Collectors.toList());
        
        totalWeight = templateDetails.stream()
                .map(KpiTemplateDetailEntity::getWeightPercent)
                .filter(w -> w != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        totalKpiCount = templateDetails.size();
    }
    
    String assignmentTypeLabel = assignment.getAssignmentType().toString();
    int totalMeasurements = resultService.getMeasurementCount(employee.getId(), cycleId);
    AppraisalCycleEntity cycle = cycleService.getCycleById(cycleId);
    boolean isCycleActive = "ACTIVE".equals(cycle.getStatus());
    
    return EmployeeKpiTemplateGroupDTO.builder()
            .templateId(template.getId())
            .resultId(null)  // No result yet
            .templateName(template.getName() + " (" + assignmentTypeLabel + ")")
            .templateVersion(template.getVersion())
            .templateStatus(template.getStatus().toString())
            .effectiveStartDate(template.getEffectiveStartDate())
            .effectiveEndDate(template.getEffectiveEndDate())
            .hasActualValues(false)
            .isEditable(isCycleActive)  // Can edit if cycle is active
            .isLatestVersion(template.getIsLatest() != null ? template.getIsLatest() : false)
            .totalScore(BigDecimal.ZERO)
            .ratingValue(0)
            .ratingLabel("Not Started")
            .totalKpiCount(totalKpiCount)
            .totalWeight(totalWeight)
            .kpis(kpiList)
            .measurementNumber(measurementNumber)
            .measurementCount(totalMeasurements)
            .isLocked(false)
            .canEdit(isCycleActive)
            .canUnlock(false)
            .assignmentType(assignmentTypeLabel)
            .hasCustomDetails(hasCustomDetails)
            .customKpiCount(hasCustomDetails ? totalKpiCount : 0)
            .employeeId(employee.getId())
            .employeeName(employee.getStaffName())
            .employeePosition(getCleanPositionName(employee))
            .employeeDepartment(getCleanDepartmentName(employee))
            .employeeEmail(employee.getEmail())
            .build();
}

///Department
private List<KpiAssignmentEntity> getActiveDepartmentAssignments(Long departmentId, Long cycleId) {
    List<KpiAssignmentEntity> activeAssignments = new ArrayList<>();
    List<KpiAssignmentEntity> departmentAssignments = assignmentService.getAllByDepartmentId(departmentId);
    
    for (KpiAssignmentEntity assignment : departmentAssignments) {
        if (assignment.getAssignmentType() != AssignmentType.DEPARTMENT) continue;
        if (assignment.getIsActive() == null || !assignment.getIsActive()) continue;
        
        KpiTemplateEntity template = assignment.getTemplate();
        if (template == null || template.getStatus() != TemplateStatus.ACTIVE) continue;
        
        boolean isInCycle = cycleTemplateAssignmentRepository
                .existsByCycleIdAndTemplateId(cycleId, template.getId());
        
        if (isInCycle) activeAssignments.add(assignment);
    }
    return activeAssignments;
}

private DepartmentTemplateGroupDTO convertToDepartmentDTO(KpiResultEntity result) {
    KpiTemplateEntity template = result.getTemplate();
    KpiAssignmentEntity assignment = result.getAssignment();
    List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignment.getId());
    boolean hasCustomDetails = customDetails != null && !customDetails.isEmpty();
    List<EmployeeKpiDTO> kpiDetails = new ArrayList<>();
    
    if (hasCustomDetails) {
        for (KpiCustomDetailEntity cd : customDetails) {
            KpiResultDetailEntity rd = result.getResultDetails().stream()
                    .filter(d -> d.getCustomDetail() != null && d.getCustomDetail().getId().equals(cd.getId()))
                    .findFirst().orElse(null);
            
            kpiDetails.add(EmployeeKpiDTO.builder()
                    .detailId(cd.getId()).kpiName(cd.getKpiName())
                    .categoryName(cd.getCategory() != null ? cd.getCategory() : "")
                    .targetValue(cd.getTargetValue()).unitName(cd.getUnit() != null ? cd.getUnit() : "")
                    .weightPercent(cd.getWeightPercent())
                    .actualValue(rd != null && rd.getActualValue() != null ? rd.getActualValue() : BigDecimal.ZERO)
                    .scorePercent(rd != null && rd.getScorePercent() != null ? rd.getScorePercent() : BigDecimal.ZERO)
                    .weightedScore(rd != null && rd.getWeightedScore() != null ? rd.getWeightedScore() : BigDecimal.ZERO)
                    .hasActualValue(rd != null && rd.getActualValue() != null && rd.getActualValue().compareTo(BigDecimal.ZERO) != 0)
                    .isCustom(true).build());
        }
    } else {
        List<KpiTemplateDetailEntity> templateDetails = detailService.getByTemplateId(template.getId());
        for (KpiTemplateDetailEntity td : templateDetails) {
            KpiResultDetailEntity rd = result.getResultDetails().stream()
                    .filter(d -> d.getTemplateDetail() != null && d.getTemplateDetail().getId().equals(td.getId()))
                    .findFirst().orElse(null);
            
            String categoryName = td.getCategory() != null ? td.getCategory().getName() : 
                                 (td.getCategoryName() != null ? td.getCategoryName() : "");
            String unitName = td.getUnit() != null ? td.getUnit().getName() : 
                             (td.getUnitName() != null ? td.getUnitName() : "");
            
            kpiDetails.add(EmployeeKpiDTO.builder()
                    .detailId(td.getId()).kpiName(td.getKpiName())
                    .categoryName(categoryName).targetValue(td.getTargetValue())
                    .unitName(unitName).weightPercent(td.getWeightPercent())
                    .actualValue(rd != null && rd.getActualValue() != null ? rd.getActualValue() : BigDecimal.ZERO)
                    .scorePercent(rd != null && rd.getScorePercent() != null ? rd.getScorePercent() : BigDecimal.ZERO)
                    .weightedScore(rd != null && rd.getWeightedScore() != null ? rd.getWeightedScore() : BigDecimal.ZERO)
                    .hasActualValue(rd != null && rd.getActualValue() != null && rd.getActualValue().compareTo(BigDecimal.ZERO) != 0)
                    .isCustom(false).build());
        }
    }
    
    boolean hasActualValues = kpiDetails.stream().anyMatch(k -> k.getHasActualValue() != null && k.getHasActualValue());
    boolean isEditable = !result.isLocked() && (result.getAppraisalCycle() == null || "ACTIVE".equals(result.getAppraisalCycle().getStatus()));
    
    return DepartmentTemplateGroupDTO.builder()
            .templateId(template.getId()).resultId(result.getId())
            .templateName(template.getName()).templateVersion(template.getVersion())
            .effectiveStartDate(template.getEffectiveStartDate())
            .effectiveEndDate(template.getEffectiveEndDate())
            .isEditable(isEditable).kpis(kpiDetails)
            .totalScore(result.getTotalScore() != null ? result.getTotalScore() : BigDecimal.ZERO)
            .ratingValue(result.getRatingValue()).ratingLabel(result.getRatingLabel() != null ? result.getRatingLabel() : "No Data")
            .isLocked(result.isLocked()).hasActualValues(hasActualValues)
            .lastUpdatedAt(result.getUpdatedAt())
            .hasCustomDetails(hasCustomDetails)
            .customKpiCount(hasCustomDetails ? customDetails.size() : 0)
            .build();
}

private DepartmentTemplateGroupDTO createDepartmentPlaceholderDTO(KpiAssignmentEntity assignment) {
    KpiTemplateEntity template = assignment.getTemplate();
    List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignment.getId());
    boolean hasCustomDetails = customDetails != null && !customDetails.isEmpty();
    List<EmployeeKpiDTO> kpiDetails = new ArrayList<>();
    
    if (hasCustomDetails) {
        for (KpiCustomDetailEntity cd : customDetails) {
            kpiDetails.add(EmployeeKpiDTO.builder()
                    .detailId(cd.getId()).kpiName(cd.getKpiName())
                    .categoryName(cd.getCategory() != null ? cd.getCategory() : "")
                    .targetValue(cd.getTargetValue()).unitName(cd.getUnit() != null ? cd.getUnit() : "")
                    .weightPercent(cd.getWeightPercent())
                    .actualValue(BigDecimal.ZERO).scorePercent(BigDecimal.ZERO).weightedScore(BigDecimal.ZERO)
                    .hasActualValue(false).isCustom(true).build());
        }
    } else {
        List<KpiTemplateDetailEntity> templateDetails = detailService.getByTemplateId(template.getId());
        for (KpiTemplateDetailEntity td : templateDetails) {
            String categoryName = td.getCategory() != null ? td.getCategory().getName() : 
                                 (td.getCategoryName() != null ? td.getCategoryName() : "");
            String unitName = td.getUnit() != null ? td.getUnit().getName() : 
                             (td.getUnitName() != null ? td.getUnitName() : "");
            
            kpiDetails.add(EmployeeKpiDTO.builder()
                    .detailId(td.getId()).kpiName(td.getKpiName())
                    .categoryName(categoryName).targetValue(td.getTargetValue())
                    .unitName(unitName).weightPercent(td.getWeightPercent())
                    .actualValue(BigDecimal.ZERO).scorePercent(BigDecimal.ZERO).weightedScore(BigDecimal.ZERO)
                    .hasActualValue(false).isCustom(false).build());
        }
    }
    
    return DepartmentTemplateGroupDTO.builder()
            .templateId(template.getId()).resultId(null)
            .templateName(template.getName()).templateVersion(template.getVersion())
            .effectiveStartDate(template.getEffectiveStartDate())
            .effectiveEndDate(template.getEffectiveEndDate())
            .isEditable(true).kpis(kpiDetails)
            .totalScore(BigDecimal.ZERO).ratingValue(0).ratingLabel("Not Started")
            .isLocked(false).hasActualValues(false).lastUpdatedAt(null)
            .hasCustomDetails(hasCustomDetails)
            .customKpiCount(hasCustomDetails ? customDetails.size() : 0)
            .build();
}
}