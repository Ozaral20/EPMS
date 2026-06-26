package com.spring.repository;

import com.spring.model.KpiUnitEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import jakarta.transaction.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface KpiUnitRepository extends JpaRepository<KpiUnitEntity, Long> {
    
    // EPMS-4.17: Check if unit name exists
    boolean existsByName(String name);
    
    // EPMS-4.17: Find by name (case insensitive)
    // ✅ Using LOWER() for case-insensitive search
    @Query("SELECT u FROM KpiUnitEntity u WHERE LOWER(u.name) = LOWER(:name)")
    Optional<KpiUnitEntity> findByNameIgnoreCase(@Param("name") String name);
    
    // EPMS-4.18: Check if unit is in use (has KPIs)
    @Query("SELECT CASE WHEN COUNT(k) > 0 THEN true ELSE false END FROM KpiTemplateDetailEntity k WHERE k.unit.id = :unitId")
    boolean isUnitInUse(@Param("unitId") Long unitId);
    
    // EPMS-4.17: Delete unit if not in use
    @Modifying
    @Transactional
    @Query("DELETE FROM KpiUnitEntity u WHERE u.id = :id AND NOT EXISTS (SELECT 1 FROM KpiTemplateDetailEntity k WHERE k.unit.id = :id)")
    int deleteIfNotInUse(@Param("id") Long id);
    
    // ✅ NEW: Get all units ordered by name (for dropdown)
    @Query("SELECT u FROM KpiUnitEntity u ORDER BY u.name ASC")
    List<KpiUnitEntity> findAllOrderByNameAsc();
 // Count how many KPIs use this unit
    @Query("SELECT COUNT(k) FROM KpiTemplateDetailEntity k WHERE k.unit.id = :unitId")
    int countKpiUsage(@Param("unitId") Long unitId);
}