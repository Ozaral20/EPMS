package com.spring.service;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.apache.poi.hssf.usermodel.HSSFWorkbook;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.DateUtil;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring.dto.CreateFeedback360FormDTO;
import com.spring.dto.Feedback360FormDTO;
import com.spring.dto.Feedback360FormVersionDTO;
import com.spring.dto.UpdateFeedback360FormDTO;
import com.spring.model.Feedback360CycleEntity;
import com.spring.model.Feedback360FormEntity;
import com.spring.model.Feedback360FormVersionEntity;
import com.spring.model.Feedback360ProviderEntity;
import com.spring.model.FormulaConfigEntity;
import com.spring.model.RatingScaleEntity;
import com.spring.model.UserEntity;
import com.spring.repository.Feedback360CycleRepository;
import com.spring.repository.Feedback360FormRepository;
import com.spring.repository.Feedback360FormVersionRepository;
import com.spring.repository.Feedback360ProviderRepository;
import com.spring.repository.FormulaConfigRepository;
import com.spring.repository.RatingScaleRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class Feedback360FormService {

    private final Feedback360FormRepository formRepository;
    private final Feedback360FormVersionRepository versionRepository;
    private final RatingScaleRepository ratingScaleRepository;
    private final UserRepository userRepository;
    private final Feedback360CycleRepository cycleRepository;
    private final Feedback360ProviderRepository providerRepository;
    private final FormulaConfigRepository formulaConfigRepository;
    private final AuditLogService auditLogService;
    private final ObjectMapper objectMapper;
    private final ModelMapper modelMapper;

    private static final int MAX_VERSIONS_TO_KEEP = 10;

    // ==================== CREATE ====================

    @Transactional
    public Feedback360FormDTO createForm(CreateFeedback360FormDTO createDTO) {
        UserEntity currentUser = getCurrentUser();
        
        if (formRepository.existsByName(createDTO.getName())) {
            throw new RuntimeException("Form name already exists: " + createDTO.getName());
        }
        
        validateCriteriaJson(createDTO.getCriteria());
        if (createDTO.getRatingScale() != null) {
            validateRatingScaleJson(createDTO.getRatingScale());
        }
        
        Feedback360FormEntity entity = modelMapper.map(createDTO, Feedback360FormEntity.class);
        entity.setVersion(1);
        entity.setCreatedByAdmin(currentUser);
        entity.setIncludeComments(createDTO.getIncludeComments() != null ? createDTO.getIncludeComments() : true);
        entity.setIsEditable(createDTO.getIsEditable() != null ? createDTO.getIsEditable() : true);
        
        Feedback360FormEntity saved = formRepository.save(entity);
        
        // ✅ Save initial version with formula reference
     // ✅ Save initial version with formula and rating scale references
        saveVersion(saved, currentUser, "Initial version created", createDTO.getFormulaId(), createDTO.getRatingScaleId());
        auditLogService.logWithDetails(
            currentUser, "FEEDBACK_360_FORM", "CREATE",
            saved.getId(), null, formatEntityForAudit(saved),
            "Created 360 feedback form: " + saved.getName()
        );
        
        return convertToDTO(saved);
    }

    // ==================== UPDATE ====================

    @Transactional
    public Feedback360FormDTO updateForm(UpdateFeedback360FormDTO updateDTO) {
        UserEntity currentUser = getCurrentUser();
        
        Feedback360FormEntity entity = formRepository.findById(updateDTO.getId())
            .orElseThrow(() -> new RuntimeException("Form not found with id: " + updateDTO.getId()));
        
        if (Boolean.TRUE.equals(entity.getIsDeleted())) {
            throw new RuntimeException("Cannot update a deleted form. Restore it first.");
        }
        
        String oldValues = formatEntityForAudit(entity);
        
        if (Boolean.TRUE.equals(updateDTO.getCreateNewVersion())) {
            // ✅ NEW VERSION: Save old version first, then create new version
            if (!versionRepository.existsByFormIdAndVersion(entity.getId(), entity.getVersion())) {
                saveVersion(entity, currentUser, updateDTO.getChangeReason(), null, null);
                log.info("Saved old version {} to history", entity.getVersion());
            }
            
            Integer maxVersion = versionRepository.findMaxVersionNumber(entity.getId()).orElse(0);
            Integer newVersionNumber = maxVersion + 1;
            entity.setVersion(newVersionNumber);
            log.info("New version {} created", newVersionNumber);
        } else {
            // ✅ MINOR UPDATE: Update the latest version record too (keep same version number)
            log.info("Minor update - updating latest version record");
        }
        
        // Validate name uniqueness
        if (updateDTO.getName() != null && !entity.getName().equals(updateDTO.getName()) && 
            formRepository.existsByNameAndIdNot(updateDTO.getName(), updateDTO.getId())) {
            throw new RuntimeException("Form name already exists: " + updateDTO.getName());
        }
        
        // Validate JSON
        if (updateDTO.getCriteria() != null) validateCriteriaJson(updateDTO.getCriteria());
        if (updateDTO.getRatingScale() != null) validateRatingScaleJson(updateDTO.getRatingScale());
        
        // Apply changes
        modelMapper.map(updateDTO, entity);
        Feedback360FormEntity saved = formRepository.save(entity);
        
        if (Boolean.TRUE.equals(updateDTO.getCreateNewVersion())) {
            // ✅ NEW VERSION: Save with formulaId and ratingScaleId
            if (!versionRepository.existsByFormIdAndVersion(saved.getId(), saved.getVersion())) {
                saveVersion(saved, currentUser, updateDTO.getChangeReason(), 
                    updateDTO.getFormulaId(), updateDTO.getRatingScaleId());
                log.info("Saved new version {} with formulaId={}, ratingScaleId={}", 
                    saved.getVersion(), updateDTO.getFormulaId(), updateDTO.getRatingScaleId());
            }
        } else {
            // ✅ MINOR UPDATE: Update the latest version record with new values
            Feedback360FormVersionEntity latestVersion = versionRepository
                .findByFormIdAndVersion(saved.getId(), saved.getVersion()).orElse(null);
            
            if (latestVersion != null) {
                // Update existing version record
                latestVersion.setName(saved.getName());
                latestVersion.setDescription(saved.getDescription());
                latestVersion.setCriteria(saved.getCriteria());
                latestVersion.setRatingScale(saved.getRatingScale());
                latestVersion.setIncludeComments(saved.getIncludeComments());
                latestVersion.setIsEditable(saved.getIsEditable());
                latestVersion.setChangeReason(updateDTO.getChangeReason() != null ? 
                    updateDTO.getChangeReason() : "Minor update");
                
                // ✅ Update formula if provided
                if (updateDTO.getFormulaId() != null) {
                    FormulaConfigEntity formula = formulaConfigRepository
                        .findById(updateDTO.getFormulaId()).orElse(null);
                    if (formula != null) latestVersion.setFormula(formula);
                }
                
                // ✅ Update rating scale if provided
                if (updateDTO.getRatingScaleId() != null) {
                    RatingScaleEntity ratingScale = ratingScaleRepository
                        .findById(updateDTO.getRatingScaleId()).orElse(null);
                    if (ratingScale != null) latestVersion.setRatingScaleEntity(ratingScale);
                }
                
                versionRepository.save(latestVersion);
                log.info("Updated latest version {} record with new values", saved.getVersion());
            } else {
                // No version exists yet, create one
                saveVersion(saved, currentUser, "Minor update", 
                    updateDTO.getFormulaId(), updateDTO.getRatingScaleId());
                log.info("Created initial version record for form");
            }
        }
        
        cleanupOldVersions(saved.getId());
        
        auditLogService.logWithDetails(
            currentUser, "FEEDBACK_360_FORM",
            Boolean.TRUE.equals(updateDTO.getCreateNewVersion()) ? "UPDATE_WITH_VERSION" : "MINOR_UPDATE",
            saved.getId(), oldValues, formatEntityForAudit(saved),
            updateDTO.getChangeReason() != null ? updateDTO.getChangeReason() : 
                (Boolean.TRUE.equals(updateDTO.getCreateNewVersion()) ? "Updated form with new version" : "Minor fix applied")
        );
        
        return convertToDTO(saved);
    }

    // ==================== READ ====================

    @Transactional(readOnly = true)
    public Page<Feedback360FormDTO> getAllForms(Pageable pageable, Boolean includeDeleted, String search) {
        Page<Feedback360FormEntity> entityPage;
        
        if (search != null && !search.trim().isEmpty()) {
            entityPage = formRepository.searchByName(search.trim(), pageable);
        } else if (Boolean.TRUE.equals(includeDeleted)) {
            entityPage = formRepository.findAllIncludingDeleted(pageable);
        } else {
            entityPage = formRepository.findAllActive(pageable);
        }
        
        return entityPage.map(entity -> convertToDTO(entity));
    }

    @Transactional(readOnly = true)
    public Feedback360FormDTO getFormById(Long id) {
        Feedback360FormEntity entity = formRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Form not found with id: " + id));
        
        Feedback360FormDTO dto = convertToDTO(entity);
        
        // Determine editability
        FormEditability editability = checkFormEditability(id);
        dto.setCanEdit(editability.isEditable());
        dto.setCanDelete(editability.isDeletable());
        dto.setEditBlockReason(editability.getBlockReason());
        
        return dto;
    }
    
    private FormEditability checkFormEditability(Long formId) {
        // Get all cycles using this form
        List<Feedback360CycleEntity> cycles = cycleRepository.findByFormTemplateId(formId);
        
        for (Feedback360CycleEntity cycle : cycles) {
            // For DRAFT cycles - can edit (no responses yet)
            if ("DRAFT".equals(cycle.getStatus())) {
                continue; // Draft cycles are fine, can still edit
            }
            
            // For ACTIVE cycles - check if there are any responses
            if ("ACTIVE".equals(cycle.getStatus())) {
                List<Feedback360ProviderEntity> providers = providerRepository.findByCycleId(cycle.getId());
                boolean hasSubmissions = providers.stream()
                    .anyMatch(p -> p.getSubmittedAt() != null);
                
                if (hasSubmissions) {
                    return new FormEditability(false, false, 
                        "Cannot edit form: Cycle '" + cycle.getName() + "' already has submitted responses");
                }
            }
            
            // For COMPLETED or ARCHIVED cycles - cannot edit
            if ("COMPLETED".equals(cycle.getStatus()) || "ARCHIVED".equals(cycle.getStatus())) {
                return new FormEditability(false, false, 
                    "Cannot edit form: Cycle '" + cycle.getName() + "' is already completed/archived");
            }
        }
        
        // If no cycles with responses found, form can be edited
        return new FormEditability(true, true, null);
    }
    
    // Inner class for editability result
    private static class FormEditability {
        private final boolean editable;
        private final boolean deletable;
        private final String blockReason;
        
        public FormEditability(boolean editable, boolean deletable, String blockReason) {
            this.editable = editable;
            this.deletable = deletable;
            this.blockReason = blockReason;
        }
        
        public boolean isEditable() { return editable; }
        public boolean isDeletable() { return deletable; }
        public String getBlockReason() { return blockReason; }
    }

    @Transactional(readOnly = true)
    public List<Feedback360FormDTO> getAllActiveForms() {
        return formRepository.findAllActive().stream()
            .map(entity -> convertToDTO(entity))
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<Feedback360FormDTO> getDeletedForms() {
        return formRepository.findAllDeleted().stream()
            .map(entity -> convertToDTO(entity))
            .collect(Collectors.toList());
    }

    // ==================== SOFT DELETE & RESTORE ====================

    @Transactional
    public void softDeleteForm(Long id, String reason) {
        UserEntity currentUser = getCurrentUser();
        
        Feedback360FormEntity entity = formRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Form not found with id: " + id));
        
        if (formRepository.isFormUsedInCycle(id)) {
            throw new RuntimeException("Cannot delete form because it is used in existing feedback cycles");
        }
        
        String auditInfo = formatEntityForAudit(entity);
        formRepository.softDelete(id, currentUser.getId(), reason);
        
        auditLogService.logWithDetails(
            currentUser, "FEEDBACK_360_FORM", "SOFT_DELETE",
            id, auditInfo, null, reason != null ? reason : "Soft deleted form: " + entity.getName()
        );
        
        log.info("Form soft deleted: {} by {}", entity.getName(), currentUser.getEmail());
    }

    @Transactional
    public void restoreForm(Long id) {
        UserEntity currentUser = getCurrentUser();
        
        Feedback360FormEntity entity = formRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Form not found with id: " + id));
        
        if (!Boolean.TRUE.equals(entity.getIsDeleted())) {
            throw new RuntimeException("Form is not deleted");
        }
        
        formRepository.restore(id);
        
        auditLogService.logWithDetails(
            currentUser, "FEEDBACK_360_FORM", "RESTORE",
            id, null, formatEntityForAudit(entity), "Restored form: " + entity.getName()
        );
        
        log.info("Form restored: {} by {}", entity.getName(), currentUser.getEmail());
    }

    @Transactional
    public void permanentDeleteForm(Long id, String reason) {
        UserEntity currentUser = getCurrentUser();
        
        Feedback360FormEntity entity = formRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Form not found with id: " + id));
        
        if (formRepository.isFormUsedInCycle(id)) {
            throw new RuntimeException("Cannot permanently delete form because it is used in existing feedback cycles");
        }
        
        String auditInfo = formatEntityForAudit(entity);
        
        List<Feedback360FormVersionEntity> versions = versionRepository.findByFormIdOrderByVersionDesc(id);
        versionRepository.deleteAll(versions);
        
        formRepository.delete(entity);
        
        auditLogService.logWithDetails(
            currentUser, "FEEDBACK_360_FORM", "PERMANENT_DELETE",
            id, auditInfo, null, reason != null ? reason : "Permanently deleted form: " + entity.getName()
        );
        
        log.info("Form permanently deleted: {} by {}", entity.getName(), currentUser.getEmail());
    }

    // ==================== VERSION MANAGEMENT ====================

    private void saveVersion(Feedback360FormEntity form, UserEntity changedBy, String reason, Long formulaId, Long ratingScaleId) {
        if (versionRepository.existsByFormIdAndVersion(form.getId(), form.getVersion())) {
            log.info("Version {} already exists for form {}, skipping duplicate save", 
                     form.getVersion(), form.getId());
            return;
        }
        
        log.info("🔍 saveVersion called - formId: {}, version: {}, formulaId: {}, ratingScaleId: {}", 
            form.getId(), form.getVersion(), formulaId, ratingScaleId);
        
        Feedback360FormVersionEntity version = new Feedback360FormVersionEntity();
        version.setForm(form);
        version.setVersion(form.getVersion());
        version.setName(form.getName());
        version.setDescription(form.getDescription());
        version.setCriteria(form.getCriteria());
        version.setRatingScale(form.getRatingScale());
        version.setIncludeComments(form.getIncludeComments());
        version.setIsEditable(form.getIsEditable());
        version.setChangedByAdmin(changedBy);
        version.setChangeReason(reason);
        
        // ✅ Set formula reference if provided
        if (formulaId != null) {
            FormulaConfigEntity formula = formulaConfigRepository.findById(formulaId).orElse(null);
            if (formula != null) {
                version.setFormula(formula);
                log.info("✅ Formula '{}' (id={}) linked to version {}", formula.getName(), formulaId, form.getVersion());
            } else {
                log.warn("⚠️ Formula not found for id: {}", formulaId);
            }
        }
        
        // ✅ Set rating scale reference if provided
        if (ratingScaleId != null) {
            RatingScaleEntity ratingScale = ratingScaleRepository.findById(ratingScaleId).orElse(null);
            if (ratingScale != null) {
                version.setRatingScaleEntity(ratingScale);
                log.info("✅ Rating Scale '{}' (id={}) linked to version {}", ratingScale.getName(), ratingScaleId, form.getVersion());
            } else {
                log.warn("⚠️ Rating scale not found for id: {}", ratingScaleId);
            }
        }
        
        versionRepository.save(version);
        log.info("📁 Saved version {} for form: {} (formula={}, ratingScale={})", 
            form.getVersion(), form.getName(), 
            version.getFormula() != null ? version.getFormula().getName() : "none",
            version.getRatingScaleEntity() != null ? version.getRatingScaleEntity().getName() : "none");
    }
    @Transactional(readOnly = true)
    public List<Feedback360FormVersionDTO> getFormVersions(Long formId) {
        if (!formRepository.existsById(formId)) {
            throw new RuntimeException("Form not found with id: " + formId);
        }
        
        List<Feedback360FormVersionEntity> savedVersions = versionRepository.findByFormIdOrderByVersionDesc(formId);
        
        List<Feedback360FormVersionDTO> versionDTOs = savedVersions.stream()
            .map(entity -> {
                Feedback360FormVersionDTO dto = modelMapper.map(entity, Feedback360FormVersionDTO.class);
                dto.setIsCurrent(false);
                if (entity.getChangedByAdmin() != null) {
                    dto.setChangedByAdminName(entity.getChangedByAdmin().getStaffName());
                }
                return dto;
            })
            .collect(Collectors.toList());
        
        Feedback360FormEntity currentForm = formRepository.findById(formId).get();
        Integer currentVersionNumber = currentForm.getVersion();
        
        boolean currentVersionExists = versionDTOs.stream()
            .anyMatch(v -> v.getVersion().equals(currentVersionNumber));
        
        if (!currentVersionExists) {
            Feedback360FormVersionDTO currentVersionDTO = modelMapper.map(currentForm, Feedback360FormVersionDTO.class);
            currentVersionDTO.setId(null);
            currentVersionDTO.setFormId(formId);
            currentVersionDTO.setVersion(currentVersionNumber);
            currentVersionDTO.setChangeReason("Current version");
            currentVersionDTO.setChangedAt(currentForm.getUpdatedAt() != null ? currentForm.getUpdatedAt() : currentForm.getCreatedAt());
            currentVersionDTO.setIsCurrent(true);
            currentVersionDTO.setChangedByAdminId(null);
            currentVersionDTO.setChangedByAdminName(null);
            versionDTOs.add(0, currentVersionDTO);
        } else {
            versionDTOs.forEach(dto -> {
                if (dto.getVersion().equals(currentVersionNumber)) {
                    dto.setIsCurrent(true);
                }
            });
        }
        
        return versionDTOs;
    }
    
    @Transactional(readOnly = true)
    public Feedback360FormVersionDTO getFormVersion(Long formId, Integer version) {
        Feedback360FormVersionEntity versionEntity = versionRepository.findByFormIdAndVersion(formId, version)
            .orElseThrow(() -> new RuntimeException("Version " + version + " not found for form: " + formId));
        return convertToVersionDTO(versionEntity);
    }

    @Transactional
    public Feedback360FormDTO restoreVersion(Long formId, Integer versionToRestore, String reason) {
        UserEntity currentUser = getCurrentUser();
        
        Feedback360FormEntity currentForm = formRepository.findById(formId)
            .orElseThrow(() -> new RuntimeException("Form not found with id: " + formId));
        
        Feedback360FormVersionEntity versionToRestoreEntity = versionRepository.findByFormIdAndVersion(formId, versionToRestore)
            .orElseThrow(() -> new RuntimeException("Version " + versionToRestore + " not found for form: " + formId));
        
        // ✅ Save current state before restoring (pass current formula/rating scale IDs)
        Feedback360FormVersionEntity currentVersion = versionRepository
            .findByFormIdAndVersion(currentForm.getId(), currentForm.getVersion()).orElse(null);
        
        Long currentFormulaId = currentVersion != null && currentVersion.getFormula() != null ? 
            currentVersion.getFormula().getId() : null;
        Long currentRatingScaleId = currentVersion != null && currentVersion.getRatingScaleEntity() != null ? 
            currentVersion.getRatingScaleEntity().getId() : null;
        
        if (!versionRepository.existsByFormIdAndVersion(currentForm.getId(), currentForm.getVersion())) {
            saveVersion(currentForm, currentUser, "Auto-saved before restoring version " + versionToRestore, 
                currentFormulaId, currentRatingScaleId);
        }
        
        // Restore from version
        currentForm.setName(versionToRestoreEntity.getName());
        currentForm.setDescription(versionToRestoreEntity.getDescription());
        currentForm.setCriteria(versionToRestoreEntity.getCriteria());
        currentForm.setRatingScale(versionToRestoreEntity.getRatingScale());
        currentForm.setIncludeComments(versionToRestoreEntity.getIncludeComments());
        currentForm.setIsEditable(versionToRestoreEntity.getIsEditable());
        currentForm.setVersion(versionToRestore);
        
        Feedback360FormEntity restored = formRepository.save(currentForm);
        
        // ✅ Save the restored version with its original formula/rating scale
        Long restoredFormulaId = versionToRestoreEntity.getFormula() != null ? 
            versionToRestoreEntity.getFormula().getId() : null;
        Long restoredRatingScaleId = versionToRestoreEntity.getRatingScaleEntity() != null ? 
            versionToRestoreEntity.getRatingScaleEntity().getId() : null;
        
        if (!versionRepository.existsByFormIdAndVersion(restored.getId(), restored.getVersion())) {
            saveVersion(restored, currentUser, "Restored version " + versionToRestore, 
                restoredFormulaId, restoredRatingScaleId);
        }
        
        auditLogService.logWithDetails(
            currentUser, "FEEDBACK_360_FORM", "VERSION_RESTORE",
            restored.getId(), "Restored from version " + versionToRestore, formatEntityForAudit(restored),
            reason != null ? reason : "Restored form to version " + versionToRestore
        );
        
        return convertToDTO(restored);
    }
    @Transactional(readOnly = true)
    public Map<String, Object> compareVersions(Long formId, Integer version1, Integer version2) {
        Feedback360FormVersionEntity v1 = versionRepository.findByFormIdAndVersion(formId, version1)
            .orElseThrow(() -> new RuntimeException("Version " + version1 + " not found"));
        Feedback360FormVersionEntity v2 = versionRepository.findByFormIdAndVersion(formId, version2)
            .orElseThrow(() -> new RuntimeException("Version " + version2 + " not found"));
        
        return Map.of(
            "version1", Map.of(
                "version", v1.getVersion(),
                "name", v1.getName(),
                "criteria", v1.getCriteria(),
                "ratingScale", v1.getRatingScale(),
                "changedAt", v1.getChangedAt(),
                "changedBy", v1.getChangedByAdmin() != null ? v1.getChangedByAdmin().getStaffName() : null,
                "changeReason", v1.getChangeReason()
            ),
            "version2", Map.of(
                "version", v2.getVersion(),
                "name", v2.getName(),
                "criteria", v2.getCriteria(),
                "ratingScale", v2.getRatingScale(),
                "changedAt", v2.getChangedAt(),
                "changedBy", v2.getChangedByAdmin() != null ? v2.getChangedByAdmin().getStaffName() : null,
                "changeReason", v2.getChangeReason()
            )
        );
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getVersionHistoryWithSummary(Long formId) {
        Feedback360FormEntity form = formRepository.findById(formId)
            .orElseThrow(() -> new RuntimeException("Form not found with id: " + formId));
        
        List<Feedback360FormVersionDTO> versions = getFormVersions(formId);
        
        return Map.of(
            "formId", formId,
            "formName", form.getName(),
            "currentVersion", form.getVersion(),
            "totalVersions", versions.size(),
            "versions", versions,
            "maxVersionsKept", MAX_VERSIONS_TO_KEEP
        );
    }

    // ==================== IMPORT/EXPORT ====================

    @Transactional
    public Feedback360FormDTO importFormFromJson(String jsonContent) {
        try {
            Map<String, Object> formData = objectMapper.readValue(jsonContent, Map.class);
            
            CreateFeedback360FormDTO createDTO = CreateFeedback360FormDTO.builder()
                .name((String) formData.get("name"))
                .description((String) formData.get("description"))
                .criteria(objectMapper.writeValueAsString(formData.get("criteria")))
                .ratingScale(formData.get("ratingScale") != null ? 
                    objectMapper.writeValueAsString(formData.get("ratingScale")) : null)
                .includeComments((Boolean) formData.getOrDefault("includeComments", true))
                .isEditable((Boolean) formData.getOrDefault("isEditable", true))
                .build();
            
            return createForm(createDTO);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Invalid JSON format: " + e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public String exportFormToJson(Long id) {
        Feedback360FormEntity entity = formRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Form not found with id: " + id));
        
        try {
            Map<String, Object> exportData = Map.of(
                "name", entity.getName(),
                "description", entity.getDescription(),
                "criteria", objectMapper.readValue(entity.getCriteria(), List.class),
                "ratingScale", entity.getRatingScale() != null ? 
                    objectMapper.readValue(entity.getRatingScale(), Map.class) : null,
                "includeComments", entity.getIncludeComments(),
                "isEditable", entity.getIsEditable(),
                "version", entity.getVersion(),
                "exportedAt", LocalDateTime.now().toString()
            );
            
            return objectMapper.writerWithDefaultPrettyPrinter().writeValueAsString(exportData);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Error exporting form: " + e.getMessage());
        }
    }

    // ==================== HELPER METHODS ====================

    private UserEntity getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("Current user not found"));
    }

    private void cleanupOldVersions(Long formId) {
        long versionCount = versionRepository.countByFormId(formId);
        if (versionCount > MAX_VERSIONS_TO_KEEP) {
            List<Feedback360FormVersionEntity> versions = versionRepository.findByFormIdOrderByVersionDesc(formId);
            if (versions.size() > MAX_VERSIONS_TO_KEEP) {
                Integer oldestVersionToKeep = versions.get(MAX_VERSIONS_TO_KEEP - 1).getVersion();
                versionRepository.deleteVersionsOlderThan(formId, oldestVersionToKeep);
                log.info("Cleaned up old versions for form {}, kept versions >= {}", formId, oldestVersionToKeep);
            }
        }
    }

    private void validateCriteriaJson(String criteriaJson) {
        try {
            List<String> criteria = objectMapper.readValue(criteriaJson, List.class);
            if (criteria == null || criteria.isEmpty()) {
                throw new RuntimeException("Criteria cannot be empty");
            }
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Invalid criteria JSON format: " + e.getMessage());
        }
    }

    private void validateRatingScaleJson(String ratingScaleJson) {
        try {
            Map<String, String> ratingScale = objectMapper.readValue(ratingScaleJson, Map.class);
            if (ratingScale == null || ratingScale.isEmpty()) {
                throw new RuntimeException("Rating scale cannot be empty");
            }
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Invalid rating scale JSON format: " + e.getMessage());
        }
    }

    private String formatEntityForAudit(Feedback360FormEntity entity) {
        return String.format("ID: %d | Name: %s | Version: %d | Deleted: %s",
            entity.getId(), entity.getName(), entity.getVersion(), entity.getIsDeleted());
    }

//    private Feedback360FormDTO convertToDTO(Feedback360FormEntity entity) {
//        Feedback360FormDTO dto = modelMapper.map(entity, Feedback360FormDTO.class);
//        boolean isActive = formRepository.isFormUsedInCycle(entity.getId());
//        dto.setIsActive(isActive);
//        if (entity.getCreatedByAdmin() != null) {
//            dto.setCreatedByAdminName(entity.getCreatedByAdmin().getStaffName());
//        }
//        
//        // ✅ Get formula and rating scale from the CURRENT version (not latest)
//        // This handles the case where a version was restored
//        Feedback360FormVersionEntity currentVersion = versionRepository
//            .findByFormIdAndVersion(entity.getId(), entity.getVersion()).orElse(null);
//        
//        if (currentVersion != null) {
//            if (currentVersion.getFormula() != null) {
//                dto.setFormulaId(currentVersion.getFormula().getId());
//                dto.setFormulaName(currentVersion.getFormula().getName());
//            }
//            if (currentVersion.getRatingScaleEntity() != null) {
//                dto.setRatingScaleId(currentVersion.getRatingScaleEntity().getId());
//                dto.setRatingScaleName(currentVersion.getRatingScaleEntity().getName());
//            }
//            log.info("Form '{}' version {} - formulaId={}, ratingScaleId={}", 
//                entity.getName(), entity.getVersion(), dto.getFormulaId(), dto.getRatingScaleId());
//        } else {
//            log.info("Form '{}' version {} - no version record found (formula/rating scale not set)", 
//                entity.getName(), entity.getVersion());
//        }
//        
//        return dto;
//    }
    
    private Feedback360FormDTO convertToDTO(Feedback360FormEntity entity) {
        Feedback360FormDTO dto = modelMapper.map(entity, Feedback360FormDTO.class);
        boolean isActive = formRepository.isFormUsedInCycle(entity.getId());
        dto.setIsActive(isActive);
        if (entity.getCreatedByAdmin() != null) {
            dto.setCreatedByAdminName(entity.getCreatedByAdmin().getStaffName());
        }
        
        // Get formula and rating scale from current version
        Feedback360FormVersionEntity currentVersion = versionRepository
            .findByFormIdAndVersion(entity.getId(), entity.getVersion()).orElse(null);
        
        if (currentVersion != null) {
            if (currentVersion.getFormula() != null) {
                dto.setFormulaId(currentVersion.getFormula().getId());
                dto.setFormulaName(currentVersion.getFormula().getName());
                dto.setFormulaExpression(currentVersion.getFormula().getFormula());
            }
            if (currentVersion.getRatingScaleEntity() != null) {
                dto.setRatingScaleId(currentVersion.getRatingScaleEntity().getId());
                dto.setRatingScaleName(currentVersion.getRatingScaleEntity().getName());
                dto.setRatingScaleDefinition(currentVersion.getRatingScaleEntity().getScaleDefinition());
            }
        }
        
        return dto;
    }
    
 // ==================== IMPORT FROM EXCEL ====================

    @Transactional
    public Feedback360FormDTO importFormFromExcel(MultipartFile file) {
        try {
            String filename = file.getOriginalFilename();
            if (filename == null || (!filename.endsWith(".xlsx") && !filename.endsWith(".xls"))) {
                throw new RuntimeException("Only Excel files (.xlsx, .xls) are supported");
            }
            
            Workbook workbook;
            if (filename.endsWith(".xlsx")) {
                workbook = new XSSFWorkbook(file.getInputStream());
            } else {
                workbook = new HSSFWorkbook(file.getInputStream());
            }
            
            Sheet sheet = findFormSheet(workbook);
            log.info("📄 Reading sheet: {}", sheet.getSheetName());
            
            String formName = null;
            String description = null;
            List<String> criteriaList = new ArrayList<>();
            List<String> ratingValuesFound = new ArrayList<>();
            List<ScoreRangeDTO> scoreRanges = new ArrayList<>();
            String formulaExpression = null;
            
            boolean inEvaluationSection = false;
            boolean inScoreSection = false;
            boolean inFormulaSection = false;
            String lastScoreRange = null;
            
            for (int rowIdx = 0; rowIdx <= sheet.getLastRowNum(); rowIdx++) {
                Row row = sheet.getRow(rowIdx);
                if (row == null) continue;
                
                String colE = getCellValueAsString(row.getCell(4));
                String colF = getCellValueAsString(row.getCell(5));
                
                if (colE == null) continue;
                String cellValue = colE.trim();
                
                // ========== FORM NAME ==========
                if (cellValue.contains("360° Feedback Form") && formName == null) {
                    formName = cellValue;
                    log.info("✅ Form Name: {}", formName);
                    continue;
                }
                
                // ========== DESCRIPTION ==========
                if (cellValue.contains("Performance Evaluation Form") && description == null) {
                    description = cellValue;
                    log.info("✅ Description: {}", description);
                    continue;
                }
                
                // ========== EVALUATION SECTION ==========
                if (cellValue.equals("Evaluation")) {
                    inEvaluationSection = true;
                    inScoreSection = false;
                    inFormulaSection = false;
                    log.info("📋 Entering Evaluation section");
                    continue;
                }
                
                // Skip header "No" row
                if (inEvaluationSection && (cellValue.equals("No") || cellValue.equals("No."))) {
                    continue;
                }
                
                // ✅ PARSE CRITERIA
                if (inEvaluationSection && cellValue.matches("\\d+")) {
                    String criteriaName = (colF != null && !colF.isEmpty()) ? colF.trim() : "";
                    
                    if (!criteriaName.isEmpty() && 
                        !criteriaName.equals("Criteria") && 
                        !criteriaName.equals("Rating") && 
                        !criteriaName.equals("Comments") &&
                        !criteriaName.contains("☐")) {
                        
                        criteriaList.add(criteriaName);
                        
                        // Scan row for rating values
                        scanRowForRatingValues(row, ratingValuesFound);
                    }
                    continue;
                }
                
                // ========== END OF EVALUATION ==========
                if (inEvaluationSection && cellValue.contains("Additional Comments")) {
                    inEvaluationSection = false;
                    ratingValuesFound.sort((a, b) -> Integer.compare(Integer.parseInt(a), Integer.parseInt(b)));
                    log.info("📝 Evaluation done. {} criteria, {} rating values: {}", 
                        criteriaList.size(), ratingValuesFound.size(), ratingValuesFound);
                    continue;
                }
                
                // ========== FORMULA SECTION ==========
                if (cellValue.contains("Formula") || cellValue.contains("Total Point")) {
                    inFormulaSection = true;
                    inScoreSection = false;
                    log.info("🧮 Entering Formula section");
                    
                    StringBuilder formulaText = new StringBuilder(cellValue);
                    for (int i = 1; i <= 5; i++) {
                        Row nextRow = sheet.getRow(rowIdx + i);
                        if (nextRow != null) {
                            String formulaRow = getCellValueAsString(nextRow.getCell(4));
                            if (formulaRow != null) formulaText.append(" ").append(formulaRow.trim());
                        }
                    }
                    formulaExpression = extractFormulaFromText(formulaText.toString());
                    log.info("🧮 Extracted formula: {}", formulaExpression);
                    continue;
                }
                
                // ========== SCORE INTERPRETATION SECTION ==========
                if (cellValue.equals("Score") && colF != null && colF.contains("Explanation")) {
                    inScoreSection = true;
                    inEvaluationSection = false;
                    inFormulaSection = false;
                    log.info("⭐ Entering Score Interpretation section");
                    continue;
                }
                
                // ✅ PARSE SCORE RANGES
                if (inScoreSection && cellValue.matches("\\d{1,3}[-–]\\d{1,3}")) {
                    lastScoreRange = cellValue;
                    String label = (colF != null && !colF.isEmpty()) ? colF.trim() : "";
                    
                    if (!label.isEmpty()) {
                        String[] parts = cellValue.split("[-–]");
                        int min = Integer.parseInt(parts[0].trim());
                        int max = Integer.parseInt(parts[1].trim());
                        scoreRanges.add(new ScoreRangeDTO(min, max, label, ""));
                        log.info("📊 Score range: {}-{} = {}", min, max, label);
                    }
                    continue;
                }
                
                // ✅ PARSE SCORE DESCRIPTION
                if (inScoreSection && lastScoreRange != null && cellValue.length() > 30 
                    && !cellValue.contains("Formula") && !cellValue.contains("Score")) {
                    if (!scoreRanges.isEmpty()) {
                        ScoreRangeDTO lastRange = scoreRanges.get(scoreRanges.size() - 1);
                        if (lastRange.description.isEmpty()) {
                            lastRange.description = cellValue;
                        }
                    }
                    continue;
                }
            }
            
            workbook.close();
            
            // ========== VALIDATION ==========
            if (formName == null || formName.isEmpty()) {
                throw new RuntimeException("Import failed: Form name not found in Excel");
            }
            if (criteriaList.isEmpty()) {
                throw new RuntimeException("Import failed: No evaluation criteria found in Excel");
            }
            
            // ========== DETERMINE RATING VALUES ==========
            if (ratingValuesFound.isEmpty()) {
                int ratingCount = !scoreRanges.isEmpty() ? scoreRanges.size() : 5;
                for (int i = 1; i <= ratingCount; i++) {
                    ratingValuesFound.add(String.valueOf(i));
                }
            }
            
            // ========== BUILD RATING SCALE ==========
            Map<String, String> ratingScaleMap = new LinkedHashMap<>();
            for (int i = 0; i < ratingValuesFound.size(); i++) {
                String value = ratingValuesFound.get(i);
                String label;
                if (i < scoreRanges.size()) {
                    label = scoreRanges.get(i).label;
                } else if (i == 0) {
                    label = "Poor";
                } else if (i == ratingValuesFound.size() - 1) {
                    label = "Excellent";
                } else {
                    label = "Rating " + value;
                }
                ratingScaleMap.put(value, label);
            }
            
            // ========== SAVE OR FIND SCORE INTERPRETATION ==========
            Long ratingScaleId = null;
            if (!scoreRanges.isEmpty()) {
                ratingScaleId = findOrCreateScoreInterpretation(scoreRanges);
            }
            
            // ========== FIND FORMULA ==========
            Long formulaId = findOrUseFormula(formulaExpression);
            
            // ========== CREATE FORM ==========
            CreateFeedback360FormDTO createDTO = CreateFeedback360FormDTO.builder()
                .name(formName.trim())
                .description(description != null ? description.trim() : null)
                .criteria(objectMapper.writeValueAsString(criteriaList))
                .ratingScale(objectMapper.writeValueAsString(ratingScaleMap))
                .includeComments(true)
                .isEditable(true)
                .formulaId(formulaId)
                .ratingScaleId(ratingScaleId)
                .build();
            
            Feedback360FormDTO result = createForm(createDTO);
            log.info("✅ Form imported successfully with ID: {}", result.getId());
            
            return result;
            
        } catch (Exception e) {
            log.error("❌ Excel import error", e);
            throw new RuntimeException("Error importing form from Excel: " + e.getMessage());
        }
    }

    // ==================== HELPER: Find Sheet ====================

    private Sheet findFormSheet(Workbook workbook) {
        for (int i = 0; i < workbook.getNumberOfSheets(); i++) {
            Sheet s = workbook.getSheetAt(i);
            for (int rowIdx = 0; rowIdx <= Math.min(s.getLastRowNum(), 20); rowIdx++) {
                Row row = s.getRow(rowIdx);
                if (row != null) {
                    String cellE = getCellValueAsString(row.getCell(4));
                    if (cellE != null && cellE.contains("360° Feedback Form")) {
                        return s;
                    }
                }
            }
        }
        return workbook.getSheetAt(0);
    }

    // ==================== HELPER: Scan Row for Rating Values ====================

    private void scanRowForRatingValues(Row row, List<String> ratingValuesFound) {
        for (int colIdx = 7; colIdx <= row.getLastCellNum(); colIdx++) {
            String cell = getCellValueAsString(row.getCell(colIdx));
            if (cell != null) {
                String cleaned = cell.replaceAll("[☐○◦◯◌✓✔☑✗✘]", "").trim();
                String[] parts = cleaned.split("\\s+");
                for (String part : parts) {
                    if (part.matches("\\d+") && !ratingValuesFound.contains(part)) {
                        ratingValuesFound.add(part);
                    }
                }
            }
        }
    }

    // ==================== HELPER: Extract Formula ====================

    private String extractFormulaFromText(String text) {
        if (text.contains("Total Point") || text.contains("Total Points")) {
            return "(totalPoints / (totalQuestions * maxRating)) * 100";
        }
        return null;
    }

    // ==================== HELPER: Find or Create Score Interpretation ====================

    private Long findOrCreateScoreInterpretation(List<ScoreRangeDTO> scoreRanges) {
        List<Map<String, Object>> ranges = new ArrayList<>();
        for (ScoreRangeDTO range : scoreRanges) {
            Map<String, Object> rangeMap = new LinkedHashMap<>();
            rangeMap.put("min", range.min);
            rangeMap.put("max", range.max);
            rangeMap.put("label", range.label);
            rangeMap.put("recommendation", range.description);
            ranges.add(rangeMap);
        }
        
        Map<String, Object> definition = new LinkedHashMap<>();
        definition.put("ranges", ranges);
        
        try {
            String scaleDefinitionJson = objectMapper.writeValueAsString(definition);
            
            // Check by scaleDefinition JSON content
            List<RatingScaleEntity> existingScales = ratingScaleRepository.findAll();
            for (RatingScaleEntity existing : existingScales) {
                if (existing.getScaleDefinition() != null) {
                    try {
                        JsonNode existingDef = objectMapper.readTree(existing.getScaleDefinition());
                        JsonNode newDef = objectMapper.readTree(scaleDefinitionJson);
                        if (existingDef.equals(newDef)) {
                            log.info("✅ Found existing rating scale (ID: {})", existing.getId());
                            return existing.getId();
                        }
                    } catch (Exception e) {
                        if (existing.getScaleDefinition().equals(scaleDefinitionJson)) {
                            log.info("✅ Found existing rating scale (ID: {})", existing.getId());
                            return existing.getId();
                        }
                    }
                }
            }
            
            // Create new rating scale
            UserEntity currentUser = getCurrentUser();
            RatingScaleEntity entity = new RatingScaleEntity();
            entity.setName("Imported Score Interpretation");
            entity.setType("FEEDBACK_360");
            entity.setScaleDefinition(scaleDefinitionJson);
            entity.setIsDefault(false);
            entity.setCreatedByAdmin(currentUser);
            entity.setCreatedAt(LocalDateTime.now());
            
            RatingScaleEntity saved = ratingScaleRepository.save(entity);
            log.info("✅ Created new rating scale (ID: {})", saved.getId());
            
            return saved.getId();
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to create score interpretation", e);
        }
    }

    // ==================== HELPER: Find or Use Formula ====================

    private Long findOrUseFormula(String formulaExpression) {
        // 1. If Excel provided a formula, find matching one
        if (formulaExpression != null && !formulaExpression.isEmpty()) {
            List<FormulaConfigEntity> existingFormulas = formulaConfigRepository.findByModuleType("FEEDBACK_360");
            for (FormulaConfigEntity existing : existingFormulas) {
                if (existing.getFormula() != null && existing.getFormula().equals(formulaExpression)) {
                    log.info("✅ Found matching formula from Excel (ID: {})", existing.getId());
                    return existing.getId();
                }
            }
        }
        
        // 2. Try active formula
        FormulaConfigEntity activeFormula = formulaConfigRepository
            .findByModuleTypeAndIsActiveTrue("FEEDBACK_360").orElse(null);
        if (activeFormula != null) {
            log.info("✅ Using active formula (ID: {})", activeFormula.getId());
            return activeFormula.getId();
        }
        
        // 3. Try latest formula
        List<FormulaConfigEntity> formulas = formulaConfigRepository
            .findByModuleTypeOrderByIsDefaultDescCreatedAtDesc("FEEDBACK_360");
        if (formulas != null && !formulas.isEmpty()) {
            FormulaConfigEntity latest = formulas.get(0);
            log.info("✅ Using latest formula (ID: {})", latest.getId());
            return latest.getId();
        }
        
        // 4. Nothing found
        log.info("⚠️ No formula available");
        return null;
    }

    // ==================== HELPER: Get Cell Value ====================

    private String getCellValueAsString(Cell cell) {
        if (cell == null) return null;
        switch (cell.getCellType()) {
            case STRING:
                return cell.getStringCellValue().trim();
            case NUMERIC:
                if (DateUtil.isCellDateFormatted(cell)) {
                    return cell.getLocalDateTimeCellValue().toString();
                }
                double numValue = cell.getNumericCellValue();
                if (numValue == Math.floor(numValue)) {
                    return String.valueOf((long) numValue);
                }
                return String.valueOf(numValue);
            case BOOLEAN:
                return String.valueOf(cell.getBooleanCellValue());
            case FORMULA:
                try {
                    return String.valueOf(cell.getNumericCellValue());
                } catch (IllegalStateException e) {
                    return cell.getStringCellValue();
                }
            default:
                return null;
        }
    }

    // ==================== INNER CLASS ====================

    private static class ScoreRangeDTO {
        int min;
        int max;
        String label;
        String description;
        
        ScoreRangeDTO(int min, int max, String label, String description) {
            this.min = min;
            this.max = max;
            this.label = label;
            this.description = description;
        }
    }
    private Feedback360FormVersionDTO convertToVersionDTO(Feedback360FormVersionEntity entity) {
        Feedback360FormVersionDTO dto = modelMapper.map(entity, Feedback360FormVersionDTO.class);
        if (entity.getChangedByAdmin() != null) {
            dto.setChangedByAdminName(entity.getChangedByAdmin().getStaffName());
        }
        return dto;
    }
}