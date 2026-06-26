package com.spring.repository;

import com.spring.model.KpiCustomDetailEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import jakarta.transaction.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface KpiCustomDetailRepository extends JpaRepository<KpiCustomDetailEntity, Long> {
    
    // EPMS-4.03: Get custom KPIs by assignment ID
    @Query("SELECT c FROM KpiCustomDetailEntity c WHERE c.assignment.id = :assignmentId ORDER BY c.sortOrder ASC")
    List<KpiCustomDetailEntity> findByAssignmentIdOrderBySortOrder(@Param("assignmentId") Long assignmentId);
    
    // EPMS-4.11: Calculate total weight for custom assignment
    @Query("SELECT SUM(c.weightPercent) FROM KpiCustomDetailEntity c WHERE c.assignment.id = :assignmentId")
    BigDecimal calculateTotalWeightByAssignmentId(@Param("assignmentId") Long assignmentId);
    
    // EPMS-4.03: Delete all custom KPIs by assignment ID
    @Modifying
    @Transactional
    @Query("DELETE FROM KpiCustomDetailEntity c WHERE c.assignment.id = :assignmentId")
    void deleteByAssignmentId(@Param("assignmentId") Long assignmentId);
 // ✅ Find by assignment ID and specific KPI name (for edit/update)
    @Query("SELECT c FROM KpiCustomDetailEntity c WHERE c.assignment.id = :assignmentId AND c.kpiName = :kpiName")
    Optional<KpiCustomDetailEntity> findByAssignmentIdAndKpiName(
        @Param("assignmentId") Long assignmentId, 
        @Param("kpiName") String kpiName);

    // ✅ Check if assignment has any custom details
    @Query("SELECT CASE WHEN COUNT(c) > 0 THEN true ELSE false END FROM KpiCustomDetailEntity c WHERE c.assignment.id = :assignmentId")
    boolean existsByAssignmentId(@Param("assignmentId") Long assignmentId);

    // ✅ Get count of custom details by assignment
    @Query("SELECT COUNT(c) FROM KpiCustomDetailEntity c WHERE c.assignment.id = :assignmentId")
    int countByAssignmentId(@Param("assignmentId") Long assignmentId);

    // ✅ Batch update/delete for assignment edit
    @Modifying
    @Transactional
    @Query("DELETE FROM KpiCustomDetailEntity c WHERE c.assignment.id = :assignmentId")
    void deleteAllByAssignmentId(@Param("assignmentId") Long assignmentId);
    
 // ==================== CHECK EXISTS BY ASSIGNMENT ID ====================
    Optional<KpiCustomDetailEntity> findById(Long id);

}