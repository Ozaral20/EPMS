//
//package com.spring.service;
//
//import com.fasterxml.jackson.core.type.TypeReference;
//import com.fasterxml.jackson.databind.ObjectMapper;
//import com.spring.dto.RatingScaleDTO;
//import com.spring.model.RatingScaleEntity;
//import com.spring.model.UserEntity;
//import com.spring.repository.RatingScaleRepository;
//import com.spring.repository.UserRepository;
//import jakarta.servlet.http.HttpServletRequest;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//import org.modelmapper.ModelMapper;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import java.util.*;
//import java.util.stream.Collectors;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class RatingScaleService {
//
//    private final RatingScaleRepository ratingScaleRepository;
//    private final UserRepository userRepository;
//    private final ModelMapper modelMapper;
//    private final ObjectMapper objectMapper;
//    private final AuditLogService auditLogService;
//
//    @Transactional(readOnly = true)
//    public List<RatingScaleDTO> getAllRatingScales() {
//        return ratingScaleRepository.findAll().stream()
//            .map(this::convertToDTO)
//            .collect(Collectors.toList());
//    }
//
//    @Transactional(readOnly = true)
//    public RatingScaleDTO getRatingScaleByType(String type) {
//        return ratingScaleRepository.findByTypeAndIsDefaultTrue(type)
//            .or(() -> {
//                List<RatingScaleEntity> entities = ratingScaleRepository.findByTypeOrderByIsDefaultDesc(type);
//                return entities.isEmpty() ? Optional.empty() : Optional.of(entities.get(0));
//            })
//            .map(this::convertToDTO)
//            .orElseThrow(() -> new RuntimeException("Rating scale not found for type: " + type));
//    }
//
//    @Transactional(readOnly = true)
//    public RatingScaleDTO getDefaultRatingScale() {
//        RatingScaleEntity entity = ratingScaleRepository.findByIsDefaultTrue().stream()
//            .findFirst()
//            .orElseThrow(() -> new RuntimeException("No default rating scale found"));
//        return convertToDTO(entity);
//    }
//
//    @Transactional(readOnly = true)
//    public List<RatingScaleDTO> getAllRatingScalesByType(String type) {
//        List<RatingScaleEntity> entities = ratingScaleRepository.findByTypeOrderByIsDefaultDesc(type);
//        if (entities.isEmpty()) {
//            throw new RuntimeException("No rating scales found for type: " + type);
//        }
//        return entities.stream()
//            .map(this::convertToDTO)
//            .collect(Collectors.toList());
//    }
//
//    @Transactional(readOnly = true)
//    public RatingScaleDTO getDefaultRatingScaleByType(String type) {
//        return ratingScaleRepository.findByTypeAndIsDefaultTrue(type)
//            .map(this::convertToDTO)
//            .orElseGet(() -> ratingScaleRepository.findByTypeOrderByIsDefaultDesc(type)
//                .stream()
//                .findFirst()
//                .map(this::convertToDTO)
//                .orElseThrow(() -> new RuntimeException("No rating scale found for type: " + type)));
//    }
//
//    @Transactional(readOnly = true)
//    public RatingScaleDTO getRatingScaleById(Long id) {
//        RatingScaleEntity entity = ratingScaleRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
//        return convertToDTO(entity);
//    }
//
//    @Transactional(readOnly = true)
//    public Map<String, List<RatingScaleDTO>> getAllRatingScalesGroupedByType() {
//        List<RatingScaleDTO> allScales = getAllRatingScales();
//        return allScales.stream()
//            .collect(Collectors.groupingBy(RatingScaleDTO::getType));
//    }
//
//    /**
//     * Get ranges for any scale type (replaces old getScoreInterpretationRanges)
//     */
//    @Transactional(readOnly = true)
//    public List<Map<String, Object>> getRangesByType(String type) {
//        try {
//            RatingScaleDTO scale = getDefaultRatingScaleByType(type);
//            String scaleDefinition = scale.getScaleDefinition();
//            
//            if (scaleDefinition != null && !scaleDefinition.isEmpty()) {
//                return parseRanges(scaleDefinition);
//            }
//        } catch (Exception e) {
//            log.error("Failed to parse ranges for type: {}", type, e);
//        }
//        
//        return new ArrayList<>();
//    }
//
//    private List<Map<String, Object>> parseRanges(String scaleDefinition) {
//        try {
//            Map<String, Object> definition = objectMapper.readValue(scaleDefinition, Map.class);
//            Object ranges = definition.get("ranges");
//            if (ranges instanceof List) {
//                return (List<Map<String, Object>>) ranges;
//            }
//        } catch (Exception e1) {
//            try {
//                return objectMapper.readValue(scaleDefinition, new TypeReference<List<Map<String, Object>>>() {});
//            } catch (Exception e2) {
//                log.error("Failed to parse ranges", e2);
//            }
//        }
//        return new ArrayList<>();
//    }
//
//    /**
//     * Get rating label by score - defaults to FEEDBACK_360 type
//     */
//    @Transactional(readOnly = true)
//    public String getRatingByScore(double score) {
//        return getRatingByScoreAndType(score, "FEEDBACK_360");
//    }
//
//    /**
//     * Get rating label by score and specific type
//     */
//    @Transactional(readOnly = true)
//    public String getRatingByScoreAndType(double score, String type) {
//        List<Map<String, Object>> ranges = getRangesByType(type);
//        if (ranges.isEmpty()) return "Not Rated";
//        
//        for (Map<String, Object> range : ranges) {
//            if (range.containsKey("min") && range.containsKey("max")) {
//                double min = ((Number) range.get("min")).doubleValue();
//                double max = ((Number) range.get("max")).doubleValue();
//                if (score >= min && score <= max) {
//                    return (String) range.get("label");
//                }
//            } else if (range.containsKey("rating")) {
//                double rating = ((Number) range.get("rating")).doubleValue();
//                if (Math.abs(score - rating) < 0.01) {
//                    return (String) range.get("label");
//                }
//            }
//        }
//        return "Not Rated";
//    }
//
//    /**
//     * Get recommendation by score - defaults to FEEDBACK_360 type
//     */
//    @Transactional(readOnly = true)
//    public String getRecommendationByScore(double score) {
//        List<Map<String, Object>> ranges = getRangesByType("FEEDBACK_360");
//        if (ranges.isEmpty()) return "No Recommendation";
//        
//        for (Map<String, Object> range : ranges) {
//            double min = ((Number) range.get("min")).doubleValue();
//            double max = ((Number) range.get("max")).doubleValue();
//            if (score >= min && score <= max) {
//                String recommendation = (String) range.get("recommendation");
//                if (recommendation != null && !recommendation.isEmpty()) {
//                    return recommendation;
//                }
//            }
//        }
//        return "No Recommendation";
//    }
//
//    /**
//     * Get promotion recommendation from FINAL_REPORT scale
//     */
//    @Transactional(readOnly = true)
//    public String getPromotionRecommendation(double rating) {
//        List<Map<String, Object>> ranges = getRangesByType("FINAL_REPORT");
//        if (ranges.isEmpty()) return "No Recommendation";
//        
//        for (Map<String, Object> range : ranges) {
//            if (range.containsKey("rating")) {
//                double rangeRating = ((Number) range.get("rating")).doubleValue();
//                if (Math.abs(rating - rangeRating) < 0.01) {
//                    String promotion = (String) range.get("promotion");
//                    return promotion != null ? promotion : "No Recommendation";
//                }
//            }
//        }
//        return "No Recommendation";
//    }
//
//    @Transactional
//    public RatingScaleDTO createRatingScale(RatingScaleDTO dto, HttpServletRequest request) {
//        UserEntity currentUser = getCurrentUser();
//        
//        if (Boolean.TRUE.equals(dto.getIsDefault()) && ratingScaleRepository.existsByType(dto.getType())) {
//            ratingScaleRepository.findByTypeOrderByIsDefaultDesc(dto.getType())
//                .forEach(scale -> {
//                    if (Boolean.TRUE.equals(scale.getIsDefault())) {
//                        scale.setIsDefault(false);
//                        ratingScaleRepository.save(scale);
//                    }
//                });
//        }
//        
//        RatingScaleEntity entity = modelMapper.map(dto, RatingScaleEntity.class);
//        entity.setCreatedByAdmin(currentUser);
//        
//        RatingScaleEntity saved = ratingScaleRepository.save(entity);
//        
//        auditLogService.logWithDetailsAndRequest(
//            currentUser, 
//            "RATING_SCALE", 
//            "CREATE", 
//            saved.getId(), 
//            null, 
//            "Name: " + saved.getName() + ", Type: " + saved.getType() + ", Default: " + saved.getIsDefault(), 
//            "Rating scale created: " + saved.getName(), 
//            request
//        );
//        
//        log.info("Rating scale created: {} - {} by {}", saved.getName(), saved.getType(), currentUser.getEmail());
//        
//        return convertToDTO(saved);
//    }
//
//    @Transactional
//    public RatingScaleDTO updateRatingScale(Long id, RatingScaleDTO dto, HttpServletRequest request) {
//        UserEntity currentUser = getCurrentUser();
//        
//        RatingScaleEntity entity = ratingScaleRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
//        
//        String oldName = entity.getName();
//        Boolean oldIsDefault = entity.getIsDefault();
//        
//        if (dto.getName() != null) entity.setName(dto.getName());
//        if (dto.getScaleDefinition() != null) entity.setScaleDefinition(dto.getScaleDefinition());
//        if (dto.getIsDefault() != null) {
//            if (Boolean.TRUE.equals(dto.getIsDefault())) {
//                ratingScaleRepository.findByTypeOrderByIsDefaultDesc(entity.getType())
//                    .forEach(scale -> {
//                        if (!scale.getId().equals(id) && Boolean.TRUE.equals(scale.getIsDefault())) {
//                            scale.setIsDefault(false);
//                            ratingScaleRepository.save(scale);
//                        }
//                    });
//            }
//            entity.setIsDefault(dto.getIsDefault());
//        }
//        if (dto.getType() != null) entity.setType(dto.getType());
//        
//        RatingScaleEntity saved = ratingScaleRepository.save(entity);
//        
//        String oldValue = "Name: " + oldName + ", Default: " + oldIsDefault;
//        String newValue = "Name: " + saved.getName() + ", Default: " + saved.getIsDefault();
//        
//        auditLogService.logWithDetailsAndRequest(
//            currentUser, 
//            "RATING_SCALE", 
//            "UPDATE", 
//            saved.getId(), 
//            oldValue, 
//            newValue, 
//            "Rating scale updated: " + saved.getName(), 
//            request
//        );
//        
//        log.info("Rating scale updated: {} - {} by {}", saved.getName(), saved.getType(), currentUser.getEmail());
//        
//        return convertToDTO(saved);
//    }
//
//    @Transactional(readOnly = true)
//    public Map<String, Object> checkDeleteStatus(Long id) {
//        RatingScaleEntity entity = ratingScaleRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
//        
//        Map<String, Object> status = new HashMap<>();
//        status.put("id", id);
//        status.put("name", entity.getName());
//        status.put("type", entity.getType());
//        status.put("isDefault", entity.getIsDefault());
//        
//        List<String> usedInTables = new ArrayList<>();
//        
//        if (ratingScaleRepository.isUsedInKpi(id)) usedInTables.add("KPI");
//        if (ratingScaleRepository.isUsedInAppraisal(id)) usedInTables.add("APPRAISAL");
//        if (ratingScaleRepository.isUsedInFeedback360(id)) usedInTables.add("FEEDBACK_360");
//        if (ratingScaleRepository.isUsedInFinalReport(id)) usedInTables.add("FINAL_REPORT");
//        
//        status.put("canDelete", usedInTables.isEmpty());
//        status.put("usedInTables", usedInTables);
//        status.put("usageCount", usedInTables.size());
//        
//        return status;
//    }
//
//    @Transactional
//    public void deleteRatingScale(Long id, HttpServletRequest request) {
//        UserEntity currentUser = getCurrentUser();
//        
//        RatingScaleEntity entity = ratingScaleRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
//        
//        Map<String, Object> deleteStatus = checkDeleteStatus(id);
//        
//        if (!(Boolean) deleteStatus.get("canDelete")) {
//            @SuppressWarnings("unchecked")
//            List<String> usedInTables = (List<String>) deleteStatus.get("usedInTables");
//            throw new RuntimeException(
//                "Cannot delete rating scale '" + entity.getName() + 
//                "' because it is being used in: " + String.join(", ", usedInTables) +
//                ". Please remove references first."
//            );
//        }
//        
//        String entityInfo = "Name: " + entity.getName() + ", Type: " + entity.getType();
//        
//        ratingScaleRepository.delete(entity);
//        
//        auditLogService.logWithDetailsAndRequest(
//            currentUser, 
//            "RATING_SCALE", 
//            "DELETE", 
//            id, 
//            entityInfo, 
//            null, 
//            "Rating scale deleted: " + entity.getName(), 
//            request
//        );
//        
//        log.info("Rating scale deleted: {} - {}", entity.getName(), entity.getType());
//    }
//
//    @Transactional
//    public void forceDeleteRatingScale(Long id, HttpServletRequest request) {
//        UserEntity currentUser = getCurrentUser();
//        
//        RatingScaleEntity entity = ratingScaleRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
//        
//        String entityInfo = "Name: " + entity.getName() + ", Type: " + entity.getType() + ", IsDefault: " + entity.getIsDefault();
//        
//        if (Boolean.TRUE.equals(entity.getIsDefault())) {
//            List<RatingScaleEntity> otherScales = ratingScaleRepository.findByTypeOrderByIsDefaultDesc(entity.getType());
//            if (otherScales.size() > 1) {
//                throw new RuntimeException(
//                    "Cannot force delete default rating scale. Set another scale as default first for type: " + entity.getType()
//                );
//            }
//        }
//        
//        ratingScaleRepository.delete(entity);
//        
//        auditLogService.logWithDetailsAndRequest(
//            currentUser, 
//            "RATING_SCALE", 
//            "FORCE_DELETE", 
//            id, 
//            entityInfo, 
//            null, 
//            "Rating scale force deleted: " + entity.getName(), 
//            request
//        );
//        
//        log.warn("Rating scale force deleted: {} - {} by {}", entity.getName(), entity.getType(), currentUser.getEmail());
//    }
//
//    private UserEntity getCurrentUser() {
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        return userRepository.findByEmail(email)
//            .orElseThrow(() -> new RuntimeException("Current user not found"));
//    }
//
//    private RatingScaleDTO convertToDTO(RatingScaleEntity entity) {
//        RatingScaleDTO dto = modelMapper.map(entity, RatingScaleDTO.class);
//        
//        if (entity.getCreatedByAdmin() != null) {
//            dto.setCreatedByAdminName(entity.getCreatedByAdmin().getStaffName());
//        }
//        
//        return dto;
//    }
//}

