//package com.spring.service;
//
//import com.spring.dto.*;
//import com.spring.model.*;
//import com.spring.repository.*;
//import lombok.extern.slf4j.Slf4j;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import java.math.BigDecimal;
//import java.math.RoundingMode;
//import java.util.*;
//import java.util.stream.Collectors;
//
//@Slf4j
//@Service
//public class PromotionRecommendationService {
//
//    @Autowired
//    private PromotionRecommendationRepository recommendationRepository;
//
//    @Autowired
//    private ReportService reportService;
//
//    @Autowired
//    private UserRepository userRepository;
//
//    @Autowired
//    private PositionRepository positionRepository;
//
//    @Autowired
//    private AppraisalCycleRepository appraisalCycleRepository;
//
//    @Autowired
//    private FinalPerformanceRatingRepository finalPerformanceRatingRepository;
//
//    @Autowired
//    private RatingScaleRepository ratingScaleRepository;
//
//    private final com.fasterxml.jackson.databind.ObjectMapper objectMapper = new com.fasterxml.jackson.databind.ObjectMapper();
//
//    private static final Map<Integer, String> RECOMMENDATION_MAP = Map.of(
//        5, "Strongly Recommended",
//        4, "Eligible",
//        3, "Possible",
//        2, "Not Eligible",
//        1, "Not Eligible"
//    );
//
//    // ==================== GENERATE RECOMMENDATIONS FROM HIGH LOW REPORT RATINGS ====================
//    
//    @Transactional
//    public List<PromotionRecommendationDTO> generateRecommendationsFromRatedEmployees(
//            Long cycleId, 
//            List<EmployeePerformanceDataDTO> ratedEmployees,
//            Long currentUserId) {
//        
//        log.info("Generating recommendations from rated employees for cycle: {}", cycleId);
//        
//        if (ratedEmployees == null || ratedEmployees.isEmpty()) {
//            log.warn("No rated employees provided for cycle: {}", cycleId);
//            return new ArrayList<>();
//        }
//        
//        List<PromotionRecommendationDTO> results = new ArrayList<>();
//        
//        for (EmployeePerformanceDataDTO emp : ratedEmployees) {
//            try {
//                Long employeeId = emp.getEmployeeId();
//                Integer ratingValue = emp.getRatingValue();
//                
//                if (ratingValue == null) {
//                    log.warn("Rating value is null for employee: {}", employeeId);
//                    continue;
//                }
//                
//                log.debug("Processing employee: {}, rating: {}", employeeId, ratingValue);
//                
//                Optional<PromotionRecommendationEntity> existing = recommendationRepository
//                        .findByAppraisalCycleIdAndEmployeeId(cycleId, employeeId);
//                
//                PromotionRecommendationEntity entity;
//                if (existing.isPresent()) {
//                    entity = existing.get();
//                    log.debug("Existing recommendation found for employee: {}", employeeId);
//                } else {
//                    UserEntity employee = userRepository.findById(employeeId).orElse(null);
//                    if (employee == null) {
//                        log.warn("Employee not found: {}", employeeId);
//                        continue;
//                    }
//                    
//                    String autoRecommendation = RECOMMENDATION_MAP.getOrDefault(ratingValue, "Not Eligible");
//                    String recommendedPosition = null;
//                    String recommendedLevel = getRecommendedLevel(employee, ratingValue);
//                    
//                    entity = PromotionRecommendationEntity.builder()
//                            .appraisalCycleId(cycleId)
//                            .employeeId(employeeId)
//                            .ratingValue(ratingValue)
//                            .autoRecommendation(autoRecommendation)
//                            .finalRecommendation(autoRecommendation)
//                            .recommendedPosition(recommendedPosition)
//                            .recommendedLevel(recommendedLevel)
//                            .createdBy(currentUserId)
//                            .build();
//                    
//                    entity = recommendationRepository.save(entity);
//                    log.debug("Created new recommendation for employee: {}", employeeId);
//                }
//                
//                results.add(convertToDTO(entity, cycleId));
//            } catch (Exception e) {
//                log.error("Error processing employee {}: {}", emp.getEmployeeId(), e.getMessage(), e);
//            }
//        }
//        
//        log.info("Generated {} recommendations from rated employees for cycle: {}", results.size(), cycleId);
//        return results;
//    }
//    
//    // ==================== GENERATE RECOMMENDATIONS FROM REPORT SERVICE ====================
//    
//    @Transactional
//    public List<PromotionRecommendationDTO> generateRecommendationsFromReportService(Long cycleId, Long currentUserId) {
//        log.info("Generating recommendations from ReportService for cycle: {}", cycleId);
//        
//        List<EmployeePerformanceDataDTO> allEmployees = reportService.getEmployeePerformanceDataByCycle(cycleId);
//        
//        if (allEmployees == null || allEmployees.isEmpty()) {
//            log.warn("No employee performance data found for cycle: {}", cycleId);
//            return new ArrayList<>();
//        }
//        
//        log.info("Found {} employees with performance data for cycle: {}", allEmployees.size(), cycleId);
//        
//        RatingScaleDefinitionDTO ratingScaleDefinition = getRatingScaleDefinition();
//        
//        for (EmployeePerformanceDataDTO emp : allEmployees) {
//            RatingInfo ratingInfo = calculateRatingByScore(emp.getAvgScore(), ratingScaleDefinition);
//            emp.setRatingValue(ratingInfo.getRatingValue());
//            emp.setRatingLabel(ratingInfo.getRatingLabel());
//        }
//        
//        List<EmployeePerformanceDataDTO> ratedEmployees = allEmployees.stream()
//                .filter(emp -> emp.getRatingValue() != null && emp.getRatingValue() >= 1 && emp.getRatingValue() <= 5)
//                .collect(Collectors.toList());
//        
//        log.info("Found {} employees with valid ratings", ratedEmployees.size());
//        
//        return generateRecommendationsFromRatedEmployees(cycleId, ratedEmployees, currentUserId);
//    }
//    
//    // ==================== GENERATE RECOMMENDATIONS FOR CYCLE ====================
//    
//    /**
//     * Generate recommendations for a cycle - supports both active and inactive cycles
//     * If recommendations already exist for the cycle, returns existing ones
//     * Otherwise, generates new recommendations from final ratings
//     */
//    @Transactional
//    public List<PromotionRecommendationDTO> generateRecommendationsForCycle(Long cycleId, Long currentUserId) {
//        log.info("Generating recommendations for cycle: {}", cycleId);
//        
//        // ✅ Check if cycle exists
//        Optional<AppraisalCycleEntity> cycleOpt = appraisalCycleRepository.findById(cycleId);
//        if (cycleOpt.isEmpty()) {
//            log.warn("Cycle not found: {}", cycleId);
//            throw new RuntimeException("Cycle not found with id: " + cycleId);
//        }
//        
//        AppraisalCycleEntity cycle = cycleOpt.get();
//        log.info("Cycle found: {} (Status: {})", cycle.getName(), cycle.getStatus());
//        
//        // ✅ Check if recommendations already exist
//        List<PromotionRecommendationEntity> existing = recommendationRepository
//                .findByAppraisalCycleId(cycleId);
//        
//        if (existing != null && !existing.isEmpty()) {
//            log.info("Recommendations already exist for cycle: {}. Returning {} existing recommendations.", 
//                     cycleId, existing.size());
//            return existing.stream()
//                    .map(e -> convertToDTO(e, cycleId))
//                    .collect(Collectors.toList());
//        }
//        
//        log.info("No existing recommendations found for cycle: {}. Generating new ones.", cycleId);
//        
//        // ✅ Try to get from final_performance_ratings table first
//        List<FinalPerformanceRatingEntity> ratings = finalPerformanceRatingRepository
//                .findByAppraisalCycleId(cycleId);
//        
//        if (ratings != null && !ratings.isEmpty()) {
//            log.info("Found {} ratings in final_performance_ratings table", ratings.size());
//            List<PromotionRecommendationDTO> results = new ArrayList<>();
//            
//            for (FinalPerformanceRatingEntity rating : ratings) {
//                try {
//                    Long employeeId = rating.getEmployee().getId();
//                    Integer ratingValue = rating.getRatingValue();
//                    
//                    if (ratingValue == null) {
//                        log.warn("Rating value is null for employee: {}", employeeId);
//                        continue;
//                    }
//                    
//                    UserEntity employee = rating.getEmployee();
//                    String autoRecommendation = RECOMMENDATION_MAP.getOrDefault(ratingValue, "Not Eligible");
//                    String recommendedPosition = null;
//                    String recommendedLevel = getRecommendedLevel(employee, ratingValue);
//                    
//                    PromotionRecommendationEntity entity = PromotionRecommendationEntity.builder()
//                            .appraisalCycleId(cycleId)
//                            .employeeId(employeeId)
//                            .ratingValue(ratingValue)
//                            .autoRecommendation(autoRecommendation)
//                            .finalRecommendation(autoRecommendation)
//                            .recommendedPosition(recommendedPosition)
//                            .recommendedLevel(recommendedLevel)
//                            .createdBy(currentUserId)
//                            .build();
//                    
//                    entity = recommendationRepository.save(entity);
//                    results.add(convertToDTO(entity, cycleId));
//                } catch (Exception e) {
//                    log.error("Error processing rating: {}", e.getMessage(), e);
//                }
//            }
//            
//            if (!results.isEmpty()) {
//                log.info("Generated {} recommendations from final_performance_ratings table", results.size());
//                return results;
//            }
//        }
//        
//        // ✅ Fallback: generate from ReportService
//        log.info("No ratings found in final_performance_ratings table, falling back to ReportService");
//        return generateRecommendationsFromReportService(cycleId, currentUserId);
//    }
//    
//    // ==================== GET RECOMMENDATIONS ====================
//    
//    /**
//     * Get recommendations for a cycle - works for ANY cycle (active or inactive)
//     * Returns existing recommendations if they exist, otherwise empty list
//     */
//    @Transactional(readOnly = true)
//    public List<PromotionRecommendationDTO> getRecommendationsByCycle(PromotionRecommendationFilterRequestDTO filter) {
//        log.info("Getting recommendations for cycle: {}", filter.getCycleId());
//
//        try {
//            // ✅ Add null check
//            if (filter == null || filter.getCycleId() == null || filter.getCycleId() == 0) {
//                log.warn("Invalid filter: cycleId is null or 0");
//                return new ArrayList<>();
//            }
//
//            List<PromotionRecommendationEntity> entities = recommendationRepository
//                    .findByAppraisalCycleId(filter.getCycleId());
//
//            if (entities == null || entities.isEmpty()) {
//                log.info("No recommendations found for cycle: {}", filter.getCycleId());
//                return new ArrayList<>();
//            }
//
//            log.info("Found {} recommendations for cycle: {}", entities.size(), filter.getCycleId());
//
//            List<PromotionRecommendationDTO> dtos = new ArrayList<>();
//            
//            for (PromotionRecommendationEntity entity : entities) {
//                try {
//                    dtos.add(convertToDTO(entity, filter.getCycleId()));
//                } catch (Exception e) {
//                    log.error("Error converting entity {}, skipping: {}", entity.getId(), e.getMessage());
//                    // Skip this entity, continue with others
//                }
//            }
//
//            // Apply filters
//            if (filter.getDepartmentId() != null) {
//                dtos = dtos.stream()
//                        .filter(d -> filter.getDepartmentId().equals(getDepartmentId(d.getEmployeeId())))
//                        .collect(Collectors.toList());
//            }
//
//            if (filter.getPositionId() != null) {
//                dtos = dtos.stream()
//                        .filter(d -> filter.getPositionId().equals(getPositionId(d.getEmployeeId())))
//                        .collect(Collectors.toList());
//            }
//
//            if (filter.getRecommendationFilter() != null && !"ALL".equals(filter.getRecommendationFilter())) {
//                dtos = dtos.stream()
//                        .filter(d -> filter.getRecommendationFilter().equals(d.getDisplayRecommendationValue()))
//                        .collect(Collectors.toList());
//            }
//
//            if (Boolean.TRUE.equals(filter.getOnlyWithNotes())) {
//                dtos = dtos.stream()
//                        .filter(d -> d.getHrNotes() != null && !d.getHrNotes().isEmpty())
//                        .collect(Collectors.toList());
//            }
//
//            if (Boolean.TRUE.equals(filter.getOnlyOverridden())) {
//                dtos = dtos.stream()
//                        .filter(PromotionRecommendationDTO::isOverridden)
//                        .collect(Collectors.toList());
//            }
//
//            log.info("Returning {} recommendations after filters", dtos.size());
//            return dtos;
//            
//        } catch (Exception e) {
//            log.error("Error in getRecommendationsByCycle: {}", e.getMessage(), e);
//            return new ArrayList<>();
//        }
//    }
//    // ==================== UPDATE OPERATIONS ====================
//
//    @Transactional
//    public PromotionRecommendationDTO updateHrNotes(Long id, String notes, Long currentUserId) {
//        log.info("Updating HR notes for recommendation: {}", id);
//        
//        Optional<PromotionRecommendationEntity> opt = recommendationRepository.findById(id);
//        if (opt.isEmpty()) {
//            throw new RuntimeException("Recommendation not found: " + id);
//        }
//
//        PromotionRecommendationEntity entity = opt.get();
//        entity.setHrNotes(notes);
//        entity.setUpdatedBy(currentUserId);
//        
//        entity = recommendationRepository.save(entity);
//        
//        return convertToDTO(entity, entity.getAppraisalCycleId());
//    }
//
//    @Transactional
//    public PromotionRecommendationDTO overrideRecommendation(Long id, String finalRecommendation, 
//                                                              String reason, Long currentUserId) {
//        log.info("Overriding recommendation: {} to {}", id, finalRecommendation);
//        
//        Optional<PromotionRecommendationEntity> opt = recommendationRepository.findById(id);
//        if (opt.isEmpty()) {
//            throw new RuntimeException("Recommendation not found: " + id);
//        }
//
//        PromotionRecommendationEntity entity = opt.get();
//        
//        UserEntity employee = userRepository.findById(entity.getEmployeeId()).orElse(null);
//        
//        String newRecommendedLevel = calculateLevelByRecommendation(employee, finalRecommendation);
//        
//        entity.setFinalRecommendation(finalRecommendation);
//        entity.setOverrideReason(reason);
//        entity.setRecommendedLevel(newRecommendedLevel);
//        entity.setUpdatedBy(currentUserId);
//        
//        entity = recommendationRepository.save(entity);
//        
//        return convertToDTO(entity, entity.getAppraisalCycleId());
//    }
//
//    private String calculateLevelByRecommendation(UserEntity employee, String recommendation) {
//        if (employee == null || employee.getPosition() == null) {
//            return "N/A";
//        }
//        
//        String currentLevel = employee.getPosition().getLevelCode().toString();
//        
//        if ("Strongly Recommended".equals(recommendation)) {
//            Integer levelNum = employee.getPosition().getLevelNumber();
//            if (levelNum != null && levelNum > 1) {
//                return "L" + String.format("%02d", levelNum - 1);
//            }
//        }
//        
//        return currentLevel;
//    }
//    
//    @Transactional
//    public PromotionRecommendationDTO updateRecommendedLevel(Long id, String level, Long currentUserId) {
//        log.info("Updating recommended level for recommendation: {}", id);
//        
//        Optional<PromotionRecommendationEntity> opt = recommendationRepository.findById(id);
//        if (opt.isEmpty()) {
//            throw new RuntimeException("Recommendation not found: " + id);
//        }
//
//        PromotionRecommendationEntity entity = opt.get();
//        if (level != null) entity.setRecommendedLevel(level);
//        entity.setUpdatedBy(currentUserId);
//        
//        entity = recommendationRepository.save(entity);
//        
//        return convertToDTO(entity, entity.getAppraisalCycleId());
//    }
//
//    // ==================== BATCH UPDATE ====================
//
//    @Transactional
//    public List<PromotionRecommendationDTO> batchUpdateNotes(Map<Long, String> notesMap, Long currentUserId) {
//        List<PromotionRecommendationDTO> results = new ArrayList<>();
//        
//        for (Map.Entry<Long, String> entry : notesMap.entrySet()) {
//            try {
//                PromotionRecommendationDTO dto = updateHrNotes(entry.getKey(), entry.getValue(), currentUserId);
//                results.add(dto);
//            } catch (Exception e) {
//                log.error("Failed to update notes for recommendation {}: {}", entry.getKey(), e.getMessage());
//            }
//        }
//        
//        return results;
//    }
//
//    // ==================== CHECK IF RECOMMENDATIONS EXIST ====================
//    
//    /**
//     * Check if recommendations have already been generated for a cycle
//     */
//    @Transactional(readOnly = true)
//    public boolean hasRecommendations(Long cycleId) {
//        List<PromotionRecommendationEntity> entities = recommendationRepository
//                .findByAppraisalCycleId(cycleId);
//        return entities != null && !entities.isEmpty();
//    }
//    
//    /**
//     * Get count of recommendations for a cycle
//     */
//    @Transactional(readOnly = true)
//    public long getRecommendationCount(Long cycleId) {
//        List<PromotionRecommendationEntity> entities = recommendationRepository
//                .findByAppraisalCycleId(cycleId);
//        return entities != null ? entities.size() : 0;
//    }
//
//    // ==================== HELPER METHODS ====================
//
//    private String getRecommendedLevel(UserEntity employee, Integer ratingValue) {
//        if (employee.getPosition() == null || employee.getPosition().getLevelCode() == null) {
//            return "N/A";
//        }
//        
//        String currentLevel = employee.getPosition().getLevelCode().toString();
//        String recommendation = RECOMMENDATION_MAP.getOrDefault(ratingValue, "Not Eligible");
//        
//        log.debug("Employee: {}, Rating: {}, Recommendation: {}, Current Level: {}", 
//                  employee.getStaffName(), ratingValue, recommendation, currentLevel);
//        
//        if ("Strongly Recommended".equals(recommendation)) {
//            Integer levelNum = employee.getPosition().getLevelNumber();
//            if (levelNum != null && levelNum > 1) {
//                String promotedLevel = "L" + String.format("%02d", levelNum - 1);
//                log.info("✅ RECOMMENDATION: Promote {} from {} to {}", 
//                         employee.getStaffName(), currentLevel, promotedLevel);
//                return promotedLevel;
//            } else if (levelNum != null && levelNum == 1) {
//                log.info("⚠️ Employee {} is already at highest level (L01), cannot promote further", 
//                         employee.getStaffName());
//                return currentLevel;
//            }
//        }
//        
//        log.info("📋 RECOMMENDATION: Keep {} at current level {} ({})", 
//                 employee.getStaffName(), currentLevel, recommendation);
//        return currentLevel;
//    }
//
//    private String getRecommendedPosition(UserEntity employee, Integer ratingValue) {
//        return null;
//    }
//
//    private PromotionRecommendationDTO convertToDTO(PromotionRecommendationEntity entity, Long cycleId) {
//        UserEntity employee = userRepository.findById(entity.getEmployeeId()).orElse(null);
//        AppraisalCycleEntity cycle = appraisalCycleRepository.findById(cycleId).orElse(null);
//        
//        String managerName = "N/A";
//        
//        // ✅ Only ONE try-catch - simple and effective
//        if (employee != null) {
//            try {
//                Optional<String> manager = reportingLineRepository.findActiveManagerNameByEmployeeId(employee.getId());
//                managerName = manager.orElse("N/A");
//            } catch (Exception e) {
//                log.warn("Could not fetch manager for employee {}: {}", employee.getId(), e.getMessage());
//                // managerName stays "N/A"
//            }
//        }
//        
//        boolean isOverridden = entity.getFinalRecommendation() != null && 
//                               !entity.getFinalRecommendation().equals(entity.getAutoRecommendation());
//        
//        String ratingLabel = getRatingLabel(entity.getRatingValue());
//        
//        return PromotionRecommendationDTO.builder()
//                .id(entity.getId())
//                .appraisalCycleId(cycleId)
//                .cycleName(cycle != null ? cycle.getName() : "N/A")
//                .employeeId(entity.getEmployeeId())
//                .employeeName(employee != null ? employee.getStaffName() : "N/A")
//                .employeeNo(employee != null ? employee.getStaffNo() : "N/A")
//                .currentPosition(employee != null && employee.getPosition() != null ? 
//                                 employee.getPosition().getName() : "N/A")
//                .currentLevel(employee != null && employee.getPosition() != null && 
//                              employee.getPosition().getLevelCode() != null ? 
//                              employee.getPosition().getLevelCode().toString() : "N/A")
//                .department(employee != null && employee.getDepartment() != null ? 
//                           employee.getDepartment().getName() : "N/A")
//                .managerName(managerName)
//                .ratingValue(entity.getRatingValue())
//                .ratingLabel(ratingLabel)
//                .autoRecommendation(entity.getAutoRecommendation())
//                .finalRecommendation(entity.getFinalRecommendation())
//                .overrideReason(entity.getOverrideReason())
//                .hrNotes(entity.getHrNotes())
//                .recommendedPosition(null)
//                .recommendedLevel(entity.getRecommendedLevel())
//                .isOverridden(isOverridden)
//                .hasNotes(entity.getHrNotes() != null && !entity.getHrNotes().isEmpty())
//                .createdAt(entity.getCreatedAt())
//                .updatedAt(entity.getUpdatedAt())
//                .build();
//    }
//    private String getRatingLabel(Integer ratingValue) {
//        if (ratingValue == null) return "N/A";
//        switch (ratingValue) {
//            case 5: return "Excellent";
//            case 4: return "Good";
//            case 3: return "Meet Requirement";
//            case 2: return "Needs Improvement";
//            case 1: return "Unsatisfactory";
//            default: return "N/A";
//        }
//    }
//
//    private Long getDepartmentId(Long employeeId) {
//        return userRepository.findById(employeeId)
//                .map(u -> u.getDepartment() != null ? u.getDepartment().getId() : null)
//                .orElse(null);
//    }
//
//    private Long getPositionId(Long employeeId) {
//        return userRepository.findById(employeeId)
//                .map(u -> u.getPosition() != null ? u.getPosition().getId() : null)
//                .orElse(null);
//    }
//
//    // ==================== RATING SCALE METHODS ====================
//    
//    private RatingScaleDefinitionDTO getRatingScaleDefinition() {
//        try {
//            Optional<RatingScaleEntity> ratingScaleOpt = ratingScaleRepository
//                    .findByTypeAndIsDefaultTrue("FINAL_REPORT");
//
//            if (ratingScaleOpt.isEmpty()) {
//                log.warn("No default FINAL_REPORT rating scale found - using fallback");
//                return getFallbackRatingScaleDefinition();
//            }
//
//            RatingScaleEntity ratingScale = ratingScaleOpt.get();
//            String scaleDefinitionJson = ratingScale.getScaleDefinition();
//
//            if (scaleDefinitionJson == null || scaleDefinitionJson.isEmpty()) {
//                log.warn("Scale definition is empty for FINAL_REPORT rating scale");
//                return getFallbackRatingScaleDefinition();
//            }
//
//            com.fasterxml.jackson.databind.JsonNode rootNode = objectMapper.readTree(scaleDefinitionJson);
//            com.fasterxml.jackson.databind.JsonNode rangesNode = rootNode.get("ranges");
//
//            List<RatingRangeDTO> ranges = new ArrayList<>();
//
//            if (rangesNode != null && rangesNode.isArray()) {
//                for (com.fasterxml.jackson.databind.JsonNode rangeNode : rangesNode) {
//                    RatingRangeDTO range = RatingRangeDTO.builder()
//                            .min(BigDecimal.valueOf(rangeNode.get("min").asDouble()))
//                            .max(BigDecimal.valueOf(rangeNode.get("max").asDouble()))
//                            .label(rangeNode.get("label").asText())
//                            .promotion(rangeNode.has("promotion") ? 
//                                       rangeNode.get("promotion").asText() : "")
//                            .build();
//                    ranges.add(range);
//                }
//            }
//
//            ranges.sort((a, b) -> b.getMin().compareTo(a.getMin()));
//
//            return RatingScaleDefinitionDTO.builder()
//                    .name(ratingScale.getName())
//                    .type("FINAL_REPORT")
//                    .isDefault(true)
//                    .ranges(ranges)
//                    .build();
//
//        } catch (Exception e) {
//            log.error("Error parsing rating scale definition: {}", e.getMessage(), e);
//            return getFallbackRatingScaleDefinition();
//        }
//    }
//
//    private RatingScaleDefinitionDTO getFallbackRatingScaleDefinition() {
//        List<RatingRangeDTO> ranges = Arrays.asList(
//                RatingRangeDTO.builder().min(BigDecimal.valueOf(86)).max(BigDecimal.valueOf(100))
//                        .label("Excellent").promotion("Strongly Recommended").build(),
//                RatingRangeDTO.builder().min(BigDecimal.valueOf(71)).max(BigDecimal.valueOf(85))
//                        .label("Good").promotion("Eligible").build(),
//                RatingRangeDTO.builder().min(BigDecimal.valueOf(60)).max(BigDecimal.valueOf(70))
//                        .label("Meet requirement").promotion("Possible").build(),
//                RatingRangeDTO.builder().min(BigDecimal.valueOf(40)).max(BigDecimal.valueOf(59))
//                        .label("Needs improvement").promotion("Not Eligible").build(),
//                RatingRangeDTO.builder().min(BigDecimal.valueOf(0)).max(BigDecimal.valueOf(39))
//                        .label("Unsatisfactory").promotion("Not Eligible").build()
//        );
//        return RatingScaleDefinitionDTO.builder()
//                .name("Fallback Rating Scale")
//                .type("FINAL_REPORT")
//                .isDefault(true)
//                .ranges(ranges)
//                .build();
//    }
//
//    private RatingInfo calculateRatingByScore(BigDecimal score, RatingScaleDefinitionDTO ratingScale) {
//        if (score == null || ratingScale == null || ratingScale.getRanges() == null) {
//            return RatingInfo.builder()
//                    .ratingValue(0)
//                    .ratingLabel("N/A")
//                    .promotionRecommendation("N/A")
//                    .build();
//        }
//
//        for (RatingRangeDTO range : ratingScale.getRanges()) {
//            if (range.isInRange(score)) {
//                int ratingValue = mapLabelToRatingValue(range.getLabel());
//                return RatingInfo.builder()
//                        .ratingValue(ratingValue)
//                        .ratingLabel(range.getLabel())
//                        .promotionRecommendation(range.getPromotion())
//                        .build();
//            }
//        }
//
//        return RatingInfo.builder()
//                .ratingValue(0)
//                .ratingLabel("Unknown")
//                .promotionRecommendation("N/A")
//                .build();
//    }
//
//    private int mapLabelToRatingValue(String label) {
//        if (label == null) return 0;
//        switch (label.toLowerCase()) {
//            case "excellent":
//            case "outstanding":
//                return 5;
//            case "good":
//                return 4;
//            case "meet requirement":
//                return 3;
//            case "needs improvement":
//                return 2;
//            case "unsatisfactory":
//                return 1;
//            default:
//                return 0;
//        }
//    }
//
//    @lombok.Builder
//    @lombok.Data
//    @lombok.NoArgsConstructor
//    @lombok.AllArgsConstructor
//    private static class RatingInfo {
//        private int ratingValue;
//        private String ratingLabel;
//        private String promotionRecommendation;
//    }
//
//    @Autowired
//    private ReportingLineRepository reportingLineRepository;
//}


