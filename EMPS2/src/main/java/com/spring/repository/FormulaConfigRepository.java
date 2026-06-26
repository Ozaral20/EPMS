// repository/FormulaConfigRepository.java
package com.spring.repository;

import com.spring.model.FormulaConfigEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface FormulaConfigRepository extends JpaRepository<FormulaConfigEntity, Long> {
    
    // Get active formula for a module
    Optional<FormulaConfigEntity> findByModuleTypeAndIsActiveTrue(String moduleType);
    
    // Get default formula for a module
    Optional<FormulaConfigEntity> findByModuleTypeAndIsDefaultTrue(String moduleType);
    
    // Get all formulas for a module sorted
    List<FormulaConfigEntity> findByModuleTypeOrderByIsDefaultDescCreatedAtDesc(String moduleType);
    
    // Get all formulas for a module (simple)
    List<FormulaConfigEntity> findByModuleType(String moduleType);
    
    // Get all active formulas for a module
    List<FormulaConfigEntity> findByModuleTypeAndIsActiveTrueOrderByCreatedAtDesc(String moduleType);
    
    // Check if formula name exists for module
    boolean existsByNameAndModuleType(String name, String moduleType);
    
    // Deactivate all formulas for a module
    @Modifying
    @Transactional
    @Query("UPDATE FormulaConfigEntity f SET f.isActive = false WHERE f.moduleType = :moduleType AND f.id != :excludeId")
    void deactivateAllByModuleTypeExceptId(@Param("moduleType") String moduleType, @Param("excludeId") Long excludeId);
    
    // Deactivate all formulas for a module (simple version)
    @Modifying
    @Transactional
    @Query("UPDATE FormulaConfigEntity f SET f.isActive = false WHERE f.moduleType = :moduleType")
    void deactivateAllByModuleType(@Param("moduleType") String moduleType);
    
    // Remove default flag from all formulas in module
    @Modifying
    @Transactional
    @Query("UPDATE FormulaConfigEntity f SET f.isDefault = false WHERE f.moduleType = :moduleType")
    void removeDefaultFlagByModuleType(@Param("moduleType") String moduleType);
    
    // Get formula by name and module
    Optional<FormulaConfigEntity> findByNameAndModuleType(String name, String moduleType);
    
    // Get count of formulas by module
    long countByModuleType(String moduleType);
    
    // Get active formula count by module
    long countByModuleTypeAndIsActiveTrue(String moduleType);
}