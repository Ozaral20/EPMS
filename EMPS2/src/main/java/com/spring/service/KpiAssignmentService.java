//package com.spring.service;
//
//import java.math.BigDecimal;
//import java.time.LocalDateTime;
//import java.util.ArrayList;
//import java.util.Collections;
//import java.util.HashMap;
//import java.util.HashSet;
//import java.util.List;
//import java.util.Map;
//import java.util.Objects;
//import java.util.Optional;
//import java.util.Set;
//import java.util.stream.Collectors;
//
//import org.modelmapper.ModelMapper;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import com.spring.dto.AssignmentFilterRequestDTO;
//import com.spring.dto.AssignmentFilterResponseDTO;
//import com.spring.dto.CycleOptionDTO;
//import com.spring.dto.FilterSummaryDTO;
//import com.spring.dto.KpiAssignmentEditRequestDTO;
//import com.spring.dto.KpiAssignmentEditResponseDTO;
//import com.spring.dto.KpiAssignmentResponseDTO;
//import com.spring.dto.SpecificItemDTO;
//import com.spring.model.AppraisalCycleEntity;
//import com.spring.model.AssignmentType;
//import com.spring.model.CycleTemplateAssignmentEntity;
//import com.spring.model.KpiAssignmentEntity;
//import com.spring.model.KpiCustomDetailEntity;
//import com.spring.model.KpiResultDetailEntity;
//import com.spring.model.KpiResultEntity;
//import com.spring.model.KpiTemplateEntity;
//import com.spring.model.TemplateStatus;
//import com.spring.model.UserEntity;
//import com.spring.repository.AppraisalCycleRepository;
//import com.spring.repository.CycleTemplateAssignmentRepository;
//import com.spring.repository.KpiAssignmentRepository;
//import com.spring.repository.KpiResultRepository;
//import com.spring.repository.UserRepository;
//
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//@Transactional(readOnly = true)
//public class KpiAssignmentService {
//    
//    private final KpiAssignmentRepository kpiAssignmentRepository;
//    private final UserRepository userRepository;
//    private final AuditLogService auditLogService;
//    private final AppraisalCycleRepository appraisalCycleRepository;
//    private final KpiCustomDetailService customDetailService;
//    private final KpiResultService resultService;
//    private final KpiResultDetailService resultDetailService;
//    private final KpiTemplateService templateService;
//    private final CycleTemplateAssignmentRepository cycleTemplateAssignmentRepository;
//    private final KpiResultRepository kpiResultRepository;
//    private final ModelMapper modelMapper;
//    
//    // ==================== CREATE ====================
//    
//    @Transactional
//    public KpiAssignmentEntity createAssignment(KpiAssignmentEntity assignment) {
//        if (assignment.getIsActive() == null) {
//            assignment.setIsActive(true);
//        }
//        
//        UserEntity currentUser = getCurrentUser();
//        if (currentUser != null) {
//            assignment.setCreatedBy(currentUser);
//            log.info("Setting createdBy: {} for assignment", currentUser.getStaffName());
//        }
//        
//        return kpiAssignmentRepository.save(assignment);
//    }
//    
//    // ==================== FIND BY TYPE (Latest only) ====================
//    
//    public KpiAssignmentEntity getByPositionId(Long positionId) {
//        return kpiAssignmentRepository.findActiveByPositionId(positionId).orElse(null);
//    }
//    
//    public KpiAssignmentEntity getByDepartmentId(Long departmentId) {
//        return kpiAssignmentRepository.findActiveByDepartmentId(departmentId).orElse(null);
//    }
//    
//    public KpiAssignmentEntity getByEmployeeId(Long employeeId) {
//        return kpiAssignmentRepository.findActiveByEmployeeId(employeeId).orElse(null);
//    }
//    
//    // ==================== FIND ALL (All versions) ====================
//    
//    public List<KpiAssignmentEntity> getAllByPositionId(Long positionId) {
//        return kpiAssignmentRepository.findAllByPositionId(positionId);
//    }
//    
//    public List<KpiAssignmentEntity> getAllByDepartmentId(Long departmentId) {
//        return kpiAssignmentRepository.findAllByDepartmentId(departmentId);
//    }
//    
//    public List<KpiAssignmentEntity> getAllByEmployeeId(Long employeeId) {
//        return kpiAssignmentRepository.findAllByEmployeeId(employeeId);
//    }
//    
//    // ==================== GET ASSIGNMENT BY ID ====================
//    
//    public KpiAssignmentEntity getAssignmentById(Long id) {
//        return kpiAssignmentRepository.findById(id).orElse(null);
//    }
//    
//    public KpiAssignmentEntity getAssignmentByIdWithDetails(Long id) {
//        return kpiAssignmentRepository.findByIdWithDetails(id).orElse(null);
//    }
//    
//    // ==================== GET ALL ASSIGNMENTS ====================
//    
//    public List<KpiAssignmentEntity> getAllAssignments() {
//        return kpiAssignmentRepository.findAllAssignments();
//    }
//    
//    public List<KpiAssignmentEntity> getAllAssignmentsWithDetails() {
//        return kpiAssignmentRepository.findAllWithDetails();
//    }
//    
//    // ==================== GET BY ASSIGNMENT TYPE ====================
//    
//    public List<KpiAssignmentEntity> getByAssignmentType(AssignmentType assignmentType) {
//        return kpiAssignmentRepository.findByAssignmentType(assignmentType);
//    }
//    
//    public List<KpiAssignmentEntity> searchAssignments(String keyword) {
//        if (keyword == null || keyword.trim().isEmpty()) {
//            return getAllAssignments();
//        }
//        return kpiAssignmentRepository.searchAssignments(keyword);
//    }
//    
//    // ==================== INHERITED ASSIGNMENTS ====================
//    
//    public List<KpiAssignmentEntity> getAllByEmployeeIdInherited(Long employeeId) {
//        return kpiAssignmentRepository.findAllByEmployeeIdInherited(employeeId);
//    }
//    
//    // ==================== DISTINCT ASSIGNED TARGETS ====================
//    
//    public List<Object> getAllAssignedPositions() {
//        return kpiAssignmentRepository.findAllAssignedPositions();
//    }
//    
//    public List<Object> getAllAssignedDepartments() {
//        return kpiAssignmentRepository.findAllAssignedDepartments();
//    }
//    
//    // ==================== EXISTENCE CHECKS ====================
//    
//    public boolean existsByPositionId(Long positionId) {
//        return kpiAssignmentRepository.existsByPositionId(positionId);
//    }
//    
//    public boolean existsByDepartmentId(Long departmentId) {
//        return kpiAssignmentRepository.existsByDepartmentId(departmentId);
//    }
//    
//    public boolean existsIndividualAssignmentByEmployeeId(Long employeeId) {
//        return kpiAssignmentRepository.existsIndividualAssignmentByEmployeeId(employeeId);
//    }
//    
//    // ==================== TEMPLATE RELATED ====================
//    
//    public List<KpiAssignmentEntity> getByTemplateId(Long templateId) {
//        return kpiAssignmentRepository.findByTemplateId(templateId);
//    }
//    
//    public List<KpiAssignmentEntity> getByTemplateIdAndAssignmentType(Long templateId, AssignmentType assignmentType) {
//        return kpiAssignmentRepository.findByTemplateIdAndAssignmentType(templateId, assignmentType);
//    }
//    
//    // ==================== EXISTENCE BY TEMPLATE ====================
//    
//    public boolean existsByTemplateIdAndPositionId(Long templateId, Long positionId) {
//        return kpiAssignmentRepository.existsByTemplateIdAndPositionId(templateId, positionId);
//    }
//    
//    public boolean existsByTemplateIdAndDepartmentId(Long templateId, Long departmentId) {
//        return kpiAssignmentRepository.existsByTemplateIdAndDepartmentId(templateId, departmentId);
//    }
//    
//    public boolean existsByTemplateIdAndEmployeeId(Long templateId, Long employeeId) {
//        return kpiAssignmentRepository.existsByTemplateIdAndEmployeeId(templateId, employeeId);
//    }
//    
//    // ==================== UPDATE ====================
//    
//    @Transactional
//    public KpiAssignmentEntity updateAssignment(Long id, KpiAssignmentEntity updated) {
//        KpiAssignmentEntity existing = kpiAssignmentRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Assignment not found with id: " + id));
//        
//        existing.setTemplate(updated.getTemplate());
//        existing.setTemplateVersion(updated.getTemplateVersion());
//        existing.setIsActive(updated.getIsActive());
//        existing.setUpdatedAt(LocalDateTime.now());
//        
//        return kpiAssignmentRepository.save(existing);
//    }
//    
//    @Transactional
//    public KpiAssignmentEntity updateIsActive(Long id, Boolean isActive) {
//        kpiAssignmentRepository.updateIsActive(id, isActive);
//        return getAssignmentById(id);
//    }
//    
//    // ==================== DELETE (UNASSIGN) ====================
//    
//    @Transactional
//    public void deleteAssignment(Long id) {
//        KpiAssignmentEntity assignment = kpiAssignmentRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Assignment not found with id: " + id));
//        
//        String templateName = assignment.getTemplate() != null ? assignment.getTemplate().getName() : "Unknown";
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
//        // ✅ Check if there are any KPI results linked to this assignment
//        boolean hasResults = resultService.existsByAssignmentId(id);
//        
//        if (hasResults) {
//            // ✅ If results exist, just deactivate instead of deleting
//            assignment.setIsActive(false);
//            assignment.setUpdatedAt(LocalDateTime.now());
//            kpiAssignmentRepository.save(assignment);
//            
//            auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "DEACTIVATE", 
//                "Deactivated assignment (has existing KPI results) for template: " + templateName + 
//                " (v" + templateVersion + ") from " + assignedTo);
//            
//            // ✅ Don't delete, just return
//            return;
//        }
//        
//        // ✅ No results - safe to delete
//        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "UNASSIGN", 
//            "Unassigned template: " + templateName + " (v" + templateVersion + ") from " + assignedTo);
//        
//        kpiAssignmentRepository.deleteById(id);
//    }
//    
//    // ==================== ASSIGN PAGE - FILTER METHODS ====================
//    
////    @Transactional(readOnly = true)
////    public AssignmentFilterResponseDTO getFilteredAssignments(AssignmentFilterRequestDTO request) {
////        AssignmentType type = null;
////        if (request.getType() != null && !request.getType().equalsIgnoreCase("ALL")) {
////            type = AssignmentType.valueOf(request.getType().toUpperCase());
////        }
////        
////        Boolean isActive = null;
////        if (request.getStatus() != null && !request.getStatus().equalsIgnoreCase("ALL")) {
////            isActive = request.getStatus().equalsIgnoreCase("ACTIVE");
////        }
////        
////        String search = request.getSearchKeyword();
////        Long cycleId = request.getCycleId();
////        
////        Long specificPositionId = null;
////        Long specificDepartmentId = null;
////        Long specificEmployeeId = null;
////        
////        if (request.getSpecificItemId() != null && request.getSpecificItemId() > 0) {
////            String typeStr = request.getType();
////            if (typeStr != null) {
////                switch (typeStr.toUpperCase()) {
////                    case "POSITION":
////                        specificPositionId = request.getSpecificItemId();
////                        break;
////                    case "DEPARTMENT":
////                        specificDepartmentId = request.getSpecificItemId();
////                        break;
////                    case "INDIVIDUAL":
////                        specificEmployeeId = request.getSpecificItemId();
////                        break;
////                }
////            }
////        }
////        
////        log.info("=== getFilteredAssignments Debug ===");
////        log.info("Type: {}, isActive: {}, cycleId: {}, search: {}", type, isActive, cycleId, search);
////        log.info("specificPositionId: {}, specificDepartmentId: {}, specificEmployeeId: {}", 
////                 specificPositionId, specificDepartmentId, specificEmployeeId);
////        
////        List<KpiAssignmentEntity> assignments = kpiAssignmentRepository.findByFilters(
////            type, isActive, cycleId, specificPositionId, specificDepartmentId, specificEmployeeId, search);
////        
////        log.info("Found {} assignments matching filters", assignments.size());
////        
////        int page = request.getPage();
////        int pageSize = request.getPageSize();
////        int start = page * pageSize;
////        int end = Math.min(start + pageSize, assignments.size());
////        
////        List<KpiAssignmentEntity> pagedAssignments = assignments.isEmpty() ? 
////            new ArrayList<>() : assignments.subList(start, end);
////        
////        List<KpiAssignmentResponseDTO> assignmentDTOs = pagedAssignments.stream()
////                .map(this::buildAssignmentResponseDTO)
////                .filter(Objects::nonNull)
////                .collect(Collectors.toList());
////        
////        FilterSummaryDTO filterSummary = getFilterSummary();
////        
////        return AssignmentFilterResponseDTO.builder()
////                .assignments(assignmentDTOs)
////                .totalCount((long) assignments.size())
////                .currentPage(page)
////                .pageSize(pageSize)
////                .filterSummary(filterSummary)
////                .build();
////    }
//    
//    @Transactional(readOnly = true)
//    public AssignmentFilterResponseDTO getFilteredAssignments(AssignmentFilterRequestDTO request) {
//        AssignmentType type = null;
//        if (request.getType() != null && !request.getType().equalsIgnoreCase("ALL")) {
//            type = AssignmentType.valueOf(request.getType().toUpperCase());
//        }
//        
//        Boolean isActive = null;
//        if (request.getStatus() != null && !request.getStatus().equalsIgnoreCase("ALL")) {
//            isActive = request.getStatus().equalsIgnoreCase("ACTIVE");
//        }
//        
//        String search = request.getSearchKeyword();
//        Long cycleId = request.getCycleId();
//        
//        Long specificPositionId = null;
//        Long specificDepartmentId = null;
//        Long specificEmployeeId = null;
//        
//        if (request.getSpecificItemId() != null && request.getSpecificItemId() > 0) {
//            String typeStr = request.getType();
//            if (typeStr != null) {
//                switch (typeStr.toUpperCase()) {
//                    case "POSITION":
//                        specificPositionId = request.getSpecificItemId();
//                        break;
//                    case "DEPARTMENT":
//                        specificDepartmentId = request.getSpecificItemId();
//                        break;
//                    case "INDIVIDUAL":
//                        specificEmployeeId = request.getSpecificItemId();
//                        break;
//                }
//            }
//        }
//        
//        log.info("=== getFilteredAssignments Debug ===");
//        log.info("Type: {}, isActive: {}, cycleId: {}, search: {}", type, isActive, cycleId, search);
//        log.info("specificPositionId: {}, specificDepartmentId: {}, specificEmployeeId: {}", 
//                 specificPositionId, specificDepartmentId, specificEmployeeId);
//        
//        List<KpiAssignmentEntity> assignments = kpiAssignmentRepository.findByFilters(
//            type, isActive, cycleId, specificPositionId, specificDepartmentId, specificEmployeeId, search);
//        
//        log.info("Found {} assignments matching filters", assignments.size());
//        
//        // Get all assignment IDs that have results
//        Set<Long> assignmentIdsWithResults = new HashSet<>(kpiResultRepository.findAllAssignmentIdsWithResults());
//        
//        // Build DTOs - skip assignments with null template
//        List<KpiAssignmentResponseDTO> assignmentDTOs = assignments.stream()
//                .filter(a -> a.getTemplate() != null)  // ✅ Skip assignments with null template
//                .map(assignment -> {
//                    boolean hasResult = assignmentIdsWithResults.contains(assignment.getId());
//                    return buildAssignmentResponseDTO(assignment, hasResult);
//                })
//                .filter(Objects::nonNull)
//                .collect(Collectors.toList());
//        
//        int page = request.getPage();
//        int pageSize = request.getPageSize();
//        int start = page * pageSize;
//        int end = Math.min(start + pageSize, assignmentDTOs.size());
//        
//        List<KpiAssignmentResponseDTO> pagedAssignments = assignmentDTOs.isEmpty() ? 
//            new ArrayList<>() : assignmentDTOs.subList(start, end);
//        
//        FilterSummaryDTO filterSummary = getFilterSummary();
//        
//        return AssignmentFilterResponseDTO.builder()
//                .assignments(pagedAssignments)
//                .totalCount((long) assignmentDTOs.size())
//                .currentPage(page)
//                .pageSize(pageSize)
//                .filterSummary(filterSummary)
//                .build();
//    }
//
//    /**
//     * Batch get assignment IDs that have results
//     * This is more efficient than checking one by one
//     */
//    private Set<Long> getAssignmentIdsWithResults(List<KpiAssignmentEntity> assignments) {
//        if (assignments == null || assignments.isEmpty()) {
//            return Collections.emptySet();
//        }
//        
//        List<Long> assignmentIds = assignments.stream()
//                .map(KpiAssignmentEntity::getId)
//                .collect(Collectors.toList());
//        
//        // Query all assignment IDs that have results in one go
//        List<Long> idsWithResults = kpiResultRepository.findDistinctAssignmentIdsByAssignmentIds(assignmentIds);
//        
//        return new HashSet<>(idsWithResults);
//    }
//
//    
//
//
//    private KpiAssignmentResponseDTO buildAssignmentResponseDTO(KpiAssignmentEntity assignment, boolean hasResult) {
//        if (assignment == null) {
//            return null;
//        }
//        
//        // ✅ CRITICAL FIX: Check if template is null
//        if (assignment.getTemplate() == null) {
//            log.warn("Assignment ID {} has null template, skipping", assignment.getId());
//            return null;
//        }
//        
//        return KpiAssignmentResponseDTO.builder()
//                .id(assignment.getId())
//                .assignmentType(assignment.getAssignmentType().name())
//                .positionId(assignment.getPosition() != null ? assignment.getPosition().getId() : null)
//                .positionName(assignment.getPositionName())
//                .departmentId(assignment.getDepartment() != null ? assignment.getDepartment().getId() : null)
//                .departmentName(assignment.getDepartmentName())
//                .employeeId(assignment.getEmployee() != null ? assignment.getEmployee().getId() : null)
//                .employeeName(assignment.getEmployeeName())
//                .employeeStaffNo(assignment.getEmployee() != null ? assignment.getEmployee().getStaffNo() : null)
//                .templateId(assignment.getTemplate().getId())  // ✅ Safe now
//                .templateName(assignment.getTemplate().getName())
//                .templateVersion(assignment.getTemplateVersion())
//                .createdAt(assignment.getCreatedAt())
//                .isActive(assignment.getIsActive())
//                .createdByName(assignment.getCreatedBy() != null ? assignment.getCreatedBy().getStaffName() : null)
//                .hasResult(hasResult)
//                .build();
//    }
//    @Transactional(readOnly = true)
//    public FilterSummaryDTO getFilterSummary() {
//        FilterSummaryDTO summary = new FilterSummaryDTO();
//        
//        List<Object[]> typeCounts = kpiAssignmentRepository.countByAssignmentType();
//        Map<String, Long> typeCountMap = new HashMap<>();
//        for (Object[] row : typeCounts) {
//            AssignmentType type = (AssignmentType) row[0];
//            Long count = (Long) row[1];
//            typeCountMap.put(type.toString(), count);
//        }
//        summary.setTypeCounts(typeCountMap);
//        
//        List<Object[]> statusCounts = kpiAssignmentRepository.countByIsActive();
//        Map<String, Long> statusCountMap = new HashMap<>();
//        
//        statusCountMap.put("ACTIVE", 0L);
//        statusCountMap.put("INACTIVE", 0L);
//        
//        if (statusCounts != null && !statusCounts.isEmpty()) {
//            Object[] row = statusCounts.get(0);
//            if (row.length == 2) {
//                Long activeCount = row[0] instanceof Long ? (Long) row[0] : null;
//                Long inactiveCount = row[1] instanceof Long ? (Long) row[1] : null;
//                statusCountMap.put("ACTIVE", activeCount != null ? activeCount : 0L);
//                statusCountMap.put("INACTIVE", inactiveCount != null ? inactiveCount : 0L);
//            } else {
//                for (Object[] rowEntry : statusCounts) {
//                    Boolean isActive = null;
//                    Long count = 0L;
//                    
//                    if (rowEntry[0] instanceof Boolean) {
//                        isActive = (Boolean) rowEntry[0];
//                    } else if (rowEntry[0] instanceof String) {
//                        isActive = "ACTIVE".equals(rowEntry[0]);
//                    }
//                    
//                    if (rowEntry[1] instanceof Long) {
//                        count = (Long) rowEntry[1];
//                    } else if (rowEntry[1] instanceof Number) {
//                        count = ((Number) rowEntry[1]).longValue();
//                    }
//                    
//                    String key = (isActive != null && isActive) ? "ACTIVE" : "INACTIVE";
//                    statusCountMap.put(key, statusCountMap.getOrDefault(key, 0L) + (count != null ? count : 0L));
//                }
//            }
//        }
//        
//        summary.setStatusCounts(statusCountMap);
//        
//        List<CycleOptionDTO> cycles = getAllCycleOptions();
//        summary.setAvailableCycles(cycles);
//        
//        return summary;
//    }
//    
//    @Transactional(readOnly = true)
//    public List<SpecificItemDTO> getSpecificItemsByType(String type) {
//        if (type == null) {
//            return new ArrayList<>();
//        }
//        
//        switch (type.toUpperCase()) {
//            case "POSITION":
//                return kpiAssignmentRepository.findAllDistinctPositionsWithCount();
//            case "DEPARTMENT":
//                return kpiAssignmentRepository.findAllDistinctDepartmentsWithCount();
//            case "INDIVIDUAL":
//                return kpiAssignmentRepository.findAllDistinctEmployeesWithCount();
//            default:
//                return new ArrayList<>();
//        }
//    }
//    
//    // ==================== ASSIGN PAGE - EDIT METHODS ====================
//    
//    @Transactional
//    public KpiAssignmentEditResponseDTO editAssignment(KpiAssignmentEditRequestDTO request, UserEntity currentUser) {
//        log.info("Editing assignment: {}", request.getAssignmentId());
//        
//        KpiAssignmentEntity assignment = getAssignmentById(request.getAssignmentId());
//        
//        if (assignment == null) {
//            throw new RuntimeException("Assignment not found with id: " + request.getAssignmentId());
//        }
//        
//        if (request.getTemplateName() != null && !request.getTemplateName().trim().isEmpty()) {
//            KpiTemplateEntity template = assignment.getTemplate();
//            if (template != null) {
//                String oldName = template.getName();
//                template.setName(request.getTemplateName());
//                templateService.save(template);
//                
//                auditLogService.logSuccess(currentUser, "KPI_TEMPLATE", "UPDATE_NAME",
//                    String.format("Updated template name from '%s' to '%s' for template ID: %d",
//                        oldName, request.getTemplateName(), template.getId()));
//            }
//        }
//        
//        if (request.getIsActive() != null) {
//            assignment.setIsActive(request.getIsActive());
//            assignment.setUpdatedAt(LocalDateTime.now());
//            kpiAssignmentRepository.save(assignment);
//            
//            auditLogService.logSuccess(currentUser, "KPI_ASSIGNMENT", 
//                request.getIsActive() ? "ACTIVATE" : "DEACTIVATE",
//                String.format("Assignment ID: %d, Template: %s, New Status: %s",
//                    assignment.getId(), assignment.getTemplate().getName(), request.getIsActive()));
//        }
//        
//        if (request.getCustomDetails() != null && !request.getCustomDetails().isEmpty()) {
//            customDetailService.deleteByAssignmentId(request.getAssignmentId());
//            
//            List<KpiCustomDetailEntity> customDetails = new ArrayList<>();
//            for (KpiAssignmentEditRequestDTO.CustomKpiDetailDTO dto : request.getCustomDetails()) {
//                KpiCustomDetailEntity customDetail = new KpiCustomDetailEntity();
//                customDetail.setAssignment(assignment);
//                customDetail.setKpiName(dto.getKpiName());
//                customDetail.setCategory(dto.getCategoryName());
//                customDetail.setTargetValue(dto.getTargetValue());
//                customDetail.setUnit(dto.getUnitName());
//                customDetail.setWeightPercent(dto.getWeightPercent());
//                customDetail.setSortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0);
//                customDetails.add(customDetail);
//            }
//            
//            customDetailService.saveAll(customDetails);
//            
//            auditLogService.logSuccess(currentUser, "KPI_ASSIGNMENT", "EDIT_CUSTOM_DETAILS",
//                String.format("Updated custom details for assignment ID: %d, Count: %d",
//                    assignment.getId(), customDetails.size()));
//            
//            List<KpiResultEntity> results = resultService.getAllByAssignmentId(request.getAssignmentId());
//            for (KpiResultEntity result : results) {
//                resultDetailService.deleteByResultId(result.getId());
//                List<KpiResultDetailEntity> newDetails = createResultDetailsFromCustomDetails(result, customDetails);
//                resultDetailService.saveAll(newDetails);
//                
//                BigDecimal newTotalScore = resultDetailService.recalculateTotalScore(newDetails);
//                result.setTotalScore(newTotalScore);
//                result.updateRatingFromScore();
//                result.setUpdatedAt(LocalDateTime.now());
//                resultService.save(result);
//            }
//        }
//        
//        return KpiAssignmentEditResponseDTO.builder()
//                .success(true)
//                .message("Assignment updated successfully")
//                .assignmentId(assignment.getId())
//                .isActive(assignment.getIsActive())
//                .customDetailsCount(request.getCustomDetails() != null ? request.getCustomDetails().size() : 0)
//                .build();
//    }
//    
////    @Transactional(readOnly = true)
////    public KpiAssignmentEditRequestDTO getAssignmentForEdit(Long assignmentId) {
////        KpiAssignmentEntity assignment = getAssignmentByIdWithDetails(assignmentId);
////        
////        if (assignment == null) {
////            throw new RuntimeException("Assignment not found with id: " + assignmentId);
////        }
////        
////        KpiAssignmentEditRequestDTO result = new KpiAssignmentEditRequestDTO();
////        result.setAssignmentId(assignment.getId());
////        result.setIsActive(assignment.getIsActive() != null ? assignment.getIsActive() : true);
////        
////        if (assignment.getTemplate() != null) {
////            result.setTemplateId(assignment.getTemplate().getId());
////            result.setTemplateName(assignment.getTemplate().getName());
////        }
////        
////        List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignmentId);
////        if (!customDetails.isEmpty()) {
////            List<KpiAssignmentEditRequestDTO.CustomKpiDetailDTO> detailDTOs = customDetails.stream()
////                    .map(this::convertToCustomKpiDetailDTO)
////                    .collect(Collectors.toList());
////            result.setCustomDetails(detailDTOs);
////        } else {
////            KpiTemplateEntity template = assignment.getTemplate();
////            if (template != null && template.getKpiDetails() != null) {
////                List<KpiAssignmentEditRequestDTO.CustomKpiDetailDTO> detailDTOs = template.getKpiDetails().stream()
////                        .map(this::convertToCustomKpiDetailDTOFromTemplate)
////                        .collect(Collectors.toList());
////                result.setCustomDetails(detailDTOs);
////            }
////        }
////        
////        return result;
////    }
//    @Transactional(readOnly = true)
//    public KpiAssignmentEditRequestDTO getAssignmentForEdit(Long assignmentId) {
//        KpiAssignmentEntity assignment = getAssignmentByIdWithDetails(assignmentId);
//        
//        if (assignment == null) {
//            throw new RuntimeException("Assignment not found with id: " + assignmentId);
//        }
//        
//        // ✅ Check if assignment has any results
//        boolean hasResult = kpiResultRepository.existsByAssignmentId(assignmentId);
//        
//        KpiAssignmentEditRequestDTO result = new KpiAssignmentEditRequestDTO();
//        result.setAssignmentId(assignment.getId());
//        result.setIsActive(assignment.getIsActive() != null ? assignment.getIsActive() : true);
//        result.setHasResult(hasResult);
//        result.setCanEdit(!hasResult);
//        
//        if (assignment.getTemplate() != null) {
//            result.setTemplateId(assignment.getTemplate().getId());
//            result.setTemplateName(assignment.getTemplate().getName());
//        }
//        
//        List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignmentId);
//        
//        if (!customDetails.isEmpty()) {
//            List<KpiAssignmentEditRequestDTO.CustomKpiDetailDTO> detailDTOs = customDetails.stream()
//                    .map(detail -> {
//                        // ✅ Use ModelMapper
//                        KpiAssignmentEditRequestDTO.CustomKpiDetailDTO dto = modelMapper.map(detail, KpiAssignmentEditRequestDTO.CustomKpiDetailDTO.class);
//                        dto.setReadOnly(hasResult);
//                        return dto;
//                    })
//                    .collect(Collectors.toList());
//            result.setCustomDetails(detailDTOs);
//        } else {
//            KpiTemplateEntity template = assignment.getTemplate();
//            if (template != null && template.getKpiDetails() != null) {
//                List<KpiAssignmentEditRequestDTO.CustomKpiDetailDTO> detailDTOs = template.getKpiDetails().stream()
//                        .map(detail -> {
//                            // ✅ Use ModelMapper
//                            KpiAssignmentEditRequestDTO.CustomKpiDetailDTO dto = modelMapper.map(detail, KpiAssignmentEditRequestDTO.CustomKpiDetailDTO.class);
//                            dto.setReadOnly(hasResult);
//                            return dto;
//                        })
//                        .collect(Collectors.toList());
//                result.setCustomDetails(detailDTOs);
//            }
//        }
//        
//        return result;
//    }
//    
//    
//    //AMMA
//    public KpiAssignmentEntity getActiveAssignmentForEmployee(UserEntity employee) {
//        log.info("Finding active assignment for employee: {}", employee.getStaffName());
//        
//        // 1. Check INDIVIDUAL assignment with ALL details fetched
//        Optional<KpiAssignmentEntity> individualActive = kpiAssignmentRepository
//            .findActiveByEmployeeIdWithDetails(employee.getId());
//        
//        if (individualActive.isPresent()) {
//            log.info("Found INDIVIDUAL active assignment for employee: {}", employee.getStaffName());
//            return individualActive.get();
//        }
//        
//        // 2. Check POSITION assignment
//        if (employee.getPosition() != null) {
//            Optional<KpiAssignmentEntity> positionActive = kpiAssignmentRepository
//                .findActiveByPositionIdWithDetails(employee.getPosition().getId());
//            if (positionActive.isPresent()) {
//                log.info("Found POSITION active assignment for employee: {}", employee.getStaffName());
//                return positionActive.get();
//            }
//        }
//        
//        // 3. Check DEPARTMENT assignment
//        if (employee.getDepartment() != null) {
//            Optional<KpiAssignmentEntity> departmentActive = kpiAssignmentRepository
//                .findActiveByDepartmentIdWithDetails(employee.getDepartment().getId());
//            if (departmentActive.isPresent()) {
//                log.info("Found DEPARTMENT active assignment for employee: {}", employee.getStaffName());
//                return departmentActive.get();
//            }
//        }
//        
//        log.warn("No active assignment found for employee: {}", employee.getStaffName());
//        return null;
//    }
//    
//    // ==================== ✅ GET ACTIVE ASSIGNMENT FOR DEPARTMENT (Single result) ====================
//    
//    public KpiAssignmentEntity getActiveAssignmentForDepartment(Long departmentId, Long cycleId) {
//        log.info("Finding active assignment for department ID: {}, cycleId: {}", departmentId, cycleId);
//        
//        if (cycleId == null) {
//            log.warn("cycleId is null, cannot check template-cycle association");
//            return null;
//        }
//        
//        List<KpiAssignmentEntity> departmentAssignments = getAllByDepartmentId(departmentId);
//        
//        for (KpiAssignmentEntity assignment : departmentAssignments) {
//            if (assignment.getIsActive() == null || !assignment.getIsActive()) {
//                continue;
//            }
//            
//            KpiTemplateEntity template = assignment.getTemplate();
//            if (template == null) {
//                continue;
//            }
//            
//            if (template.getStatus() != TemplateStatus.ACTIVE) {
//                log.debug("Template {} is not ACTIVE (status: {})", template.getName(), template.getStatus());
//                continue;
//            }
//            
//            if (isTemplateActiveInCycle(template, cycleId)) {
//                log.info("Found active assignment for department ID: {}, template: {}", 
//                         departmentId, template.getName());
//                return assignment;
//            }
//        }
//        
//        log.warn("No active assignment found for department ID: {} in cycle: {}", departmentId, cycleId);
//        return null;
//    }
//    
//    // ==================== ✅ GET ACTIVE ASSIGNMENT FOR POSITION (Single result) ====================
//    
//    public KpiAssignmentEntity getActiveAssignmentForPosition(Long positionId, Long cycleId) {
//        log.info("Finding active assignment for position ID: {}, cycleId: {}", positionId, cycleId);
//        
//        if (cycleId == null) {
//            log.warn("cycleId is null, cannot check template-cycle association");
//            return null;
//        }
//        
//        List<KpiAssignmentEntity> positionAssignments = getAllByPositionId(positionId);
//        
//        for (KpiAssignmentEntity assignment : positionAssignments) {
//            if (assignment.getIsActive() == null || !assignment.getIsActive()) {
//                continue;
//            }
//            
//            KpiTemplateEntity template = assignment.getTemplate();
//            if (template == null) {
//                continue;
//            }
//            
//            if (template.getStatus() != TemplateStatus.ACTIVE) {
//                log.debug("Template {} is not ACTIVE (status: {})", template.getName(), template.getStatus());
//                continue;
//            }
//            
//            if (isTemplateActiveInCycle(template, cycleId)) {
//                log.info("Found active assignment for position ID: {}, template: {}", 
//                         positionId, template.getName());
//                return assignment;
//            }
//        }
//        
//        log.warn("No active assignment found for position ID: {} in cycle: {}", positionId, cycleId);
//        return null;
//    }
//    
//    // ==================== ✅ FOR DEPARTMENT VIEW ONLY ====================
//    // This method should ONLY be called when viewing by departmentId
//    
//    public KpiAssignmentEntity getActiveAssignmentForDepartmentInCycle(Long departmentId, Long cycleId) {
//        log.info("Finding active assignment for department: {} in cycle: {}", departmentId, cycleId);
//        
//        if (cycleId == null) {
//            log.warn("cycleId is null, cannot check template-cycle association");
//            return null;
//        }
//        
//        List<KpiAssignmentEntity> departmentAssignments = getAllByDepartmentId(departmentId);
//        
//        for (KpiAssignmentEntity assignment : departmentAssignments) {
//            if (assignment.getIsActive() == null || !assignment.getIsActive()) {
//                continue;
//            }
//            
//            KpiTemplateEntity template = assignment.getTemplate();
//            if (template == null) {
//                continue;
//            }
//            
//            if (template.getStatus() != TemplateStatus.ACTIVE) {
//                continue;
//            }
//            
//            if (isTemplateActiveInCycle(template, cycleId)) {
//                log.info("Found active DEPARTMENT assignment for department: {}, template: {}", 
//                         departmentId, template.getName());
//                return assignment;
//            }
//        }
//        
//        log.warn("No active department assignment found for department: {} in cycle: {}", departmentId, cycleId);
//        return null;
//    }
//    
//    // ==================== ✅ FOR POSITION VIEW ONLY ====================
//    
//    public KpiAssignmentEntity getActiveAssignmentForPositionInCycle(Long positionId, Long cycleId) {
//        log.info("Finding active assignment for position: {} in cycle: {}", positionId, cycleId);
//        
//        if (cycleId == null) {
//            log.warn("cycleId is null, cannot check template-cycle association");
//            return null;
//        }
//        
//        List<KpiAssignmentEntity> positionAssignments = getAllByPositionId(positionId);
//        
//        for (KpiAssignmentEntity assignment : positionAssignments) {
//            if (assignment.getIsActive() == null || !assignment.getIsActive()) {
//                continue;
//            }
//            
//            KpiTemplateEntity template = assignment.getTemplate();
//            if (template == null) {
//                continue;
//            }
//            
//            if (template.getStatus() != TemplateStatus.ACTIVE) {
//                continue;
//            }
//            
//            if (isTemplateActiveInCycle(template, cycleId)) {
//                log.info("Found active POSITION assignment for position: {}, template: {}", 
//                         positionId, template.getName());
//                return assignment;
//            }
//        }
//        
//        log.warn("No active position assignment found for position: {} in cycle: {}", positionId, cycleId);
//        return null;
//    }
//    
//    // ==================== ✅ FOR ADMIN/DEBUG - Returns ALL assignments ====================
//    // Use this ONLY for admin debugging, NOT for employee view!
//    
//    public List<KpiAssignmentEntity> getAllActiveAssignmentsForEmployee(UserEntity employee, Long cycleId) {
//        List<KpiAssignmentEntity> allAssignments = new ArrayList<>();
//        
//        // Individual
//        Optional<KpiAssignmentEntity> individual = kpiAssignmentRepository
//            .findActiveByEmployeeIdAndCycleId(employee.getId(), cycleId);
//        individual.ifPresent(allAssignments::add);
//        
//        // Position
//        if (employee.getPosition() != null) {
//            Optional<KpiAssignmentEntity> position = kpiAssignmentRepository
//                .findActiveByPositionIdAndCycleId(employee.getPosition().getId(), cycleId);
//            position.ifPresent(allAssignments::add);
//        }
//        
//        // Department (for admin view only - NOT for employee KPI page!)
//        if (employee.getDepartment() != null) {
//            Optional<KpiAssignmentEntity> department = kpiAssignmentRepository
//                .findActiveByDepartmentIdAndCycleId(employee.getDepartment().getId(), cycleId);
//            department.ifPresent(allAssignments::add);
//        }
//        
//        log.info("Found {} active assignments for employee: {} in cycle: {}", 
//                 allAssignments.size(), employee.getStaffName(), cycleId);
//        return allAssignments;
//    }
//    
//    // ==================== ✅ NEW: FOR INDIVIDUAL EMPLOYEE VIEW (Individual + Position ONLY, NO Department) ====================
//    
////    public KpiAssignmentEntity getActiveAssignmentForEmployeeInCycle(UserEntity employee, Long cycleId) {
////        log.info("Finding active assignment for employee: {} in cycle: {}", employee.getStaffName(), cycleId);
////        
////        // 1. Check INDIVIDUAL assignment (highest priority)
////        Optional<KpiAssignmentEntity> individual = kpiAssignmentRepository
////            .findActiveByEmployeeIdAndCycleId(employee.getId(), cycleId);
////        
////        if (individual.isPresent()) {
////            log.info("Using INDIVIDUAL assignment for employee: {}", employee.getStaffName());
////            return individual.get();
////        }
////        
////        // 2. Check POSITION assignment (only if no Individual exists)
////        if (employee.getPosition() != null) {
////            Optional<KpiAssignmentEntity> position = kpiAssignmentRepository
////                .findActiveByPositionIdAndCycleId(employee.getPosition().getId(), cycleId);
////            if (position.isPresent()) {
////                log.info("Using POSITION assignment for employee: {}", employee.getStaffName());
////                return position.get();
////            }
////        }
////        
////        // ❌ NO DEPARTMENT CHECK HERE - Department templates are NOT for individual employees
////        
////        log.warn("No active Individual or Position assignment found for employee: {} in cycle: {}", 
////                 employee.getStaffName(), cycleId);
////        return null;
////    }
//    /**
//     * Get active assignment for employee in cycle with priority:
//     * 1. INDIVIDUAL (highest priority) - Check for custom details
//     * 2. POSITION (fallback) - Check for custom details
//     */
////    private KpiAssignmentEntity getActiveAssignmentForEmployeeInCycle(UserEntity employee, Long cycleId) {
////        Long employeeId = employee.getId();
////        
////        // Priority 1: Check INDIVIDUAL assignment
////        Optional<KpiAssignmentEntity> individualAssign = kpiAssignmentRepository
////                .findActiveByEmployeeIdAndCycleId(employeeId, cycleId);
////        
////        if (individualAssign.isPresent()) {
////            KpiAssignmentEntity assignment = individualAssign.get();
////            log.info("Using INDIVIDUAL assignment (ID: {}) for employee: {}", 
////                     assignment.getId(), employee.getStaffName());
////            
////            // Check for custom details
////            boolean hasCustom = customDetailRepository.existsByAssignmentId(assignment.getId());
////            assignment.setHasCustomDetails(hasCustom);
////            if (hasCustom) {
////                int count = customDetailRepository.countByAssignmentId(assignment.getId());
////                assignment.setCustomKpiCount(count);
////            }
////            return assignment;
////        }
////        
////        // Priority 2: Check POSITION assignment
////        if (employee.getPosition() != null) {
////            Optional<KpiAssignmentEntity> positionAssign = kpiAssignmentRepository
////                    .findActiveByPositionIdAndCycleId(employee.getPosition().getId(), cycleId);
////            
////            if (positionAssign.isPresent()) {
////                KpiAssignmentEntity assignment = positionAssign.get();
////                log.info("Using POSITION assignment (ID: {}) for employee: {}", 
////                         assignment.getId(), employee.getStaffName());
////                
////                // Check for custom details
////                boolean hasCustom = customDetailRepository.existsByAssignmentId(assignment.getId());
////                assignment.setHasCustomDetails(hasCustom);
////                if (hasCustom) {
////                    int count = customDetailRepository.countByAssignmentId(assignment.getId());
////                    assignment.setCustomKpiCount(count);
////                }
////                return assignment;
////            }
////        }
////        
////        log.warn("No active assignment found for employee: {} in cycle: {}", employee.getStaffName(), cycleId);
////        return null;
////    }
//    
//    // ==================== ASSIGN PAGE - ACTIVATE/DEACTIVATE ====================
//    @Transactional
//    public void activateAssignment(Long assignmentId, UserEntity currentUser) {
//        log.info("Activating assignment: {}", assignmentId);
//        
//        KpiAssignmentEntity assignment = getAssignmentById(assignmentId);
//        if (assignment == null) {
//            throw new RuntimeException("Assignment not found");
//        }
//        
//        if (assignment.getIsActive() != null && assignment.getIsActive()) {
//            throw new RuntimeException("Assignment is already active");
//        }
//        
//        if (assignment.getTemplate() != null && assignment.getTemplate().getStatus() != TemplateStatus.ACTIVE) {
//            throw new RuntimeException("Template is not active");
//        }
//        
//        // Check for existing active assignment
//        boolean hasExistingActive = false;
//        String existingTemplateName = "";
//        
//        switch (assignment.getAssignmentType()) {
//            case POSITION:
//                if (assignment.getPosition() != null) {
//                    List<KpiAssignmentEntity> existingActives = kpiAssignmentRepository
//                        .findByPositionIdAndIsActiveTrue(assignment.getPosition().getId());
//                    for (KpiAssignmentEntity existing : existingActives) {
//                        if (!existing.getId().equals(assignmentId)) {
//                            hasExistingActive = true;
//                            existingTemplateName = existing.getTemplate() != null ? 
//                                existing.getTemplate().getName() : "Unknown";
//                            break;
//                        }
//                    }
//                }
//                break;
//            case DEPARTMENT:
//                if (assignment.getDepartment() != null) {
//                    List<KpiAssignmentEntity> existingActives = kpiAssignmentRepository
//                        .findByDepartmentIdAndIsActiveTrue(assignment.getDepartment().getId());
//                    for (KpiAssignmentEntity existing : existingActives) {
//                        if (!existing.getId().equals(assignmentId)) {
//                            hasExistingActive = true;
//                            existingTemplateName = existing.getTemplate() != null ? 
//                                existing.getTemplate().getName() : "Unknown";
//                            break;
//                        }
//                    }
//                }
//                break;
//            case INDIVIDUAL:
//                if (assignment.getEmployee() != null) {
//                    List<KpiAssignmentEntity> existingActives = kpiAssignmentRepository
//                        .findByEmployeeIdAndIsActiveTrue(assignment.getEmployee().getId());
//                    for (KpiAssignmentEntity existing : existingActives) {
//                        if (!existing.getId().equals(assignmentId)) {
//                            hasExistingActive = true;
//                            existingTemplateName = existing.getTemplate() != null ? 
//                                existing.getTemplate().getName() : "Unknown";
//                            break;
//                        }
//                    }
//                }
//                break;
//        }
//        
//        if (hasExistingActive) {
//            String entityName = "";
//            switch (assignment.getAssignmentType()) {
//                case POSITION: 
//                    entityName = assignment.getPositionName(); 
//                    break;
//                case DEPARTMENT: 
//                    entityName = assignment.getDepartmentName(); 
//                    break;
//                case INDIVIDUAL: 
//                    entityName = assignment.getEmployeeName(); 
//                    break;
//            }
//            throw new RuntimeException(String.format(
//                "%s '%s' already has active assignment with template '%s'",
//                assignment.getAssignmentType(), entityName, existingTemplateName
//            ));
//        }
//        
//        // Activate
//        assignment.setIsActive(true);
//        assignment.setUpdatedAt(LocalDateTime.now());
//        kpiAssignmentRepository.save(assignment);
//        
//        auditLogService.logSuccess(currentUser, "KPI_ASSIGNMENT", "ACTIVATE",
//            "Activated assignment for: " + assignment.getTemplate().getName());
//    }
//    
//    @Transactional
//    public void deactivateAssignment(Long assignmentId, String reason, UserEntity currentUser) {
//        log.info("Deactivating assignment: {}, reason: {}", assignmentId, reason);
//        
//        KpiAssignmentEntity assignment = getAssignmentById(assignmentId);
//        if (assignment == null) {
//            throw new RuntimeException("Assignment not found with id: " + assignmentId);
//        }
//        
//        assignment.setIsActive(false);
//        assignment.setUpdatedAt(LocalDateTime.now());
//        kpiAssignmentRepository.save(assignment);
//        
//        auditLogService.logSuccess(currentUser, "KPI_ASSIGNMENT", "DEACTIVATE",
//            "Deactivated assignment for template: " + assignment.getTemplate().getName() + 
//            ". Reason: " + (reason != null ? reason : "No reason provided"));
//    }
//    
//    // ==================== HELPER METHODS ====================
//    
//    private UserEntity getCurrentUser() {
//        var auth = SecurityContextHolder.getContext().getAuthentication();
//        if (auth != null && auth.getPrincipal() instanceof org.springframework.security.core.userdetails.UserDetails) {
//            String email = auth.getName();
//            return userRepository.findByEmail(email).orElse(null);
//        }
//        return null;
//    }
//    
//    private boolean hasCustomDetails(Long assignmentId) {
//        return customDetailService.existsByAssignmentId(assignmentId);
//    }
//    
//    private int countCustomDetails(Long assignmentId) {
//        return customDetailService.countByAssignmentId(assignmentId);
//    }
//    
//    private List<CycleOptionDTO> getAllCycleOptions() {
//        return appraisalCycleRepository.findAllCycleOptions();
//    }
//    
//    
//    
//    private KpiAssignmentResponseDTO buildAssignmentResponseDTO(KpiAssignmentEntity assignment) {
//        if (assignment == null || assignment.getTemplate() == null) {
//            return null;
//        }
//        
//        Long cycleId = null;
//        String cycleName = null;
//        
//        List<CycleTemplateAssignmentEntity> cycleAssignments = cycleTemplateAssignmentRepository
//            .findByTemplateId(assignment.getTemplate().getId());
//        
//        Optional<CycleTemplateAssignmentEntity> activeAssignment = cycleAssignments.stream()
//            .filter(cta -> cta.getIsActive() != null && cta.getIsActive())
//            .findFirst();
//        
//        if (activeAssignment.isPresent()) {
//            AppraisalCycleEntity cycle = activeAssignment.get().getCycle();
//            if (cycle != null) {
//                cycleId = cycle.getId();
//                cycleName = cycle.getName();
//            }
//        }
//        
//        boolean hasCustom = hasCustomDetails(assignment.getId());
//        int customCount = hasCustom ? countCustomDetails(assignment.getId()) : 0;
//        
//        String createdByName = null;
//        if (assignment.getCreatedBy() != null) {
//            createdByName = assignment.getCreatedBy().getStaffName();
//            if (createdByName != null) {
//                createdByName = createdByName.replaceAll("^\\d+-\\s*", "");
//            }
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
//                .isActive(assignment.getIsActive() != null ? assignment.getIsActive() : true)
//                .cycleId(cycleId)
//                .cycleName(cycleName)
//                .hasCustomDetails(hasCustom)
//                .customKpiCount(customCount)
//                .createdByName(createdByName)
//                .build();
//    }
//    
//    
//    
//    private List<KpiResultDetailEntity> createResultDetailsFromCustomDetails(
//            KpiResultEntity result, List<KpiCustomDetailEntity> customDetails) {
//        
//        List<KpiResultDetailEntity> details = new ArrayList<>();
//        
//        for (KpiCustomDetailEntity customDetail : customDetails) {
//            KpiResultDetailEntity detail = new KpiResultDetailEntity();
//            detail.setResult(result);
//            detail.setCustomDetail(customDetail);
//            detail.setActualValue(BigDecimal.ZERO);
//            detail.setScorePercent(BigDecimal.ZERO);
//            detail.setWeightedScore(BigDecimal.ZERO);
//            details.add(detail);
//        }
//        
//        log.info("Created {} KPI result details from custom details", details.size());
//        return details;
//    }
//    
//    // ==================== HELPER ====================
//    
//    private boolean isTemplateActiveInCycle(KpiTemplateEntity template, Long cycleId) {
//        List<CycleTemplateAssignmentEntity> cycleAssignments = cycleTemplateAssignmentRepository
//            .findByTemplateId(template.getId());
//        
//        return cycleAssignments.stream()
//            .anyMatch(cta -> cta.getCycle().getId().equals(cycleId) && 
//                            cta.getIsActive() != null && 
//                            cta.getIsActive());
//    }
//    
//    // ==================== FOR MEASUREMENT ====================
//    
//    public KpiAssignmentEntity getAssignmentForNextMeasurement(UserEntity employee, Long cycleId) {
//        List<KpiAssignmentEntity> availableAssignments = new ArrayList<>();
//        
//        // 1. Individual assignment
//        Optional<KpiAssignmentEntity> individual = kpiAssignmentRepository
//            .findActiveByEmployeeIdAndCycleId(employee.getId(), cycleId);
//        individual.ifPresent(availableAssignments::add);
//        
//        // 2. Position assignment
//        if (employee.getPosition() != null) {
//            Optional<KpiAssignmentEntity> position = kpiAssignmentRepository
//                .findActiveByPositionIdAndCycleId(employee.getPosition().getId(), cycleId);
//            position.ifPresent(availableAssignments::add);
//        }
//        
//        // 3. Department assignment
//        if (employee.getDepartment() != null) {
//            Optional<KpiAssignmentEntity> department = kpiAssignmentRepository
//                .findActiveByDepartmentIdAndCycleId(employee.getDepartment().getId(), cycleId);
//            department.ifPresent(availableAssignments::add);
//        }
//        
//        // Get used assignment IDs from existing results
//        List<KpiResultEntity> existingResults = resultService.getAllByEmployeeAndCycleOrdered(employee.getId(), cycleId);
//        Set<Long> usedAssignmentIds = existingResults.stream()
//            .map(r -> r.getAssignment().getId())
//            .collect(Collectors.toSet());
//        
//        // Find next unused assignment (in priority order)
//        for (KpiAssignmentEntity assignment : availableAssignments) {
//            if (!usedAssignmentIds.contains(assignment.getId())) {
//                log.info("Next measurement will use assignment: {} (type: {})", 
//                         assignment.getTemplate().getName(), assignment.getAssignmentType());
//                return assignment;
//            }
//        }
//        
//        return null;
//    }
//}