package com.spring.service;

import com.spring.dto.*;
import com.spring.model.*;
import com.spring.repository.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
public class PromotionRecommendationService {

    @Autowired
    private PromotionRecommendationRepository recommendationRepository;

    @Autowired
    private ReportService reportService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PositionRepository positionRepository;

    @Autowired
    private AppraisalCycleRepository appraisalCycleRepository;

    @Autowired
    private FinalPerformanceRatingRepository finalPerformanceRatingRepository;

    @Autowired
    private RatingScaleRepository ratingScaleRepository;

    @Autowired
    private ReportingLineRepository reportingLineRepository;

    private final com.fasterxml.jackson.databind.ObjectMapper objectMapper = new com.fasterxml.jackson.databind.ObjectMapper();

    // ==================== RECOMMENDATION MAPPING ====================
    
    private static final Map<Integer, String> RECOMMENDATION_MAP = Map.of(
        5, "Strongly Recommended",
        4, "Eligible",
        3, "Possible",
        2, "Not Eligible",
        1, "Not Eligible"
    );

    // ==================== GENERATE RECOMMENDATIONS FROM RATED EMPLOYEES ====================
    
    //@Transactional
    public List<PromotionRecommendationDTO> generateRecommendationsFromRatedEmployees(
            Long cycleId, 
            List<EmployeePerformanceDataDTO> ratedEmployees,
            Long currentUserId) {
        
        log.info("Generating recommendations from rated employees for cycle: {}", cycleId);
        
        if (ratedEmployees == null || ratedEmployees.isEmpty()) {
            log.warn("No rated employees provided for cycle: {}", cycleId);
            return new ArrayList<>();
        }
        
        List<PromotionRecommendationDTO> results = new ArrayList<>();
        
        for (EmployeePerformanceDataDTO emp : ratedEmployees) {
            try {
                Long employeeId = emp.getEmployeeId();
                Integer ratingValue = emp.getRatingValue();
                
                if (ratingValue == null) {
                    log.warn("Rating value is null for employee: {}", employeeId);
                    continue;
                }
                
                log.debug("Processing employee: {}, rating: {}", employeeId, ratingValue);
                
                Optional<PromotionRecommendationEntity> existing = recommendationRepository
                        .findByAppraisalCycleIdAndEmployeeId(cycleId, employeeId);
                
                PromotionRecommendationEntity entity;
                if (existing.isPresent()) {
                    entity = existing.get();
                    log.debug("Existing recommendation found for employee: {}", employeeId);
                } else {
                    UserEntity employee = userRepository.findById(employeeId).orElse(null);
                    if (employee == null) {
                        log.warn("Employee not found: {}", employeeId);
                        continue;
                    }
                    
                    String autoRecommendation = RECOMMENDATION_MAP.getOrDefault(ratingValue, "Not Eligible");
                    String recommendedPosition = null;
                    String recommendedLevel = getRecommendedLevel(employee, ratingValue);
                    
                    entity = PromotionRecommendationEntity.builder()
                            .appraisalCycleId(cycleId)
                            .employeeId(employeeId)
                            .ratingValue(ratingValue)
                            .autoRecommendation(autoRecommendation)
                            .finalRecommendation(autoRecommendation)
                            .recommendedPosition(recommendedPosition)
                            .recommendedLevel(recommendedLevel)
                            .createdBy(currentUserId)
                            .build();
                    
                    entity = recommendationRepository.save(entity);
                    log.debug("Created new recommendation for employee: {}", employeeId);
                }
                
                results.add(convertToDTO(entity, cycleId));
            } catch (Exception e) {
                log.error("Error processing employee {}: {}", emp.getEmployeeId(), e.getMessage(), e);
            }
        }
        
        log.info("Generated {} recommendations from rated employees for cycle: {}", results.size(), cycleId);
        return results;
    }
    
