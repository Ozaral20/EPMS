package com.spring.service;

import com.spring.model.KpiUnitEntity;
import com.spring.model.UserEntity;
import com.spring.repository.KpiUnitRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Slf4j
@Service
public class KpiUnitService {
    
    @Autowired
    private KpiUnitRepository kpiUnitRepository;
    
    @Autowired
    private AuditLogService auditLogService;
    
    // EPMS-4.17: Create unit
    @Transactional
    public KpiUnitEntity createUnit(String name) {
        log.debug("Creating unit: {}", name);
        
        // Validate
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Unit name is required");
        }
        
        String trimmedName = name.trim();
        
        if (kpiUnitRepository.existsByName(trimmedName)) {
            throw new RuntimeException("Unit name already exists: " + trimmedName);
        }
        
        // Create
        KpiUnitEntity unit = new KpiUnitEntity();
        unit.setName(trimmedName);
        
        KpiUnitEntity saved = kpiUnitRepository.save(unit);
        
        // ✅ Audit Log
        auditLogService.logSuccess(getCurrentUser(), "KPI_UNIT", "CREATE",
                String.format("Created unit: '%s' (ID: %d)", saved.getName(), saved.getId()));
        
        log.info("Unit created: {} (ID: {})", saved.getName(), saved.getId());
        return saved;
    }
    
    // EPMS-4.17: Update unit
    @Transactional
    public KpiUnitEntity updateUnit(Long id, String name) {
        log.debug("Updating unit ID: {}", id);
        
        // Validate
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Unit name is required");
        }
        
        KpiUnitEntity unit = getUnitById(id);
        
        String oldName = unit.getName();
        String trimmedName = name.trim();
        
        if (!unit.getName().equalsIgnoreCase(trimmedName) && kpiUnitRepository.existsByName(trimmedName)) {
            throw new RuntimeException("Unit name already exists: " + trimmedName);
        }
        
        // Build old and new values for audit
        String oldValue = String.format("Name: '%s'", oldName);
        String newValue = String.format("Name: '%s'", trimmedName);
        
        // Update
        unit.setName(trimmedName);
        
        KpiUnitEntity updated = kpiUnitRepository.save(unit);
        
        // ✅ Audit Log with details
        auditLogService.logWithDetails(getCurrentUser(), "KPI_UNIT", "UPDATE", 
                id, oldValue, newValue, String.format("Unit updated: '%s' → '%s'", oldName, trimmedName));
        
        log.info("Unit updated: {} → {} (ID: {})", oldName, trimmedName, id);
        return updated;
    }
    
    // EPMS-4.17: Delete unit (if not in use)
    @Transactional
    public void deleteUnit(Long id) {
        log.debug("Deleting unit ID: {}", id);
        
        // Get unit info before deletion for audit
        KpiUnitEntity unit = getUnitById(id);
        
        String oldValue = String.format("Name: '%s'", unit.getName());
        
        // Check if in use
        int usageCount = kpiUnitRepository.countKpiUsage(id);
        if (usageCount > 0) {
            String errorMsg = String.format("Cannot delete unit '%s' because it is used by %d KPI(s)", 
                    unit.getName(), usageCount);
            log.warn(errorMsg);
            throw new RuntimeException(errorMsg);
        }
        
        kpiUnitRepository.delete(unit);
        
        // ✅ Audit Log
        auditLogService.logWithDetails(getCurrentUser(), "KPI_UNIT", "DELETE", 
                id, oldValue, null, String.format("Deleted unit: '%s'", unit.getName()));
        
        log.info("Unit deleted: {} (ID: {})", unit.getName(), id);
    }
    
    // EPMS-4.18: Get all units
    public List<KpiUnitEntity> getAllUnits() {
        return kpiUnitRepository.findAll();
    }
    
    // EPMS-4.18: Get unit by ID
    public KpiUnitEntity getUnitById(Long id) {
        return kpiUnitRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Unit not found with id: " + id));
    }
    
    // EPMS-4.19: Check if unit is in use
    public boolean isUnitInUse(Long id) {
        return kpiUnitRepository.isUnitInUse(id);
    }
    
    // Get unit usage count
    public int getUnitUsageCount(Long id) {
        return kpiUnitRepository.countKpiUsage(id);
    }
    
    // Get unit by name (case-insensitive)
    public Optional<KpiUnitEntity> findByNameIgnoreCase(String name) {
        return kpiUnitRepository.findByNameIgnoreCase(name);
    }
    
    // ✅ NEW: Get or create unit by name (for import)
    @Transactional
    public KpiUnitEntity getUnitByName(String name) {
        if (name == null || name.trim().isEmpty()) {
            throw new RuntimeException("Unit name is required");
        }
        
        String trimmedName = name.trim();
        Optional<KpiUnitEntity> existing = kpiUnitRepository.findByNameIgnoreCase(trimmedName);
        
        if (existing.isPresent()) {
            return existing.get();
        }
        
        // Auto-create new unit
        KpiUnitEntity newUnit = new KpiUnitEntity();
        newUnit.setName(trimmedName);
        
        KpiUnitEntity saved = kpiUnitRepository.save(newUnit);
        
        // ✅ Audit Log for auto-creation
        auditLogService.logSuccess(getCurrentUser(), "KPI_UNIT", "AUTO_CREATE",
                String.format("Auto-created unit from import: '%s' (ID: %d)", saved.getName(), saved.getId()));
        
        log.info("Auto-created unit from import: {} (ID: {})", saved.getName(), saved.getId());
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