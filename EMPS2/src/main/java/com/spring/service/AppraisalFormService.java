//
//package com.spring.service;
//
//import java.time.LocalDateTime;
//import java.util.ArrayList;
//import java.util.HashMap;
//import java.util.HashSet;
//import java.util.List;
//import java.util.Map;
//import java.util.Set;
//import java.util.stream.Collectors;
//
//import org.modelmapper.ModelMapper;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import com.fasterxml.jackson.core.JsonProcessingException;
//import com.fasterxml.jackson.core.type.TypeReference;
//import com.fasterxml.jackson.databind.ObjectMapper;
//import com.spring.dto.AppraisalFormTemplateDto;
//import com.spring.dto.CreateAppraisalFormDto;
//import com.spring.dto.RatingScaleDTO;
//import com.spring.model.AppraisalFormTemplateEntity;
//import com.spring.model.FormulaConfigEntity;
//import com.spring.model.RatingScaleEntity;
//import com.spring.model.UserEntity;
//import com.spring.repository.AppraisalFormTemplateRepository;
//import com.spring.repository.AppraisalTemplateDetailRepository;
//import com.spring.repository.AppraisalTemplateRepository;
//import com.spring.repository.FormulaConfigRepository;
//import com.spring.repository.RatingScaleRepository;
//import com.spring.repository.ReportingLineRepository;
//import com.spring.repository.UserRepository;
//
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class AppraisalFormService {
//    
//    private final AppraisalFormTemplateRepository formTemplateRepository;
//    private final AppraisalTemplateRepository templateRepository;
//    private final AppraisalTemplateDetailRepository templateDetailRepository;
//    private final UserRepository userRepository;
//    private final ObjectMapper objectMapper;
//    private final ModelMapper modelMapper;
//    private final FormulaConfigRepository formulaConfigRepository;
//    private final FormulaService formulaService;
//    private final RatingScaleRepository ratingScaleRepository;
//    private final PermissionService permissionService;
//    private final ReportingLineRepository reportingLineRepository;
////    private final AppraisalFormImportService formImportService;
//    
//    @Transactional
//    public AppraisalFormTemplateDto createAppraisalForm(CreateAppraisalFormDto createDto) {
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentAdmin = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("Admin not found"));
//        
//        if (formTemplateRepository.existsByNameAndIsActiveTrue(createDto.getName())) {
//            throw new RuntimeException("Appraisal form with name '" + createDto.getName() + "' already exists");
//        }
//        
//        FormulaConfigEntity formulaConfig = null;
//        if (createDto.getFormulaConfigId() != null) {
//            formulaConfig = formulaConfigRepository.findById(createDto.getFormulaConfigId())
//                .orElseThrow(() -> new RuntimeException("Formula configuration not found"));
//            if (!"APPRAISAL".equals(formulaConfig.getModuleType())) {
//                throw new RuntimeException("Formula must be of type 'APPRAISAL'");
//            }
//        }
//        
//        RatingScaleEntity ratingScaleEntity = null;
//        Map<String, Object> ratingScaleMap = null;
//        
//        if (createDto.getRatingScaleId() != null) {
//            ratingScaleEntity = ratingScaleRepository.findById(createDto.getRatingScaleId())
//                .orElseThrow(() -> new RuntimeException("Rating scale not found"));
//            try {
//                ratingScaleMap = objectMapper.readValue(ratingScaleEntity.getScaleDefinition(), 
//                    new TypeReference<Map<String, Object>>() {});
//            } catch (Exception e) {
//                throw new RuntimeException("Error parsing rating scale definition", e);
//            }
//        } else if (createDto.getRatingScale() != null && !createDto.getRatingScale().isEmpty()) {
//            // ✅ Convert simple Map<String, String> to rating scale format
//            ratingScaleMap = convertSimpleRatingScaleToMap(createDto.getRatingScale());
//        } else {
//            throw new RuntimeException("Rating scale is required");
//        }
//        
//        String sectionsJson = buildSectionsJson(createDto.getSections());
//        
//        AppraisalFormTemplateEntity formTemplate = new AppraisalFormTemplateEntity();
//        formTemplate.setName(createDto.getName());
//        formTemplate.setVersion(1);
//        formTemplate.setSections(sectionsJson);
//        formTemplate.setRatingScale(ratingScaleMap);
//        formTemplate.setRatingScaleEntity(ratingScaleEntity);
//        formTemplate.setFormulaConfig(formulaConfig);
//        formTemplate.setIsActive(true);
//        formTemplate.setCreatedByAdmin(currentAdmin);
//        formTemplate.setCreatedAt(LocalDateTime.now());
//        
//        AppraisalFormTemplateEntity savedForm = formTemplateRepository.save(formTemplate);
//        
//        log.info("✅ Created new appraisal form: {} (ID: {})", savedForm.getName(), savedForm.getId());
//        
//        return convertToDto(savedForm);
//    }
//    
//    @Transactional
//    public AppraisalFormTemplateDto updateAppraisalForm(Long id, CreateAppraisalFormDto updateDto) {
//        AppraisalFormTemplateEntity existingForm = formTemplateRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Appraisal form not found with id: " + id));
//        
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentAdmin = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("Admin not found"));
//        
//        FormulaConfigEntity formulaConfig = null;
//        if (updateDto.getFormulaConfigId() != null) {
//            formulaConfig = formulaConfigRepository.findById(updateDto.getFormulaConfigId())
//                .orElseThrow(() -> new RuntimeException("Formula configuration not found"));
//            if (!"APPRAISAL".equals(formulaConfig.getModuleType())) {
//                throw new RuntimeException("Formula must be of type 'APPRAISAL'");
//            }
//        }
//        
//        RatingScaleEntity ratingScaleEntity = null;
//        Map<String, Object> ratingScaleMap = null;
//        
//        if (updateDto.getRatingScaleId() != null) {
//            ratingScaleEntity = ratingScaleRepository.findById(updateDto.getRatingScaleId())
//                .orElseThrow(() -> new RuntimeException("Rating scale not found"));
//            try {
//                ratingScaleMap = objectMapper.readValue(ratingScaleEntity.getScaleDefinition(), 
//                    new TypeReference<Map<String, Object>>() {});
//            } catch (Exception e) {
//                throw new RuntimeException("Error parsing rating scale definition", e);
//            }
//        } else if (updateDto.getRatingScale() != null && !updateDto.getRatingScale().isEmpty()) {
//            ratingScaleMap = convertSimpleRatingScaleToMap(updateDto.getRatingScale());
//        } else {
//            ratingScaleMap = existingForm.getRatingScale();
//        }
//        
//        String sectionsJson = buildSectionsJson(updateDto.getSections());
//        
//        AppraisalFormTemplateEntity newVersionForm = new AppraisalFormTemplateEntity();
//        newVersionForm.setName(updateDto.getName());
//        newVersionForm.setVersion(existingForm.getVersion() + 1);
//        newVersionForm.setSections(sectionsJson);
//        newVersionForm.setRatingScale(ratingScaleMap);
//        newVersionForm.setRatingScaleEntity(ratingScaleEntity);
//        newVersionForm.setFormulaConfig(formulaConfig);
//        newVersionForm.setIsActive(true);
//        newVersionForm.setCreatedByAdmin(currentAdmin);
//        newVersionForm.setCreatedAt(LocalDateTime.now());
//        
//        AppraisalFormTemplateEntity savedForm = formTemplateRepository.save(newVersionForm);
//        
//        existingForm.setIsActive(false);
//        formTemplateRepository.save(existingForm);
//        
//        log.info("✅ Created new version: {} (v{})", savedForm.getName(), savedForm.getVersion());
//        
//        return convertToDto(savedForm);
//    }
//    
//    /**
//     * ✅ Convert simple Map<String, String> rating scale to database format
//     * Example input: {"5": "Excellent", "4": "Very Good", "3": "Good", "2": "Fair", "1": "Poor"}
//     */
//    private Map<String, Object> convertSimpleRatingScaleToMap(Map<String, String> simpleScale) {
//        Map<String, Object> result = new HashMap<>();
//        
//        if (simpleScale == null || simpleScale.isEmpty()) {
//            return result;
//        }
//        
//        // Store the simple key-value pairs
//        for (Map.Entry<String, String> entry : simpleScale.entrySet()) {
//            result.put(entry.getKey(), entry.getValue());
//        }
//        
//        // Calculate max and min ratings
//        List<Integer> ratings = simpleScale.keySet().stream()
//            .map(Integer::parseInt)
//            .sorted((a, b) -> b - a)
//            .collect(Collectors.toList());
//        
//        if (!ratings.isEmpty()) {
//            int maxRating = ratings.get(0);
//            int minRating = ratings.get(ratings.size() - 1);
//            
//            result.put("maxRating", maxRating);
//            result.put("minRating", minRating);
//            result.put("type", "APPRAISAL");
//            result.put("name", maxRating + "-Point Performance Scale");
//            
//            // Also create levels array for compatibility
//            List<Map<String, Object>> levels = new ArrayList<>();
//            for (Integer rating : ratings) {
//                Map<String, Object> level = new HashMap<>();
//                level.put("rating", rating);
//                level.put("label", simpleScale.get(rating.toString()));
//                level.put("minScore", 0);
//                level.put("maxScore", 100);
//                levels.add(level);
//            }
//            result.put("levels", levels);
//        }
//        
//        return result;
//    }
//    
//    /**
//     * ✅ Calculate score for an appraisal response using formula
//     */
//    @Transactional(readOnly = true)
//    public Map<String, Object> calculateAppraisalScore(Long formTemplateId, Map<Long, Integer> ratings) {
//        AppraisalFormTemplateEntity form = formTemplateRepository.findById(formTemplateId)
//            .orElseThrow(() -> new RuntimeException("Form template not found with id: " + formTemplateId));
//        
//        // Parse sections to get criteria
//        List<AppraisalFormTemplateDto.SectionDto> sections = parseSectionsFromJson(form.getSections());
//        
//        // Get max rating from form's rating scale
//        int maxRating = getMaxRatingFromScale(form.getRatingScale());
//        
//        // Calculate metrics
//        double totalPoints = 0;
//        double totalMaxPoints = 0;
//        int totalQuestions = 0;
//        double totalWeightedPoints = 0;
//        double totalWeight = 0;
//        
//        List<Map<String, Object>> criteriaResults = new ArrayList<>();
//        
//        for (AppraisalFormTemplateDto.SectionDto section : sections) {
//            for (AppraisalFormTemplateDto.SectionDto.CriteriaDto criteria : section.getCriteria()) {
//                Long criteriaId = criteria.getId();
//                Integer rating = ratings.getOrDefault(criteriaId, 0);
//                Double weight = criteria.getWeight() != null ? criteria.getWeight() : 1.0;
//                
//                double weightedPoints = rating * weight;
//                totalPoints += rating;
//                totalWeightedPoints += weightedPoints;
//                totalWeight += weight;
//                totalMaxPoints += maxRating * weight;
//                totalQuestions++;
//                
//                Map<String, Object> criteriaResult = new HashMap<>();
//                criteriaResult.put("criteriaId", criteriaId);
//                criteriaResult.put("criteriaName", criteria.getCriteriaName());
//                criteriaResult.put("sectionName", section.getSectionName());
//                criteriaResult.put("rating", rating);
//                criteriaResult.put("maxRating", maxRating);
//                criteriaResult.put("weight", weight);
//                criteriaResult.put("weightedScore", weightedPoints);
//                criteriaResults.add(criteriaResult);
//            }
//        }
//        
//        // Prepare variables for formula
//        Map<String, Object> variables = new HashMap<>();
//        variables.put("totalPoints", totalPoints);
//        variables.put("totalMaxPoints", totalMaxPoints);
//        variables.put("totalWeightedPoints", totalWeightedPoints);
//        variables.put("totalWeight", totalWeight);
//        variables.put("totalQuestions", (double) totalQuestions);
//        variables.put("avgRating", totalQuestions > 0 ? totalPoints / totalQuestions : 0);
//        
//        double finalScore;
//        String formulaUsed;
//        
//        // Use formula if configured, otherwise use default calculation
//        if (form.getFormulaConfig() != null) {
//            finalScore = formulaService.calculateById(form.getFormulaConfig().getId(), variables);
//            formulaUsed = form.getFormulaConfig().getName();
//            log.info("✅ Calculated score using formula '{}': {}%", formulaUsed, finalScore);
//        } else {
//            // Default calculation: (totalPoints / totalMaxPoints) * 100
//            finalScore = totalMaxPoints > 0 ? (totalPoints / totalMaxPoints) * 100 : 0;
//            finalScore = Math.round(finalScore * 10) / 10.0;
//            formulaUsed = "DEFAULT (totalPoints / totalMaxPoints) * 100";
//            log.info("✅ Calculated score using default formula: {}%", finalScore);
//        }
//        
//        // Prepare response
//        Map<String, Object> result = new HashMap<>();
//        result.put("totalPoints", totalPoints);
//        result.put("totalMaxPoints", totalMaxPoints);
//        result.put("totalQuestions", totalQuestions);
//        result.put("avgRating", Math.round((totalPoints / totalQuestions) * 10) / 10.0);
//        result.put("finalScore", finalScore);
//        result.put("formulaUsed", formulaUsed);
//        result.put("criteriaResults", criteriaResults);
//        
//        return result;
//    }
//    
//    /**
//     * ✅ Preview score with sample data
//     */
//    @Transactional(readOnly = true)
//    public Map<String, Object> previewScore(Long formTemplateId, Map<String, Object> sampleRatings) {
//        AppraisalFormTemplateEntity form = formTemplateRepository.findById(formTemplateId)
//            .orElseThrow(() -> new RuntimeException("Form template not found"));
//        
//        // Parse sample ratings
//        Map<Long, Integer> ratings = new HashMap<>();
//        if (sampleRatings != null) {
//            for (Map.Entry<String, Object> entry : sampleRatings.entrySet()) {
//                try {
//                    Long criteriaId = Long.parseLong(entry.getKey());
//                    Integer rating = entry.getValue() instanceof Number ? 
//                        ((Number) entry.getValue()).intValue() : 
//                        Integer.parseInt(entry.getValue().toString());
//                    ratings.put(criteriaId, rating);
//                } catch (Exception e) {
//                    log.warn("Could not parse rating for key: {}", entry.getKey());
//                }
//            }
//        }
//        
//        return calculateAppraisalScore(formTemplateId, ratings);
//    }
//    
//    /**
//     * ✅ Get formula info for a form
//     */
//    @Transactional(readOnly = true)
//    public FormulaConfigEntity getFormFormula(Long formTemplateId) {
//        AppraisalFormTemplateEntity form = formTemplateRepository.findById(formTemplateId)
//            .orElseThrow(() -> new RuntimeException("Form template not found"));
//        return form.getFormulaConfig();
//    }
//    
//    // ==================== Helper Methods ====================
//    
//    private String buildSectionsJson(List<CreateAppraisalFormDto.SectionDto> sections) {
//        try {
//            Map<String, Object> sectionsMap = new HashMap<>();
//            List<Map<String, Object>> sectionsList = new ArrayList<>();
//            long criteriaId = 1;
//            
//            for (CreateAppraisalFormDto.SectionDto section : sections) {
//                Map<String, Object> sectionMap = new HashMap<>();
//                sectionMap.put("sectionName", section.getSectionName());
//                
//                List<Map<String, Object>> criteriaList = new ArrayList<>();
//                for (CreateAppraisalFormDto.SectionDto.CriteriaDto criteria : section.getCriteria()) {
//                    Map<String, Object> criteriaMap = new HashMap<>();
//                    criteriaMap.put("id", criteriaId++);
//                    criteriaMap.put("criteriaName", criteria.getCriteriaName());
//                    if (criteria.getDescription() != null) {
//                        criteriaMap.put("description", criteria.getDescription());
//                    }
//                    criteriaMap.put("sortOrder", criteria.getSortOrder() != null ? criteria.getSortOrder() : 0);
//                    criteriaMap.put("maxRating", criteria.getMaxRating() != null ? criteria.getMaxRating() : 5);
//                    criteriaMap.put("weight", criteria.getWeight() != null ? criteria.getWeight() : 1.0);
//                    criteriaList.add(criteriaMap);
//                }
//                sectionMap.put("criteria", criteriaList);
//                sectionsList.add(sectionMap);
//            }
//            
//            sectionsMap.put("sections", sectionsList);
//            return objectMapper.writeValueAsString(sectionsMap);
//        } catch (JsonProcessingException e) {
//            throw new RuntimeException("Error building sections JSON", e);
//        }
//    }
//    
//    private List<AppraisalFormTemplateDto.SectionDto> parseSectionsFromJson(String sectionsJson) {
//        try {
//            Map<String, Object> sectionsMap = objectMapper.readValue(sectionsJson, 
//                new TypeReference<Map<String, Object>>() {});
//            @SuppressWarnings("unchecked")
//            List<Map<String, Object>> sectionsList = (List<Map<String, Object>>) sectionsMap.get("sections");
//            
//            List<AppraisalFormTemplateDto.SectionDto> result = new ArrayList<>();
//            
//            for (Map<String, Object> sectionMap : sectionsList) {
//                AppraisalFormTemplateDto.SectionDto sectionDto = new AppraisalFormTemplateDto.SectionDto();
//                sectionDto.setSectionName((String) sectionMap.get("sectionName"));
//                
//                @SuppressWarnings("unchecked")
//                List<Map<String, Object>> criteriaList = (List<Map<String, Object>>) sectionMap.get("criteria");
//                
//                List<AppraisalFormTemplateDto.SectionDto.CriteriaDto> criteriaDtos = new ArrayList<>();
//                for (Map<String, Object> criteriaMap : criteriaList) {
//                    AppraisalFormTemplateDto.SectionDto.CriteriaDto criteriaDto = 
//                            new AppraisalFormTemplateDto.SectionDto.CriteriaDto();
//                    
//                    Object idObj = criteriaMap.get("id");
//                    criteriaDto.setId(idObj instanceof Number ? ((Number) idObj).longValue() : null);
//                    criteriaDto.setCriteriaName((String) criteriaMap.get("criteriaName"));
//                    criteriaDto.setDescription((String) criteriaMap.get("description"));
//                    criteriaDto.setSortOrder(criteriaMap.get("sortOrder") instanceof Number ? 
//                        ((Number) criteriaMap.get("sortOrder")).intValue() : 0);
//                    criteriaDto.setMaxRating(criteriaMap.get("maxRating") instanceof Number ? 
//                        ((Number) criteriaMap.get("maxRating")).intValue() : 5);
//                    criteriaDto.setWeight(criteriaMap.get("weight") instanceof Number ? 
//                        ((Number) criteriaMap.get("weight")).doubleValue() : 1.0);
//                    criteriaDtos.add(criteriaDto);
//                }
//                sectionDto.setCriteria(criteriaDtos);
//                result.add(sectionDto);
//            }
//            return result;
//        } catch (Exception e) {
//            log.error("Error parsing sections JSON", e);
//            return new ArrayList<>();
//        }
//    }
//    
//    public List<AppraisalFormTemplateDto> getAllAppraisalForms() {
//        return formTemplateRepository.findByIsActiveTrueOrderByCreatedAtDesc()
//                .stream()
//                .map(this::convertToDto)
//                .collect(Collectors.toList());
//    }
//    
//    public List<AppraisalFormTemplateDto> getAllAppraisalFormsIncludingInactive() {
//        return formTemplateRepository.findAll()
//                .stream()
//                .map(this::convertToDto)
//                .collect(Collectors.toList());
//    }
//    
//    public AppraisalFormTemplateDto getAppraisalFormById(Long id) {
//        AppraisalFormTemplateEntity form = formTemplateRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Appraisal form not found with id: " + id));
//        return convertToDto(form);
//    }
//    
//    @Transactional
//    public void deleteAppraisalForm(Long id) {
//        AppraisalFormTemplateEntity form = formTemplateRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Appraisal form not found"));
//        form.setIsActive(false);
//        formTemplateRepository.save(form);
//        log.info("Deleted (soft delete) appraisal form: {}", form.getName());
//    }
//    
//    @Transactional
//    public AppraisalFormTemplateDto reactivateAppraisalForm(Long id) {
//        AppraisalFormTemplateEntity form = formTemplateRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Appraisal form not found"));
//        form.setIsActive(true);
//        AppraisalFormTemplateEntity savedForm = formTemplateRepository.save(form);
//        log.info("Reactivated appraisal form: {}", savedForm.getName());
//        return convertToDto(savedForm);
//    }
//    
//    public List<AppraisalFormTemplateDto> getFormVersions(Long formId) {
//        AppraisalFormTemplateEntity originalForm = formTemplateRepository.findById(formId)
//                .orElseThrow(() -> new RuntimeException("Appraisal form not found with id: " + formId));
//        
//        List<AppraisalFormTemplateEntity> allVersions = formTemplateRepository.findByNameOrderByVersionDesc(originalForm.getName());
//        
//        return allVersions.stream()
//                .map(this::convertToDto)
//                .collect(Collectors.toList());
//    }
//    
//    private AppraisalFormTemplateDto convertToDto(AppraisalFormTemplateEntity entity) {
//        AppraisalFormTemplateDto dto = new AppraisalFormTemplateDto();
//        dto.setId(entity.getId());
//        dto.setName(entity.getName());
//        dto.setVersion(entity.getVersion());
//        dto.setIsActive(entity.getIsActive());
//        dto.setRatingScale(entity.getRatingScale());
//        dto.setCreatedAt(entity.getCreatedAt());
//        dto.setUpdatedAt(entity.getUpdatedAt());
//        
//        if (entity.getRatingScaleEntity() != null) {
//            dto.setRatingScaleId(entity.getRatingScaleEntity().getId());
//            dto.setRatingScaleName(entity.getRatingScaleEntity().getName());
//        }
//        
//        if (entity.getFormulaConfig() != null) {
//            dto.setFormulaConfigId(entity.getFormulaConfig().getId());
//            dto.setFormulaConfigName(entity.getFormulaConfig().getName());
//            dto.setFormulaExpression(entity.getFormulaConfig().getFormula());
//            dto.setFormulaDescription(entity.getFormulaConfig().getDescription());
//        }
//        
//        if (entity.getCreatedByAdmin() != null) {
//            dto.setCreatedByAdminId(entity.getCreatedByAdmin().getId());
//            dto.setCreatedByAdminName(entity.getCreatedByAdmin().getStaffName());
//        }
//        
//        dto.setSections(parseSectionsFromJson(entity.getSections()));
//        
//        return dto;
//    }
//    
//    @Transactional(readOnly = true)
//    public Map<String, Object> getFormRatingScaleInfo(Long formTemplateId) {
//        AppraisalFormTemplateEntity form = formTemplateRepository.findById(formTemplateId)
//                .orElseThrow(() -> new RuntimeException("Form template not found with id: " + formTemplateId));
//        
//        Map<String, Object> result = new HashMap<>();
//        result.put("ratingScale", form.getRatingScale());
//        
//        if (form.getRatingScaleEntity() != null) {
//            result.put("ratingScaleId", form.getRatingScaleEntity().getId());
//            result.put("ratingScaleName", form.getRatingScaleEntity().getName());
//            result.put("isPredefined", true);
//            
//            try {
//                Map<String, Object> scaleDefinition = objectMapper.readValue(
//                    form.getRatingScaleEntity().getScaleDefinition(), 
//                    new TypeReference<Map<String, Object>>() {}
//                );
//                result.put("scaleDefinition", scaleDefinition);
//            } catch (Exception e) {
//                log.warn("Failed to parse scale definition", e);
//            }
//        } else {
//            result.put("isPredefined", false);
//        }
//        
//        result.put("maxRating", getMaxRatingFromScale(form.getRatingScale()));
//        
//        return result;
//    }
//
//    @Transactional(readOnly = true)
//    public List<RatingScaleDTO> getAvailableRatingScales(String type) {
//        List<RatingScaleEntity> scales = ratingScaleRepository.findByTypeOrderByCreatedAtDesc(type);
//        
//        return scales.stream()
//                .map(this::convertRatingScaleToDto)
//                .collect(Collectors.toList());
//    }
//
//    @Transactional(readOnly = true)
//    public RatingScaleDTO getDefaultRatingScale(String type) {
//        RatingScaleEntity scale = ratingScaleRepository.findByIsDefaultTrueAndType(type)
//                .orElseThrow(() -> new RuntimeException("No default rating scale found for type: " + type));
//        return convertRatingScaleToDto(scale);
//    }
//
//    @Transactional(readOnly = true)
//    public RatingScaleDTO getRatingScaleById(Long id) {
//        RatingScaleEntity scale = ratingScaleRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
//        return convertRatingScaleToDto(scale);
//    }
//
//    private RatingScaleDTO convertRatingScaleToDto(RatingScaleEntity entity) {
//        RatingScaleDTO dto = modelMapper.map(entity, RatingScaleDTO.class);
//        
//        if (entity.getCreatedByAdmin() != null) {
//            dto.setCreatedByAdminId(entity.getCreatedByAdmin().getId());
//            dto.setCreatedByAdminName(entity.getCreatedByAdmin().getStaffName());
//        }
//        
//        return dto;
//    }
//
//    private int getMaxRatingFromScale(Map<String, Object> ratingScale) {
//        if (ratingScale == null) return 5;
//        
//        // Check for maxRating field
//        if (ratingScale.containsKey("maxRating")) {
//            Object maxRating = ratingScale.get("maxRating");
//            if (maxRating instanceof Number) {
//                return ((Number) maxRating).intValue();
//            }
//        }
//        
//        // Check for simple key-value format (keys are "1", "2", "3"...)
//        for (int i = 10; i >= 1; i--) {
//            if (ratingScale.containsKey(String.valueOf(i))) {
//                return i;
//            }
//        }
//        
//        // Check for levels array
//        if (ratingScale.containsKey("levels")) {
//            @SuppressWarnings("unchecked")
//            List<Map<String, Object>> levels = (List<Map<String, Object>>) ratingScale.get("levels");
//            if (levels != null && !levels.isEmpty()) {
//                Object maxRating = levels.get(0).get("rating");
//                if (maxRating instanceof Number) {
//                    return ((Number) maxRating).intValue();
//                }
//            }
//        }
//        
//        return 5;
//    }
//    /**
//     * Check if current user can access appraisal data for an employee
//     */
//    private void checkAppraisalAccess(Long targetEmployeeId) {
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentUser = userRepository.findByEmail(email)
//            .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        boolean isDirectSubordinate = reportingLineRepository.existsByManagerIdAndSubordinateId(
//            currentUser.getId(), targetEmployeeId);
//        
//        if (!permissionService.canAccessAppraisalData(currentUser.getId(), targetEmployeeId, isDirectSubordinate)) {
//            throw new RuntimeException("You don't have permission to access this appraisal data");
//        }
//    }
//    
//    /**
//     * Get employee IDs that current user can access based on data scope
//     */
//    private Set<Long> getAccessibleEmployeeIds() {
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentUser = userRepository.findByEmail(email)
//            .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        String dataScope = permissionService.getAppraisalDataScope(currentUser.getId());
//        Set<Long> accessibleIds = new HashSet<>();
//        
//        switch (dataScope) {
//            case "ALL":
//                // Return all employee IDs (or skip filter)
//                return null;
//            case "TEAM":
//                accessibleIds.add(currentUser.getId());
//                accessibleIds.addAll(reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId()));
//                return accessibleIds;
//            case "OWN":
//                accessibleIds.add(currentUser.getId());
//                return accessibleIds;
//            default:
//                accessibleIds.add(currentUser.getId());
//                return accessibleIds;
//        }
//    }
//    
//} version မလုပ်ခင် 




