package com.spring.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.model.KpiTemplateDetailEntity;
import com.spring.model.KpiTemplateEntity;
import com.spring.repository.KpiTemplateDetailRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class KpiTemplateDetailService {
    private final KpiTemplateDetailRepository repository;
    private final EntityManager entityManager;
    
    // EPMS-4.01: Save all details
//    @Transactional
//    public void saveAll(List<KpiTemplateDetailEntity> details) {
//        repository.saveAll(details);
//    }
    @Transactional
    public void saveAll(List<KpiTemplateDetailEntity> details) {
        // ✅ Verify before saving
        for (KpiTemplateDetailEntity detail : details) {
            if (detail.getTemplate() == null) {
                log.error("Detail has null template: {}", detail.getKpiName());
                throw new RuntimeException("Detail has null template reference");
            }
            if (detail.getTemplate().getId() == null) {
                log.error("Detail's template has null ID: {}", detail.getKpiName());
                throw new RuntimeException("Detail's template has null ID");
            }
            log.info("Saving detail '{}' with template_id: {}", 
                     detail.getKpiName(), detail.getTemplate().getId());
        }
        
        List<KpiTemplateDetailEntity> saved = repository.saveAll(details);
        repository.flush(); // Force immediate insert
        
        log.info("Saved {} details successfully", saved.size());
    }
    
    // ✅ UPDATED: Get details by template ID using native query (bypasses JPA issues)
//    @Transactional(readOnly = true)
//    public List<KpiTemplateDetailEntity> getByTemplateId(Long templateId) {
//        log.info("Getting details for template ID: {}", templateId);
//        
//        // Clear persistence context to avoid cache issues
//        entityManager.clear();
//        
//        // Use native query directly
//        List<KpiTemplateDetailEntity> details = getByTemplateIdNative(templateId);
//        
//        if (details == null || details.isEmpty()) {
//            log.warn("No details found for template ID: {}", templateId);
//            return List.of();
//        }
//        
//        log.info("Found {} details for template ID: {}", details.size(), templateId);
//        
//        // Force initialize lazy loaded associations
//        details.forEach(detail -> {
//            if (detail.getCategory() != null) {
//                detail.getCategory().getName();
//                detail.setCategoryName(detail.getCategory().getName());
//            }
//            if (detail.getUnit() != null) {
//                detail.getUnit().getName();
//                detail.setUnitName(detail.getUnit().getName());
//            }
//        });
//        
//        return details;
//    }
    @Transactional(readOnly = true)
    public List<KpiTemplateDetailEntity> getByTemplateId(Long templateId) {
        log.info("Getting details for template ID: {}", templateId);
        
        entityManager.clear();
        
        List<KpiTemplateDetailEntity> details = getByTemplateIdNative(templateId);
        
        if (details == null || details.isEmpty()) {
            log.warn("No details found for template ID: {}", templateId);
            return List.of();
        }
        
        // ✅ Force set categoryName and unitName from entities
        for (KpiTemplateDetailEntity detail : details) {
            if (detail.getCategory() != null && (detail.getCategoryName() == null || detail.getCategoryName().isEmpty())) {
                detail.setCategoryName(detail.getCategory().getName());
                log.info("Set categoryName '{}' for detail ID: {}", detail.getCategoryName(), detail.getId());
            }
            if (detail.getUnit() != null && (detail.getUnitName() == null || detail.getUnitName().isEmpty())) {
                detail.setUnitName(detail.getUnit().getName());
                log.info("Set unitName '{}' for detail ID: {}", detail.getUnitName(), detail.getId());
            }
        }
        
        return details;
    }
    
    // ✅ Get details using native query
    @Transactional(readOnly = true)
    @SuppressWarnings("unchecked")
    public List<KpiTemplateDetailEntity> getByTemplateIdNative(Long templateId) {
        log.info("Using native query for template ID: {}", templateId);
        
        String sql = "SELECT * FROM kpi_template_detail WHERE template_id = :templateId ORDER BY sort_order ASC";
        Query query = entityManager.createNativeQuery(sql, KpiTemplateDetailEntity.class);
        query.setParameter("templateId", templateId);
        
        List<KpiTemplateDetailEntity> results = query.getResultList();
        
        log.info("Native query found {} results for template ID: {}", results.size(), templateId);
        
        // Log each detail for debugging
        for (KpiTemplateDetailEntity detail : results) {
            log.info("  Detail ID: {}, Name: {}, Weight: {}", 
                     detail.getId(), detail.getKpiName(), detail.getWeightPercent());
        }
        
        return results;
    }
    
    // EPMS-4.11: Calculate total weight
    public BigDecimal calculateTotalWeight(Long templateId) {
        return repository.calculateTotalWeightByTemplateId(templateId);
    }
    
    // EPMS-4.11: Validate total weight equals 100%
    public void validateTotalWeight(Long templateId) {
        BigDecimal totalWeight = calculateTotalWeight(templateId);
        if (totalWeight == null || totalWeight.compareTo(new BigDecimal("100")) != 0) {
            throw new RuntimeException("Total weight must be exactly 100%. Current total: " + totalWeight);
        }
    }
    
    // EPMS-4.02: Update detail
    @Transactional
    public void updateDetail(Long id, BigDecimal weightPercent, BigDecimal targetValue,
                              Long categoryId, Long unitId, String priorityLevel, String description) {
        repository.updateKpiDetail(id, weightPercent, targetValue, categoryId, unitId, priorityLevel, description);
    }
    
    // EPMS-4.02: Delete detail
    @Transactional
    public void deleteDetail(Long id) {
        repository.deleteById(id);
    }
    
    // EPMS-4.08: Check if KPI name exists in template
    public boolean existsByTemplateIdAndKpiName(Long templateId, String kpiName) {
        return repository.existsByTemplateIdAndKpiName(templateId, kpiName);
    }
    
    // EPMS-4.12: Copy details from template (for versioning)
    public List<KpiTemplateDetailEntity> copyFromTemplate(Long sourceTemplateId, KpiTemplateEntity targetTemplate) {
        List<KpiTemplateDetailEntity> sourceDetails = repository.findAllByTemplateId(sourceTemplateId);
        for (KpiTemplateDetailEntity detail : sourceDetails) {
            detail.setId(null);
            detail.setTemplate(targetTemplate);
        }
        return sourceDetails;
    }
    
    // EPMS-4.03: Delete all by template ID
    @Transactional
    public void deleteByTemplateId(Long templateId) {
        log.info("Deleting all details for template ID: {}", templateId);
        repository.deleteByTemplateId(templateId);
    }
    
    // ✅ Check if template has any KPI details
    public boolean hasKpiDetails(Long templateId) {
        List<KpiTemplateDetailEntity> details = getByTemplateIdNative(templateId);
        return details != null && !details.isEmpty();
    }
    
    // ✅ Get KPI count for template
    public int getKpiCount(Long templateId) {
        List<KpiTemplateDetailEntity> details = getByTemplateIdNative(templateId);
        return details != null ? details.size() : 0;
    }
    
    //AMMA
    public Optional<KpiTemplateDetailEntity> findById(Long id) {
        return repository.findById(id);
    }
    
}