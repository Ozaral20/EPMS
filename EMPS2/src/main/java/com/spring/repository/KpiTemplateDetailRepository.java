package com.spring.repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.KpiTemplateDetailEntity;

import jakarta.transaction.Transactional;

@Repository
public interface KpiTemplateDetailRepository extends JpaRepository<KpiTemplateDetailEntity, Long> {
    
    // EPMS-4.01: Get all KPIs by template ID (sorted by sort_order)
    @Query("SELECT k FROM KpiTemplateDetailEntity k WHERE k.template.id = :templateId ORDER BY k.sortOrder ASC")
    List<KpiTemplateDetailEntity> findByTemplateIdOrderBySortOrder(@Param("templateId") Long templateId);
    
    // EPMS-4.11: Calculate total weight for a template
    @Query("SELECT SUM(k.weightPercent) FROM KpiTemplateDetailEntity k WHERE k.template.id = :templateId")
    BigDecimal calculateTotalWeightByTemplateId(@Param("templateId") Long templateId);
    
    // EPMS-4.08: Check if KPI name exists in template
    @Query("SELECT CASE WHEN COUNT(k) > 0 THEN true ELSE false END FROM KpiTemplateDetailEntity k WHERE k.template.id = :templateId AND k.kpiName = :kpiName")
    boolean existsByTemplateIdAndKpiName(@Param("templateId") Long templateId, @Param("kpiName") String kpiName);
    
    // EPMS-4.02: Update KPI details (for edit)
    @Modifying
    @Transactional
    @Query("UPDATE KpiTemplateDetailEntity k SET k.weightPercent = :weightPercent, k.targetValue = :targetValue, " +
           "k.category = :category, k.unit = :unit, k.priorityLevel = :priorityLevel, " +
           "k.kpiDescription = :description, k.updatedAt = CURRENT_TIMESTAMP WHERE k.id = :id")
    void updateKpiDetail(@Param("id") Long id, 
                         @Param("weightPercent") BigDecimal weightPercent,
                         @Param("targetValue") BigDecimal targetValue,
                         @Param("category") Object category,
                         @Param("unit") Object unit,
                         @Param("priorityLevel") String priorityLevel,
                         @Param("description") String description);
    
    // EPMS-4.07: Delete all KPIs by template ID (for template deletion/versioning)
    @Modifying
    @Transactional
    @Query("DELETE FROM KpiTemplateDetailEntity k WHERE k.template.id = :templateId")
    void deleteByTemplateId(@Param("templateId") Long templateId);
    
    // EPMS-4.12: Copy KPIs from one template to another (for versioning)
    @Query("SELECT k FROM KpiTemplateDetailEntity k WHERE k.template.id = :sourceTemplateId")
    List<KpiTemplateDetailEntity> findAllByTemplateId(@Param("sourceTemplateId") Long sourceTemplateId);
    
    // EPMS-4.16: Get KPIs by category
    @Query("SELECT k FROM KpiTemplateDetailEntity k WHERE k.category.id = :categoryId")
    List<KpiTemplateDetailEntity> findByCategoryId(@Param("categoryId") Long categoryId);
    
    // EPMS-4.18: Get KPIs by unit
    @Query("SELECT k FROM KpiTemplateDetailEntity k WHERE k.unit.id = :unitId")
    List<KpiTemplateDetailEntity> findByUnitId(@Param("unitId") Long unitId);
    
    Optional<KpiTemplateDetailEntity> findById(Long id);
}