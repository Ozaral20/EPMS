package com.spring.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring.dto.AppraisalFormTemplateDto;
import com.spring.model.AppraisalFormTemplateEntity;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalFormTemplateRepository;
import com.spring.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AppraisalFormVersionService {

    private final AppraisalFormTemplateRepository formTemplateRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    private final ObjectMapper objectMapper;

    /**
     * ✅ Get all versions of a form by form name
     */
    @Transactional(readOnly = true)
    public List<AppraisalFormTemplateDto> getVersionHistory(Long formId) {
        AppraisalFormTemplateEntity form = formTemplateRepository.findById(formId)
                .orElseThrow(() -> new RuntimeException("Form not found with id: " + formId));

        List<AppraisalFormTemplateEntity> allVersions = 
                formTemplateRepository.findAllVersionsByName(form.getName());

        int totalVersions = allVersions.size();

        return allVersions.stream()
                .map(entity -> {
                    AppraisalFormTemplateDto dto = convertToDto(entity);
                    dto.setTotalVersions(totalVersions);
                    return dto;
                })
                .collect(Collectors.toList());
    }

    /**
     * ✅ Get version history by form name (alternative)
     */
    @Transactional(readOnly = true)
    public List<AppraisalFormTemplateDto> getVersionHistoryByName(String formName) {
        List<AppraisalFormTemplateEntity> allVersions = 
                formTemplateRepository.findAllVersionsByName(formName);

        int totalVersions = allVersions.size();

        return allVersions.stream()
                .map(entity -> {
                    AppraisalFormTemplateDto dto = convertToDto(entity);
                    dto.setTotalVersions(totalVersions);
                    return dto;
                })
                .collect(Collectors.toList());
    }

    /**
     * ✅ Switch active version - activate one, deactivate all others with same name
     */
//    @Transactional
//    public AppraisalFormTemplateDto switchActiveVersion(Long versionId) {
//        AppraisalFormTemplateEntity targetVersion = formTemplateRepository.findById(versionId)
//                .orElseThrow(() -> new RuntimeException("Version not found with id: " + versionId));
//
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentAdmin = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("Admin not found"));
//
//        // Check if already active
//        if (Boolean.TRUE.equals(targetVersion.getIsActive())) {
//            log.info("Version {} is already active", versionId);
//            return convertToDto(targetVersion);
//        }
//
//        // Deactivate all versions with the same name
//        List<AppraisalFormTemplateEntity> allVersions = 
//                formTemplateRepository.findAllVersionsByName(targetVersion.getName());
//
//        for (AppraisalFormTemplateEntity version : allVersions) {
//            version.setIsActive(false);
//            formTemplateRepository.save(version);
//        }
//
//        // Activate the target version
//        targetVersion.setIsActive(true);
//        targetVersion.setUpdatedAt(LocalDateTime.now());
//        AppraisalFormTemplateEntity savedForm = formTemplateRepository.save(targetVersion);
//
//        log.info("✅ Switched active version to '{}' v{} (ID: {})", 
//                savedForm.getName(), savedForm.getVersion(), savedForm.getId());
//
//        return convertToDto(savedForm);
//    }
    @Transactional
    public AppraisalFormTemplateDto switchActiveVersion(Long versionId) {
        AppraisalFormTemplateEntity targetVersion = formTemplateRepository.findById(versionId)
                .orElseThrow(() -> new RuntimeException("Version not found with id: " + versionId));

        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        // Check if already active
        if (Boolean.TRUE.equals(targetVersion.getIsActive())) {
            log.info("Version {} is already active", versionId);
            return convertToDto(targetVersion);
        }

        // ✅ Deactivate ALL versions in the same version chain (by parent_template_id)
        // Find the root (oldest ancestor)
        AppraisalFormTemplateEntity root = targetVersion;
        while (root.getParentTemplate() != null) {
            root = root.getParentTemplate();
        }
        
        // Collect all descendants from root
        List<AppraisalFormTemplateEntity> allVersions = new ArrayList<>();
        collectAllVersions(root, allVersions);

        // Deactivate all
        for (AppraisalFormTemplateEntity version : allVersions) {
            version.setIsActive(false);
            formTemplateRepository.save(version);
        }

        // Activate the target version
        targetVersion.setIsActive(true);
        targetVersion.setUpdatedAt(LocalDateTime.now());
        AppraisalFormTemplateEntity savedForm = formTemplateRepository.save(targetVersion);

        log.info("✅ Switched active version to '{}' v{} (ID: {})", 
                savedForm.getName(), savedForm.getVersion(), savedForm.getId());

        return convertToDto(savedForm);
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
    /**
     * ✅ Compare two versions
     */
    @Transactional(readOnly = true)
    public Map<String, Object> compareVersions(Long versionId1, Long versionId2) {
        AppraisalFormTemplateEntity v1 = formTemplateRepository.findById(versionId1)
                .orElseThrow(() -> new RuntimeException("Version 1 not found"));
        AppraisalFormTemplateEntity v2 = formTemplateRepository.findById(versionId2)
                .orElseThrow(() -> new RuntimeException("Version 2 not found"));

        List<AppraisalFormTemplateDto.SectionDto> sections1 = parseSections(v1.getSections());
        List<AppraisalFormTemplateDto.SectionDto> sections2 = parseSections(v2.getSections());

        Map<String, Object> comparison = new LinkedHashMap<>();
        
        // Basic info
        comparison.put("version1", Map.of(
            "id", v1.getId(),
            "version", v1.getVersion(),
            "isActive", v1.getIsActive(),
            "sectionsCount", sections1.size(),
            "totalCriteria", sections1.stream().mapToInt(s -> s.getCriteria().size()).sum(),
            "ratingScaleKeys", v1.getRatingScale() != null ? v1.getRatingScale().keySet() : Set.of(),
            "formulaConfigId", v1.getFormulaConfig() != null ? v1.getFormulaConfig().getId() : null,
            "formulaConfigName", v1.getFormulaConfig() != null ? v1.getFormulaConfig().getName() : "None"
        ));
        
        comparison.put("version2", Map.of(
            "id", v2.getId(),
            "version", v2.getVersion(),
            "isActive", v2.getIsActive(),
            "sectionsCount", sections2.size(),
            "totalCriteria", sections2.stream().mapToInt(s -> s.getCriteria().size()).sum(),
            "ratingScaleKeys", v2.getRatingScale() != null ? v2.getRatingScale().keySet() : Set.of(),
            "formulaConfigId", v2.getFormulaConfig() != null ? v2.getFormulaConfig().getId() : null,
            "formulaConfigName", v2.getFormulaConfig() != null ? v2.getFormulaConfig().getName() : "None"
        ));

        // Changes summary
        List<Map<String, Object>> changes = new ArrayList<>();
        
        // Check sections change
        boolean sectionsChanged = sections1.size() != sections2.size() ||
            !v1.getSections().equals(v2.getSections());
        changes.add(Map.of(
            "field", "Sections & Criteria",
            "changed", sectionsChanged,
            "oldValue", sections1.size() + " sections",
            "newValue", sections2.size() + " sections"
        ));

        // Check rating scale change
        boolean scaleChanged = !Objects.equals(v1.getRatingScale(), v2.getRatingScale());
        changes.add(Map.of(
            "field", "Rating Scale",
            "changed", scaleChanged,
            "oldValue", v1.getRatingScale() != null ? "Defined" : "None",
            "newValue", v2.getRatingScale() != null ? "Defined" : "None"
        ));

        // Check formula change
        boolean formulaChanged = !Objects.equals(
            v1.getFormulaConfig() != null ? v1.getFormulaConfig().getId() : null,
            v2.getFormulaConfig() != null ? v2.getFormulaConfig().getId() : null
        );
        changes.add(Map.of(
            "field", "Formula Config",
            "changed", formulaChanged,
            "oldValue", v1.getFormulaConfig() != null ? v1.getFormulaConfig().getName() : "None",
            "newValue", v2.getFormulaConfig() != null ? v2.getFormulaConfig().getName() : "None"
        ));

        comparison.put("changes", changes);

        return comparison;
    }

    /**
     * ✅ Get parent version chain (version family tree)
     */
    @Transactional(readOnly = true)
    public Map<String, Object> getVersionChain(Long formId) {
        AppraisalFormTemplateEntity form = formTemplateRepository.findById(formId)
                .orElseThrow(() -> new RuntimeException("Form not found"));

        // Build parent chain (going backwards)
        List<Map<String, Object>> parentChain = new ArrayList<>();
        AppraisalFormTemplateEntity current = form.getParentTemplate();
        while (current != null) {
            parentChain.add(Map.of(
                "id", current.getId(),
                "version", current.getVersion(),
                "isActive", current.getIsActive()
            ));
            current = current.getParentTemplate();
        }

        // Build child chain (going forwards)
        List<Map<String, Object>> childChain = new ArrayList<>();
        List<AppraisalFormTemplateEntity> children = 
                formTemplateRepository.findByParentTemplateId(formId);
        for (AppraisalFormTemplateEntity child : children) {
            childChain.add(Map.of(
                "id", child.getId(),
                "version", child.getVersion(),
                "isActive", child.getIsActive()
            ));
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("currentVersion", form.getVersion());
        result.put("parentChain", parentChain);
        result.put("childChain", childChain);

        return result;
    }

    // ==================== HELPER METHODS ====================

    /**
     * ✅ Convert Entity to DTO using ModelMapper
     */
    private AppraisalFormTemplateDto convertToDto(AppraisalFormTemplateEntity entity) {
        AppraisalFormTemplateDto dto = modelMapper.map(entity, AppraisalFormTemplateDto.class);
        
        // Parse sections from JSON string
        dto.setSections(parseSections(entity.getSections()));
        
        // Set parent template info
        if (entity.getParentTemplate() != null) {
            dto.setParentTemplateId(entity.getParentTemplate().getId());
            dto.setParentTemplateVersion(entity.getParentTemplate().getVersion());
        }
        
        return dto;
    }

    /**
     * ✅ Parse sections JSON string to DTO list
     */
    private List<AppraisalFormTemplateDto.SectionDto> parseSections(String sectionsJson) {
        try {
            Map<String, Object> sectionsMap = objectMapper.readValue(sectionsJson,
                    new TypeReference<Map<String, Object>>() {});
            
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> sectionsList = (List<Map<String, Object>>) sectionsMap.get("sections");
            
            if (sectionsList == null) return new ArrayList<>();

            List<AppraisalFormTemplateDto.SectionDto> result = new ArrayList<>();
            for (Map<String, Object> sectionMap : sectionsList) {
                AppraisalFormTemplateDto.SectionDto sectionDto = new AppraisalFormTemplateDto.SectionDto();
                sectionDto.setSectionName((String) sectionMap.get("sectionName"));

                @SuppressWarnings("unchecked")
                List<Map<String, Object>> criteriaList = (List<Map<String, Object>>) sectionMap.get("criteria");
                
                List<AppraisalFormTemplateDto.SectionDto.CriteriaDto> criteriaDtos = new ArrayList<>();
                if (criteriaList != null) {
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
                }
                sectionDto.setCriteria(criteriaDtos);
                result.add(sectionDto);
            }
            return result;
        } catch (Exception e) {
            log.error("Error parsing sections JSON: {}", e.getMessage());
            return new ArrayList<>();
        }
    }
}