//package com.spring.service;
//
//import com.fasterxml.jackson.core.type.TypeReference;
//import com.fasterxml.jackson.databind.ObjectMapper;
//import com.spring.dto.RatingScaleDTO;
//import com.spring.model.RatingScaleEntity;
//import com.spring.model.UserEntity;
//import com.spring.repository.RatingScaleRepository;
//import com.spring.repository.UserRepository;
//import jakarta.servlet.http.HttpServletRequest;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//import org.modelmapper.ModelMapper;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import java.util.*;
//import java.util.stream.Collectors;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class RatingScaleService {
//
//    private final RatingScaleRepository ratingScaleRepository;
//    private final UserRepository userRepository;
//    private final ModelMapper modelMapper;
//    private final ObjectMapper objectMapper;
//    private final AuditLogService auditLogService;
//
//    @Transactional(readOnly = true)
//    public List<RatingScaleDTO> getAllRatingScales() {
//        return ratingScaleRepository.findAll().stream()
//            .map(this::convertToDTO)
//            .collect(Collectors.toList());
//    }
//
//    @Transactional(readOnly = true)
//    public RatingScaleDTO getRatingScaleByType(String type) {
//        return ratingScaleRepository.findByTypeAndIsDefaultTrue(type)
//            .or(() -> {
//                List<RatingScaleEntity> entities = ratingScaleRepository.findByTypeOrderByIsDefaultDesc(type);
//                return entities.isEmpty() ? Optional.empty() : Optional.of(entities.get(0));
//            })
//            .map(this::convertToDTO)
//            .orElseThrow(() -> new RuntimeException("Rating scale not found for type: " + type));
//    }
//
//    @Transactional(readOnly = true)
//    public RatingScaleDTO getDefaultRatingScale() {
//        RatingScaleEntity entity = ratingScaleRepository.findByIsDefaultTrue().stream()
//            .findFirst()
//            .orElseThrow(() -> new RuntimeException("No default rating scale found"));
//        return convertToDTO(entity);
//    }
//
//    @Transactional(readOnly = true)
//    public List<RatingScaleDTO> getAllRatingScalesByType(String type) {
//        List<RatingScaleEntity> entities = ratingScaleRepository.findByTypeOrderByIsDefaultDesc(type);
//        if (entities.isEmpty()) {
//            throw new RuntimeException("No rating scales found for type: " + type);
//        }
//        return entities.stream()
//            .map(this::convertToDTO)
//            .collect(Collectors.toList());
//    }
//
//    @Transactional(readOnly = true)
//    public RatingScaleDTO getDefaultRatingScaleByType(String type) {
//        return ratingScaleRepository.findByTypeAndIsDefaultTrue(type)
//            .map(this::convertToDTO)
//            .orElseGet(() -> ratingScaleRepository.findByTypeOrderByIsDefaultDesc(type)
//                .stream()
//                .findFirst()
//                .map(this::convertToDTO)
//                .orElseThrow(() -> new RuntimeException("No rating scale found for type: " + type)));
//    }
//
//    @Transactional(readOnly = true)
//    public RatingScaleDTO getRatingScaleById(Long id) {
//        RatingScaleEntity entity = ratingScaleRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
//        return convertToDTO(entity);
//    }
//
//    @Transactional(readOnly = true)
//    public Map<String, List<RatingScaleDTO>> getAllRatingScalesGroupedByType() {
//        List<RatingScaleDTO> allScales = getAllRatingScales();
//        return allScales.stream()
//            .collect(Collectors.groupingBy(RatingScaleDTO::getType));
//    }
//
//    /**
//     * Get ranges for any scale type
//     */
//    @Transactional(readOnly = true)
//    public List<Map<String, Object>> getRangesByType(String type) {
//        try {
//            RatingScaleDTO scale = getDefaultRatingScaleByType(type);
//            String scaleDefinition = scale.getScaleDefinition();
//            
//            if (scaleDefinition != null && !scaleDefinition.isEmpty()) {
//                return parseRanges(scaleDefinition);
//            }
//        } catch (Exception e) {
//            log.error("Failed to parse ranges for type: {}", type, e);
//        }
//        
//        return new ArrayList<>();
//    }
//
//    private List<Map<String, Object>> parseRanges(String scaleDefinition) {
//        try {
//            Map<String, Object> definition = objectMapper.readValue(scaleDefinition, Map.class);
//            Object ranges = definition.get("ranges");
//            if (ranges instanceof List) {
//                return (List<Map<String, Object>>) ranges;
//            }
//        } catch (Exception e1) {
//            try {
//                return objectMapper.readValue(scaleDefinition, new TypeReference<List<Map<String, Object>>>() {});
//            } catch (Exception e2) {
//                log.error("Failed to parse ranges", e2);
//            }
//        }
//        return new ArrayList<>();
//    }
//
//    /**
//     * Get rating label by score - defaults to FEEDBACK_360 type
//     */
//    @Transactional(readOnly = true)
//    public String getRatingByScore(double score) {
//        return getRatingByScoreAndType(score, "FEEDBACK_360");
//    }
//
//    /**
//     * Get rating label by score and specific type
//     */
//    @Transactional(readOnly = true)
//    public String getRatingByScoreAndType(double score, String type) {
//        List<Map<String, Object>> ranges = getRangesByType(type);
//        if (ranges.isEmpty()) return "Not Rated";
//        
//        for (Map<String, Object> range : ranges) {
//            if (range.containsKey("min") && range.containsKey("max")) {
//                double min = ((Number) range.get("min")).doubleValue();
//                double max = ((Number) range.get("max")).doubleValue();
//                if (score >= min && score <= max) {
//                    return (String) range.get("label");
//                }
//            }
//        }
//        return "Not Rated";
//    }
//
//    /**
//     * Get promotion recommendation from FINAL_REPORT scale
//     */
//    @Transactional(readOnly = true)
//    public String getPromotionRecommendation(double rating) {
//        List<Map<String, Object>> ranges = getRangesByType("FINAL_REPORT");
//        if (ranges.isEmpty()) return "No Recommendation";
//        
//        for (Map<String, Object> range : ranges) {
//            if (range.containsKey("min") && range.containsKey("max")) {
//                double min = ((Number) range.get("min")).doubleValue();
//                double max = ((Number) range.get("max")).doubleValue();
//                if (rating >= min && rating <= max) {
//                    return (String) range.get("label");
//                }
//            }
//        }
//        return "No Recommendation";
//    }
//
//    @Transactional
//    public RatingScaleDTO createRatingScale(RatingScaleDTO dto, HttpServletRequest request) {
//        UserEntity currentUser = getCurrentUser();
//        
//        // Check if name already exists for this type
//        List<RatingScaleEntity> existingScales = ratingScaleRepository.findByTypeOrderByIsDefaultDesc(dto.getType());
//        boolean nameExists = existingScales.stream()
//            .anyMatch(scale -> scale.getName().equalsIgnoreCase(dto.getName()));
//        
//        if (nameExists) {
//            throw new RuntimeException("Rating scale with name '" + dto.getName() + "' already exists for type: " + dto.getType());
//        }
//        
//        if (Boolean.TRUE.equals(dto.getIsDefault()) && !existingScales.isEmpty()) {
//            // Remove default from existing scales of this type
//            existingScales.forEach(scale -> {
//                if (Boolean.TRUE.equals(scale.getIsDefault())) {
//                    scale.setIsDefault(false);
//                    ratingScaleRepository.save(scale);
//                }
//            });
//        }
//        
//        RatingScaleEntity entity = modelMapper.map(dto, RatingScaleEntity.class);
//        entity.setCreatedByAdmin(currentUser);
//        
//        RatingScaleEntity saved = ratingScaleRepository.save(entity);
//        
//        auditLogService.logWithDetailsAndRequest(
//            currentUser, 
//            "RATING_SCALE", 
//            "CREATE", 
//            saved.getId(), 
//            null, 
//            "Name: " + saved.getName() + ", Type: " + saved.getType() + ", Default: " + saved.getIsDefault(), 
//            "Rating scale created: " + saved.getName(), 
//            request
//        );
//        
//        log.info("Rating scale created: {} - {} by {}", saved.getName(), saved.getType(), currentUser.getEmail());
//        
//        return convertToDTO(saved);
//    }
//
//    @Transactional
//    public RatingScaleDTO updateRatingScale(Long id, RatingScaleDTO dto, HttpServletRequest request) {
//        UserEntity currentUser = getCurrentUser();
//        
//        RatingScaleEntity entity = ratingScaleRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
//        
//        // Check if updating to a name that already exists (excluding current scale)
//        if (dto.getName() != null && !dto.getName().equals(entity.getName())) {
//            List<RatingScaleEntity> existingScales = ratingScaleRepository.findByTypeOrderByIsDefaultDesc(entity.getType());
//            boolean nameExists = existingScales.stream()
//                .filter(s -> !s.getId().equals(id))
//                .anyMatch(s -> s.getName().equalsIgnoreCase(dto.getName()));
//            
//            if (nameExists) {
//                throw new RuntimeException("Rating scale with name '" + dto.getName() + "' already exists for type: " + entity.getType());
//            }
//        }
//        
//        String oldName = entity.getName();
//        Boolean oldIsDefault = entity.getIsDefault();
//        
//        if (dto.getName() != null) entity.setName(dto.getName());
//        if (dto.getScaleDefinition() != null) entity.setScaleDefinition(dto.getScaleDefinition());
//        if (dto.getIsDefault() != null) {
//            if (Boolean.TRUE.equals(dto.getIsDefault())) {
//                // Remove default from all other scales of this type
//                ratingScaleRepository.findByTypeOrderByIsDefaultDesc(entity.getType())
//                    .forEach(scale -> {
//                        if (!scale.getId().equals(id) && Boolean.TRUE.equals(scale.getIsDefault())) {
//                            scale.setIsDefault(false);
//                            ratingScaleRepository.save(scale);
//                        }
//                    });
//            }
//            entity.setIsDefault(dto.getIsDefault());
//        }
//        
//        RatingScaleEntity saved = ratingScaleRepository.save(entity);
//        
//        String oldValue = "Name: " + oldName + ", Default: " + oldIsDefault;
//        String newValue = "Name: " + saved.getName() + ", Default: " + saved.getIsDefault();
//        
//        auditLogService.logWithDetailsAndRequest(
//            currentUser, 
//            "RATING_SCALE", 
//            "UPDATE", 
//            saved.getId(), 
//            oldValue, 
//            newValue, 
//            "Rating scale updated: " + saved.getName(), 
//            request
//        );
//        
//        log.info("Rating scale updated: {} - {} by {}", saved.getName(), saved.getType(), currentUser.getEmail());
//        
//        return convertToDTO(saved);
//    }
//
//    @Transactional(readOnly = true)
//    public Map<String, Object> checkDeleteStatus(Long id) {
//        RatingScaleEntity entity = ratingScaleRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
//        
//        Map<String, Object> status = new HashMap<>();
//        status.put("id", id);
//        status.put("name", entity.getName());
//        status.put("type", entity.getType());
//        status.put("isDefault", entity.getIsDefault());
//        
//        List<String> usedInTables = new ArrayList<>();
//        
//        // Check KPI usage
//        if (ratingScaleRepository.isUsedInKpi(id)) usedInTables.add("KPI");
//        
//        // Check Appraisal Form usage
//        if (ratingScaleRepository.isUsedInAppraisalForm(id)) usedInTables.add("APPRAISAL_FORM");
//        
//        // Check 360 Feedback Form usage (in ANY form version)
//        if (ratingScaleRepository.isUsedInFeedback360Form(id)) usedInTables.add("FEEDBACK_360_FORM");
//        
//        // Check Self Assessment Template usage
//        if (ratingScaleRepository.isUsedInSelfAssessmentTemplate(id)) usedInTables.add("SELF_ASSESSMENT_TEMPLATE");
//        
//        // ✅ Check if used in any 360 Feedback Cycle (DRAFT or ACTIVE)
//        if (ratingScaleRepository.isUsedInAnyFeedbackCycle(id)) {
//            usedInTables.add("FEEDBACK_360_CYCLE");
//        }
//        
//        // ✅ Check if used in ACTIVE 360 Feedback Cycle (with potential responses)
//        if (ratingScaleRepository.isUsedInActiveFeedbackCycle(id)) {
//            usedInTables.add("ACTIVE_360_CYCLE");
//        }
//        
//        // ✅ Check if used in cycle with submitted responses (CANNOT edit if true)
//        if (ratingScaleRepository.isUsedInCycleWithSubmittedResponses(id)) {
//            usedInTables.add("CYCLE_WITH_RESPONSES");
//        }
//        
//        // ✅ Check Appraisal Cycle usage
//        if (ratingScaleRepository.isUsedInDraftAppraisalCycle(id)) {
//            usedInTables.add("DRAFT_APPRAISAL_CYCLE");
//        }
//        if (ratingScaleRepository.isUsedInActiveAppraisalCycle(id)) {
//            usedInTables.add("ACTIVE_APPRAISAL_CYCLE");
//        }
//        
//        status.put("canDelete", usedInTables.isEmpty());
//        status.put("usedInTables", usedInTables);
//        status.put("usageCount", usedInTables.size());
//        
//        // ✅ Add editability status
//        boolean canEdit = !ratingScaleRepository.isUsedInCycleWithSubmittedResponses(id);
//        status.put("canEdit", canEdit);
//        
//        if (!canEdit) {
//            status.put("editBlockReason", "This rating scale is already used in cycles with submitted responses. Cannot edit.");
//        }
//        
//        return status;
//    }
//
//    @Transactional
//    public void deleteRatingScale(Long id, HttpServletRequest request) {
//        UserEntity currentUser = getCurrentUser();
//        
//        RatingScaleEntity entity = ratingScaleRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
//        
//        Map<String, Object> deleteStatus = checkDeleteStatus(id);
//        
//        if (!(Boolean) deleteStatus.get("canDelete")) {
//            @SuppressWarnings("unchecked")
//            List<String> usedInTables = (List<String>) deleteStatus.get("usedInTables");
//            throw new RuntimeException(
//                "Cannot delete rating scale '" + entity.getName() + 
//                "' because it is being used in: " + String.join(", ", usedInTables) +
//                ". Please remove references first."
//            );
//        }
//        
//        String entityInfo = "Name: " + entity.getName() + ", Type: " + entity.getType();
//        
//        ratingScaleRepository.delete(entity);
//        
//        auditLogService.logWithDetailsAndRequest(
//            currentUser, 
//            "RATING_SCALE", 
//            "DELETE", 
//            id, 
//            entityInfo, 
//            null, 
//            "Rating scale deleted: " + entity.getName(), 
//            request
//        );
//        
//        log.info("Rating scale deleted: {} - {}", entity.getName(), entity.getType());
//    }
//
//    @Transactional
//    public void forceDeleteRatingScale(Long id, HttpServletRequest request) {
//        UserEntity currentUser = getCurrentUser();
//        
//        RatingScaleEntity entity = ratingScaleRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
//        
//        String entityInfo = "Name: " + entity.getName() + ", Type: " + entity.getType() + ", IsDefault: " + entity.getIsDefault();
//        
//        if (Boolean.TRUE.equals(entity.getIsDefault())) {
//            List<RatingScaleEntity> otherScales = ratingScaleRepository.findByTypeOrderByIsDefaultDesc(entity.getType());
//            if (otherScales.size() > 1) {
//                throw new RuntimeException(
//                    "Cannot force delete default rating scale. Set another scale as default first for type: " + entity.getType()
//                );
//            }
//        }
//        
//        ratingScaleRepository.delete(entity);
//        
//        auditLogService.logWithDetailsAndRequest(
//            currentUser, 
//            "RATING_SCALE", 
//            "FORCE_DELETE", 
//            id, 
//            entityInfo, 
//            null, 
//            "Rating scale force deleted: " + entity.getName(), 
//            request
//        );
//        
//        log.warn("Rating scale force deleted: {} - {} by {}", entity.getName(), entity.getType(), currentUser.getEmail());
//    }
//
//    private UserEntity getCurrentUser() {
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        return userRepository.findByEmail(email)
//            .orElseThrow(() -> new RuntimeException("Current user not found"));
//    }
//
//    private RatingScaleDTO convertToDTO(RatingScaleEntity entity) {
//        RatingScaleDTO dto = modelMapper.map(entity, RatingScaleDTO.class);
//        
//        if (entity.getCreatedByAdmin() != null) {
//            dto.setCreatedByAdminName(entity.getCreatedByAdmin().getStaffName());
//        }
//        
//        return dto;
//    }
//}