    // ==================== GENERATE RECOMMENDATIONS FROM REPORT SERVICE ====================
    
    //@Transactional
    public List<PromotionRecommendationDTO> generateRecommendationsFromReportService(Long cycleId, Long currentUserId) {
        log.info("Generating recommendations from ReportService for cycle: {}", cycleId);
        
        List<EmployeePerformanceDataDTO> allEmployees = reportService.getEmployeePerformanceDataByCycle(cycleId);
        
        if (allEmployees == null || allEmployees.isEmpty()) {
            log.warn("No employee performance data found for cycle: {}", cycleId);
            return new ArrayList<>();
        }
        
        log.info("Found {} employees with performance data for cycle: {}", allEmployees.size(), cycleId);
        
        // ✅ Get rating scale from database (NO HARDCODE)
        RatingScaleDefinitionDTO ratingScaleDefinition = getRatingScaleDefinitionFromDB();
        
        if (ratingScaleDefinition == null) {
            log.error("Cannot generate recommendations - no rating scale found in database");
            return new ArrayList<>();
        }
        
        for (EmployeePerformanceDataDTO emp : allEmployees) {
            RatingInfo ratingInfo = calculateRatingByScore(emp.getAvgScore(), ratingScaleDefinition);
            emp.setRatingValue(ratingInfo.getRatingValue());
            emp.setRatingLabel(ratingInfo.getRatingLabel());
            emp.setPromotionRecommendation(ratingInfo.getPromotionRecommendation());
        }
        
        List<EmployeePerformanceDataDTO> ratedEmployees = allEmployees.stream()
                .filter(emp -> emp.getRatingValue() != null && emp.getRatingValue() >= 1 && emp.getRatingValue() <= 5)
                .collect(Collectors.toList());
        
        log.info("Found {} employees with valid ratings", ratedEmployees.size());
        
        return generateRecommendationsFromRatedEmployees(cycleId, ratedEmployees, currentUserId);
    }
    