package com.spring.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.dto.AssignmentFilterRequestDTO;
import com.spring.dto.AssignmentFilterResponseDTO;
import com.spring.dto.CycleOptionDTO;
import com.spring.dto.FilterSummaryDTO;
import com.spring.dto.KpiAssignmentEditRequestDTO;
import com.spring.dto.KpiAssignmentEditResponseDTO;
import com.spring.dto.KpiAssignmentResponseDTO;
import com.spring.dto.SpecificItemDTO;
import com.spring.model.AppraisalCycleEntity;
import com.spring.model.AssignmentType;
import com.spring.model.CycleTemplateAssignmentEntity;
import com.spring.model.KpiAssignmentEntity;
import com.spring.model.KpiCustomDetailEntity;
import com.spring.model.KpiResultDetailEntity;
import com.spring.model.KpiResultEntity;
import com.spring.model.KpiTemplateEntity;
import com.spring.model.TemplateStatus;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalCycleRepository;
import com.spring.repository.CycleTemplateAssignmentRepository;
import com.spring.repository.KpiAssignmentRepository;
import com.spring.repository.KpiCustomDetailRepository;
import com.spring.repository.KpiResultRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class KpiAssignmentService {
    
    private final KpiAssignmentRepository kpiAssignmentRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final AppraisalCycleRepository appraisalCycleRepository;
    private final KpiCustomDetailRepository customDetailRepository;
    private final KpiCustomDetailService customDetailService;
    private final KpiResultService resultService;
    private final KpiResultDetailService resultDetailService;
    private final KpiTemplateService templateService;
    private final CycleTemplateAssignmentRepository cycleTemplateAssignmentRepository;
    private final KpiResultRepository kpiResultRepository;
    private final ModelMapper modelMapper;
    
    // ==================== CREATE ====================
    
    @Transactional
    public KpiAssignmentEntity createAssignment(KpiAssignmentEntity assignment) {
        if (assignment.getIsActive() == null) {
            assignment.setIsActive(true);
        }
        
        UserEntity currentUser = getCurrentUser();
        if (currentUser != null) {
            assignment.setCreatedBy(currentUser);
            log.info("Setting createdBy: {} for assignment", currentUser.getStaffName());
        }
        
        return kpiAssignmentRepository.save(assignment);
    }
    
    // ==================== FIND BY TYPE (Latest only) ====================
    
    public KpiAssignmentEntity getByPositionId(Long positionId) {
        return kpiAssignmentRepository.findActiveByPositionId(positionId).orElse(null);
    }
    
    public KpiAssignmentEntity getByDepartmentId(Long departmentId) {
        return kpiAssignmentRepository.findActiveByDepartmentId(departmentId).orElse(null);
    }
    
    public KpiAssignmentEntity getByEmployeeId(Long employeeId) {
        return kpiAssignmentRepository.findActiveByEmployeeId(employeeId).orElse(null);
    }
    
    // ==================== FIND ALL (All versions) ====================
    
    public List<KpiAssignmentEntity> getAllByPositionId(Long positionId) {
        return kpiAssignmentRepository.findAllByPositionId(positionId);
    }
    
    public List<KpiAssignmentEntity> getAllByDepartmentId(Long departmentId) {
        return kpiAssignmentRepository.findAllByDepartmentId(departmentId);
    }
    
    public List<KpiAssignmentEntity> getAllByEmployeeId(Long employeeId) {
        return kpiAssignmentRepository.findAllByEmployeeId(employeeId);
    }
    
    // ==================== GET ASSIGNMENT BY ID ====================
    
    public KpiAssignmentEntity getAssignmentById(Long id) {
        return kpiAssignmentRepository.findById(id).orElse(null);
    }
    
    public KpiAssignmentEntity getAssignmentByIdWithDetails(Long id) {
        return kpiAssignmentRepository.findByIdWithDetails(id).orElse(null);
    }
    
    // ==================== GET ALL ASSIGNMENTS ====================
    
    public List<KpiAssignmentEntity> getAllAssignments() {
        return kpiAssignmentRepository.findAllAssignments();
    }
    
    public List<KpiAssignmentEntity> getAllAssignmentsWithDetails() {
        return kpiAssignmentRepository.findAllWithDetails();
    }
    
    // ==================== GET BY ASSIGNMENT TYPE ====================
    
    public List<KpiAssignmentEntity> getByAssignmentType(AssignmentType assignmentType) {
        return kpiAssignmentRepository.findByAssignmentType(assignmentType);
    }
    
    public List<KpiAssignmentEntity> searchAssignments(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return getAllAssignments();
        }
        return kpiAssignmentRepository.searchAssignments(keyword);
    }
    
    // ==================== INHERITED ASSIGNMENTS ====================
    
    public List<KpiAssignmentEntity> getAllByEmployeeIdInherited(Long employeeId) {
        return kpiAssignmentRepository.findAllByEmployeeIdInherited(employeeId);
    }
    
    // ==================== DISTINCT ASSIGNED TARGETS ====================
    
    public List<Object> getAllAssignedPositions() {
        return kpiAssignmentRepository.findAllAssignedPositions();
    }
    
    public List<Object> getAllAssignedDepartments() {
        return kpiAssignmentRepository.findAllAssignedDepartments();
    }
    
    // ==================== EXISTENCE CHECKS ====================
    
    public boolean existsByPositionId(Long positionId) {
        return kpiAssignmentRepository.existsByPositionId(positionId);
    }
    
    public boolean existsByDepartmentId(Long departmentId) {
        return kpiAssignmentRepository.existsByDepartmentId(departmentId);
    }
    
    public boolean existsIndividualAssignmentByEmployeeId(Long employeeId) {
        return kpiAssignmentRepository.existsIndividualAssignmentByEmployeeId(employeeId);
    }
    
    // ==================== TEMPLATE RELATED ====================
    
    public List<KpiAssignmentEntity> getByTemplateId(Long templateId) {
        return kpiAssignmentRepository.findByTemplateId(templateId);
    }
    
    public List<KpiAssignmentEntity> getByTemplateIdAndAssignmentType(Long templateId, AssignmentType assignmentType) {
        return kpiAssignmentRepository.findByTemplateIdAndAssignmentType(templateId, assignmentType);
    }
    
    // ==================== EXISTENCE BY TEMPLATE ====================
    
    public boolean existsByTemplateIdAndPositionId(Long templateId, Long positionId) {
        return kpiAssignmentRepository.existsByTemplateIdAndPositionId(templateId, positionId);
    }
    
    public boolean existsByTemplateIdAndDepartmentId(Long templateId, Long departmentId) {
        return kpiAssignmentRepository.existsByTemplateIdAndDepartmentId(templateId, departmentId);
    }
    
    public boolean existsByTemplateIdAndEmployeeId(Long templateId, Long employeeId) {
        return kpiAssignmentRepository.existsByTemplateIdAndEmployeeId(templateId, employeeId);
    }
    
    // ==================== UPDATE ====================
    
    @Transactional
    public KpiAssignmentEntity updateAssignment(Long id, KpiAssignmentEntity updated) {
        KpiAssignmentEntity existing = kpiAssignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Assignment not found with id: " + id));
        
        existing.setTemplate(updated.getTemplate());
        existing.setTemplateVersion(updated.getTemplateVersion());
        existing.setIsActive(updated.getIsActive());
        existing.setUpdatedAt(LocalDateTime.now());
        
        return kpiAssignmentRepository.save(existing);
    }
    
    @Transactional
    public KpiAssignmentEntity updateIsActive(Long id, Boolean isActive) {
        kpiAssignmentRepository.updateIsActive(id, isActive);
        return getAssignmentById(id);
    }
    
    // ==================== DELETE (UNASSIGN) ====================
    