package com.spring.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring.dto.RatingScaleDTO;
import com.spring.model.RatingScaleEntity;
import com.spring.model.UserEntity;
import com.spring.repository.RatingScaleRepository;
import com.spring.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class RatingScaleService {

    private final RatingScaleRepository ratingScaleRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    private final ObjectMapper objectMapper;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<RatingScaleDTO> getAllRatingScales() {
        return ratingScaleRepository.findAll().stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public RatingScaleDTO getRatingScaleByType(String type) {
        return ratingScaleRepository.findByTypeAndIsDefaultTrue(type)
            .or(() -> {
                List<RatingScaleEntity> entities = ratingScaleRepository.findByTypeOrderByIsDefaultDesc(type);
                return entities.isEmpty() ? Optional.empty() : Optional.of(entities.get(0));
            })
            .map(this::convertToDTO)
            .orElseThrow(() -> new RuntimeException("Rating scale not found for type: " + type));
    }

    @Transactional(readOnly = true)
    public RatingScaleDTO getDefaultRatingScale() {
        RatingScaleEntity entity = ratingScaleRepository.findByIsDefaultTrue().stream()
            .findFirst()
            .orElseThrow(() -> new RuntimeException("No default rating scale found"));
        return convertToDTO(entity);
    }

    @Transactional(readOnly = true)
    public List<RatingScaleDTO> getAllRatingScalesByType(String type) {
        List<RatingScaleEntity> entities = ratingScaleRepository.findByTypeOrderByIsDefaultDesc(type);
        if (entities.isEmpty()) {
            throw new RuntimeException("No rating scales found for type: " + type);
        }
        return entities.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public RatingScaleDTO getDefaultRatingScaleByType(String type) {
        return ratingScaleRepository.findByTypeAndIsDefaultTrue(type)
            .map(this::convertToDTO)
            .orElseGet(() -> ratingScaleRepository.findByTypeOrderByIsDefaultDesc(type)
                .stream()
                .findFirst()
                .map(this::convertToDTO)
                .orElseThrow(() -> new RuntimeException("No rating scale found for type: " + type)));
    }

    @Transactional(readOnly = true)
    public RatingScaleDTO getRatingScaleById(Long id) {
        RatingScaleEntity entity = ratingScaleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
        
        RatingScaleDTO dto = convertToDTO(entity);
        
        // ✅ Add editability and deletability info
        boolean hasSubmittedResponses = ratingScaleRepository.isUsedInCycleWithSubmittedResponses(id);
        boolean isInActiveCycle = ratingScaleRepository.isUsedInActiveFeedbackCycle(id);
        boolean isUsedInAnyCycle = ratingScaleRepository.isUsedInAnyFeedbackCycle(id);
        boolean isUsedInForm = ratingScaleRepository.isUsedInFeedback360Form(id);
        boolean isUsedInAppraisalForm = ratingScaleRepository.isUsedInAppraisalForm(id);
        boolean isUsedInSelfAssessment = ratingScaleRepository.isUsedInSelfAssessmentTemplate(id);
        boolean isUsedInKpi = ratingScaleRepository.isUsedInKpi(id);
        
        // Determine if can edit
        boolean canEdit = !hasSubmittedResponses;
        dto.setCanEdit(canEdit);
        
        // Determine if can delete
        boolean canDelete = !isUsedInAnyCycle && !isUsedInForm && !isUsedInAppraisalForm && 
                            !isUsedInSelfAssessment && !isUsedInKpi;
        dto.setCanDelete(canDelete);
        
        // Set block reason or warning
        if (!canEdit) {
            dto.setEditBlockReason("Cannot edit: This rating scale is already used in cycles with submitted responses.");
        } else if (isInActiveCycle) {
            dto.setEditBlockReason("Warning: This rating scale is used in ACTIVE cycles. Editing may affect ongoing evaluations.");
        } else if (isUsedInAnyCycle) {
            dto.setEditBlockReason("Info: This rating scale is used in DRAFT cycles. You can edit, but existing drafts will use the updated scale.");
        } else {
            dto.setEditBlockReason(null);
        }
        
        return dto;
    }

    @Transactional(readOnly = true)
    public Map<String, List<RatingScaleDTO>> getAllRatingScalesGroupedByType() {
        List<RatingScaleDTO> allScales = getAllRatingScales();
        return allScales.stream()
            .collect(Collectors.groupingBy(RatingScaleDTO::getType));
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getRangesByType(String type) {
        try {
            RatingScaleDTO scale = getDefaultRatingScaleByType(type);
            String scaleDefinition = scale.getScaleDefinition();
            
            if (scaleDefinition != null && !scaleDefinition.isEmpty()) {
                return parseRanges(scaleDefinition);
            }
        } catch (Exception e) {
            log.error("Failed to parse ranges for type: {}", type, e);
        }
        
        return new ArrayList<>();
    }

    private List<Map<String, Object>> parseRanges(String scaleDefinition) {
        try {
            Map<String, Object> definition = objectMapper.readValue(scaleDefinition, Map.class);
            Object ranges = definition.get("ranges");
            if (ranges instanceof List) {
                return (List<Map<String, Object>>) ranges;
            }
        } catch (Exception e1) {
            try {
                return objectMapper.readValue(scaleDefinition, new TypeReference<List<Map<String, Object>>>() {});
            } catch (Exception e2) {
                log.error("Failed to parse ranges", e2);
            }
        }
        return new ArrayList<>();
    }

    @Transactional(readOnly = true)
    public String getRatingByScore(double score) {
        return getRatingByScoreAndType(score, "FEEDBACK_360");
    }

    @Transactional(readOnly = true)
    public String getRatingByScoreAndType(double score, String type) {
        List<Map<String, Object>> ranges = getRangesByType(type);
        if (ranges.isEmpty()) return "Not Rated";
        
        for (Map<String, Object> range : ranges) {
            if (range.containsKey("min") && range.containsKey("max")) {
                double min = ((Number) range.get("min")).doubleValue();
                double max = ((Number) range.get("max")).doubleValue();
                if (score >= min && score <= max) {
                    return (String) range.get("label");
                }
            }
        }
        return "Not Rated";
    }

    @Transactional(readOnly = true)
    public String getPromotionRecommendation(double rating) {
        List<Map<String, Object>> ranges = getRangesByType("FINAL_REPORT");
        if (ranges.isEmpty()) return "No Recommendation";
        
        for (Map<String, Object> range : ranges) {
            if (range.containsKey("min") && range.containsKey("max")) {
                double min = ((Number) range.get("min")).doubleValue();
                double max = ((Number) range.get("max")).doubleValue();
                if (rating >= min && rating <= max) {
                    Object promotion = range.get("promotion");
                    if (promotion != null) {
                        return promotion.toString();
                    }
                    return (String) range.get("label");
                }
            }
        }
        return "No Recommendation";
    }

    @Transactional
    public RatingScaleDTO createRatingScale(RatingScaleDTO dto, HttpServletRequest request) {
        UserEntity currentUser = getCurrentUser();
        
        List<RatingScaleEntity> existingScales = ratingScaleRepository.findByTypeOrderByIsDefaultDesc(dto.getType());
        boolean nameExists = existingScales.stream()
            .anyMatch(scale -> scale.getName().equalsIgnoreCase(dto.getName()));
        
        if (nameExists) {
            throw new RuntimeException("Rating scale with name '" + dto.getName() + "' already exists for type: " + dto.getType());
        }
        
        if (Boolean.TRUE.equals(dto.getIsDefault()) && !existingScales.isEmpty()) {
            existingScales.forEach(scale -> {
                if (Boolean.TRUE.equals(scale.getIsDefault())) {
                    scale.setIsDefault(false);
                    ratingScaleRepository.save(scale);
                }
            });
        }
        
        RatingScaleEntity entity = modelMapper.map(dto, RatingScaleEntity.class);
        entity.setCreatedByAdmin(currentUser);
        
        RatingScaleEntity saved = ratingScaleRepository.save(entity);
        
        auditLogService.logWithDetailsAndRequest(
            currentUser, 
            "RATING_SCALE", 
            "CREATE", 
            saved.getId(), 
            null, 
            "Name: " + saved.getName() + ", Type: " + saved.getType() + ", Default: " + saved.getIsDefault(), 
            "Rating scale created: " + saved.getName(), 
            request
        );
        
        log.info("Rating scale created: {} - {} by {}", saved.getName(), saved.getType(), currentUser.getEmail());
        
        return convertToDTO(saved);
    }

    @Transactional
    public RatingScaleDTO updateRatingScale(Long id, RatingScaleDTO dto, HttpServletRequest request) {
        UserEntity currentUser = getCurrentUser();
        
        RatingScaleEntity entity = ratingScaleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
        
        // ✅ Check if can edit before allowing update
        boolean hasSubmittedResponses = ratingScaleRepository.isUsedInCycleWithSubmittedResponses(id);
        if (hasSubmittedResponses) {
            throw new RuntimeException("Cannot edit: This rating scale is already used in cycles with submitted responses.");
        }
        
        if (dto.getName() != null && !dto.getName().equals(entity.getName())) {
            List<RatingScaleEntity> existingScales = ratingScaleRepository.findByTypeOrderByIsDefaultDesc(entity.getType());
            boolean nameExists = existingScales.stream()
                .filter(s -> !s.getId().equals(id))
                .anyMatch(s -> s.getName().equalsIgnoreCase(dto.getName()));
            
            if (nameExists) {
                throw new RuntimeException("Rating scale with name '" + dto.getName() + "' already exists for type: " + entity.getType());
            }
        }
        
        String oldName = entity.getName();
        Boolean oldIsDefault = entity.getIsDefault();
        
        if (dto.getName() != null) entity.setName(dto.getName());
        if (dto.getScaleDefinition() != null) entity.setScaleDefinition(dto.getScaleDefinition());
        if (dto.getIsDefault() != null) {
            if (Boolean.TRUE.equals(dto.getIsDefault())) {
                ratingScaleRepository.findByTypeOrderByIsDefaultDesc(entity.getType())
                    .forEach(scale -> {
                        if (!scale.getId().equals(id) && Boolean.TRUE.equals(scale.getIsDefault())) {
                            scale.setIsDefault(false);
                            ratingScaleRepository.save(scale);
                        }
                    });
            }
            entity.setIsDefault(dto.getIsDefault());
        }
        
        RatingScaleEntity saved = ratingScaleRepository.save(entity);
        
        String oldValue = "Name: " + oldName + ", Default: " + oldIsDefault;
        String newValue = "Name: " + saved.getName() + ", Default: " + saved.getIsDefault();
        
        auditLogService.logWithDetailsAndRequest(
            currentUser, 
            "RATING_SCALE", 
            "UPDATE", 
            saved.getId(), 
            oldValue, 
            newValue, 
            "Rating scale updated: " + saved.getName(), 
            request
        );
        
        log.info("Rating scale updated: {} - {} by {}", saved.getName(), saved.getType(), currentUser.getEmail());
        
        return convertToDTO(saved);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> checkDeleteStatus(Long id) {
        RatingScaleEntity entity = ratingScaleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
        
        Map<String, Object> status = new HashMap<>();
        status.put("id", id);
        status.put("name", entity.getName());
        status.put("type", entity.getType());
        status.put("isDefault", entity.getIsDefault());
        
        List<String> usedInTables = new ArrayList<>();
        
        if (ratingScaleRepository.isUsedInKpi(id)) usedInTables.add("KPI");
        if (ratingScaleRepository.isUsedInAppraisalForm(id)) usedInTables.add("APPRAISAL_FORM");
        if (ratingScaleRepository.isUsedInFeedback360Form(id)) usedInTables.add("FEEDBACK_360_FORM");
        if (ratingScaleRepository.isUsedInSelfAssessmentTemplate(id)) usedInTables.add("SELF_ASSESSMENT_TEMPLATE");
        if (ratingScaleRepository.isUsedInAnyFeedbackCycle(id)) usedInTables.add("FEEDBACK_360_CYCLE");
        if (ratingScaleRepository.isUsedInCycleWithSubmittedResponses(id)) usedInTables.add("CYCLE_WITH_RESPONSES");
        
        status.put("canDelete", usedInTables.isEmpty());
        status.put("usedInTables", usedInTables);
        status.put("usageCount", usedInTables.size());
        
        return status;
    }

    @Transactional
    public void deleteRatingScale(Long id, HttpServletRequest request) {
        UserEntity currentUser = getCurrentUser();
        
        RatingScaleEntity entity = ratingScaleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
        
        Map<String, Object> deleteStatus = checkDeleteStatus(id);
        
        if (!(Boolean) deleteStatus.get("canDelete")) {
            @SuppressWarnings("unchecked")
            List<String> usedInTables = (List<String>) deleteStatus.get("usedInTables");
            throw new RuntimeException(
                "Cannot delete rating scale '" + entity.getName() + 
                "' because it is being used in: " + String.join(", ", usedInTables) +
                ". Please remove references first."
            );
        }
        
        String entityInfo = "Name: " + entity.getName() + ", Type: " + entity.getType();
        
        ratingScaleRepository.delete(entity);
        
        auditLogService.logWithDetailsAndRequest(
            currentUser, 
            "RATING_SCALE", 
            "DELETE", 
            id, 
            entityInfo, 
            null, 
            "Rating scale deleted: " + entity.getName(), 
            request
        );
        
        log.info("Rating scale deleted: {} - {}", entity.getName(), entity.getType());
    }

    @Transactional
    public void forceDeleteRatingScale(Long id, HttpServletRequest request) {
        UserEntity currentUser = getCurrentUser();
        
        RatingScaleEntity entity = ratingScaleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Rating scale not found with id: " + id));
        
        String entityInfo = "Name: " + entity.getName() + ", Type: " + entity.getType() + ", IsDefault: " + entity.getIsDefault();
        
        if (Boolean.TRUE.equals(entity.getIsDefault())) {
            List<RatingScaleEntity> otherScales = ratingScaleRepository.findByTypeOrderByIsDefaultDesc(entity.getType());
            if (otherScales.size() > 1) {
                throw new RuntimeException(
                    "Cannot force delete default rating scale. Set another scale as default first for type: " + entity.getType()
                );
            }
        }
        
        ratingScaleRepository.delete(entity);
        
        auditLogService.logWithDetailsAndRequest(
            currentUser, 
            "RATING_SCALE", 
            "FORCE_DELETE", 
            id, 
            entityInfo, 
            null, 
            "Rating scale force deleted: " + entity.getName(), 
            request
        );
        
        log.warn("Rating scale force deleted: {} - {} by {}", entity.getName(), entity.getType(), currentUser.getEmail());
    }

    private UserEntity getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("Current user not found"));
    }

    private RatingScaleDTO convertToDTO(RatingScaleEntity entity) {
        RatingScaleDTO dto = modelMapper.map(entity, RatingScaleDTO.class);
        
        if (entity.getCreatedByAdmin() != null) {
            dto.setCreatedByAdminName(entity.getCreatedByAdmin().getStaffName());
        }
        
        return dto;
    }
}