package com.spring.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring.dto.AppraisalFormTemplateDto;
import com.spring.dto.CreateAppraisalFormDto;
import com.spring.dto.RatingScaleDTO;
import com.spring.model.AppraisalFormTemplateEntity;
import com.spring.model.FormulaConfigEntity;
import com.spring.model.RatingScaleEntity;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalFormTemplateRepository;
import com.spring.repository.AppraisalTemplateDetailRepository;
import com.spring.repository.AppraisalTemplateRepository;
import com.spring.repository.FormulaConfigRepository;
import com.spring.repository.RatingScaleRepository;
import com.spring.repository.ReportingLineRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
@Slf4j
@Service
@RequiredArgsConstructor
public class AppraisalFormService {
    
    private final AppraisalFormTemplateRepository formTemplateRepository;
    private final AppraisalTemplateRepository templateRepository;
    private final AppraisalTemplateDetailRepository templateDetailRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;
    private final ModelMapper modelMapper;
    private final FormulaConfigRepository formulaConfigRepository;
    private final FormulaService formulaService;
    private final RatingScaleRepository ratingScaleRepository;
    private final PermissionService permissionService;
    private final ReportingLineRepository reportingLineRepository;
//    private final AppraisalFormImportService formImportService;
    
//    @Transactional
//    public AppraisalFormTemplateDto createAppraisalForm(CreateAppraisalFormDto createDto) {
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentAdmin = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("Admin not found"));
//        
//        if (formTemplateRepository.existsByNameAndIsActiveTrue(createDto.getName())) {
//            throw new RuntimeException("Appraisal form with name '" + createDto.getName() + "' already exists");
//        }
//        
//        FormulaConfigEntity formulaConfig = null;
//        if (createDto.getFormulaConfigId() != null) {
//            formulaConfig = formulaConfigRepository.findById(createDto.getFormulaConfigId())
//                .orElseThrow(() -> new RuntimeException("Formula configuration not found"));
//            if (!"APPRAISAL".equals(formulaConfig.getModuleType())) {
//                throw new RuntimeException("Formula must be of type 'APPRAISAL'");
//            }
//        }
//        
//        RatingScaleEntity ratingScaleEntity = null;
//        Map<String, Object> ratingScaleMap = null;
//        
//        if (createDto.getRatingScaleId() != null) {
//            ratingScaleEntity = ratingScaleRepository.findById(createDto.getRatingScaleId())
//                .orElseThrow(() -> new RuntimeException("Rating scale not found"));
//            try {
//                ratingScaleMap = objectMapper.readValue(ratingScaleEntity.getScaleDefinition(), 
//                    new TypeReference<Map<String, Object>>() {});
//            } catch (Exception e) {
//                throw new RuntimeException("Error parsing rating scale definition", e);
//            }
//        } else if (createDto.getRatingScale() != null && !createDto.getRatingScale().isEmpty()) {
//            // ✅ Convert simple Map<String, String> to rating scale format
//            ratingScaleMap = convertSimpleRatingScaleToMap(createDto.getRatingScale());
//        } else {
//            throw new RuntimeException("Rating scale is required");
//        }
//        
//        String sectionsJson = buildSectionsJson(createDto.getSections());
//        
//        AppraisalFormTemplateEntity formTemplate = new AppraisalFormTemplateEntity();
//        formTemplate.setName(createDto.getName());
//        formTemplate.setVersion(1);
//        formTemplate.setSections(sectionsJson);
//        formTemplate.setRatingScale(ratingScaleMap);
//        formTemplate.setRatingScaleEntity(ratingScaleEntity);
//        formTemplate.setFormulaConfig(formulaConfig);
//        formTemplate.setIsActive(true);
//        formTemplate.setCreatedByAdmin(currentAdmin);
//        formTemplate.setCreatedAt(LocalDateTime.now());
//        
//        AppraisalFormTemplateEntity savedForm = formTemplateRepository.save(formTemplate);
//        
//        log.info("✅ Created new appraisal form: {} (ID: {})", savedForm.getName(), savedForm.getId());
//        
//        return convertToDto(savedForm);
//    }
    //AMMA
    @Transactional
    public AppraisalFormTemplateDto createAppraisalForm(CreateAppraisalFormDto createDto) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        
        if (formTemplateRepository.existsByNameAndIsActiveTrue(createDto.getName())) {
            throw new RuntimeException("Appraisal form with name '" + createDto.getName() + "' already exists");
        }
        
        // ==================== STEP 1: GET DEFAULT RATING SCALE ====================
        RatingScaleEntity ratingScaleEntity = null;
        Map<String, Object> ratingScaleMap = null;
        
        // ✅ Priority 1: Use ratingScaleId if provided in request
        if (createDto.getRatingScaleId() != null) {
            ratingScaleEntity = ratingScaleRepository.findById(createDto.getRatingScaleId())
                    .orElseThrow(() -> new RuntimeException("Rating scale not found"));
            try {
                ratingScaleMap = objectMapper.readValue(ratingScaleEntity.getScaleDefinition(), 
                        new TypeReference<Map<String, Object>>() {});
            } catch (Exception e) {
                throw new RuntimeException("Error parsing rating scale definition", e);
            }
            log.info("✅ Using rating scale from provided ID: {} ({})", 
                ratingScaleEntity.getId(), ratingScaleEntity.getName());
        }
        // ✅ Priority 2: Use default rating scale for APPRAISAL type
        else if (createDto.getRatingScale() != null && !createDto.getRatingScale().isEmpty()) {
            // Get default rating scale from database
            ratingScaleEntity = ratingScaleRepository
                    .findByTypeAndIsDefaultTrue("APPRAISAL")
                    .orElse(null);
            
            if (ratingScaleEntity != null) {
                try {
                    ratingScaleMap = objectMapper.readValue(ratingScaleEntity.getScaleDefinition(), 
                            new TypeReference<Map<String, Object>>() {});
                    log.info("✅ Using default rating scale: {} (ID: {}) for APPRAISAL", 
                        ratingScaleEntity.getName(), ratingScaleEntity.getId());
                } catch (Exception e) {
                    log.error("Failed to parse default rating scale definition", e);
                    // Fallback to simple format from request
                    ratingScaleMap = convertSimpleRatingScaleToMap(createDto.getRatingScale());
                    ratingScaleEntity = null;
                }
            } else {
                // No default found, use the simple format from request
                log.warn("⚠️ No default rating scale found for APPRAISAL type. Using simple format from request.");
                ratingScaleMap = convertSimpleRatingScaleToMap(createDto.getRatingScale());
            }
        } else {
            throw new RuntimeException("Rating scale is required");
        }
        
        // ==================== STEP 2: GET ACTIVE FORMULA ====================
        FormulaConfigEntity formulaConfig = null;
        
        // ✅ Priority 1: Use formulaConfigId if provided in request
        if (createDto.getFormulaConfigId() != null) {
            formulaConfig = formulaConfigRepository.findById(createDto.getFormulaConfigId())
                    .orElseThrow(() -> new RuntimeException("Formula configuration not found"));
            if (!"APPRAISAL".equals(formulaConfig.getModuleType())) {
                throw new RuntimeException("Formula must be of type 'APPRAISAL'");
            }
            log.info("✅ Using formula from provided ID: {} ({})", 
                formulaConfig.getId(), formulaConfig.getName());
        }
        // ✅ Priority 2: Use active formula for APPRAISAL module
        else {
            formulaConfig = formulaConfigRepository
                    .findByModuleTypeAndIsActiveTrue("APPRAISAL")
                    .orElse(null);
            
            if (formulaConfig != null) {
                log.info("✅ Using active formula: {} (ID: {}) for APPRAISAL", 
                    formulaConfig.getName(), formulaConfig.getId());
            } else {
                // Try to find any formula as fallback
                List<FormulaConfigEntity> anyFormula = formulaConfigRepository
                        .findByModuleType("APPRAISAL");
                if (!anyFormula.isEmpty()) {
                    formulaConfig = anyFormula.get(0);
                    log.warn("⚠️ No active formula found. Using fallback formula: {} (ID: {})", 
                        formulaConfig.getName(), formulaConfig.getId());
                } else {
                    log.warn("⚠️ No formula found for APPRAISAL module. Formula will be null.");
                }
            }
        }
        
        // ==================== STEP 3: BUILD AND SAVE FORM ====================
        String sectionsJson = buildSectionsJson(createDto.getSections());
        
        AppraisalFormTemplateEntity formTemplate = new AppraisalFormTemplateEntity();
        formTemplate.setName(createDto.getName());
        formTemplate.setVersion(1);
        formTemplate.setSections(sectionsJson);
        formTemplate.setRatingScale(ratingScaleMap);
        formTemplate.setRatingScaleEntity(ratingScaleEntity);
        formTemplate.setFormulaConfig(formulaConfig);
        formTemplate.setIsActive(true);
        formTemplate.setCreatedByAdmin(currentAdmin);
        formTemplate.setCreatedAt(LocalDateTime.now());
        
        AppraisalFormTemplateEntity savedForm = formTemplateRepository.save(formTemplate);
        
        log.info("✅ Created new appraisal form: {} (ID: {}) with Rating Scale: {}, Formula: {}", 
            savedForm.getName(), 
            savedForm.getId(),
            ratingScaleEntity != null ? ratingScaleEntity.getName() : "Simple Scale",
            formulaConfig != null ? formulaConfig.getName() : "None");
        
        return convertToDto(savedForm);
    }
    