//    @Transactional
//    public void deleteAssignment(Long id) {
//        KpiAssignmentEntity assignment = kpiAssignmentRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Assignment not found with id: " + id));
//        
//        String templateName = assignment.getTemplate() != null ? assignment.getTemplate().getName() : "Unknown";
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
//        // ✅ Check if there are any KPI results linked to this assignment
//        boolean hasResults = resultService.existsByAssignmentId(id);
//        
//        if (hasResults) {
//            // ✅ If results exist, just deactivate instead of deleting
//            assignment.setIsActive(false);
//            assignment.setUpdatedAt(LocalDateTime.now());
//            kpiAssignmentRepository.save(assignment);
//            
//            auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "DEACTIVATE", 
//                "Deactivated assignment (has existing KPI results) for template: " + templateName + 
//                " (v" + templateVersion + ") from " + assignedTo);
//            
//            // ✅ Don't delete, just return
//            return;
//        }
//        
//        // ✅ No results - safe to delete
//        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "UNASSIGN", 
//            "Unassigned template: " + templateName + " (v" + templateVersion + ") from " + assignedTo);
//        
//        kpiAssignmentRepository.deleteById(id);
//    }
//    @Transactional
//    public void deleteAssignment(Long id) {
//        KpiAssignmentEntity assignment = kpiAssignmentRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Assignment not found with id: " + id));
//        
//        String templateName = assignment.getTemplate() != null ? assignment.getTemplate().getName() : "Unknown";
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
//        // ✅ Check for KPI results
//        boolean hasResults = resultService.existsByAssignmentId(id);
//        
//        // ✅ ALSO check for custom details
//        boolean hasCustomDetails = customDetailRepository.existsByAssignmentId(id);
//        
//        if (hasResults || hasCustomDetails) {
//            // ✅ If results or custom details exist, just deactivate instead of deleting
//            assignment.setIsActive(false);
//            assignment.setUpdatedAt(LocalDateTime.now());
//            kpiAssignmentRepository.save(assignment);
//            
//            String reason = "";
//            if (hasResults && hasCustomDetails) {
//                reason = "has existing KPI results and custom details";
//            } else if (hasResults) {
//                reason = "has existing KPI results";
//            } else {
//                reason = "has existing custom details";
//            }
//            
//            auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "DEACTIVATE", 
//                "Deactivated assignment (" + reason + ") for template: " + templateName + 
//                " (v" + templateVersion + ") from " + assignedTo);
//            
//            // ✅ Don't delete, just return
//            return;
//        }
//        
//        // ✅ No results or custom details - safe to delete
//        // But delete custom details first just in case
//        customDetailRepository.deleteByAssignmentId(id);
//        
//        auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "UNASSIGN", 
//            "Unassigned template: " + templateName + " (v" + templateVersion + ") from " + assignedTo);
//        
//        kpiAssignmentRepository.deleteById(id);
//    }
    
    @Transactional
    public void deleteAssignment(Long id) {
        KpiAssignmentEntity assignment = kpiAssignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Assignment not found with id: " + id));
        
        String templateName = assignment.getTemplate() != null ? assignment.getTemplate().getName() : "Unknown";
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
        
        // Check if there are any KPI results
        boolean hasResults = kpiResultRepository.existsByAssignmentId(id);
        
        if (hasResults) {
            // Don't delete if has results - just deactivate
            assignment.setIsActive(false);
            assignment.setUpdatedAt(LocalDateTime.now());
            kpiAssignmentRepository.save(assignment);
            
            auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "DEACTIVATE", 
                "Deactivated assignment (has KPI results) for template: " + templateName);
            
            throw new RuntimeException("Cannot delete assignment with existing KPI results. Assignment has been deactivated instead.");
        }
        
        // No results found - safe to hard delete
        try {
            // Delete custom details first if they exist
            if (customDetailRepository.existsByAssignmentId(id)) {
                customDetailRepository.deleteByAssignmentId(id);
                log.info("Deleted custom details for assignment: {}", id);
            }
            
            // Delete the assignment
            kpiAssignmentRepository.deleteById(id);
            
            auditLogService.logSuccess(getCurrentUser(), "KPI_TEMPLATE", "DELETE", 
                "Permanently deleted assignment for template: " + templateName + 
                " (v" + templateVersion + ") from " + assignedTo);
                
            log.info("Successfully hard deleted assignment ID: {}", id);
            
        } catch (Exception e) {
            log.error("Failed to delete assignment ID: {}", id, e);
            throw new RuntimeException("Cannot delete assignment: " + e.getMessage());
        }
    }
    
    
    // ==================== ASSIGN PAGE - FILTER METHODS ====================
    