    // ==================== GENERATE RECOMMENDATIONS FOR CYCLE ====================
    
    //@Transactional
    public List<PromotionRecommendationDTO> generateRecommendationsForCycle(Long cycleId, Long currentUserId) {
        log.info("Generating recommendations for cycle: {}", cycleId);
        
        Optional<AppraisalCycleEntity> cycleOpt = appraisalCycleRepository.findById(cycleId);
        if (cycleOpt.isEmpty()) {
            log.warn("Cycle not found: {}", cycleId);
            throw new RuntimeException("Cycle not found with id: " + cycleId);
        }
        
        AppraisalCycleEntity cycle = cycleOpt.get();
        log.info("Cycle found: {} (Status: {})", cycle.getName(), cycle.getStatus());
        
        // Check if recommendations already exist
        List<PromotionRecommendationEntity> existing = recommendationRepository
                .findByAppraisalCycleId(cycleId);
        
        if (existing != null && !existing.isEmpty()) {
            log.info("Recommendations already exist for cycle: {}. Returning {} existing recommendations.", 
                     cycleId, existing.size());
            return existing.stream()
                    .map(e -> convertToDTO(e, cycleId))
                    .collect(Collectors.toList());
        }
        
        log.info("No existing recommendations found for cycle: {}. Generating new ones.", cycleId);
        
        // Try to get from final_performance_ratings table first
        List<FinalPerformanceRatingEntity> ratings = finalPerformanceRatingRepository
                .findByAppraisalCycleId(cycleId);
        
        if (ratings != null && !ratings.isEmpty()) {
            log.info("Found {} ratings in final_performance_ratings table", ratings.size());
            List<PromotionRecommendationDTO> results = new ArrayList<>();
            
            for (FinalPerformanceRatingEntity rating : ratings) {
                try {
                    Long employeeId = rating.getEmployee().getId();
                    Integer ratingValue = rating.getRatingValue();
                    
                    if (ratingValue == null) {
                        log.warn("Rating value is null for employee: {}", employeeId);
                        continue;
                    }
                    
                    UserEntity employee = rating.getEmployee();
                    String autoRecommendation = RECOMMENDATION_MAP.getOrDefault(ratingValue, "Not Eligible");
                    String recommendedPosition = null;
                    String recommendedLevel = getRecommendedLevel(employee, ratingValue);
                    
                    PromotionRecommendationEntity entity = PromotionRecommendationEntity.builder()
                            .appraisalCycleId(cycleId)
                            .employeeId(employeeId)
                            .ratingValue(ratingValue)
                            .autoRecommendation(autoRecommendation)
                            .finalRecommendation(autoRecommendation)
                            .recommendedPosition(recommendedPosition)
                            .recommendedLevel(recommendedLevel)
                            .createdBy(currentUserId)
                            .build();
                    
                    entity = recommendationRepository.save(entity);
                    results.add(convertToDTO(entity, cycleId));
                } catch (Exception e) {
                    log.error("Error processing rating: {}", e.getMessage(), e);
                }
            }
            
            if (!results.isEmpty()) {
                log.info("Generated {} recommendations from final_performance_ratings table", results.size());
                return results;
            }
        }
        
        // Fallback: generate from ReportService
        log.info("No ratings found in final_performance_ratings table, falling back to ReportService");
        return generateRecommendationsFromReportService(cycleId, currentUserId);
    }
    