//    @Transactional
//    public AppraisalFormTemplateDto updateAppraisalForm(Long id, CreateAppraisalFormDto updateDto) {
//        AppraisalFormTemplateEntity existingForm = formTemplateRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Appraisal form not found with id: " + id));
//        
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentAdmin = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("Admin not found"));
//        
//        FormulaConfigEntity formulaConfig = null;
//        if (updateDto.getFormulaConfigId() != null) {
//            formulaConfig = formulaConfigRepository.findById(updateDto.getFormulaConfigId())
//                .orElseThrow(() -> new RuntimeException("Formula configuration not found"));
//            if (!"APPRAISAL".equals(formulaConfig.getModuleType())) {
//                throw new RuntimeException("Formula must be of type 'APPRAISAL'");
//            }
//        }
//        
//        RatingScaleEntity ratingScaleEntity = null;
//        Map<String, Object> ratingScaleMap = null;
//        
//        if (updateDto.getRatingScaleId() != null) {
//            ratingScaleEntity = ratingScaleRepository.findById(updateDto.getRatingScaleId())
//                .orElseThrow(() -> new RuntimeException("Rating scale not found"));
//            try {
//                ratingScaleMap = objectMapper.readValue(ratingScaleEntity.getScaleDefinition(), 
//                    new TypeReference<Map<String, Object>>() {});
//            } catch (Exception e) {
//                throw new RuntimeException("Error parsing rating scale definition", e);
//            }
//        } else if (updateDto.getRatingScale() != null && !updateDto.getRatingScale().isEmpty()) {
//            ratingScaleMap = convertSimpleRatingScaleToMap(updateDto.getRatingScale());
//        } else {
//            ratingScaleMap = existingForm.getRatingScale();
//        }
//        
//        String sectionsJson = buildSectionsJson(updateDto.getSections());
//        
//        AppraisalFormTemplateEntity newVersionForm = new AppraisalFormTemplateEntity();
//        newVersionForm.setName(updateDto.getName());
//        newVersionForm.setVersion(existingForm.getVersion() + 1);
//        newVersionForm.setSections(sectionsJson);
//        newVersionForm.setRatingScale(ratingScaleMap);
//        newVersionForm.setRatingScaleEntity(ratingScaleEntity);
//        newVersionForm.setFormulaConfig(formulaConfig);
//        newVersionForm.setIsActive(true);
//        newVersionForm.setCreatedByAdmin(currentAdmin);
//        newVersionForm.setCreatedAt(LocalDateTime.now());
//        
//        // ✅✅✅ ADD THIS LINE - Set parent template
//        newVersionForm.setParentTemplate(existingForm);
//        
//        AppraisalFormTemplateEntity savedForm = formTemplateRepository.save(newVersionForm);
//        
//        existingForm.setIsActive(false);
//        formTemplateRepository.save(existingForm);
//        
//        log.info("✅ Created new version: {} (v{})", savedForm.getName(), savedForm.getVersion());
//        
//        return convertToDto(savedForm);
//    } before version check
    @Transactional
    public AppraisalFormTemplateDto updateAppraisalForm(Long id, CreateAppraisalFormDto updateDto) {
        AppraisalFormTemplateEntity existingForm = formTemplateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appraisal form not found with id: " + id));
        
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        
        FormulaConfigEntity formulaConfig = null;
        if (updateDto.getFormulaConfigId() != null) {
            formulaConfig = formulaConfigRepository.findById(updateDto.getFormulaConfigId())
                .orElseThrow(() -> new RuntimeException("Formula configuration not found"));
            if (!"APPRAISAL".equals(formulaConfig.getModuleType())) {
                throw new RuntimeException("Formula must be of type 'APPRAISAL'");
            }
        }
        
        RatingScaleEntity ratingScaleEntity = null;
        Map<String, Object> ratingScaleMap = null;
        
        if (updateDto.getRatingScaleId() != null) {
            ratingScaleEntity = ratingScaleRepository.findById(updateDto.getRatingScaleId())
                .orElseThrow(() -> new RuntimeException("Rating scale not found"));
            try {
                ratingScaleMap = objectMapper.readValue(ratingScaleEntity.getScaleDefinition(), 
                    new TypeReference<Map<String, Object>>() {});
            } catch (Exception e) {
                throw new RuntimeException("Error parsing rating scale definition", e);
            }
        } else if (updateDto.getRatingScale() != null && !updateDto.getRatingScale().isEmpty()) {
            ratingScaleMap = convertSimpleRatingScaleToMap(updateDto.getRatingScale());
        } else {
            ratingScaleMap = existingForm.getRatingScale();
        }
        
        String sectionsJson = buildSectionsJson(updateDto.getSections());
        
        // ✅ Find latest version number
        int latestVersion = findLatestVersionNumber(existingForm);
        
        AppraisalFormTemplateEntity newVersionForm = new AppraisalFormTemplateEntity();
        newVersionForm.setName(updateDto.getName());
        newVersionForm.setVersion(latestVersion + 1);  // ✅ Use latest + 1
        newVersionForm.setSections(sectionsJson);
        newVersionForm.setRatingScale(ratingScaleMap);
        newVersionForm.setRatingScaleEntity(ratingScaleEntity);
        newVersionForm.setFormulaConfig(formulaConfig);
        newVersionForm.setIsActive(true);
        newVersionForm.setCreatedByAdmin(currentAdmin);
        newVersionForm.setCreatedAt(LocalDateTime.now());
        newVersionForm.setParentTemplate(existingForm);
        
        AppraisalFormTemplateEntity savedForm = formTemplateRepository.save(newVersionForm);
        
        existingForm.setIsActive(false);
        formTemplateRepository.save(existingForm);
        
        log.info("✅ Created new version: {} (v{})", savedForm.getName(), savedForm.getVersion());
        
        return convertToDto(savedForm);
    }

    // ✅ Add this helper method
    private int findLatestVersionNumber(AppraisalFormTemplateEntity form) {
        int maxVersion = form.getVersion();
        List<AppraisalFormTemplateEntity> children = 
                formTemplateRepository.findByParentTemplateId(form.getId());
        
        for (AppraisalFormTemplateEntity child : children) {
            int childMax = findLatestVersionNumber(child);
            if (childMax > maxVersion) {
                maxVersion = childMax;
            }
        }
        
        return maxVersion;
    }
    
    /**
     * ✅ Convert simple Map<String, String> rating scale to database format
     * Example input: {"5": "Excellent", "4": "Very Good", "3": "Good", "2": "Fair", "1": "Poor"}
     */
    private Map<String, Object> convertSimpleRatingScaleToMap(Map<String, String> simpleScale) {
        Map<String, Object> result = new HashMap<>();
        
        if (simpleScale == null || simpleScale.isEmpty()) {
            return result;
        }
        
        // Store the simple key-value pairs
        for (Map.Entry<String, String> entry : simpleScale.entrySet()) {
            result.put(entry.getKey(), entry.getValue());
        }
        
        // Calculate max and min ratings
        List<Integer> ratings = simpleScale.keySet().stream()
            .map(Integer::parseInt)
            .sorted((a, b) -> b - a)
            .collect(Collectors.toList());
        
        if (!ratings.isEmpty()) {
            int maxRating = ratings.get(0);
            int minRating = ratings.get(ratings.size() - 1);
            
            result.put("maxRating", maxRating);
            result.put("minRating", minRating);
            result.put("type", "APPRAISAL");
            result.put("name", maxRating + "-Point Performance Scale");
            
            // Also create levels array for compatibility
            List<Map<String, Object>> levels = new ArrayList<>();
            for (Integer rating : ratings) {
                Map<String, Object> level = new HashMap<>();
                level.put("rating", rating);
                level.put("label", simpleScale.get(rating.toString()));
                level.put("minScore", 0);
                level.put("maxScore", 100);
                levels.add(level);
            }
            result.put("levels", levels);
        }
        
        return result;
    }
    
    /**
     * ✅ Calculate score for an appraisal response using formula
     */
    @Transactional(readOnly = true)
    public Map<String, Object> calculateAppraisalScore(Long formTemplateId, Map<Long, Integer> ratings) {
        AppraisalFormTemplateEntity form = formTemplateRepository.findById(formTemplateId)
            .orElseThrow(() -> new RuntimeException("Form template not found with id: " + formTemplateId));
        
        // Parse sections to get criteria
        List<AppraisalFormTemplateDto.SectionDto> sections = parseSectionsFromJson(form.getSections());
        
        // Get max rating from form's rating scale
        int maxRating = getMaxRatingFromScale(form.getRatingScale());
        
        // Calculate metrics
        double totalPoints = 0;
        double totalMaxPoints = 0;
        int totalQuestions = 0;
        double totalWeightedPoints = 0;
        double totalWeight = 0;
        
        List<Map<String, Object>> criteriaResults = new ArrayList<>();
        
        for (AppraisalFormTemplateDto.SectionDto section : sections) {
            for (AppraisalFormTemplateDto.SectionDto.CriteriaDto criteria : section.getCriteria()) {
                Long criteriaId = criteria.getId();
                Integer rating = ratings.getOrDefault(criteriaId, 0);
                Double weight = criteria.getWeight() != null ? criteria.getWeight() : 1.0;
                
                double weightedPoints = rating * weight;
                totalPoints += rating;
                totalWeightedPoints += weightedPoints;
                totalWeight += weight;
                totalMaxPoints += maxRating * weight;
                totalQuestions++;
                
                Map<String, Object> criteriaResult = new HashMap<>();
                criteriaResult.put("criteriaId", criteriaId);
                criteriaResult.put("criteriaName", criteria.getCriteriaName());
                criteriaResult.put("sectionName", section.getSectionName());
                criteriaResult.put("rating", rating);
                criteriaResult.put("maxRating", maxRating);
                criteriaResult.put("weight", weight);
                criteriaResult.put("weightedScore", weightedPoints);
                criteriaResults.add(criteriaResult);
            }
        }
        
        // Prepare variables for formula
        Map<String, Object> variables = new HashMap<>();
        variables.put("totalPoints", totalPoints);
        variables.put("totalMaxPoints", totalMaxPoints);
        variables.put("totalWeightedPoints", totalWeightedPoints);
        variables.put("totalWeight", totalWeight);
        variables.put("totalQuestions", (double) totalQuestions);
        variables.put("avgRating", totalQuestions > 0 ? totalPoints / totalQuestions : 0);
        
        double finalScore;
        String formulaUsed;
        
        // Use formula if configured, otherwise use default calculation
        if (form.getFormulaConfig() != null) {
            finalScore = formulaService.calculateById(form.getFormulaConfig().getId(), variables);
            formulaUsed = form.getFormulaConfig().getName();
            log.info("✅ Calculated score using formula '{}': {}%", formulaUsed, finalScore);
        } else {
            // Default calculation: (totalPoints / totalMaxPoints) * 100
            finalScore = totalMaxPoints > 0 ? (totalPoints / totalMaxPoints) * 100 : 0;
            finalScore = Math.round(finalScore * 10) / 10.0;
            formulaUsed = "DEFAULT (totalPoints / totalMaxPoints) * 100";
            log.info("✅ Calculated score using default formula: {}%", finalScore);
        }
        
        // Prepare response
        Map<String, Object> result = new HashMap<>();
        result.put("totalPoints", totalPoints);
        result.put("totalMaxPoints", totalMaxPoints);
        result.put("totalQuestions", totalQuestions);
        result.put("avgRating", Math.round((totalPoints / totalQuestions) * 10) / 10.0);
        result.put("finalScore", finalScore);
        result.put("formulaUsed", formulaUsed);
        result.put("criteriaResults", criteriaResults);
        
        return result;
    }
    
    /**
     * ✅ Preview score with sample data
     */
    @Transactional(readOnly = true)
    public Map<String, Object> previewScore(Long formTemplateId, Map<String, Object> sampleRatings) {
        AppraisalFormTemplateEntity form = formTemplateRepository.findById(formTemplateId)
            .orElseThrow(() -> new RuntimeException("Form template not found"));
        
        // Parse sample ratings
        Map<Long, Integer> ratings = new HashMap<>();
        if (sampleRatings != null) {
            for (Map.Entry<String, Object> entry : sampleRatings.entrySet()) {
                try {
                    Long criteriaId = Long.parseLong(entry.getKey());
                    Integer rating = entry.getValue() instanceof Number ? 
                        ((Number) entry.getValue()).intValue() : 
                        Integer.parseInt(entry.getValue().toString());
                    ratings.put(criteriaId, rating);
                } catch (Exception e) {
                    log.warn("Could not parse rating for key: {}", entry.getKey());
                }
            }
        }
        
        return calculateAppraisalScore(formTemplateId, ratings);
    }
    
    /**
     * ✅ Get formula info for a form
     */
    @Transactional(readOnly = true)
    public FormulaConfigEntity getFormFormula(Long formTemplateId) {
        AppraisalFormTemplateEntity form = formTemplateRepository.findById(formTemplateId)
            .orElseThrow(() -> new RuntimeException("Form template not found"));
        return form.getFormulaConfig();
    }
    
    // ==================== Helper Methods ====================
    
    private String buildSectionsJson(List<CreateAppraisalFormDto.SectionDto> sections) {
        try {
            Map<String, Object> sectionsMap = new HashMap<>();
            List<Map<String, Object>> sectionsList = new ArrayList<>();
            long criteriaId = 1;
            
            for (CreateAppraisalFormDto.SectionDto section : sections) {
                Map<String, Object> sectionMap = new HashMap<>();
                sectionMap.put("sectionName", section.getSectionName());
                
                List<Map<String, Object>> criteriaList = new ArrayList<>();
                for (CreateAppraisalFormDto.SectionDto.CriteriaDto criteria : section.getCriteria()) {
                    Map<String, Object> criteriaMap = new HashMap<>();
                    criteriaMap.put("id", criteriaId++);
                    criteriaMap.put("criteriaName", criteria.getCriteriaName());
                    if (criteria.getDescription() != null) {
                        criteriaMap.put("description", criteria.getDescription());
                    }
                    criteriaMap.put("sortOrder", criteria.getSortOrder() != null ? criteria.getSortOrder() : 0);
                    criteriaMap.put("maxRating", criteria.getMaxRating() != null ? criteria.getMaxRating() : 5);
                    criteriaMap.put("weight", criteria.getWeight() != null ? criteria.getWeight() : 1.0);
                    criteriaList.add(criteriaMap);
                }
                sectionMap.put("criteria", criteriaList);
                sectionsList.add(sectionMap);
            }
            
            sectionsMap.put("sections", sectionsList);
            return objectMapper.writeValueAsString(sectionsMap);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Error building sections JSON", e);
        }
    }
    
    private List<AppraisalFormTemplateDto.SectionDto> parseSectionsFromJson(String sectionsJson) {
        try {
            Map<String, Object> sectionsMap = objectMapper.readValue(sectionsJson, 
                new TypeReference<Map<String, Object>>() {});
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> sectionsList = (List<Map<String, Object>>) sectionsMap.get("sections");
            
            List<AppraisalFormTemplateDto.SectionDto> result = new ArrayList<>();
            
            for (Map<String, Object> sectionMap : sectionsList) {
                AppraisalFormTemplateDto.SectionDto sectionDto = new AppraisalFormTemplateDto.SectionDto();
                sectionDto.setSectionName((String) sectionMap.get("sectionName"));
                
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> criteriaList = (List<Map<String, Object>>) sectionMap.get("criteria");
                
                List<AppraisalFormTemplateDto.SectionDto.CriteriaDto> criteriaDtos = new ArrayList<>();
                for (Map<String, Object> criteriaMap : criteriaList) {
                    AppraisalFormTemplateDto.SectionDto.CriteriaDto criteriaDto = 
                            new AppraisalFormTemplateDto.SectionDto.CriteriaDto();
                    
                    Object idObj = criteriaMap.get("id");
                    criteriaDto.setId(idObj instanceof Number ? ((Number) idObj).longValue() : null);
                    criteriaDto.setCriteriaName((String) criteriaMap.get("criteriaName"));
                    criteriaDto.setDescription((String) criteriaMap.get("description"));
                    criteriaDto.setSortOrder(criteriaMap.get("sortOrder") instanceof Number ? 
                        ((Number) criteriaMap.get("sortOrder")).intValue() : 0);
                    criteriaDto.setMaxRating(criteriaMap.get("maxRating") instanceof Number ? 
                        ((Number) criteriaMap.get("maxRating")).intValue() : 5);
                    criteriaDto.setWeight(criteriaMap.get("weight") instanceof Number ? 
                        ((Number) criteriaMap.get("weight")).doubleValue() : 1.0);
                    criteriaDtos.add(criteriaDto);
                }
                sectionDto.setCriteria(criteriaDtos);
                result.add(sectionDto);
            }
            return result;
        } catch (Exception e) {
            log.error("Error parsing sections JSON", e);
            return new ArrayList<>();
        }
    }
    
    public List<AppraisalFormTemplateDto> getAllAppraisalForms() {
        return formTemplateRepository.findByIsActiveTrueOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
//    public List<AppraisalFormTemplateDto> getAllAppraisalFormsIncludingInactive() {
//        return formTemplateRepository.findAll()
//                .stream()
//                .map(this::convertToDto)
//                .collect(Collectors.toList());
//    }
    
    public List<AppraisalFormTemplateDto> getAllAppraisalFormsIncludingInactive() {
        return formTemplateRepository.findAll()
                .stream()
                .sorted((t1, t2) -> t2.getCreatedAt().compareTo(t1.getCreatedAt()))
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    public AppraisalFormTemplateDto getAppraisalFormById(Long id) {
        AppraisalFormTemplateEntity form = formTemplateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appraisal form not found with id: " + id));
        return convertToDto(form);
    }
    
    @Transactional
    public void deleteAppraisalForm(Long id) {
        AppraisalFormTemplateEntity form = formTemplateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appraisal form not found"));
        form.setIsActive(false);
        formTemplateRepository.save(form);
        log.info("Deleted (soft delete) appraisal form: {}", form.getName());
    }
    
    @Transactional
    public AppraisalFormTemplateDto reactivateAppraisalForm(Long id) {
        AppraisalFormTemplateEntity form = formTemplateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appraisal form not found"));
        form.setIsActive(true);
        AppraisalFormTemplateEntity savedForm = formTemplateRepository.save(form);
        log.info("Reactivated appraisal form: {}", savedForm.getName());
        return convertToDto(savedForm);
    }
    
//    public List<AppraisalFormTemplateDto> getFormVersions(Long formId) {
//        AppraisalFormTemplateEntity originalForm = formTemplateRepository.findById(formId)
//                .orElseThrow(() -> new RuntimeException("Appraisal form not found with id: " + formId));
//        
//        List<AppraisalFormTemplateEntity> allVersions = formTemplateRepository.findByNameOrderByVersionDesc(originalForm.getName());
//        
//        return allVersions.stream()
//                .map(this::convertToDto)
//                .collect(Collectors.toList());
//    } for version
    public List<AppraisalFormTemplateDto> getFormVersions(Long formId) {
        AppraisalFormTemplateEntity form = formTemplateRepository.findById(formId)
                .orElseThrow(() -> new RuntimeException("Appraisal form not found with id: " + formId));
        
        List<AppraisalFormTemplateEntity> allVersions = new ArrayList<>();
        
        // 1. Find the ROOT (oldest ancestor by following parent chain)
        AppraisalFormTemplateEntity root = form;
        while (root.getParentTemplate() != null) {
            root = root.getParentTemplate();
        }
        
        // 2. Collect ALL descendants from root (recursively)
        collectAllVersions(root, allVersions);
        
        // 3. Sort by version DESC (newest first)
        allVersions.sort((a, b) -> b.getVersion().compareTo(a.getVersion()));
        
        return allVersions.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    // ✅ Helper: Recursively collect all child versions
    private void collectAllVersions(AppraisalFormTemplateEntity parent, List<AppraisalFormTemplateEntity> result) {
        result.add(parent);
        List<AppraisalFormTemplateEntity> children = 
                formTemplateRepository.findByParentTemplateId(parent.getId());
        for (AppraisalFormTemplateEntity child : children) {
            collectAllVersions(child, result);
        }
    }  
//    private AppraisalFormTemplateDto convertToDto(AppraisalFormTemplateEntity entity) {
//        AppraisalFormTemplateDto dto = new AppraisalFormTemplateDto();
//        dto.setId(entity.getId());
//        dto.setName(entity.getName());
//        dto.setVersion(entity.getVersion());
//        dto.setIsActive(entity.getIsActive());
//        dto.setRatingScale(entity.getRatingScale());
//        dto.setCreatedAt(entity.getCreatedAt());
//        dto.setUpdatedAt(entity.getUpdatedAt());
//        
//        if (entity.getRatingScaleEntity() != null) {
//            dto.setRatingScaleId(entity.getRatingScaleEntity().getId());
//            dto.setRatingScaleName(entity.getRatingScaleEntity().getName());
//        }
//        
//        if (entity.getFormulaConfig() != null) {
//            dto.setFormulaConfigId(entity.getFormulaConfig().getId());
//            dto.setFormulaConfigName(entity.getFormulaConfig().getName());
//            dto.setFormulaExpression(entity.getFormulaConfig().getFormula());
//            dto.setFormulaDescription(entity.getFormulaConfig().getDescription());
//        }
//        
//        if (entity.getCreatedByAdmin() != null) {
//            dto.setCreatedByAdminId(entity.getCreatedByAdmin().getId());
//            dto.setCreatedByAdminName(entity.getCreatedByAdmin().getStaffName());
//        }
//        
//        dto.setSections(parseSectionsFromJson(entity.getSections()));
//        
//        return dto;
//    }
    
    @Transactional(readOnly = true)
    public Map<String, Object> getFormRatingScaleInfo(Long formTemplateId) {
        AppraisalFormTemplateEntity form = formTemplateRepository.findById(formTemplateId)
                .orElseThrow(() -> new RuntimeException("Form template not found with id: " + formTemplateId));
        
        Map<String, Object> result = new HashMap<>();
        result.put("ratingScale", form.getRatingScale());
        
        if (form.getRatingScaleEntity() != null) {
            result.put("ratingScaleId", form.getRatingScaleEntity().getId());
            result.put("ratingScaleName", form.getRatingScaleEntity().getName());
            result.put("isPredefined", true);
            
            try {
                Map<String, Object> scaleDefinition = objectMapper.readValue(
                    form.getRatingScaleEntity().getScaleDefinition(), 
                    new TypeReference<Map<String, Object>>() {}
                );
                result.put("scaleDefinition", scaleDefinition);
            } catch (Exception e) {
                log.warn("Failed to parse scale definition", e);
            }
        } else {
            result.put("isPredefined", false);
        }
        
        result.put("maxRating", getMaxRatingFromScale(form.getRatingScale()));
        
        return result;
    }

    @Transactional(readOnly = true)
    public List<RatingScaleDTO> getAvailableRatingScales(String type) {
        List<RatingScaleEntity> scales = ratingScaleRepository.findByTypeOrderByCreatedAtDesc(type);
        
        return scales.stream()
                .map(this::convertRatingScaleToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public RatingScaleDTO getDefaultRatingScale(String type) {
        RatingScaleEntity scale = ratingScaleRepository.findByIsDefaultTrueAndType(type)
                .orElseThrow(() -> new RuntimeException("No default rating scale found for type: " + type));
        return convertRatingScaleToDto(scale);
    }

    @Transactional(readOnly = true)
    public RatingScaleDTO getRatingScaleById(Long id) {
        RatingScaleEntity scale = ratingScaleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
        return convertRatingScaleToDto(scale);
    }

    private RatingScaleDTO convertRatingScaleToDto(RatingScaleEntity entity) {
        RatingScaleDTO dto = modelMapper.map(entity, RatingScaleDTO.class);
        
        if (entity.getCreatedByAdmin() != null) {
            dto.setCreatedByAdminId(entity.getCreatedByAdmin().getId());
            dto.setCreatedByAdminName(entity.getCreatedByAdmin().getStaffName());
        }
        
        return dto;
    }

    private int getMaxRatingFromScale(Map<String, Object> ratingScale) {
        if (ratingScale == null) return 5;
        
        // Check for maxRating field
        if (ratingScale.containsKey("maxRating")) {
            Object maxRating = ratingScale.get("maxRating");
            if (maxRating instanceof Number) {
                return ((Number) maxRating).intValue();
            }
        }
        
        // Check for simple key-value format (keys are "1", "2", "3"...)
        for (int i = 10; i >= 1; i--) {
            if (ratingScale.containsKey(String.valueOf(i))) {
                return i;
            }
        }
        
        // Check for levels array
        if (ratingScale.containsKey("levels")) {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> levels = (List<Map<String, Object>>) ratingScale.get("levels");
            if (levels != null && !levels.isEmpty()) {
                Object maxRating = levels.get(0).get("rating");
                if (maxRating instanceof Number) {
                    return ((Number) maxRating).intValue();
                }
            }
        }
        
        return 5;
    }
    /**
     * Check if current user can access appraisal data for an employee
     */
    private void checkAppraisalAccess(Long targetEmployeeId) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentUser = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        boolean isDirectSubordinate = reportingLineRepository.existsByManagerIdAndSubordinateId(
            currentUser.getId(), targetEmployeeId);
        
        if (!permissionService.canAccessAppraisalData(currentUser.getId(), targetEmployeeId, isDirectSubordinate)) {
            throw new RuntimeException("You don't have permission to access this appraisal data");
        }
    }
    
    /**
     * Get employee IDs that current user can access based on data scope
     */
    private Set<Long> getAccessibleEmployeeIds() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentUser = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        String dataScope = permissionService.getAppraisalDataScope(currentUser.getId());
        Set<Long> accessibleIds = new HashSet<>();
        
        switch (dataScope) {
            case "ALL":
                // Return all employee IDs (or skip filter)
                return null;
            case "TEAM":
                accessibleIds.add(currentUser.getId());
                accessibleIds.addAll(reportingLineRepository.findSubordinateIdsByManagerId(currentUser.getId()));
                return accessibleIds;
            case "OWN":
                accessibleIds.add(currentUser.getId());
                return accessibleIds;
            default:
                accessibleIds.add(currentUser.getId());
                return accessibleIds;
        }
    }
    
    //New
    /**
     * Convert AppraisalFormTemplateEntity to AppraisalFormTemplateDto
     * This method properly handles:
     * - Sections JSON parsing
     * - Rating scale data from ratingScaleEntity (priority) or embedded JSON
     * - Formula configuration
     * - Version tracking
     */
    private AppraisalFormTemplateDto convertToDto(AppraisalFormTemplateEntity entity) {
        if (entity == null) {
            return null;
        }
        
        // ==================== 1. BASIC MAPPING ====================
        AppraisalFormTemplateDto dto = modelMapper.map(entity, AppraisalFormTemplateDto.class);
        
        // ==================== 2. PARSE SECTIONS FROM JSON ====================
        if (entity.getSections() != null && !entity.getSections().isEmpty()) {
            try {
                Map<String, Object> sectionsMap = objectMapper.readValue(
                    entity.getSections(),
                    new TypeReference<Map<String, Object>>() {}
                );
                
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> sectionsList = 
                    (List<Map<String, Object>>) sectionsMap.get("sections");
                
                if (sectionsList != null) {
                    List<AppraisalFormTemplateDto.SectionDto> sectionDtos = new ArrayList<>();
                    
                    for (Map<String, Object> sectionMap : sectionsList) {
                        // Build section
                        AppraisalFormTemplateDto.SectionDto.SectionDtoBuilder sectionBuilder = 
                            AppraisalFormTemplateDto.SectionDto.builder()
                                .sectionName((String) sectionMap.get("sectionName"));
                        
                        // Get ID if present
                        if (sectionMap.containsKey("id") && sectionMap.get("id") != null) {
                            sectionBuilder.id(((Number) sectionMap.get("id")).longValue());
                        }
                        
                        AppraisalFormTemplateDto.SectionDto sectionDto = sectionBuilder.build();
                        
                        // Parse criteria
                        @SuppressWarnings("unchecked")
                        List<Map<String, Object>> criteriaList = 
                            (List<Map<String, Object>>) sectionMap.get("criteria");
                        
                        if (criteriaList != null) {
                            List<AppraisalFormTemplateDto.SectionDto.CriteriaDto> criteriaDtos = new ArrayList<>();
                            
                            for (Map<String, Object> criteriaMap : criteriaList) {
                                AppraisalFormTemplateDto.SectionDto.CriteriaDto.CriteriaDtoBuilder criteriaBuilder = 
                                    AppraisalFormTemplateDto.SectionDto.CriteriaDto.builder()
                                        .criteriaName((String) criteriaMap.get("criteriaName"))
                                        .sortOrder(getIntValue(criteriaMap, "sortOrder", 0))
                                        .maxRating(getIntValue(criteriaMap, "maxRating", 5))
                                        .weight(getDoubleValue(criteriaMap, "weight", 1.0));
                                
                                // Set ID if present
                                if (criteriaMap.containsKey("id") && criteriaMap.get("id") != null) {
                                    criteriaBuilder.id(((Number) criteriaMap.get("id")).longValue());
                                }
                                
                                // Set description if present
                                if (criteriaMap.containsKey("description") && criteriaMap.get("description") != null) {
                                    criteriaBuilder.description((String) criteriaMap.get("description"));
                                } else {
                                    criteriaBuilder.description("");
                                }
                                
                                criteriaDtos.add(criteriaBuilder.build());
                            }
                            sectionDto.setCriteria(criteriaDtos);
                        }
                        sectionDtos.add(sectionDto);
                    }
                    dto.setSections(sectionDtos);
                }
            } catch (Exception e) {
                log.error("❌ Failed to parse sections JSON for form ID {}: {}", 
                    entity.getId(), e.getMessage(), e);
            }
        }
        
        // ==================== 3. SET RATING SCALE DATA (PRIORITY: ratingScaleEntity FIRST) ====================
        
        // ✅ PRIORITY 1: Use ratingScaleEntity (foreign key to rating_scales table)
        if (entity.getRatingScaleEntity() != null) {
            RatingScaleEntity scaleEntity = entity.getRatingScaleEntity();
            
            // Set IDs and names
            dto.setRatingScaleId(scaleEntity.getId());
            dto.setRatingScaleName(scaleEntity.getName());
            
            // Parse the actual scaleDefinition from database
            try {
                String scaleDefinition = scaleEntity.getScaleDefinition();
                log.info("📊 Parsing scaleDefinition for rating scale ID {}: {}", 
                    scaleEntity.getId(), scaleEntity.getName());
                
                Map<String, Object> definition = objectMapper.readValue(
                    scaleDefinition,
                    new TypeReference<Map<String, Object>>() {}
                );
                
                // Build rating scale data with original structure
                Map<String, Object> ratingScaleData = new LinkedHashMap<>();
                ratingScaleData.put("id", scaleEntity.getId());
                ratingScaleData.put("name", scaleEntity.getName());
                ratingScaleData.put("type", scaleEntity.getType());
                
                // Add ranges or levels from the definition
                if (definition.containsKey("ranges")) {
                    ratingScaleData.put("ranges", definition.get("ranges"));
                    log.info("✅ Added {} ranges from ratingScaleEntity", 
                        ((List<?>) definition.get("ranges")).size());
                } else if (definition.containsKey("levels")) {
                    ratingScaleData.put("levels", definition.get("levels"));
                    log.info("✅ Added {} levels from ratingScaleEntity", 
                        ((List<?>) definition.get("levels")).size());
                }
                
                // Also add isDefault if present
                if (definition.containsKey("isDefault")) {
                    ratingScaleData.put("isDefault", definition.get("isDefault"));
                }
                
                dto.setRatingScale(ratingScaleData);
                
            } catch (Exception e) {
                log.error("❌ Failed to parse scaleDefinition for rating scale ID {}: {}", 
                    scaleEntity.getId(), e.getMessage(), e);
                
                // Fallback: create simple structure
                Map<String, Object> fallbackData = new LinkedHashMap<>();
                fallbackData.put("id", scaleEntity.getId());
                fallbackData.put("name", scaleEntity.getName());
                fallbackData.put("type", scaleEntity.getType());
                dto.setRatingScale(fallbackData);
            }
            
        } 
        // ✅ PRIORITY 2: Use embedded ratingScale JSON (only if ratingScaleEntity is null)
        else if (entity.getRatingScale() != null && !entity.getRatingScale().isEmpty()) {
            
            log.warn("⚠️ Using embedded ratingScale (no ratingScaleEntity found for form ID: {})", 
                entity.getId());
            
            // Use embedded JSON as-is
            dto.setRatingScale(entity.getRatingScale());
            
            // Try to extract ratingScaleId from embedded JSON
            if (entity.getRatingScale().containsKey("id")) {
                Object idObj = entity.getRatingScale().get("id");
                if (idObj instanceof Number) {
                    dto.setRatingScaleId(((Number) idObj).longValue());
                }
            }
            
            // Try to extract name
            if (entity.getRatingScale().containsKey("name")) {
                dto.setRatingScaleName((String) entity.getRatingScale().get("name"));
            }
            
            log.info("✅ Using embedded rating scale with name: {}", dto.getRatingScaleName());
        } 
        else {
            log.warn("⚠️ No rating scale found for form template: {} (ID: {})", 
                entity.getName(), entity.getId());
        }
        
        // ==================== 4. SET FORMULA DATA ====================
        if (entity.getFormulaConfig() != null) {
            dto.setFormulaConfigId(entity.getFormulaConfig().getId());
            dto.setFormulaConfigName(entity.getFormulaConfig().getName());
            dto.setFormulaExpression(entity.getFormulaConfig().getFormula());
            dto.setFormulaDescription(entity.getFormulaConfig().getDescription());
            log.info("✅ Formula attached: {}", entity.getFormulaConfig().getName());
        }
        
        // ==================== 5. SET VERSION TRACKING ====================
        if (entity.getParentTemplate() != null) {
            dto.setParentTemplateId(entity.getParentTemplate().getId());
            dto.setParentTemplateVersion(entity.getParentTemplate().getVersion());
            log.info("📌 Version chain: parent ID={}, parent version={}", 
                entity.getParentTemplate().getId(), 
                entity.getParentTemplate().getVersion());
        }
        
        // Count total versions for this form name
        try {
            List<AppraisalFormTemplateEntity> allVersions = 
                formTemplateRepository.findByNameOrderByVersionDesc(entity.getName());
            if (allVersions != null) {
                dto.setTotalVersions(allVersions.size());
                log.info("📊 Total versions for '{}': {}", entity.getName(), allVersions.size());
            }
        } catch (Exception e) {
            log.warn("Failed to count versions for form: {}", entity.getName(), e);
        }
        
        // ==================== 6. SET CREATED BY ADMIN NAME ====================
        if (entity.getCreatedByAdmin() != null) {
            dto.setCreatedByAdminName(entity.getCreatedByAdmin().getStaffName());
        }
        
        log.info("✅ Successfully converted form '{}' (ID: {}, Version: {}) to DTO", 
            entity.getName(), entity.getId(), entity.getVersion());
        
        return dto;
    }

    // ==================== HELPER METHODS ====================

    /**
     * Safely get Integer value from Map
     */
    private Integer getIntValue(Map<String, Object> map, String key, Integer defaultValue) {
        Object value = map.get(key);
        if (value == null) {
            return defaultValue;
        }
        if (value instanceof Number) {
            return ((Number) value).intValue();
        }
        try {
            return Integer.parseInt(value.toString());
        } catch (NumberFormatException e) {
            return defaultValue;
        }
    }

    /**
     * Safely get Double value from Map
     */
    private Double getDoubleValue(Map<String, Object> map, String key, Double defaultValue) {
        Object value = map.get(key);
        if (value == null) {
            return defaultValue;
        }
        if (value instanceof Number) {
            return ((Number) value).doubleValue();
        }
        try {
            return Double.parseDouble(value.toString());
        } catch (NumberFormatException e) {
            return defaultValue;
        }
    }

    /**
     * Safely get Long value from Map
     */
    private Long getLongValue(Map<String, Object> map, String key) {
        Object value = map.get(key);
        if (value == null) {
            return null;
        }
        if (value instanceof Number) {
            return ((Number) value).longValue();
        }
        try {
            return Long.parseLong(value.toString());
        } catch (NumberFormatException e) {
            return null;
        }
    }
    
}