//    @Transactional(readOnly = true)
//    public AssignmentFilterResponseDTO getFilteredAssignments(AssignmentFilterRequestDTO request) {
//        AssignmentType type = null;
//        if (request.getType() != null && !request.getType().equalsIgnoreCase("ALL")) {
//            type = AssignmentType.valueOf(request.getType().toUpperCase());
//        }
//        
//        Boolean isActive = null;
//        if (request.getStatus() != null && !request.getStatus().equalsIgnoreCase("ALL")) {
//            isActive = request.getStatus().equalsIgnoreCase("ACTIVE");
//        }
//        
//        String search = request.getSearchKeyword();
//        Long cycleId = request.getCycleId();
//        
//        Long specificPositionId = null;
//        Long specificDepartmentId = null;
//        Long specificEmployeeId = null;
//        
//        if (request.getSpecificItemId() != null && request.getSpecificItemId() > 0) {
//            String typeStr = request.getType();
//            if (typeStr != null) {
//                switch (typeStr.toUpperCase()) {
//                    case "POSITION":
//                        specificPositionId = request.getSpecificItemId();
//                        break;
//                    case "DEPARTMENT":
//                        specificDepartmentId = request.getSpecificItemId();
//                        break;
//                    case "INDIVIDUAL":
//                        specificEmployeeId = request.getSpecificItemId();
//                        break;
//                }
//            }
//        }
//        
//        log.info("=== getFilteredAssignments Debug ===");
//        log.info("Type: {}, isActive: {}, cycleId: {}, search: {}", type, isActive, cycleId, search);
//        log.info("specificPositionId: {}, specificDepartmentId: {}, specificEmployeeId: {}", 
//                 specificPositionId, specificDepartmentId, specificEmployeeId);
//        
//        List<KpiAssignmentEntity> assignments = kpiAssignmentRepository.findByFilters(
//            type, isActive, cycleId, specificPositionId, specificDepartmentId, specificEmployeeId, search);
//        
//        log.info("Found {} assignments matching filters", assignments.size());
//        
//        int page = request.getPage();
//        int pageSize = request.getPageSize();
//        int start = page * pageSize;
//        int end = Math.min(start + pageSize, assignments.size());
//        
//        List<KpiAssignmentEntity> pagedAssignments = assignments.isEmpty() ? 
//            new ArrayList<>() : assignments.subList(start, end);
//        
//        List<KpiAssignmentResponseDTO> assignmentDTOs = pagedAssignments.stream()
//                .map(this::buildAssignmentResponseDTO)
//                .filter(Objects::nonNull)
//                .collect(Collectors.toList());
//        
//        FilterSummaryDTO filterSummary = getFilterSummary();
//        
//        return AssignmentFilterResponseDTO.builder()
//                .assignments(assignmentDTOs)
//                .totalCount((long) assignments.size())
//                .currentPage(page)
//                .pageSize(pageSize)
//                .filterSummary(filterSummary)
//                .build();
//    }
    
    @Transactional(readOnly = true)
    public AssignmentFilterResponseDTO getFilteredAssignments(AssignmentFilterRequestDTO request) {
        AssignmentType type = null;
        if (request.getType() != null && !request.getType().equalsIgnoreCase("ALL")) {
            type = AssignmentType.valueOf(request.getType().toUpperCase());
        }
        
        Boolean isActive = null;
        if (request.getStatus() != null && !request.getStatus().equalsIgnoreCase("ALL")) {
            isActive = request.getStatus().equalsIgnoreCase("ACTIVE");
        }
        
        String search = request.getSearchKeyword();
        Long cycleId = request.getCycleId();
        
        Long specificPositionId = null;
        Long specificDepartmentId = null;
        Long specificEmployeeId = null;
        
        if (request.getSpecificItemId() != null && request.getSpecificItemId() > 0) {
            String typeStr = request.getType();
            if (typeStr != null) {
                switch (typeStr.toUpperCase()) {
                    case "POSITION":
                        specificPositionId = request.getSpecificItemId();
                        break;
                    case "DEPARTMENT":
                        specificDepartmentId = request.getSpecificItemId();
                        break;
                    case "INDIVIDUAL":
                        specificEmployeeId = request.getSpecificItemId();
                        break;
                }
            }
        }
        
        log.info("=== getFilteredAssignments Debug ===");
        log.info("Type: {}, isActive: {}, cycleId: {}, search: {}", type, isActive, cycleId, search);
        log.info("specificPositionId: {}, specificDepartmentId: {}, specificEmployeeId: {}", 
                 specificPositionId, specificDepartmentId, specificEmployeeId);
        
        List<KpiAssignmentEntity> assignments = kpiAssignmentRepository.findByFilters(
            type, isActive, cycleId, specificPositionId, specificDepartmentId, specificEmployeeId, search);
        
        log.info("Found {} assignments matching filters", assignments.size());
        
        // Get all assignment IDs that have results
        Set<Long> assignmentIdsWithResults = new HashSet<>(kpiResultRepository.findAllAssignmentIdsWithResults());
        
        // Build DTOs - skip assignments with null template
        List<KpiAssignmentResponseDTO> assignmentDTOs = assignments.stream()
                .filter(a -> a.getTemplate() != null)  // ✅ Skip assignments with null template
                .map(assignment -> {
                    boolean hasResult = assignmentIdsWithResults.contains(assignment.getId());
                    return buildAssignmentResponseDTO(assignment, hasResult);
                })
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
        
        int page = request.getPage();
        int pageSize = request.getPageSize();
        int start = page * pageSize;
        int end = Math.min(start + pageSize, assignmentDTOs.size());
        
        List<KpiAssignmentResponseDTO> pagedAssignments = assignmentDTOs.isEmpty() ? 
            new ArrayList<>() : assignmentDTOs.subList(start, end);
        
        FilterSummaryDTO filterSummary = getFilterSummary();
        
        return AssignmentFilterResponseDTO.builder()
                .assignments(pagedAssignments)
                .totalCount((long) assignmentDTOs.size())
                .currentPage(page)
                .pageSize(pageSize)
                .filterSummary(filterSummary)
                .build();
    }

    /**
     * Batch get assignment IDs that have results
     * This is more efficient than checking one by one
     */
    private Set<Long> getAssignmentIdsWithResults(List<KpiAssignmentEntity> assignments) {
        if (assignments == null || assignments.isEmpty()) {
            return Collections.emptySet();
        }
        
        List<Long> assignmentIds = assignments.stream()
                .map(KpiAssignmentEntity::getId)
                .collect(Collectors.toList());
        
        // Query all assignment IDs that have results in one go
        List<Long> idsWithResults = kpiResultRepository.findDistinctAssignmentIdsByAssignmentIds(assignmentIds);
        
        return new HashSet<>(idsWithResults);
    }

    


    private KpiAssignmentResponseDTO buildAssignmentResponseDTO(KpiAssignmentEntity assignment, boolean hasResult) {
        if (assignment == null) {
            return null;
        }
        
        // ✅ CRITICAL FIX: Check if template is null
        if (assignment.getTemplate() == null) {
            log.warn("Assignment ID {} has null template, skipping", assignment.getId());
            return null;
        }
        
        return KpiAssignmentResponseDTO.builder()
                .id(assignment.getId())
                .assignmentType(assignment.getAssignmentType().name())
                .positionId(assignment.getPosition() != null ? assignment.getPosition().getId() : null)
                .positionName(assignment.getPositionName())
                .departmentId(assignment.getDepartment() != null ? assignment.getDepartment().getId() : null)
                .departmentName(assignment.getDepartmentName())
                .employeeId(assignment.getEmployee() != null ? assignment.getEmployee().getId() : null)
                .employeeName(assignment.getEmployeeName())
                .employeeStaffNo(assignment.getEmployee() != null ? assignment.getEmployee().getStaffNo() : null)
                .templateId(assignment.getTemplate().getId())  // ✅ Safe now
                .templateName(assignment.getTemplate().getName())
                .templateVersion(assignment.getTemplateVersion())
                .createdAt(assignment.getCreatedAt())
                .isActive(assignment.getIsActive())
                .createdByName(assignment.getCreatedBy() != null ? assignment.getCreatedBy().getStaffName() : null)
                .hasResult(hasResult)
                .build();
    }
    @Transactional(readOnly = true)
    public FilterSummaryDTO getFilterSummary() {
        FilterSummaryDTO summary = new FilterSummaryDTO();
        
        List<Object[]> typeCounts = kpiAssignmentRepository.countByAssignmentType();
        Map<String, Long> typeCountMap = new HashMap<>();
        for (Object[] row : typeCounts) {
            AssignmentType type = (AssignmentType) row[0];
            Long count = (Long) row[1];
            typeCountMap.put(type.toString(), count);
        }
        summary.setTypeCounts(typeCountMap);
        
        List<Object[]> statusCounts = kpiAssignmentRepository.countByIsActive();
        Map<String, Long> statusCountMap = new HashMap<>();
        
        statusCountMap.put("ACTIVE", 0L);
        statusCountMap.put("INACTIVE", 0L);
        
        if (statusCounts != null && !statusCounts.isEmpty()) {
            Object[] row = statusCounts.get(0);
            if (row.length == 2) {
                Long activeCount = row[0] instanceof Long ? (Long) row[0] : null;
                Long inactiveCount = row[1] instanceof Long ? (Long) row[1] : null;
                statusCountMap.put("ACTIVE", activeCount != null ? activeCount : 0L);
                statusCountMap.put("INACTIVE", inactiveCount != null ? inactiveCount : 0L);
            } else {
                for (Object[] rowEntry : statusCounts) {
                    Boolean isActive = null;
                    Long count = 0L;
                    
                    if (rowEntry[0] instanceof Boolean) {
                        isActive = (Boolean) rowEntry[0];
                    } else if (rowEntry[0] instanceof String) {
                        isActive = "ACTIVE".equals(rowEntry[0]);
                    }
                    
                    if (rowEntry[1] instanceof Long) {
                        count = (Long) rowEntry[1];
                    } else if (rowEntry[1] instanceof Number) {
                        count = ((Number) rowEntry[1]).longValue();
                    }
                    
                    String key = (isActive != null && isActive) ? "ACTIVE" : "INACTIVE";
                    statusCountMap.put(key, statusCountMap.getOrDefault(key, 0L) + (count != null ? count : 0L));
                }
            }
        }
        
        summary.setStatusCounts(statusCountMap);
        
        List<CycleOptionDTO> cycles = getAllCycleOptions();
        summary.setAvailableCycles(cycles);
        
        return summary;
    }
    
    @Transactional(readOnly = true)
    public List<SpecificItemDTO> getSpecificItemsByType(String type) {
        if (type == null) {
            return new ArrayList<>();
        }
        
        switch (type.toUpperCase()) {
            case "POSITION":
                return kpiAssignmentRepository.findAllDistinctPositionsWithCount();
            case "DEPARTMENT":
                return kpiAssignmentRepository.findAllDistinctDepartmentsWithCount();
            case "INDIVIDUAL":
                return kpiAssignmentRepository.findAllDistinctEmployeesWithCount();
            default:
                return new ArrayList<>();
        }
    }
    
    // ==================== ASSIGN PAGE - EDIT METHODS ====================
    
    @Transactional
    public KpiAssignmentEditResponseDTO editAssignment(KpiAssignmentEditRequestDTO request, UserEntity currentUser) {
        log.info("Editing assignment: {}", request.getAssignmentId());
        
        KpiAssignmentEntity assignment = getAssignmentById(request.getAssignmentId());
        
        if (assignment == null) {
            throw new RuntimeException("Assignment not found with id: " + request.getAssignmentId());
        }
        
        if (request.getTemplateName() != null && !request.getTemplateName().trim().isEmpty()) {
            KpiTemplateEntity template = assignment.getTemplate();
            if (template != null) {
                String oldName = template.getName();
                template.setName(request.getTemplateName());
                templateService.save(template);
                
                auditLogService.logSuccess(currentUser, "KPI_TEMPLATE", "UPDATE_NAME",
                    String.format("Updated template name from '%s' to '%s' for template ID: %d",
                        oldName, request.getTemplateName(), template.getId()));
            }
        }
        
        if (request.getIsActive() != null) {
            assignment.setIsActive(request.getIsActive());
            assignment.setUpdatedAt(LocalDateTime.now());
            kpiAssignmentRepository.save(assignment);
            
            auditLogService.logSuccess(currentUser, "KPI_ASSIGNMENT", 
                request.getIsActive() ? "ACTIVATE" : "DEACTIVATE",
                String.format("Assignment ID: %d, Template: %s, New Status: %s",
                    assignment.getId(), assignment.getTemplate().getName(), request.getIsActive()));
        }
        
        if (request.getCustomDetails() != null && !request.getCustomDetails().isEmpty()) {
            customDetailService.deleteByAssignmentId(request.getAssignmentId());
            
            List<KpiCustomDetailEntity> customDetails = new ArrayList<>();
            for (KpiAssignmentEditRequestDTO.CustomKpiDetailDTO dto : request.getCustomDetails()) {
                KpiCustomDetailEntity customDetail = new KpiCustomDetailEntity();
                customDetail.setAssignment(assignment);
                customDetail.setKpiName(dto.getKpiName());
                customDetail.setCategory(dto.getCategoryName());
                customDetail.setTargetValue(dto.getTargetValue());
                customDetail.setUnit(dto.getUnitName());
                customDetail.setWeightPercent(dto.getWeightPercent());
                customDetail.setSortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0);
                customDetails.add(customDetail);
            }
            
            customDetailService.saveAll(customDetails);
            
            auditLogService.logSuccess(currentUser, "KPI_ASSIGNMENT", "EDIT_CUSTOM_DETAILS",
                String.format("Updated custom details for assignment ID: %d, Count: %d",
                    assignment.getId(), customDetails.size()));
            
            List<KpiResultEntity> results = resultService.getAllByAssignmentId(request.getAssignmentId());
            for (KpiResultEntity result : results) {
                resultDetailService.deleteByResultId(result.getId());
                List<KpiResultDetailEntity> newDetails = createResultDetailsFromCustomDetails(result, customDetails);
                resultDetailService.saveAll(newDetails);
                
                BigDecimal newTotalScore = resultDetailService.recalculateTotalScore(newDetails);
                result.setTotalScore(newTotalScore);
                result.updateRatingFromScore();
                result.setUpdatedAt(LocalDateTime.now());
                resultService.save(result);
            }
        }
        
        return KpiAssignmentEditResponseDTO.builder()
                .success(true)
                .message("Assignment updated successfully")
                .assignmentId(assignment.getId())
                .isActive(assignment.getIsActive())
                .customDetailsCount(request.getCustomDetails() != null ? request.getCustomDetails().size() : 0)
                .build();
    }
    