    // ==================== GET RECOMMENDATIONS ====================
    
    @Transactional(readOnly = true)
    public List<PromotionRecommendationDTO> getRecommendationsByCycle(PromotionRecommendationFilterRequestDTO filter) {
        log.info("Getting recommendations for cycle: {}", filter.getCycleId());

        try {
            if (filter == null || filter.getCycleId() == null || filter.getCycleId() == 0) {
                log.warn("Invalid filter: cycleId is null or 0");
                return new ArrayList<>();
            }

            List<PromotionRecommendationEntity> entities = recommendationRepository
                    .findByAppraisalCycleId(filter.getCycleId());

            if (entities == null || entities.isEmpty()) {
                log.info("No recommendations found for cycle: {}", filter.getCycleId());
                return new ArrayList<>();
            }

            log.info("Found {} recommendations for cycle: {}", entities.size(), filter.getCycleId());

            List<PromotionRecommendationDTO> dtos = new ArrayList<>();
            
            for (PromotionRecommendationEntity entity : entities) {
                try {
                    dtos.add(convertToDTO(entity, filter.getCycleId()));
                } catch (Exception e) {
                    log.error("Error converting entity {}, skipping: {}", entity.getId(), e.getMessage());
                }
            }

            // Apply filters
            if (filter.getDepartmentId() != null) {
                dtos = dtos.stream()
                        .filter(d -> filter.getDepartmentId().equals(getDepartmentId(d.getEmployeeId())))
                        .collect(Collectors.toList());
            }

            if (filter.getPositionId() != null) {
                dtos = dtos.stream()
                        .filter(d -> filter.getPositionId().equals(getPositionId(d.getEmployeeId())))
                        .collect(Collectors.toList());
            }

            if (filter.getRecommendationFilter() != null && !"ALL".equals(filter.getRecommendationFilter())) {
                dtos = dtos.stream()
                        .filter(d -> filter.getRecommendationFilter().equals(d.getDisplayRecommendationValue()))
                        .collect(Collectors.toList());
            }

            if (Boolean.TRUE.equals(filter.getOnlyWithNotes())) {
                dtos = dtos.stream()
                        .filter(d -> d.getHrNotes() != null && !d.getHrNotes().isEmpty())
                        .collect(Collectors.toList());
            }

            if (Boolean.TRUE.equals(filter.getOnlyOverridden())) {
                dtos = dtos.stream()
                        .filter(PromotionRecommendationDTO::isOverridden)
                        .collect(Collectors.toList());
            }

            log.info("Returning {} recommendations after filters", dtos.size());
            return dtos;
            
        } catch (Exception e) {
            log.error("Error in getRecommendationsByCycle: {}", e.getMessage(), e);
            return new ArrayList<>();
        }
    }
    
