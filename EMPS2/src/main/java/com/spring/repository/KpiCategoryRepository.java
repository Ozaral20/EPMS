package com.spring.repository;

import com.spring.model.KpiCategoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import jakarta.transaction.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface KpiCategoryRepository extends JpaRepository<KpiCategoryEntity, Long> {
    
    // EPMS-4.14: Check if category name exists
    boolean existsByName(String name);
    
    // EPMS-4.14: Find by name (case insensitive)
    // ✅ Using LOWER() for case-insensitive search
    @Query("SELECT c FROM KpiCategoryEntity c WHERE LOWER(c.name) = LOWER(:name)")
    Optional<KpiCategoryEntity> findByNameIgnoreCase(@Param("name") String name);
    
    // EPMS-4.15: Get categories with KPI count
    @Query("SELECT c, COUNT(k.id) FROM KpiCategoryEntity c LEFT JOIN KpiTemplateDetailEntity k ON k.category.id = c.id GROUP BY c.id")
    List<Object[]> findAllWithKpiCount();
    
    // EPMS-4.16: Check if category is in use (has KPIs)
    @Query("SELECT CASE WHEN COUNT(k) > 0 THEN true ELSE false END FROM KpiTemplateDetailEntity k WHERE k.category.id = :categoryId")
    boolean isCategoryInUse(@Param("categoryId") Long categoryId);
    
    // EPMS-4.14: Delete category (if not in use)
    @Modifying
    @Transactional
    @Query("DELETE FROM KpiCategoryEntity c WHERE c.id = :id AND NOT EXISTS (SELECT 1 FROM KpiTemplateDetailEntity k WHERE k.category.id = :id)")
    int deleteIfNotInUse(@Param("id") Long id);
    
    // ✅ NEW: Get all categories ordered by name (for dropdown)
    @Query("SELECT c FROM KpiCategoryEntity c ORDER BY c.name ASC")
    List<KpiCategoryEntity> findAllOrderByNameAsc();
 // Count how many KPIs use this category
    @Query("SELECT COUNT(k) FROM KpiTemplateDetailEntity k WHERE k.category.id = :categoryId")
    int countKpiUsage(@Param("categoryId") Long categoryId);
}