//    @Transactional(readOnly = true)
//    public KpiAssignmentEditRequestDTO getAssignmentForEdit(Long assignmentId) {
//        KpiAssignmentEntity assignment = getAssignmentByIdWithDetails(assignmentId);
//        
//        if (assignment == null) {
//            throw new RuntimeException("Assignment not found with id: " + assignmentId);
//        }
//        
//        KpiAssignmentEditRequestDTO result = new KpiAssignmentEditRequestDTO();
//        result.setAssignmentId(assignment.getId());
//        result.setIsActive(assignment.getIsActive() != null ? assignment.getIsActive() : true);
//        
//        if (assignment.getTemplate() != null) {
//            result.setTemplateId(assignment.getTemplate().getId());
//            result.setTemplateName(assignment.getTemplate().getName());
//        }
//        
//        List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignmentId);
//        if (!customDetails.isEmpty()) {
//            List<KpiAssignmentEditRequestDTO.CustomKpiDetailDTO> detailDTOs = customDetails.stream()
//                    .map(this::convertToCustomKpiDetailDTO)
//                    .collect(Collectors.toList());
//            result.setCustomDetails(detailDTOs);
//        } else {
//            KpiTemplateEntity template = assignment.getTemplate();
//            if (template != null && template.getKpiDetails() != null) {
//                List<KpiAssignmentEditRequestDTO.CustomKpiDetailDTO> detailDTOs = template.getKpiDetails().stream()
//                        .map(this::convertToCustomKpiDetailDTOFromTemplate)
//                        .collect(Collectors.toList());
//                result.setCustomDetails(detailDTOs);
//            }
//        }
//        
//        return result;
//    }
    @Transactional(readOnly = true)
    public KpiAssignmentEditRequestDTO getAssignmentForEdit(Long assignmentId) {
        KpiAssignmentEntity assignment = getAssignmentByIdWithDetails(assignmentId);
        
        if (assignment == null) {
            throw new RuntimeException("Assignment not found with id: " + assignmentId);
        }
        
        // ✅ Check if assignment has any results
        boolean hasResult = kpiResultRepository.existsByAssignmentId(assignmentId);
        
        KpiAssignmentEditRequestDTO result = new KpiAssignmentEditRequestDTO();
        result.setAssignmentId(assignment.getId());
        result.setIsActive(assignment.getIsActive() != null ? assignment.getIsActive() : true);
        result.setHasResult(hasResult);
        result.setCanEdit(!hasResult);
        
        if (assignment.getTemplate() != null) {
            result.setTemplateId(assignment.getTemplate().getId());
            result.setTemplateName(assignment.getTemplate().getName());
        }
        
        List<KpiCustomDetailEntity> customDetails = customDetailService.getByAssignmentId(assignmentId);
        
        if (!customDetails.isEmpty()) {
            List<KpiAssignmentEditRequestDTO.CustomKpiDetailDTO> detailDTOs = customDetails.stream()
                    .map(detail -> {
                        // ✅ Use ModelMapper
                        KpiAssignmentEditRequestDTO.CustomKpiDetailDTO dto = modelMapper.map(detail, KpiAssignmentEditRequestDTO.CustomKpiDetailDTO.class);
                        dto.setReadOnly(hasResult);
                        return dto;
                    })
                    .collect(Collectors.toList());
            result.setCustomDetails(detailDTOs);
        } else {
            KpiTemplateEntity template = assignment.getTemplate();
            if (template != null && template.getKpiDetails() != null) {
                List<KpiAssignmentEditRequestDTO.CustomKpiDetailDTO> detailDTOs = template.getKpiDetails().stream()
                        .map(detail -> {
                            // ✅ Use ModelMapper
                            KpiAssignmentEditRequestDTO.CustomKpiDetailDTO dto = modelMapper.map(detail, KpiAssignmentEditRequestDTO.CustomKpiDetailDTO.class);
                            dto.setReadOnly(hasResult);
                            return dto;
                        })
                        .collect(Collectors.toList());
                result.setCustomDetails(detailDTOs);
            }
        }
        
        return result;
    }
    
    
    //AMMA
    public KpiAssignmentEntity getActiveAssignmentForEmployee(UserEntity employee) {
        log.info("Finding active assignment for employee: {}", employee.getStaffName());
        
        // 1. Check INDIVIDUAL assignment with ALL details fetched
        Optional<KpiAssignmentEntity> individualActive = kpiAssignmentRepository
            .findActiveByEmployeeIdWithDetails(employee.getId());
        
        if (individualActive.isPresent()) {
            log.info("Found INDIVIDUAL active assignment for employee: {}", employee.getStaffName());
            return individualActive.get();
        }
        
        // 2. Check POSITION assignment
        if (employee.getPosition() != null) {
            Optional<KpiAssignmentEntity> positionActive = kpiAssignmentRepository
                .findActiveByPositionIdWithDetails(employee.getPosition().getId());
            if (positionActive.isPresent()) {
                log.info("Found POSITION active assignment for employee: {}", employee.getStaffName());
                return positionActive.get();
            }
        }
        
        // 3. Check DEPARTMENT assignment
        if (employee.getDepartment() != null) {
            Optional<KpiAssignmentEntity> departmentActive = kpiAssignmentRepository
                .findActiveByDepartmentIdWithDetails(employee.getDepartment().getId());
            if (departmentActive.isPresent()) {
                log.info("Found DEPARTMENT active assignment for employee: {}", employee.getStaffName());
                return departmentActive.get();
            }
        }
        
        log.warn("No active assignment found for employee: {}", employee.getStaffName());
        return null;
    }
    
    // ==================== ✅ GET ACTIVE ASSIGNMENT FOR DEPARTMENT (Single result) ====================
    
    public KpiAssignmentEntity getActiveAssignmentForDepartment(Long departmentId, Long cycleId) {
        log.info("Finding active assignment for department ID: {}, cycleId: {}", departmentId, cycleId);
        
        if (cycleId == null) {
            log.warn("cycleId is null, cannot check template-cycle association");
            return null;
        }
        
        List<KpiAssignmentEntity> departmentAssignments = getAllByDepartmentId(departmentId);
        
        for (KpiAssignmentEntity assignment : departmentAssignments) {
            if (assignment.getIsActive() == null || !assignment.getIsActive()) {
                continue;
            }
            
            KpiTemplateEntity template = assignment.getTemplate();
            if (template == null) {
                continue;
            }
            
            if (template.getStatus() != TemplateStatus.ACTIVE) {
                log.debug("Template {} is not ACTIVE (status: {})", template.getName(), template.getStatus());
                continue;
            }
            
            if (isTemplateActiveInCycle(template, cycleId)) {
                log.info("Found active assignment for department ID: {}, template: {}", 
                         departmentId, template.getName());
                return assignment;
            }
        }
        
        log.warn("No active assignment found for department ID: {} in cycle: {}", departmentId, cycleId);
        return null;
    }
    
    // ==================== ✅ GET ACTIVE ASSIGNMENT FOR POSITION (Single result) ====================
    
    public KpiAssignmentEntity getActiveAssignmentForPosition(Long positionId, Long cycleId) {
        log.info("Finding active assignment for position ID: {}, cycleId: {}", positionId, cycleId);
        
        if (cycleId == null) {
            log.warn("cycleId is null, cannot check template-cycle association");
            return null;
        }
        
        List<KpiAssignmentEntity> positionAssignments = getAllByPositionId(positionId);
        
        for (KpiAssignmentEntity assignment : positionAssignments) {
            if (assignment.getIsActive() == null || !assignment.getIsActive()) {
                continue;
            }
            
            KpiTemplateEntity template = assignment.getTemplate();
            if (template == null) {
                continue;
            }
            
            if (template.getStatus() != TemplateStatus.ACTIVE) {
                log.debug("Template {} is not ACTIVE (status: {})", template.getName(), template.getStatus());
                continue;
            }
            
            if (isTemplateActiveInCycle(template, cycleId)) {
                log.info("Found active assignment for position ID: {}, template: {}", 
                         positionId, template.getName());
                return assignment;
            }
        }
        
        log.warn("No active assignment found for position ID: {} in cycle: {}", positionId, cycleId);
        return null;
    }
    
    // ==================== ✅ FOR DEPARTMENT VIEW ONLY ====================
    // This method should ONLY be called when viewing by departmentId
    
    public KpiAssignmentEntity getActiveAssignmentForDepartmentInCycle(Long departmentId, Long cycleId) {
        log.info("Finding active assignment for department: {} in cycle: {}", departmentId, cycleId);
        
        if (cycleId == null) {
            log.warn("cycleId is null, cannot check template-cycle association");
            return null;
        }
        
        List<KpiAssignmentEntity> departmentAssignments = getAllByDepartmentId(departmentId);
        
        for (KpiAssignmentEntity assignment : departmentAssignments) {
            if (assignment.getIsActive() == null || !assignment.getIsActive()) {
                continue;
            }
            
            KpiTemplateEntity template = assignment.getTemplate();
            if (template == null) {
                continue;
            }
            
            if (template.getStatus() != TemplateStatus.ACTIVE) {
                continue;
            }
            
            if (isTemplateActiveInCycle(template, cycleId)) {
                log.info("Found active DEPARTMENT assignment for department: {}, template: {}", 
                         departmentId, template.getName());
                return assignment;
            }
        }
        
        log.warn("No active department assignment found for department: {} in cycle: {}", departmentId, cycleId);
        return null;
    }
    
    // ==================== ✅ FOR POSITION VIEW ONLY ====================
    
    public KpiAssignmentEntity getActiveAssignmentForPositionInCycle(Long positionId, Long cycleId) {
        log.info("Finding active assignment for position: {} in cycle: {}", positionId, cycleId);
        
        if (cycleId == null) {
            log.warn("cycleId is null, cannot check template-cycle association");
            return null;
        }
        
        List<KpiAssignmentEntity> positionAssignments = getAllByPositionId(positionId);
        
        for (KpiAssignmentEntity assignment : positionAssignments) {
            if (assignment.getIsActive() == null || !assignment.getIsActive()) {
                continue;
            }
            
            KpiTemplateEntity template = assignment.getTemplate();
            if (template == null) {
                continue;
            }
            
            if (template.getStatus() != TemplateStatus.ACTIVE) {
                continue;
            }
            
            if (isTemplateActiveInCycle(template, cycleId)) {
                log.info("Found active POSITION assignment for position: {}, template: {}", 
                         positionId, template.getName());
                return assignment;
            }
        }
        
        log.warn("No active position assignment found for position: {} in cycle: {}", positionId, cycleId);
        return null;
    }
    
    // ==================== ✅ FOR ADMIN/DEBUG - Returns ALL assignments ====================
    // Use this ONLY for admin debugging, NOT for employee view!
    
    public List<KpiAssignmentEntity> getAllActiveAssignmentsForEmployee(UserEntity employee, Long cycleId) {
        List<KpiAssignmentEntity> allAssignments = new ArrayList<>();
        
        // Individual
        Optional<KpiAssignmentEntity> individual = kpiAssignmentRepository
            .findActiveByEmployeeIdAndCycleId(employee.getId(), cycleId);
        individual.ifPresent(allAssignments::add);
        
        // Position
        if (employee.getPosition() != null) {
            Optional<KpiAssignmentEntity> position = kpiAssignmentRepository
                .findActiveByPositionIdAndCycleId(employee.getPosition().getId(), cycleId);
            position.ifPresent(allAssignments::add);
        }
        
        // Department (for admin view only - NOT for employee KPI page!)
        if (employee.getDepartment() != null) {
            Optional<KpiAssignmentEntity> department = kpiAssignmentRepository
                .findActiveByDepartmentIdAndCycleId(employee.getDepartment().getId(), cycleId);
            department.ifPresent(allAssignments::add);
        }
        
        log.info("Found {} active assignments for employee: {} in cycle: {}", 
                 allAssignments.size(), employee.getStaffName(), cycleId);
        return allAssignments;
    }
    
    // ==================== ✅ NEW: FOR INDIVIDUAL EMPLOYEE VIEW (Individual + Position ONLY, NO Department) ====================
    