    // ==================== UPDATE OPERATIONS ====================

    @Transactional
    public PromotionRecommendationDTO updateHrNotes(Long id, String notes, Long currentUserId) {
        log.info("Updating HR notes for recommendation: {}", id);
        
        Optional<PromotionRecommendationEntity> opt = recommendationRepository.findById(id);
        if (opt.isEmpty()) {
            throw new RuntimeException("Recommendation not found: " + id);
        }

        PromotionRecommendationEntity entity = opt.get();
        entity.setHrNotes(notes);
        entity.setUpdatedBy(currentUserId);
        
        entity = recommendationRepository.save(entity);
        
        return convertToDTO(entity, entity.getAppraisalCycleId());
    }

    @Transactional
    public PromotionRecommendationDTO overrideRecommendation(Long id, String finalRecommendation, 
                                                              String reason, Long currentUserId) {
        log.info("Overriding recommendation: {} to {}", id, finalRecommendation);
        
        Optional<PromotionRecommendationEntity> opt = recommendationRepository.findById(id);
        if (opt.isEmpty()) {
            throw new RuntimeException("Recommendation not found: " + id);
        }

        PromotionRecommendationEntity entity = opt.get();
        
        UserEntity employee = userRepository.findById(entity.getEmployeeId()).orElse(null);
        
        String newRecommendedLevel = calculateLevelByRecommendation(employee, finalRecommendation);
        
        entity.setFinalRecommendation(finalRecommendation);
        entity.setOverrideReason(reason);
        entity.setRecommendedLevel(newRecommendedLevel);
        entity.setUpdatedBy(currentUserId);
        
        entity = recommendationRepository.save(entity);
        
        return convertToDTO(entity, entity.getAppraisalCycleId());
    }

