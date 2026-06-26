
package com.spring.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring.dto.AppraisalFormTemplateDto;
import com.spring.dto.AppraisalResponseDTO;
import com.spring.dto.AppraisalResponseDetailDTO;
import com.spring.dto.HRReviewRequestDTO;
import com.spring.dto.RatingScaleDTO;
import com.spring.dto.SaveAppraisalRequestDTO;
import com.spring.model.AppraisalAssignmentEntity;
import com.spring.model.AppraisalCycleEntity;
import com.spring.model.AppraisalFormTemplateEntity;
import com.spring.model.AppraisalResponseDetailEntity;
import com.spring.model.AppraisalResponseEntity;
import com.spring.model.AppraisalTemplateDetailEntity;
import com.spring.model.AuditLogEntity;
import com.spring.model.FormulaConfigEntity;
import com.spring.model.RatingScaleEntity;
import com.spring.model.SignatureEntity;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalAssignmentRepository;
import com.spring.repository.AppraisalFormTemplateRepository;
import com.spring.repository.AppraisalResponseDetailRepository;
import com.spring.repository.AppraisalResponseRepository;
import com.spring.repository.AppraisalTemplateDetailRepository;
import com.spring.repository.AuditLogRepository;
import com.spring.repository.FormulaConfigRepository;
import com.spring.repository.SignatureRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class AppraisalResponseService {

    private final AppraisalResponseRepository responseRepository;
    private final AppraisalResponseDetailRepository detailRepository;
    private final AppraisalAssignmentRepository assignmentRepository;
    private final AppraisalTemplateDetailRepository templateDetailRepository;
    private final AppraisalFormTemplateRepository formTemplateRepository;
    private final AuditLogRepository auditLogRepository;
    private final SignatureRepository signatureRepository;
    private final UserRepository userRepository;
    private final FormulaService formulaService;
    private final ObjectMapper objectMapper;
    private final ModelMapper modelMapper;
    private final FinalPerformanceRatingService finalPerformanceRatingService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;  // ✅ Added for audit logging
    private final FormulaConfigRepository formulaConfigRepository;

 // ==================== SAVE DRAFT ====================

    @Transactional
    public AppraisalResponseDTO saveDraft(SaveAppraisalRequestDTO request) {
        AppraisalResponseEntity existing = responseRepository
                .findByAssignmentIdAndEmployeeId(request.getAssignmentId(), request.getEmployeeId())
                .orElse(null);
        
        if (existing != null && "LOCKED".equals(existing.getStatus())) {
            throw new RuntimeException("This appraisal has been locked. You cannot edit it.");
        }
        
        return saveOrUpdate(request, "DRAFT");
    }

    @Transactional
    public AppraisalResponseDTO submit(SaveAppraisalRequestDTO request) {
        AppraisalResponseEntity existing = responseRepository
                .findByAssignmentIdAndEmployeeId(request.getAssignmentId(), request.getEmployeeId())
                .orElse(null);
        
        if (existing != null && "LOCKED".equals(existing.getStatus())) {
            throw new RuntimeException("This appraisal has been locked. You cannot submit it again.");
        }
        
        AppraisalResponseDTO response = saveOrUpdate(request, "SUBMITTED");
        
        // ✅ Auto-lock after submit
        AppraisalResponseEntity entity = responseRepository.findById(response.getId()).orElseThrow();
        lockResponse(entity, "Auto-locked after submission");
        
        response.setStatus("LOCKED");
        response.setLockedAt(entity.getLockedAt());
        
        // ✅ Calculate Final Performance Rating
        try {
            finalPerformanceRatingService.calculateAndSaveFinalRating(
                    request.getEmployeeId(), 
                    request.getAppraisalCycleId());
            log.info("📊 Final performance rating calculated for employee: {}", request.getEmployeeId());
        } catch (Exception e) {
            log.warn("Failed to calculate final rating: {}", e.getMessage());
        }
        
        // ✅✅✅ Send WebSocket Notification to Employee
        try {
            sendAppraisalLockedNotification(entity);
        } catch (Exception e) {
            log.warn("Failed to send appraisal locked notification: {}", e.getMessage());
        }
        
        return response;
    }

    // ✅✅✅ NEW METHOD: Send notification to employee when appraisal is locked
    private void sendAppraisalLockedNotification(AppraisalResponseEntity response) {
        try {
            UserEntity employee = response.getEmployee();
            UserEntity manager = response.getManager();
            AppraisalCycleEntity cycle = response.getAppraisalCycle();
            
            Map<String, Object> metadata = new HashMap<>();
            metadata.put("type", "APPRAISAL_LOCKED");
            metadata.put("cycleId", cycle.getId());
            metadata.put("cycleName", cycle.getName());
            metadata.put("employeeId", employee.getId());
            metadata.put("employeeName", employee.getStaffName());
            metadata.put("managerId", manager.getId());
            metadata.put("managerName", manager.getStaffName());
            metadata.put("responseId", response.getId());
            metadata.put("scorePercentage", response.getScorePercentage() != null ? 
                    response.getScorePercentage().doubleValue() : null);
            metadata.put("performanceLevel", response.getScorePercentage() != null ? 
                    determinePerformanceLevel(response.getScorePercentage(), "APPRAISAL") : null);
            metadata.put("redirectUrl", "/appraisal-results/" + response.getId());
            
            String notificationContent = String.format(
                "Your appraisal for cycle '%s' has been completed by %s. " +
                "Your performance level: %s (%.1f%%). Click to view your result.",
                cycle.getName(),
                manager.getStaffName(),
                determinePerformanceLevel(response.getScorePercentage(), "APPRAISAL"),
                response.getScorePercentage() != null ? response.getScorePercentage() : 0
            );
            
            notificationService.createNotification(
                employee,
                "📊 Appraisal Result Ready: " + cycle.getName(),
                notificationContent,
                "APPRAISAL_LOCKED",
                metadata,
                true  // isCritical = true (important notification)
            );
            
            log.info("📱 Appraisal locked notification sent to employee: {} ({}), score: {}%",
                    employee.getStaffName(), employee.getEmail(), 
                    response.getScorePercentage());
            
        } catch (Exception e) {
            log.error("❌ Failed to send appraisal locked notification: {}", e.getMessage());
        }
    }

    // ✅ Helper method to determine performance level
    private String determinePerformanceLevel(BigDecimal score, String type) {
        if (score == null) return "Not Rated";
        double s = score.doubleValue();
        if (s >= 86) return "Outstanding";
        if (s >= 71) return "Good";
        if (s >= 60) return "Meet Requirement";
        if (s >= 40) return "Needs Improvement";
        return "Unsatisfactory";
    }

    @Transactional
    protected AppraisalResponseDTO saveOrUpdate(SaveAppraisalRequestDTO request, String status) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        AppraisalAssignmentEntity assignment = assignmentRepository.findById(request.getAssignmentId())
                .orElseThrow(() -> new RuntimeException("Assignment not found"));

        UserEntity employee = userRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        AppraisalResponseEntity response = responseRepository
                .findByAssignmentIdAndEmployeeId(assignment.getId(), employee.getId())
                .orElse(new AppraisalResponseEntity());

        boolean isNew = response.getId() == null;
        String oldStatus = response.getStatus();

        response.setAssignment(assignment);
        response.setEmployee(employee);
        response.setManager(currentUser);
        response.setAppraisalCycle(assignment.getCycle());
        response.setTemplateVersion(assignment.getTemplateVersion());
        response.setComments(request.getAppraiserComment());
        response.setStatus(status);

        if ("SUBMITTED".equals(status)) {
            response.setSubmittedAt(LocalDateTime.now());
        }

        response = responseRepository.save(response);

        // Delete old details if updating
        if (!isNew) {
            detailRepository.deleteByResponseId(response.getId());
            log.info("🗑️ Deleted old details for response ID: {}", response.getId());
        }

        // Get form template
        AppraisalFormTemplateEntity formTemplate = assignment.getTemplate();
        if (formTemplate == null && request.getTemplateId() != null) {
            formTemplate = formTemplateRepository.findById(request.getTemplateId())
                    .orElseThrow(() -> new RuntimeException("Form template not found"));
        }

        // ==================== PARSE SECTIONS DIRECTLY FROM JSON ====================
        List<Map<String, Object>> allCriteria = new ArrayList<>();
        
        try {
            Map<String, Object> sectionsMap = objectMapper.readValue(formTemplate.getSections(),
                    new TypeReference<Map<String, Object>>() {});
            
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> sectionsList = (List<Map<String, Object>>) sectionsMap.get("sections");
            
            if (sectionsList != null) {
                for (Map<String, Object> section : sectionsList) {
                    @SuppressWarnings("unchecked")
                    List<Map<String, Object>> criteriaList = (List<Map<String, Object>>) section.get("criteria");
                    if (criteriaList != null) {
                        for (Map<String, Object> criteria : criteriaList) {
                            allCriteria.add(criteria);
                        }
                    }
                }
            }
            log.info("🔍 Total criteria found from JSON: {}", allCriteria.size());
        } catch (Exception e) {
            log.error("❌ Failed to parse sections JSON: {}", e.getMessage(), e);
        }

        // ==================== SAVE RATINGS ====================
        List<AppraisalResponseDetailEntity> details = new ArrayList<>();
        BigDecimal totalPoints = BigDecimal.ZERO;
        BigDecimal maxPoints = BigDecimal.ZERO;
        int maxRating = getMaxRatingFromScale(formTemplate.getRatingScale());

        if (request.getRatings() != null && !request.getRatings().isEmpty()) {
            log.info("🔍📦 Ratings received from frontend: {}", request.getRatings());
            
            if (allCriteria.isEmpty()) {
                log.error("❌ CRITICAL: allCriteria is empty! Cannot save ratings. Sections JSON: {}", formTemplate.getSections());
            } else {
                // Loop through all criteria by index
                for (int i = 0; i < allCriteria.size(); i++) {
                    Map<String, Object> criteria = allCriteria.get(i);
                    String criteriaName = (String) criteria.get("criteriaName");
                    
                    // Get rating by index string (what frontend sends)
                    String indexKey = String.valueOf(i);
                    Integer ratingValue = request.getRatings().get(indexKey);
                    
                    if (ratingValue != null && ratingValue > 0) {
                        AppraisalResponseDetailEntity detail = new AppraisalResponseDetailEntity();
                        detail.setResponse(response);
                        detail.setRatingValue(ratingValue);
                        
                        // Try to find templateDetail by criteria name
                        List<AppraisalTemplateDetailEntity> templateDetails = 
                                templateDetailRepository.findByTemplateIdAndCriteriaName(
                                        formTemplate.getId(), criteriaName);
                        if (!templateDetails.isEmpty()) {
                            detail.setTemplateDetail(templateDetails.get(0));
                        }
                        
                        details.add(detail);
                        totalPoints = totalPoints.add(BigDecimal.valueOf(ratingValue));
                        maxPoints = maxPoints.add(BigDecimal.valueOf(maxRating));
                        
                        log.info("✅ Added rating: index={}, criteria='{}', value={}", 
                                i, criteriaName, ratingValue);
                    } else {
                        log.debug("⏭️ No rating for index {}: criteria='{}'", i, criteriaName);
                    }
                }
            }
            
            if (!details.isEmpty()) {
                detailRepository.saveAll(details);
                log.info("✅✅✅ Successfully saved {} rating details for response ID: {}", details.size(), response.getId());
            } else {
                log.error("❌❌❌ NO details to save! allCriteria.size={}, ratings keys={}", 
                        allCriteria.size(), request.getRatings().keySet());
            }
        } else {
            log.warn("⚠️ No ratings in request for response ID: {}", response.getId());
        }

        // ==================== CALCULATE SCORE ====================
//        if (maxPoints.compareTo(BigDecimal.ZERO) > 0) {
//            BigDecimal scorePercentage = totalPoints
//                    .divide(maxPoints, 4, RoundingMode.HALF_UP)
//                    .multiply(BigDecimal.valueOf(100));
//            response.setTotalPoints(totalPoints);
//            response.setMaxPoints(maxPoints);
//            response.setScorePercentage(scorePercentage);
//            log.info("📊 Score calculated: totalPoints={}, maxPoints={}, percentage={}%", 
//                    totalPoints, maxPoints, scorePercentage);
//        }
//
//        response = responseRepository.save(response); today I repair
        
     // ==================== CALCULATE SCORE ====================
        if (maxPoints.compareTo(BigDecimal.ZERO) > 0) {
            
            BigDecimal scorePercentage = null;
            
            // ✅ Step 1: Try to get formula from form template
            FormulaConfigEntity formula = formTemplate.getFormulaConfig();
            
            // ✅ Step 2: If no formula in template, get default formula from database
            if (formula == null && formulaService != null) {
                try {
                    formula = formulaConfigRepository
                        .findByModuleTypeAndIsDefaultTrue("APPRAISAL")
                        .orElse(null);
                    
                    if (formula != null) {
                        log.info("📐 Using DEFAULT formula for APPRAISAL: {} (ID: {})", 
                                formula.getName(), formula.getId());
                    } else {
                        log.warn("⚠️ No default formula found for APPRAISAL module");
                    }
                } catch (Exception e) {
                    log.error("Failed to fetch default formula: {}", e.getMessage());
                }
            }
            
            // ✅ Step 3: Calculate score using formula or fallback to simple average
            if (formula != null && formulaService != null) {
                try {
                    // Build context for formula evaluation
                    Map<String, Object> formulaContext = new HashMap<>();
                    formulaContext.put("totalPoints", totalPoints.doubleValue());
                    formulaContext.put("maxPoints", maxPoints.doubleValue());
                    formulaContext.put("totalQuestions", (double) allCriteria.size());
                    formulaContext.put("maxRating", (double) maxRating);
                    
                    // Also add individual criteria ratings for complex formulas
                    for (int i = 0; i < allCriteria.size(); i++) {
                        Map<String, Object> criteria = allCriteria.get(i);
                        String criteriaName = (String) criteria.get("criteriaName");
                        String indexKey = String.valueOf(i);
                        Integer ratingValue = request.getRatings().get(indexKey);
                        if (ratingValue != null && criteriaName != null) {
                            // Clean variable name (remove special characters)
                            String varName = criteriaName.replaceAll("[^a-zA-Z0-9_]", "_");
                            formulaContext.put(varName, ratingValue.doubleValue());
                        }
                    }
                    
                    // Execute the formula
                    double calculatedScore = formulaService.calculateById(formula.getId(), formulaContext);
                    scorePercentage = BigDecimal.valueOf(calculatedScore);
                    
                    log.info("📊 Score calculated using formula: {} (ID: {}) -> {}%", 
                            formula.getName(), formula.getId(), scorePercentage);
                    
                } catch (Exception e) {
                    log.error("❌ Formula execution failed: {}, falling back to simple average", e.getMessage());
                    // Fallback to simple average
                    scorePercentage = totalPoints
                            .divide(maxPoints, 4, RoundingMode.HALF_UP)
                            .multiply(BigDecimal.valueOf(100));
                }
            } else {
                // No formula available - use simple average
                scorePercentage = totalPoints
                        .divide(maxPoints, 4, RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100));
                log.info("📊 Score calculated using Simple Average: {}%", scorePercentage);
            }
            
            response.setTotalPoints(totalPoints);
            response.setMaxPoints(maxPoints);
            response.setScorePercentage(scorePercentage);
        }

        response = responseRepository.save(response);
        

        // ==================== SAVE SIGNATURE ====================
        if (request.getSignatureData() != null && !request.getSignatureData().isEmpty()) {
            saveSignature(response.getId(), currentUser.getId(), 
                    SignatureEntity.SignerType.APPRAISER, 
                    request.getSignatureData(), 
                    request.getSignatureType(),
                    request.getSignatureDate());
            log.info("✍️ Signature saved for response ID: {}", response.getId());
        }
        
        // ==================== AUDIT LOG (using AuditLogService) ====================
        try {
            String auditAction = isNew ? "CREATE" : "UPDATE";
            String newValueStr = String.format("Status: %s, Score: %s%%", status, 
                    response.getScorePercentage() != null ? response.getScorePercentage() : "N/A");
            auditLogService.logWithDetails(
                currentUser,
                "APPRAISAL_RESPONSE",
                auditAction,
                response.getId(),
                isNew ? null : String.format("Status: %s", oldStatus),
                newValueStr,
                "Appraisal " + (isNew ? "created" : "updated") + " by " + currentUser.getStaffName() + " (Status: " + status + ")"
            );
        } catch (Exception e) {
            log.warn("Failed to save audit log: {}", e.getMessage());
        }

        log.info("✅ {} appraisal response (ID: {}) for employee: {} by manager: {} status: {}",
                isNew ? "Created" : "Updated", response.getId(), 
                employee.getStaffName(), currentUser.getStaffName(), status);

        return convertToDTO(response);
    }

    private void lockResponse(AppraisalResponseEntity response, String reason) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        String oldStatus = response.getStatus();
        
        response.setStatus("LOCKED");
        response.setLockedAt(LocalDateTime.now());
        response.setLockedBy(currentUser);
        responseRepository.save(response);
        
        // ✅ Audit Log for lock (using AuditLogService)
        auditLogService.logWithDetails(
            currentUser,
            "APPRAISAL_RESPONSE",
            "LOCK",
            response.getId(),
            String.format("Status: %s", oldStatus),
            "Status: LOCKED",
            reason != null ? reason : "Locked by " + currentUser.getStaffName()
        );
    }

    // ==================== READ METHODS ====================

    public AppraisalResponseDTO getResponseById(Long id) {
        AppraisalResponseEntity response = responseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appraisal response not found with id: " + id));
        return convertToDTO(response);
    }

    public List<AppraisalResponseDTO> getResponsesByEmployee(Long employeeId) {
        return responseRepository.findByEmployeeId(employeeId)
                .stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<AppraisalResponseDTO> getResponsesByCycle(Long cycleId) {
        return responseRepository.findByAppraisalCycleId(cycleId)
                .stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public AppraisalResponseDTO getResponseByEmployeeAndCycle(Long employeeId, Long cycleId) {
        return responseRepository.findByEmployeeIdAndCycleId(employeeId, cycleId)
                .map(this::convertToDTO).orElse(null);
    }

    // ==================== AUDIT LOG HELPER (kept for compatibility) ====================

    private void saveAuditLog(UserEntity user, String action, String module, 
            Long recordId, String oldValue, String newValue, String reason) {
        try {
            AuditLogEntity auditLog = AuditLogEntity.builder()
                    .user(user)
                    .action(action)
                    .module(module)
                    .recordId(recordId)
                    .oldValue(oldValue)
                    .newValue(newValue)
                    .reason(reason)
                    .timestamp(LocalDateTime.now())
                    .build();
            auditLogRepository.save(auditLog);
        } catch (Exception e) {
            log.error("Failed to save audit log: {}", e.getMessage());
        }
    }
    
    private void saveSignature(Long responseId, Long signerId, 
            SignatureEntity.SignerType signerType, String signatureData, 
            String signatureType, LocalDate signatureDate) {  // ✅ LocalDate type
        SignatureEntity.SignatureType sigType = SignatureEntity.SignatureType.UPLOAD;
        if (signatureType != null) {
            try {
                sigType = SignatureEntity.SignatureType.valueOf(signatureType);
            } catch (IllegalArgumentException e) {
                log.warn("Invalid signature type: {}", signatureType);
            }
        }
        
        LocalDateTime signedAt;
        if (signatureDate != null) {
            signedAt = signatureDate.atStartOfDay();  // ✅ LocalDate → LocalDateTime
        } else {
            signedAt = LocalDateTime.now();
        }
        
        SignatureEntity signature = SignatureEntity.builder()
                .responseId(responseId)
                .selfAssessmentResponseId(null)
                .signerId(signerId)
                .signerType(signerType)
                .signatureType(sigType)
                .signatureData(signatureData)
                .signedAt(signedAt)
                .build();
        signatureRepository.save(signature);
    }

    private void sendNotificationToEmployee(AppraisalResponseDTO response) {
        log.info("📱 Notification: Appraisal submitted for employee {}", response.getEmployeeName());
    }

    private List<AppraisalFormTemplateDto.SectionDto> parseSectionsFromJson(String sectionsJson) {
        try {
            Map<String, Object> sectionsMap = objectMapper.readValue(sectionsJson,
                    new TypeReference<Map<String, Object>>() {});
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> sectionsList = (List<Map<String, Object>>) sectionsMap.get("sections");

            List<AppraisalFormTemplateDto.SectionDto> result = new ArrayList<>();
            if (sectionsList == null) return result;

            for (Map<String, Object> sectionMap : sectionsList) {
                AppraisalFormTemplateDto.SectionDto sectionDTO = new AppraisalFormTemplateDto.SectionDto();
                sectionDTO.setSectionName((String) sectionMap.get("sectionName"));

                @SuppressWarnings("unchecked")
                List<Map<String, Object>> criteriaList = (List<Map<String, Object>>) sectionMap.get("criteria");
                List<AppraisalFormTemplateDto.SectionDto.CriteriaDto> criteriaDTOs = new ArrayList<>();
                
                if (criteriaList != null) {
                    for (Map<String, Object> criteriaMap : criteriaList) {
                        AppraisalFormTemplateDto.SectionDto.CriteriaDto criteriaDTO =
                                new AppraisalFormTemplateDto.SectionDto.CriteriaDto();
                        Object idObj = criteriaMap.get("id");
                        criteriaDTO.setId(idObj instanceof Number ? ((Number) idObj).longValue() : null);
                        criteriaDTO.setCriteriaName((String) criteriaMap.get("criteriaName"));
                        criteriaDTOs.add(criteriaDTO);
                    }
                }
                sectionDTO.setCriteria(criteriaDTOs);
                result.add(sectionDTO);
            }
            return result;
        } catch (Exception e) {
            log.error("Error parsing sections JSON: {}", e.getMessage());
            return new ArrayList<>();
        }
    }

    private int getMaxRatingFromScale(Map<String, Object> ratingScale) {
        if (ratingScale == null) return 5;
        if (ratingScale.containsKey("maxRating")) {
            Object max = ratingScale.get("maxRating");
            if (max instanceof Number) return ((Number) max).intValue();
        }
        for (int i = 10; i >= 1; i--) {
            if (ratingScale.containsKey(String.valueOf(i))) return i;
        }
        return 5;
    }

    // ==================== DTO CONVERTER ====================

//    private AppraisalResponseDTO convertToDTO(AppraisalResponseEntity entity) {
//        AppraisalResponseDTO dto = modelMapper.map(entity, AppraisalResponseDTO.class);
//
//        if (entity.getEmployee() != null) {
//            dto.setEmployeeId(entity.getEmployee().getId());
//            dto.setEmployeeName(entity.getEmployee().getStaffName());
//            dto.setEmployeeStaffNo(entity.getEmployee().getStaffNo());
//            if (entity.getEmployee().getPosition() != null) {
//                dto.setEmployeePositionName(entity.getEmployee().getPosition().getName());
//            }
//            if (entity.getEmployee().getDepartment() != null) {
//                dto.setEmployeeDepartmentName(entity.getEmployee().getDepartment().getName());
//            }
//        }
//
//        if (entity.getManager() != null) {
//            dto.setManagerId(entity.getManager().getId());
//            dto.setManagerName(entity.getManager().getStaffName());
//            dto.setManagerPositionName(entity.getManager().getPosition().getName());
//        }
//
//        if (entity.getAssignment() != null) {
//            dto.setAssignmentId(entity.getAssignment().getId());
//        }
//
//        if (entity.getAppraisalCycle() != null) {
//            dto.setAppraisalCycleId(entity.getAppraisalCycle().getId());
//            dto.setAppraisalCycleName(entity.getAppraisalCycle().getName());
//        }
//
//        if (entity.getLockedBy() != null) {
//            dto.setLockedById(entity.getLockedBy().getId());
//            dto.setLockedByName(entity.getLockedBy().getStaffName());
//        }
//
//        // ✅✅✅ HR Review Fields
//        dto.setReviewBy(entity.getReviewBy());
//        dto.setReviewDate(entity.getReviewDate());
//        dto.setHrDesignation(entity.getHrDesignation());
//
//        // Map details
//        List<AppraisalResponseDetailEntity> details = detailRepository.findByResponseId(entity.getId());
//        log.info("🔍 Response ID: {}, Found {} details", entity.getId(), details != null ? details.size() : 0);
//
//        if (details != null && !details.isEmpty()) {
//            List<AppraisalResponseDetailDTO> detailDTOs = details.stream()
//                    .map(detail -> {
//                        AppraisalResponseDetailDTO detailDTO = modelMapper.map(detail, AppraisalResponseDetailDTO.class);
//                        detailDTO.setResponseId(entity.getId());
//                        
//                        if (detail.getTemplateDetail() != null) {
//                            detailDTO.setTemplateDetailId(detail.getTemplateDetail().getId());
//                            detailDTO.setCriteriaName(detail.getTemplateDetail().getCriteriaName());
//                            detailDTO.setSectionName(detail.getTemplateDetail().getSectionName());
//                            detailDTO.setSortOrder(detail.getTemplateDetail().getSortOrder());
//                        }
//                        
//                        return detailDTO;
//                    })
//                    .collect(Collectors.toList());
//            dto.setDetails(detailDTOs);
//        }
//
//        // Map signatures
//        List<SignatureEntity> signatures = signatureRepository.findByResponseId(entity.getId());
//        if (signatures != null) {
//            for (SignatureEntity sig : signatures) {
//                switch (sig.getSignerType()) {
//                    case APPRAISEE:
//                        dto.setAppraiseeSignatureData(sig.getSignatureData());
//                        dto.setAppraiseeSignatureType(sig.getSignatureType().name());
//                        break;
//                    case APPRAISER:
//                        dto.setAppraiserSignatureData(sig.getSignatureData());
//                        dto.setAppraiserSignatureType(sig.getSignatureType().name());
//                        dto.setSignatureData(sig.getSignatureData());
//                        dto.setSignatureType(sig.getSignatureType().name());
//                        if (sig.getSignedAt() != null) {
//                            dto.setSignatureDate(sig.getSignedAt().toLocalDate());
//                        }
//                        break;
//                    case HR:
//                        dto.setHrSignatureData(sig.getSignatureData());
//                        dto.setHrSignatureType(sig.getSignatureType().name());
//                        break;
//                }
//            }
//        }
//
//        return dto;
//    }
    
    
    
    // ==================== HR REVIEW ====================
    @Transactional
    public AppraisalResponseDTO submitHRReview(Long responseId, HRReviewRequestDTO request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        AppraisalResponseEntity response = responseRepository.findById(responseId)
                .orElseThrow(() -> new RuntimeException("Response not found with id: " + responseId));
        
        // Check permission
        boolean isAdmin = currentUser.getRole() != null && 
                "ADMIN".equals(currentUser.getRole().getName());
        
        if (!isAdmin) {
            log.info("User {} is submitting HR review for response: {}", currentUser.getStaffName(), responseId);
        }
        
        String oldStatus = response.getStatus();
        String oldValues = String.format("Status: %s, ReviewBy: %s, ReviewDate: %s", 
            oldStatus, response.getReviewBy(), response.getReviewDate());
        
        // ✅ Save HR Review data
        response.setReviewBy(request.getReviewBy());
        response.setReviewDate(request.getReviewDate());
        response.setHrDesignation(request.getHrDesignation());
        response.setStatus("REVIEWED");
        
        AppraisalResponseEntity saved = responseRepository.save(response);
        
        // ✅ Save HR Signature
        if (request.getHrSignatureData() != null && !request.getHrSignatureData().isEmpty()) {
            SignatureEntity.SignatureType sigType = SignatureEntity.SignatureType.UPLOAD;
            if (request.getHrSignatureType() != null) {
                try {
                    sigType = SignatureEntity.SignatureType.valueOf(request.getHrSignatureType());
                } catch (IllegalArgumentException e) {
                    log.warn("Invalid signature type: {}, defaulting to UPLOAD", request.getHrSignatureType());
                }
            }
            
            LocalDateTime signedAt = request.getHrSignatureDate() != null ? 
                    request.getHrSignatureDate().atStartOfDay() : LocalDateTime.now();
            
            SignatureEntity signature = SignatureEntity.builder()
                    .responseId(saved.getId())
                    .selfAssessmentResponseId(null)
                    .signerId(currentUser.getId())
                    .signerType(SignatureEntity.SignerType.HR)
                    .signatureType(sigType)
                    .signatureData(request.getHrSignatureData())
                    .signedAt(signedAt)
                    .build();
            signatureRepository.save(signature);
            log.info("✅ HR signature saved for response: {}", saved.getId());
        }
        
        // ✅ Audit Log (using AuditLogService)
        String newValues = String.format("Status: REVIEWED, ReviewBy: %s, ReviewDate: %s, HrDesignation: %s", 
            request.getReviewBy(), request.getReviewDate(), request.getHrDesignation());
        auditLogService.logWithDetails(
            currentUser,
            "APPRAISAL_RESPONSE",
            "HR_REVIEW",
            responseId,
            oldValues,
            newValues,
            "HR Review completed by " + currentUser.getStaffName()
        );
        
        // ✅ NO Notification - HR Review is the final step
        log.info("✅ HR Review completed for response: {} by {} (Final Step - No Notification)", 
                responseId, currentUser.getStaffName());
        
        return convertToDTO(saved);
    }
    
    // ==================== LOCK / UNLOCK ====================

    @Transactional
    public AppraisalResponseDTO lockResponse(Long responseId, String reason) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        AppraisalResponseEntity response = responseRepository.findById(responseId)
                .orElseThrow(() -> new RuntimeException("Response not found with id: " + responseId));
        
        if ("LOCKED".equals(response.getStatus())) {
            throw new RuntimeException("Response is already locked");
        }
        
        String oldStatus = response.getStatus();
        
        response.setStatus("LOCKED");
        response.setLockedAt(LocalDateTime.now());
        response.setLockedBy(currentUser);
        responseRepository.save(response);
        
        // Audit log (using AuditLogService)
        auditLogService.logWithDetails(
            currentUser,
            "APPRAISAL_RESPONSE",
            "LOCK",
            response.getId(),
            String.format("Status: %s", oldStatus),
            "Status: LOCKED",
            reason != null ? reason : "Locked by " + currentUser.getStaffName()
        );
        
        log.info("🔒 Locked appraisal response: {} by {}", responseId, currentUser.getEmail());
        return convertToDTO(response);
    }

    // AppraisalResponseService.java - Add this method

    @Transactional
    public AppraisalResponseDTO unlockResponse(Long responseId, String reason) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // ✅ Check permission based on Role (since UserEntity has role field)
        boolean isAdmin = currentUser.getRole() != null && 
                "ADMIN".equals(currentUser.getRole().getName());
        
        // ✅ Check if user has HR permission via EmployeePermission
        boolean hasHrPermission = currentUser.getEmployeePermissions() != null && 
                currentUser.getEmployeePermissions().stream()
                .anyMatch(perm -> perm.getPermission() != null && 
                        "Appraisal:HR_REVIEW".equals(perm.getPermission().getAction()));
        
        if (!isAdmin && !hasHrPermission) {
            log.warn("Unauthorized unlock attempt by user: {} (Role: {})", 
                    currentUser.getEmail(), 
                    currentUser.getRole() != null ? currentUser.getRole().getName() : "No Role");
            throw new RuntimeException("Only Admin or HR can unlock appraisal responses");
        }
        
        AppraisalResponseEntity response = responseRepository.findById(responseId)
                .orElseThrow(() -> new RuntimeException("Response not found with id: " + responseId));
        
        // ✅ Allow unlock for LOCKED or REVIEWED status
        if (!"LOCKED".equals(response.getStatus()) && !"REVIEWED".equals(response.getStatus())) {
            throw new RuntimeException("Response is not locked or reviewed. Current status: " + response.getStatus());
        }
        
        String oldStatus = response.getStatus();
        
        // ✅ Unlock to SUBMITTED status so manager can edit
        response.setStatus("SUBMITTED");
        response.setLockedAt(null);
        response.setLockedBy(null);
        responseRepository.save(response);
        
        // ✅ Audit log (using AuditLogService)
        auditLogService.logWithDetails(
            currentUser,
            "APPRAISAL_RESPONSE",
            "UNLOCK",
            response.getId(),
            String.format("Status: %s", oldStatus),
            "Status: SUBMITTED",
            reason != null ? reason : "Unlocked by " + currentUser.getStaffName()
        );
        
        log.info("🔓 Unlocked appraisal response: {} by {} (Status: {} -> SUBMITTED)", 
                responseId, currentUser.getEmail(), oldStatus);
        
        return convertToDTO(response);
    }
    
    ///New Code 


 // ==================== UPDATE convertToDTO METHOD ====================
 private AppraisalResponseDTO convertToDTO(AppraisalResponseEntity entity) {
     AppraisalResponseDTO dto = modelMapper.map(entity, AppraisalResponseDTO.class);

     // Employee info
     if (entity.getEmployee() != null) {
         dto.setEmployeeId(entity.getEmployee().getId());
         dto.setEmployeeName(entity.getEmployee().getStaffName());
         dto.setEmployeeStaffNo(entity.getEmployee().getStaffNo());
         if (entity.getEmployee().getPosition() != null) {
             dto.setEmployeePositionName(entity.getEmployee().getPosition().getName());
         }
         if (entity.getEmployee().getDepartment() != null) {
             dto.setEmployeeDepartmentName(entity.getEmployee().getDepartment().getName());
         }
     }

     // Manager info
     if (entity.getManager() != null) {
         dto.setManagerId(entity.getManager().getId());
         dto.setManagerName(entity.getManager().getStaffName());
         if (entity.getManager().getPosition() != null) {
             dto.setManagerPositionName(entity.getManager().getPosition().getName());
         }
     }

     if (entity.getAssignment() != null) {
         dto.setAssignmentId(entity.getAssignment().getId());
     }

     if (entity.getAppraisalCycle() != null) {
         dto.setAppraisalCycleId(entity.getAppraisalCycle().getId());
         dto.setAppraisalCycleName(entity.getAppraisalCycle().getName());
     }

     if (entity.getLockedBy() != null) {
         dto.setLockedById(entity.getLockedBy().getId());
         dto.setLockedByName(entity.getLockedBy().getStaffName());
     }

     // HR Review Fields
     dto.setReviewBy(entity.getReviewBy());
     dto.setReviewDate(entity.getReviewDate());
     dto.setHrDesignation(entity.getHrDesignation());

     // Details
     List<AppraisalResponseDetailEntity> details = detailRepository.findByResponseId(entity.getId());
     if (details != null && !details.isEmpty()) {
         List<AppraisalResponseDetailDTO> detailDTOs = details.stream()
                 .map(detail -> {
                     AppraisalResponseDetailDTO detailDTO = modelMapper.map(detail, AppraisalResponseDetailDTO.class);
                     detailDTO.setResponseId(entity.getId());
                     if (detail.getTemplateDetail() != null) {
                         detailDTO.setTemplateDetailId(detail.getTemplateDetail().getId());
                         detailDTO.setCriteriaName(detail.getTemplateDetail().getCriteriaName());
                         detailDTO.setSectionName(detail.getTemplateDetail().getSectionName());
                         detailDTO.setSortOrder(detail.getTemplateDetail().getSortOrder());
                     }
                     return detailDTO;
                 })
                 .collect(Collectors.toList());
         dto.setDetails(detailDTOs);
     }

     // Signatures
     List<SignatureEntity> signatures = signatureRepository.findByResponseId(entity.getId());
     if (signatures != null) {
         for (SignatureEntity sig : signatures) {
             switch (sig.getSignerType()) {
                 case APPRAISEE:
                     dto.setAppraiseeSignatureData(sig.getSignatureData());
                     dto.setAppraiseeSignatureType(sig.getSignatureType().name());
                     break;
                 case APPRAISER:
                     dto.setAppraiserSignatureData(sig.getSignatureData());
                     dto.setAppraiserSignatureType(sig.getSignatureType().name());
                     dto.setSignatureData(sig.getSignatureData());
                     dto.setSignatureType(sig.getSignatureType().name());
                     if (sig.getSignedAt() != null) {
                         dto.setSignatureDate(sig.getSignedAt().toLocalDate());
                     }
                     break;
                 case HR:
                     dto.setHrSignatureData(sig.getSignatureData());
                     dto.setHrSignatureType(sig.getSignatureType().name());
                     break;
             }
         }
     }

     // ✅✅✅ ADD SCORE EXPLANATIONS TO DTO
     addScoreExplanationsToDTO(dto, entity);

     return dto;
 }

 // ✅✅✅ NEW METHOD: Add score explanations from rating scale
 private void addScoreExplanationsToDTO(AppraisalResponseDTO dto, AppraisalResponseEntity entity) {
     try {
         AppraisalFormTemplateEntity template = entity.getAssignment().getTemplate();
         if (template == null) {
             log.debug("No template found for response ID: {}", entity.getId());
             return;
         }
         
         String scaleName = null;
         List<RatingScaleDTO.Range> ranges = new ArrayList<>();
         
         // ✅ PRIORITY 1: Use ratingScaleEntity (foreign key to rating_scales table)
         RatingScaleEntity ratingScaleEntity = template.getRatingScaleEntity();
         if (ratingScaleEntity != null && ratingScaleEntity.getScaleDefinition() != null) {
             scaleName = ratingScaleEntity.getName();
             ranges = parseScaleDefinitionToRanges(ratingScaleEntity.getScaleDefinition());
             log.info("📊 Using ratingScaleEntity: {} (ID: {})", scaleName, ratingScaleEntity.getId());
         }
         // ✅ PRIORITY 2: Use embedded ratingScale JSON from template
         else if (template.getRatingScale() != null && !template.getRatingScale().isEmpty()) {
             Map<String, Object> ratingScaleMap = template.getRatingScale();
             scaleName = (String) ratingScaleMap.get("name");
             if (scaleName == null) scaleName = "Rating Scale";
             
             // Parse ranges from embedded JSON
             if (ratingScaleMap.containsKey("ranges")) {
                 @SuppressWarnings("unchecked")
                 List<Map<String, Object>> rangesList = (List<Map<String, Object>>) ratingScaleMap.get("ranges");
                 for (Map<String, Object> rangeMap : rangesList) {
                     RatingScaleDTO.Range range = RatingScaleDTO.Range.builder()
                         .min(getIntegerValue(rangeMap, "min"))
                         .max(getIntegerValue(rangeMap, "max"))
                         .label((String) rangeMap.get("label"))
                         .description((String) rangeMap.getOrDefault("description", ""))
                         .promotion((String) rangeMap.getOrDefault("promotion", null))
                         .build();
                     ranges.add(range);
                 }
             }
             // Parse levels format and convert to ranges
             else if (ratingScaleMap.containsKey("levels")) {
                 @SuppressWarnings("unchecked")
                 List<Map<String, Object>> levels = (List<Map<String, Object>>) ratingScaleMap.get("levels");
                 for (Map<String, Object> level : levels) {
                     RatingScaleDTO.Range range = RatingScaleDTO.Range.builder()
                         .min(getIntegerValue(level, "minScore"))
                         .max(getIntegerValue(level, "maxScore"))
                         .label((String) level.get("label"))
                         .description((String) level.getOrDefault("description", ""))
                         .build();
                     ranges.add(range);
                 }
             }
             log.info("📊 Using embedded ratingScale from template: {}", scaleName);
         }
         
         // Sort ranges by min value
         if (!ranges.isEmpty()) {
             ranges.sort((a, b) -> Integer.compare(a.getMin(), b.getMin()));
             dto.setRatingScaleName(scaleName);
             dto.setScoreExplanations(ranges);
             log.info("✅ Added {} score explanations to DTO", ranges.size());
         } else {
             log.warn("⚠️ No score explanations found for form template ID: {}", template.getId());
         }
         
     } catch (Exception e) {
         log.error("❌ Failed to add score explanations to DTO: {}", e.getMessage(), e);
     }
 }

 // ✅ Helper: Parse scaleDefinition JSON string to List<RatingScaleDTO.Range>
 private List<RatingScaleDTO.Range> parseScaleDefinitionToRanges(String scaleDefinitionJson) {
     List<RatingScaleDTO.Range> ranges = new ArrayList<>();
     try {
         Map<String, Object> definition = objectMapper.readValue(scaleDefinitionJson, 
                 new TypeReference<Map<String, Object>>() {});
         
         // Handle ranges format
         if (definition.containsKey("ranges")) {
             @SuppressWarnings("unchecked")
             List<Map<String, Object>> rangesList = (List<Map<String, Object>>) definition.get("ranges");
             for (Map<String, Object> rangeMap : rangesList) {
                 RatingScaleDTO.Range range = RatingScaleDTO.Range.builder()
                     .min(getIntegerValue(rangeMap, "min"))
                     .max(getIntegerValue(rangeMap, "max"))
                     .label((String) rangeMap.get("label"))
                     .description((String) rangeMap.getOrDefault("description", ""))
                     .promotion((String) rangeMap.getOrDefault("promotion", null))
                     .build();
                 ranges.add(range);
             }
         }
         // Handle levels format
         else if (definition.containsKey("levels")) {
             @SuppressWarnings("unchecked")
             List<Map<String, Object>> levels = (List<Map<String, Object>>) definition.get("levels");
             for (Map<String, Object> level : levels) {
                 RatingScaleDTO.Range range = RatingScaleDTO.Range.builder()
                     .min(getIntegerValue(level, "minScore"))
                     .max(getIntegerValue(level, "maxScore"))
                     .label((String) level.get("label"))
                     .description((String) level.getOrDefault("description", ""))
                     .build();
                 ranges.add(range);
             }
         }
     } catch (Exception e) {
         log.error("Failed to parse scaleDefinition: {}", e.getMessage());
     }
     return ranges;
 }

 // ✅ Helper: Safely get Integer value from Map
 private Integer getIntegerValue(Map<String, Object> map, String key) {
     Object value = map.get(key);
     if (value == null) return 0;
     if (value instanceof Number) return ((Number) value).intValue();
     try {
         return Integer.parseInt(value.toString());
     } catch (NumberFormatException e) {
         return 0;
     }
 }
    
}