//    public KpiAssignmentEntity getActiveAssignmentForEmployeeInCycle(UserEntity employee, Long cycleId) {
//        log.info("Finding active assignment for employee: {} in cycle: {}", employee.getStaffName(), cycleId);
//        
//        // 1. Check INDIVIDUAL assignment (highest priority)
//        Optional<KpiAssignmentEntity> individual = kpiAssignmentRepository
//            .findActiveByEmployeeIdAndCycleId(employee.getId(), cycleId);
//        
//        if (individual.isPresent()) {
//            log.info("Using INDIVIDUAL assignment for employee: {}", employee.getStaffName());
//            return individual.get();
//        }
//        
//        // 2. Check POSITION assignment (only if no Individual exists)
//        if (employee.getPosition() != null) {
//            Optional<KpiAssignmentEntity> position = kpiAssignmentRepository
//                .findActiveByPositionIdAndCycleId(employee.getPosition().getId(), cycleId);
//            if (position.isPresent()) {
//                log.info("Using POSITION assignment for employee: {}", employee.getStaffName());
//                return position.get();
//            }
//        }
//        
//        // ❌ NO DEPARTMENT CHECK HERE - Department templates are NOT for individual employees
//        
//        log.warn("No active Individual or Position assignment found for employee: {} in cycle: {}", 
//                 employee.getStaffName(), cycleId);
//        return null;
//    }
    /**
     * Get active assignment for employee in cycle with priority:
     * 1. INDIVIDUAL (highest priority) - Check for custom details
     * 2. POSITION (fallback) - Check for custom details
     */