    private String calculateLevelByRecommendation(UserEntity employee, String recommendation) {
        if (employee == null || employee.getPosition() == null) {
            return "N/A";
        }
        
        String currentLevel = employee.getPosition().getLevelCode().toString();
        
        if ("Strongly Recommended".equals(recommendation)) {
            Integer levelNum = employee.getPosition().getLevelNumber();
            if (levelNum != null && levelNum > 1) {
                return "L" + String.format("%02d", levelNum - 1);
            }
        }
        
        return currentLevel;
    }
    
    @Transactional
    public PromotionRecommendationDTO updateRecommendedLevel(Long id, String level, Long currentUserId) {
        log.info("Updating recommended level for recommendation: {}", id);
        
        Optional<PromotionRecommendationEntity> opt = recommendationRepository.findById(id);
        if (opt.isEmpty()) {
            throw new RuntimeException("Recommendation not found: " + id);
        }

        PromotionRecommendationEntity entity = opt.get();
        if (level != null) entity.setRecommendedLevel(level);
        entity.setUpdatedBy(currentUserId);
        
        entity = recommendationRepository.save(entity);
        
        return convertToDTO(entity, entity.getAppraisalCycleId());
    }

    // ==================== BATCH UPDATE ====================

    @Transactional
    public List<PromotionRecommendationDTO> batchUpdateNotes(Map<Long, String> notesMap, Long currentUserId) {
        List<PromotionRecommendationDTO> results = new ArrayList<>();
        
        for (Map.Entry<Long, String> entry : notesMap.entrySet()) {
            try {
                PromotionRecommendationDTO dto = updateHrNotes(entry.getKey(), entry.getValue(), currentUserId);
                results.add(dto);
            } catch (Exception e) {
                log.error("Failed to update notes for recommendation {}: {}", entry.getKey(), e.getMessage());
            }
        }
        
        return results;
    }

    // ==================== CHECK IF RECOMMENDATIONS EXIST ====================
    
    @Transactional(readOnly = true)
    public boolean hasRecommendations(Long cycleId) {
        List<PromotionRecommendationEntity> entities = recommendationRepository
                .findByAppraisalCycleId(cycleId);
        return entities != null && !entities.isEmpty();
    }
    
    @Transactional(readOnly = true)
    public long getRecommendationCount(Long cycleId) {
        List<PromotionRecommendationEntity> entities = recommendationRepository
                .findByAppraisalCycleId(cycleId);
        return entities != null ? entities.size() : 0;
    }

    // ==================== HELPER METHODS ====================

    private String getRecommendedLevel(UserEntity employee, Integer ratingValue) {
        if (employee.getPosition() == null || employee.getPosition().getLevelCode() == null) {
            return "N/A";
        }
        
        String currentLevel = employee.getPosition().getLevelCode().toString();
        String recommendation = RECOMMENDATION_MAP.getOrDefault(ratingValue, "Not Eligible");
        
        if ("Strongly Recommended".equals(recommendation)) {
            Integer levelNum = employee.getPosition().getLevelNumber();
            if (levelNum != null && levelNum > 1) {
                return "L" + String.format("%02d", levelNum - 1);
            }
        }
        
        return currentLevel;
    }

    private String getRecommendedPosition(UserEntity employee, Integer ratingValue) {
        return null;
    }

