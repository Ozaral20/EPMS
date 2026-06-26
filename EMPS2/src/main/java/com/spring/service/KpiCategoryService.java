package com.spring.service;

import com.spring.model.KpiCategoryEntity;
import com.spring.model.UserEntity;
import com.spring.repository.KpiCategoryRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Slf4j
@Service
public class KpiCategoryService {
    
    @Autowired
    private KpiCategoryRepository kpiCategoryRepository;
    
    @Autowired
    private AuditLogService auditLogService;
    
    // EPMS-4.14: Create category
    @Transactional
    public KpiCategoryEntity createCategory(String name, String description) {
        log.debug("Creating category: {}", name);
        
        // Validate
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Category name is required");
        }
        
        String trimmedName = name.trim();
        
        if (kpiCategoryRepository.existsByName(trimmedName)) {
            throw new RuntimeException("Category name already exists: " + trimmedName);
        }
        
        // Create
        KpiCategoryEntity category = new KpiCategoryEntity();
        category.setName(trimmedName);
        category.setDescription(description != null && !description.trim().isEmpty() ? description : null);
        
        KpiCategoryEntity saved = kpiCategoryRepository.save(category);
        
        // ✅ Audit Log
        auditLogService.logSuccess(getCurrentUser(), "KPI_CATEGORY", "CREATE",
                String.format("Created category: '%s' (ID: %d)", saved.getName(), saved.getId()));
        
        log.info("Category created: {} (ID: {})", saved.getName(), saved.getId());
        return saved;
    }
    
    // EPMS-4.14: Update category
    @Transactional
    public KpiCategoryEntity updateCategory(Long id, String name, String description) {
        log.debug("Updating category ID: {}", id);
        
        // Validate
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Category name is required");
        }
        
        KpiCategoryEntity category = getCategoryById(id);
        
        String oldName = category.getName();
        String trimmedName = name.trim();
        String oldDescription = category.getDescription();
        String newDescription = (description != null && !description.trim().isEmpty()) ? description : null;
        
        if (!category.getName().equalsIgnoreCase(trimmedName) && kpiCategoryRepository.existsByName(trimmedName)) {
            throw new RuntimeException("Category name already exists: " + trimmedName);
        }
        
        // Build old and new values for audit
        String oldValue = String.format("Name: '%s', Description: '%s'", oldName, oldDescription);
        String newValue = String.format("Name: '%s', Description: '%s'", trimmedName, newDescription);
        
        // Update
        category.setName(trimmedName);
        category.setDescription(newDescription);
        
        KpiCategoryEntity updated = kpiCategoryRepository.save(category);
        
        // ✅ Audit Log with details
        auditLogService.logWithDetails(getCurrentUser(), "KPI_CATEGORY", "UPDATE", 
                id, oldValue, newValue, "Category updated successfully");
        
        log.info("Category updated: {} → {} (ID: {})", oldName, trimmedName, id);
        return updated;
    }
    
    // EPMS-4.14: Delete category (if not in use)
    @Transactional
    public void deleteCategory(Long id) {
        log.debug("Deleting category ID: {}", id);
        
        // Get category info before deletion for audit
        KpiCategoryEntity category = getCategoryById(id);
        
        String oldValue = String.format("Name: '%s', Description: '%s'", 
                category.getName(), category.getDescription());
        
        // Check if in use
        int usageCount = kpiCategoryRepository.countKpiUsage(id);
        if (usageCount > 0) {
            String errorMsg = String.format("Cannot delete category '%s' because it is used by %d KPI(s)", 
                    category.getName(), usageCount);
            log.warn(errorMsg);
            throw new RuntimeException(errorMsg);
        }
        
        kpiCategoryRepository.delete(category);
        
        // ✅ Audit Log
        auditLogService.logWithDetails(getCurrentUser(), "KPI_CATEGORY", "DELETE", 
                id, oldValue, null, String.format("Deleted category: '%s'", category.getName()));
        
        log.info("Category deleted: {} (ID: {})", category.getName(), id);
    }
    
    // EPMS-4.15: Get all categories
    public List<KpiCategoryEntity> getAllCategories() {
        return kpiCategoryRepository.findAll();
    }
    
    // EPMS-4.15: Get categories with KPI count
    public List<Object[]> getCategoriesWithKpiCount() {
        return kpiCategoryRepository.findAllWithKpiCount();
    }
    
    // EPMS-4.16: Get category by ID
    public KpiCategoryEntity getCategoryById(Long id) {
        return kpiCategoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found with id: " + id));
    }
    
    // EPMS-4.16: Check if category is in use
    public boolean isCategoryInUse(Long id) {
        return kpiCategoryRepository.isCategoryInUse(id);
    }
    
    // Get category usage count
    public int getCategoryUsageCount(Long id) {
        return kpiCategoryRepository.countKpiUsage(id);
    }
    
    // Get category by name (case-insensitive)
    public Optional<KpiCategoryEntity> findByNameIgnoreCase(String name) {
        return kpiCategoryRepository.findByNameIgnoreCase(name);
    }
    
    // ✅ NEW: Get or create category by name (for import)
    @Transactional
    public KpiCategoryEntity getCategoryByName(String name) {
        if (name == null || name.trim().isEmpty()) {
            throw new RuntimeException("Category name is required");
        }
        
        String trimmedName = name.trim();
        Optional<KpiCategoryEntity> existing = kpiCategoryRepository.findByNameIgnoreCase(trimmedName);
        
        if (existing.isPresent()) {
            return existing.get();
        }
        
        // Auto-create new category
        KpiCategoryEntity newCategory = new KpiCategoryEntity();
        newCategory.setName(trimmedName);
        newCategory.setDescription("Auto-created from import");
        
        KpiCategoryEntity saved = kpiCategoryRepository.save(newCategory);
        
        // ✅ Audit Log for auto-creation
        auditLogService.logSuccess(getCurrentUser(), "KPI_CATEGORY", "AUTO_CREATE",
                String.format("Auto-created category from import: '%s' (ID: %d)", saved.getName(), saved.getId()));
        
        log.info("Auto-created category from import: {} (ID: {})", saved.getName(), saved.getId());
        return saved;
    }
    
    // Helper method to get current user from SecurityContext
    private UserEntity getCurrentUser() {
        try {
            Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            if (principal instanceof UserEntity) {
                return (UserEntity) principal;
            }
        } catch (Exception e) {
            log.warn("Could not get current user for audit log");
        }
        return null;
    }
}