//    private KpiAssignmentEntity getActiveAssignmentForEmployeeInCycle(UserEntity employee, Long cycleId) {
//        Long employeeId = employee.getId();
//        
//        // Priority 1: Check INDIVIDUAL assignment
//        Optional<KpiAssignmentEntity> individualAssign = kpiAssignmentRepository
//                .findActiveByEmployeeIdAndCycleId(employeeId, cycleId);
//        
//        if (individualAssign.isPresent()) {
//            KpiAssignmentEntity assignment = individualAssign.get();
//            log.info("Using INDIVIDUAL assignment (ID: {}) for employee: {}", 
//                     assignment.getId(), employee.getStaffName());
//            
//            // Check for custom details
//            boolean hasCustom = customDetailRepository.existsByAssignmentId(assignment.getId());
//            assignment.setHasCustomDetails(hasCustom);
//            if (hasCustom) {
//                int count = customDetailRepository.countByAssignmentId(assignment.getId());
//                assignment.setCustomKpiCount(count);
//            }
//            return assignment;
//        }
//        
//        // Priority 2: Check POSITION assignment
//        if (employee.getPosition() != null) {
//            Optional<KpiAssignmentEntity> positionAssign = kpiAssignmentRepository
//                    .findActiveByPositionIdAndCycleId(employee.getPosition().getId(), cycleId);
//            
//            if (positionAssign.isPresent()) {
//                KpiAssignmentEntity assignment = positionAssign.get();
//                log.info("Using POSITION assignment (ID: {}) for employee: {}", 
//                         assignment.getId(), employee.getStaffName());
//                
//                // Check for custom details
//                boolean hasCustom = customDetailRepository.existsByAssignmentId(assignment.getId());
//                assignment.setHasCustomDetails(hasCustom);
//                if (hasCustom) {
//                    int count = customDetailRepository.countByAssignmentId(assignment.getId());
//                    assignment.setCustomKpiCount(count);
//                }
//                return assignment;
//            }
//        }
//        
//        log.warn("No active assignment found for employee: {} in cycle: {}", employee.getStaffName(), cycleId);
//        return null;
//    }
    
    // ==================== ASSIGN PAGE - ACTIVATE/DEACTIVATE ====================
    @Transactional
    public void activateAssignment(Long assignmentId, UserEntity currentUser) {
        log.info("Activating assignment: {}", assignmentId);
        
        KpiAssignmentEntity assignment = getAssignmentById(assignmentId);
        if (assignment == null) {
            throw new RuntimeException("Assignment not found");
        }
        
        if (assignment.getIsActive() != null && assignment.getIsActive()) {
            throw new RuntimeException("Assignment is already active");
        }
        
        if (assignment.getTemplate() != null && assignment.getTemplate().getStatus() != TemplateStatus.ACTIVE) {
            throw new RuntimeException("Template is not active");
        }
        
        // Check for existing active assignment
        boolean hasExistingActive = false;
        String existingTemplateName = "";
        
        switch (assignment.getAssignmentType()) {
            case POSITION:
                if (assignment.getPosition() != null) {
                    List<KpiAssignmentEntity> existingActives = kpiAssignmentRepository
                        .findByPositionIdAndIsActiveTrue(assignment.getPosition().getId());
                    for (KpiAssignmentEntity existing : existingActives) {
                        if (!existing.getId().equals(assignmentId)) {
                            hasExistingActive = true;
                            existingTemplateName = existing.getTemplate() != null ? 
                                existing.getTemplate().getName() : "Unknown";
                            break;
                        }
                    }
                }
                break;
            case DEPARTMENT:
                if (assignment.getDepartment() != null) {
                    List<KpiAssignmentEntity> existingActives = kpiAssignmentRepository
                        .findByDepartmentIdAndIsActiveTrue(assignment.getDepartment().getId());
                    for (KpiAssignmentEntity existing : existingActives) {
                        if (!existing.getId().equals(assignmentId)) {
                            hasExistingActive = true;
                            existingTemplateName = existing.getTemplate() != null ? 
                                existing.getTemplate().getName() : "Unknown";
                            break;
                        }
                    }
                }
                break;
            case INDIVIDUAL:
                if (assignment.getEmployee() != null) {
                    List<KpiAssignmentEntity> existingActives = kpiAssignmentRepository
                        .findByEmployeeIdAndIsActiveTrue(assignment.getEmployee().getId());
                    for (KpiAssignmentEntity existing : existingActives) {
                        if (!existing.getId().equals(assignmentId)) {
                            hasExistingActive = true;
                            existingTemplateName = existing.getTemplate() != null ? 
                                existing.getTemplate().getName() : "Unknown";
                            break;
                        }
                    }
                }
                break;
        }
        
        if (hasExistingActive) {
            String entityName = "";
            switch (assignment.getAssignmentType()) {
                case POSITION: 
                    entityName = assignment.getPositionName(); 
                    break;
                case DEPARTMENT: 
                    entityName = assignment.getDepartmentName(); 
                    break;
                case INDIVIDUAL: 
                    entityName = assignment.getEmployeeName(); 
                    break;
            }
            throw new RuntimeException(String.format(
                "%s '%s' already has active assignment with template '%s'",
                assignment.getAssignmentType(), entityName, existingTemplateName
            ));
        }
        
        // Activate
        assignment.setIsActive(true);
        assignment.setUpdatedAt(LocalDateTime.now());
        kpiAssignmentRepository.save(assignment);
        
        auditLogService.logSuccess(currentUser, "KPI_ASSIGNMENT", "ACTIVATE",
            "Activated assignment for: " + assignment.getTemplate().getName());
    }
    
    @Transactional
    public void deactivateAssignment(Long assignmentId, String reason, UserEntity currentUser) {
        log.info("Deactivating assignment: {}, reason: {}", assignmentId, reason);
        
        KpiAssignmentEntity assignment = getAssignmentById(assignmentId);
        if (assignment == null) {
            throw new RuntimeException("Assignment not found with id: " + assignmentId);
        }
        
        assignment.setIsActive(false);
        assignment.setUpdatedAt(LocalDateTime.now());
        kpiAssignmentRepository.save(assignment);
        
        auditLogService.logSuccess(currentUser, "KPI_ASSIGNMENT", "DEACTIVATE",
            "Deactivated assignment for template: " + assignment.getTemplate().getName() + 
            ". Reason: " + (reason != null ? reason : "No reason provided"));
    }
    
    // ==================== HELPER METHODS ====================
    
    private UserEntity getCurrentUser() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof org.springframework.security.core.userdetails.UserDetails) {
            String email = auth.getName();
            return userRepository.findByEmail(email).orElse(null);
        }
        return null;
    }
    
    private boolean hasCustomDetails(Long assignmentId) {
        return customDetailService.existsByAssignmentId(assignmentId);
    }
    
    private int countCustomDetails(Long assignmentId) {
        return customDetailService.countByAssignmentId(assignmentId);
    }
    
    private List<CycleOptionDTO> getAllCycleOptions() {
        return appraisalCycleRepository.findAllCycleOptions();
    }
    
    
    
    private KpiAssignmentResponseDTO buildAssignmentResponseDTO(KpiAssignmentEntity assignment) {
        if (assignment == null || assignment.getTemplate() == null) {
            return null;
        }
        
        Long cycleId = null;
        String cycleName = null;
        
        List<CycleTemplateAssignmentEntity> cycleAssignments = cycleTemplateAssignmentRepository
            .findByTemplateId(assignment.getTemplate().getId());
        
        Optional<CycleTemplateAssignmentEntity> activeAssignment = cycleAssignments.stream()
            .filter(cta -> cta.getIsActive() != null && cta.getIsActive())
            .findFirst();
        
        if (activeAssignment.isPresent()) {
            AppraisalCycleEntity cycle = activeAssignment.get().getCycle();
            if (cycle != null) {
                cycleId = cycle.getId();
                cycleName = cycle.getName();
            }
        }
        
        boolean hasCustom = hasCustomDetails(assignment.getId());
        int customCount = hasCustom ? countCustomDetails(assignment.getId()) : 0;
        
        String createdByName = null;
        if (assignment.getCreatedBy() != null) {
            createdByName = assignment.getCreatedBy().getStaffName();
            if (createdByName != null) {
                createdByName = createdByName.replaceAll("^\\d+-\\s*", "");
            }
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
                .isActive(assignment.getIsActive() != null ? assignment.getIsActive() : true)
                .cycleId(cycleId)
                .cycleName(cycleName)
                .hasCustomDetails(hasCustom)
                .customKpiCount(customCount)
                .createdByName(createdByName)
                .build();
    }
    
    
    
    private List<KpiResultDetailEntity> createResultDetailsFromCustomDetails(
            KpiResultEntity result, List<KpiCustomDetailEntity> customDetails) {
        
        List<KpiResultDetailEntity> details = new ArrayList<>();
        
        for (KpiCustomDetailEntity customDetail : customDetails) {
            KpiResultDetailEntity detail = new KpiResultDetailEntity();
            detail.setResult(result);
            detail.setCustomDetail(customDetail);
            detail.setActualValue(BigDecimal.ZERO);
            detail.setScorePercent(BigDecimal.ZERO);
            detail.setWeightedScore(BigDecimal.ZERO);
            details.add(detail);
        }
        
        log.info("Created {} KPI result details from custom details", details.size());
        return details;
    }
    
    // ==================== HELPER ====================
    
    private boolean isTemplateActiveInCycle(KpiTemplateEntity template, Long cycleId) {
        List<CycleTemplateAssignmentEntity> cycleAssignments = cycleTemplateAssignmentRepository
            .findByTemplateId(template.getId());
        
        return cycleAssignments.stream()
            .anyMatch(cta -> cta.getCycle().getId().equals(cycleId) && 
                            cta.getIsActive() != null && 
                            cta.getIsActive());
    }
    
    // ==================== FOR MEASUREMENT ====================
    
    public KpiAssignmentEntity getAssignmentForNextMeasurement(UserEntity employee, Long cycleId) {
        List<KpiAssignmentEntity> availableAssignments = new ArrayList<>();
        
        // 1. Individual assignment
        Optional<KpiAssignmentEntity> individual = kpiAssignmentRepository
            .findActiveByEmployeeIdAndCycleId(employee.getId(), cycleId);
        individual.ifPresent(availableAssignments::add);
        
        // 2. Position assignment
        if (employee.getPosition() != null) {
            Optional<KpiAssignmentEntity> position = kpiAssignmentRepository
                .findActiveByPositionIdAndCycleId(employee.getPosition().getId(), cycleId);
            position.ifPresent(availableAssignments::add);
        }
        
        // 3. Department assignment
        if (employee.getDepartment() != null) {
            Optional<KpiAssignmentEntity> department = kpiAssignmentRepository
                .findActiveByDepartmentIdAndCycleId(employee.getDepartment().getId(), cycleId);
            department.ifPresent(availableAssignments::add);
        }
        
        // Get used assignment IDs from existing results
        List<KpiResultEntity> existingResults = resultService.getAllByEmployeeAndCycleOrdered(employee.getId(), cycleId);
        Set<Long> usedAssignmentIds = existingResults.stream()
            .map(r -> r.getAssignment().getId())
            .collect(Collectors.toSet());
        
        // Find next unused assignment (in priority order)
        for (KpiAssignmentEntity assignment : availableAssignments) {
            if (!usedAssignmentIds.contains(assignment.getId())) {
                log.info("Next measurement will use assignment: {} (type: {})", 
                         assignment.getTemplate().getName(), assignment.getAssignmentType());
                return assignment;
            }
        }
        
        return null;
    }
}