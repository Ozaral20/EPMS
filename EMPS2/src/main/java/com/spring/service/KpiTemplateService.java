package com.spring.service;

import com.spring.model.KpiTemplateEntity;
import com.spring.model.TemplateStatus;
import com.spring.repository.KpiTemplateRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.ArrayList;

@Slf4j
@Service
@RequiredArgsConstructor
public class KpiTemplateService {
    private final KpiTemplateRepository repository;
    
    // ==================== BASIC CRUD ====================
    
    public KpiTemplateEntity save(KpiTemplateEntity entity) {
        return repository.save(entity);
    }
    
    public KpiTemplateEntity getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Template not found with id: " + id));
    }
    
    public KpiTemplateEntity getByIdWithDetails(Long id) {
        return repository.findByIdWithDetails(id)
                .orElseThrow(() -> new RuntimeException("Template not found with id: " + id));
    }
    
    // ==================== GET TEMPLATES BY STATUS ====================
    
    @Transactional(readOnly = true)
    public List<KpiTemplateEntity> getAllActiveTemplates() {
        List<KpiTemplateEntity> templates = repository.findAllActiveTemplates();
        initializeLazyAssociations(templates);
        return templates;
    }
    
    @Transactional(readOnly = true)
    public List<KpiTemplateEntity> getAllInactiveTemplates() {
        List<KpiTemplateEntity> templates = repository.findAllInactiveTemplates();
        initializeLazyAssociations(templates);
        return templates;
    }
    
    @Transactional(readOnly = true)
    public List<KpiTemplateEntity> getAllNonArchivedTemplates() {
        List<KpiTemplateEntity> templates = repository.findAllNonArchived();
        initializeLazyAssociations(templates);
        return templates;
    }
    
    // ==================== SEARCH & FILTER ====================
    
    public List<KpiTemplateEntity> getTemplatesByCategory(String category) {
        return repository.findActiveTemplatesByCategory(category);
    }
    
    public List<KpiTemplateEntity> searchTemplates(String keyword) {
        return repository.searchByName(keyword);
    }
    
    // ==================== VERSION MANAGEMENT ====================
    
    public List<KpiTemplateEntity> getVersionHistory(Long parentId) {
        return repository.findVersionHistoryByParentId(parentId);
    }
    
    public KpiTemplateEntity getLatestByName(String name) {
        return repository.findLatestByName(name)
                .orElseThrow(() -> new RuntimeException("Template not found with name: " + name));
    }
    
    // ==================== STATUS MANAGEMENT ====================
    
    @Transactional
    public void updateTemplateStatus(Long id, TemplateStatus status) {
        KpiTemplateEntity template = getById(id);
        template.setStatus(status);
        repository.save(template);
    }
    
    // ==================== ✅ NEW: LOCK / UNLOCK TEMPLATE ====================
    
    @Transactional
    public void lockTemplate(Long templateId, String reason) {
        KpiTemplateEntity template = getById(templateId);
        
        if (template.getStatus() == TemplateStatus.ARCHIVED) {
            throw new RuntimeException("Cannot lock an archived template");
        }
        
        if (template.getStatus() == TemplateStatus.LOCKED) {
            throw new RuntimeException("Template is already locked");
        }
        
        template.setStatus(TemplateStatus.LOCKED);
        repository.save(template);
        log.info("Locked template: {} (ID: {})", template.getName(), templateId);
    }
    
    @Transactional
    public void unlockTemplate(Long templateId, String reason) {
        KpiTemplateEntity template = getById(templateId);
        
        if (template.getStatus() != TemplateStatus.LOCKED) {
            throw new RuntimeException("Template is not locked. Current status: " + template.getStatus());
        }
        
        template.setStatus(TemplateStatus.ACTIVE);
        repository.save(template);
        log.info("Unlocked template: {} (ID: {})", template.getName(), templateId);
    }
    
    public boolean isTemplateLocked(Long templateId) {
        KpiTemplateEntity template = getById(templateId);
        return template.getStatus() == TemplateStatus.LOCKED;
    }
    
    // ==================== USAGE COUNT MANAGEMENT ====================
    
    @Transactional
    public void incrementUsageCount(Long templateId) {
        repository.incrementUsageCount(templateId);
    }
    
    @Transactional
    public void decrementUsageCount(Long templateId) {
        repository.decrementUsageCount(templateId);
    }
    
    // ==================== VERSION CREATION ====================
    
    @Transactional
    public KpiTemplateEntity createNewVersion(Long parentId) {
        KpiTemplateEntity parent = getById(parentId);
        
        if (parent.getStatus() == TemplateStatus.LOCKED) {
            throw new RuntimeException("Cannot create new version from a locked template. Please unlock it first.");
        }
        
        KpiTemplateEntity newVersion = new KpiTemplateEntity();
        newVersion.setName(parent.getName());
        newVersion.setVersion(parent.getVersion() + 1);
        newVersion.setStatus(TemplateStatus.ACTIVE);
        newVersion.setIsLatest(true);
        newVersion.setParentTemplate(parent);
        newVersion.setCategory(parent.getCategory());
        newVersion.setCreatedByAdmin(parent.getCreatedByAdmin());
        
        parent.setIsLatest(false);
        parent.setStatus(TemplateStatus.INACTIVE);
        repository.save(parent);
        
        return repository.save(newVersion);
    }
    
    // ==================== EXPORT ====================
    
    public List<KpiTemplateEntity> getAllTemplatesForExport() {
        return repository.findAllActiveOrderByUsageCountDesc();
    }
    
    // ==================== GET TEMPLATES BY CYCLE ID ====================
    @Transactional(readOnly = true)
    public List<KpiTemplateEntity> getTemplatesByCycleId(Long cycleId) {
        List<KpiTemplateEntity> templates = repository.findByCycleId(cycleId);
        initializeLazyAssociations(templates);
        return templates;
    }
    
    //AMMA
    @Transactional(readOnly = true)
    public List<KpiTemplateEntity> getAllTemplatesIncludingArchived() {
        return repository.findAll();  // Returns ALL templates including ARCHIVED
    }
    //AMMA
    @Transactional(readOnly = true)
    public List<KpiTemplateEntity> getByStatus(TemplateStatus status) {
        return repository.findByStatusWithFetch(status);
    }
    // ==================== HELPER METHODS ====================
    
    /**
     * Initialize lazy associations to avoid LazyInitializationException
     */
    private void initializeLazyAssociations(List<KpiTemplateEntity> templates) {
        if (templates == null || templates.isEmpty()) {
            return;
        }
        
        for (KpiTemplateEntity template : templates) {
            // Initialize createdByAdmin
            if (template.getCreatedByAdmin() != null) {
                // Force initialization by accessing a property
                template.getCreatedByAdmin().getStaffName();
                template.getCreatedByAdmin().getEmail();
            }
            
            // Initialize kpiDetails if needed
            if (template.getKpiDetails() != null) {
                template.getKpiDetails().size();
            }
        }
    }
}