    private PromotionRecommendationDTO convertToDTO(PromotionRecommendationEntity entity, Long cycleId) {
        UserEntity employee = userRepository.findById(entity.getEmployeeId()).orElse(null);
        AppraisalCycleEntity cycle = appraisalCycleRepository.findById(cycleId).orElse(null);
        
        String managerName = "N/A";
        
        if (employee != null) {
            try {
                Optional<String> manager = reportingLineRepository.findActiveManagerNameByEmployeeId(employee.getId());
                managerName = manager.orElse("N/A");
            } catch (Exception e) {
                log.warn("Could not fetch manager for employee {}: {}", employee.getId(), e.getMessage());
            }
        }
        
        boolean isOverridden = entity.getFinalRecommendation() != null && 
                               !entity.getFinalRecommendation().equals(entity.getAutoRecommendation());
        
        String ratingLabel = getRatingLabel(entity.getRatingValue());
        
        return PromotionRecommendationDTO.builder()
                .id(entity.getId())
                .appraisalCycleId(cycleId)
                .cycleName(cycle != null ? cycle.getName() : "N/A")
                .employeeId(entity.getEmployeeId())
                .employeeName(employee != null ? employee.getStaffName() : "N/A")
                .employeeNo(employee != null ? employee.getStaffNo() : "N/A")
                .currentPosition(employee != null && employee.getPosition() != null ? 
                                 employee.getPosition().getName() : "N/A")
                .currentLevel(employee != null && employee.getPosition() != null && 
                              employee.getPosition().getLevelCode() != null ? 
                              employee.getPosition().getLevelCode().toString() : "N/A")
                .department(employee != null && employee.getDepartment() != null ? 
                           employee.getDepartment().getName() : "N/A")
                .managerName(managerName)
                .ratingValue(entity.getRatingValue())
                .ratingLabel(ratingLabel)
                .autoRecommendation(entity.getAutoRecommendation())
                .finalRecommendation(entity.getFinalRecommendation())
                .overrideReason(entity.getOverrideReason())
                .hrNotes(entity.getHrNotes())
                .recommendedPosition(null)
                .recommendedLevel(entity.getRecommendedLevel())
                .isOverridden(isOverridden)
                .hasNotes(entity.getHrNotes() != null && !entity.getHrNotes().isEmpty())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
    
    private String getRatingLabel(Integer ratingValue) {
        if (ratingValue == null) return "N/A";
        switch (ratingValue) {
            case 5: return "Excellent";
            case 4: return "Good";
            case 3: return "Meet Requirement";
            case 2: return "Needs Improvement";
            case 1: return "Unsatisfactory";
            default: return "N/A";
        }
    }

    private Long getDepartmentId(Long employeeId) {
        return userRepository.findById(employeeId)
                .map(u -> u.getDepartment() != null ? u.getDepartment().getId() : null)
                .orElse(null);
    }

    private Long getPositionId(Long employeeId) {
        return userRepository.findById(employeeId)
                .map(u -> u.getPosition() != null ? u.getPosition().getId() : null)
                .orElse(null);
    }

    // ==================== RATING SCALE METHODS (NO HARDCODE) ====================
    
    /**
     * Get Rating Scale Definition from database ONLY
     * Returns null if not found - NO HARDCODE FALLBACK
     */
    private RatingScaleDefinitionDTO getRatingScaleDefinitionFromDB() {
        try {
            log.info("Fetching FINAL_REPORT rating scale from database");
            
            Optional<RatingScaleEntity> ratingScaleOpt = ratingScaleRepository
                    .findByTypeAndIsDefaultTrue("FINAL_REPORT");

            if (ratingScaleOpt.isEmpty()) {
                log.error("❌ No FINAL_REPORT rating scale found in database!");
                return null;
            }

            RatingScaleEntity ratingScale = ratingScaleOpt.get();
            String scaleDefinitionJson = ratingScale.getScaleDefinition();

            if (scaleDefinitionJson == null || scaleDefinitionJson.isEmpty()) {
                log.error("❌ Scale definition is empty for rating scale: {}", ratingScale.getName());
                return null;
            }

            log.info("Parsing rating scale: {} (ID: {})", ratingScale.getName(), ratingScale.getId());
            
            com.fasterxml.jackson.databind.JsonNode rootNode = objectMapper.readTree(scaleDefinitionJson);
            com.fasterxml.jackson.databind.JsonNode rangesNode = rootNode.get("ranges");

            if (rangesNode == null || !rangesNode.isArray()) {
                log.error("❌ No 'ranges' array found in rating scale: {}", ratingScale.getName());
                return null;
            }

            List<RatingRangeDTO> ranges = new ArrayList<>();

            for (com.fasterxml.jackson.databind.JsonNode rangeNode : rangesNode) {
                BigDecimal min = BigDecimal.valueOf(rangeNode.get("min").asDouble());
                BigDecimal max = BigDecimal.valueOf(rangeNode.get("max").asDouble());
                String label = rangeNode.get("label").asText();
                String promotion = rangeNode.has("promotion") ? rangeNode.get("promotion").asText() : "";
                
                RatingRangeDTO range = RatingRangeDTO.builder()
                        .min(min)
                        .max(max)
                        .label(label)
                        .promotion(promotion)
                        .build();
                ranges.add(range);
                log.debug("Added range: {}-{} = {} ({})", min, max, label, promotion);
            }

            ranges.sort((a, b) -> b.getMin().compareTo(a.getMin()));

            log.info("✅ Successfully parsed {} ranges from rating scale: {}", ranges.size(), ratingScale.getName());

            return RatingScaleDefinitionDTO.builder()
                    .name(ratingScale.getName())
                    .type(ratingScale.getType())
                    .isDefault(ratingScale.getIsDefault())
                    .ranges(ranges)
                    .build();

        } catch (Exception e) {
            log.error("❌ Error loading rating scale from database: {}", e.getMessage(), e);
            return null;
        }
    }

    private RatingInfo calculateRatingByScore(BigDecimal score, RatingScaleDefinitionDTO ratingScale) {
        if (score == null || ratingScale == null || ratingScale.getRanges() == null) {
            log.warn("Cannot calculate rating: score={}, ratingScale={}", score, ratingScale);
            return RatingInfo.builder()
                    .ratingValue(0)
                    .ratingLabel("N/A")
                    .promotionRecommendation("N/A")
                    .build();
        }

        for (RatingRangeDTO range : ratingScale.getRanges()) {
            if (range.isInRange(score)) {
                int ratingValue = mapLabelToRatingValue(range.getLabel());
                log.debug("Score {} falls in range {}-{}: Label={}, Promotion={}", 
                         score, range.getMin(), range.getMax(), range.getLabel(), range.getPromotion());
                return RatingInfo.builder()
                        .ratingValue(ratingValue)
                        .ratingLabel(range.getLabel())
                        .promotionRecommendation(range.getPromotion())
                        .build();
            }
        }

        log.warn("Score {} not found in any range", score);
        return RatingInfo.builder()
                .ratingValue(0)
                .ratingLabel("Unknown")
                .promotionRecommendation("N/A")
                .build();
    }

    private int mapLabelToRatingValue(String label) {
        if (label == null) return 0;
        switch (label.toLowerCase().trim()) {
            case "excellent":
            case "outstanding":
                return 5;
            case "good":
                return 4;
            case "meet requirement":
                return 3;
            case "need improvement":      // ✅ ADD THIS
            case "needs improvement":      // ✅ ADD THIS
                return 2;
            case "unsatisfactory":
                return 1;
            default:
                log.warn("Unknown rating label: {}", label);
                return 0;
        }
    }

    // ==================== INNER CLASS ====================
    
    @lombok.Builder
    @lombok.Data
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    private static class RatingInfo {
        private int ratingValue;
        private String ratingLabel;
        private String promotionRecommendation;
    }
}