package com.spring.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.spring.model.PerformanceImprovementPlanEntity;

@Repository
public interface PerformanceImprovementPlanRepository extends JpaRepository<PerformanceImprovementPlanEntity, Long> {
    Page<PerformanceImprovementPlanEntity> findByManagerId(Long managerId, Pageable pageable);
    
    Page<PerformanceImprovementPlanEntity> findByTitleContainingOrEmployeeStaffNameContaining(
            String title, String staffName, Pageable pageable);
    Page<PerformanceImprovementPlanEntity> findByEmployeeId(Long employeeId, Pageable pageable);
    
 // Find DRAFT PIPs that have start date <= today (should be auto-activated)
    @Query("SELECT p FROM PerformanceImprovementPlanEntity p WHERE p.status = 'DRAFT' AND p.startDate <= CURRENT_DATE")
    List<PerformanceImprovementPlanEntity> findDraftPipsToActivate();
    
    // Find ACTIVE PIPs that have end date < today (past due)
    @Query("SELECT p FROM PerformanceImprovementPlanEntity p WHERE p.status = 'ACTIVE' AND p.endDate < CURRENT_DATE AND p.extendedEndDate IS NULL")
    List<PerformanceImprovementPlanEntity> findActivePipsPastDue();

    
    // Find EXTENDED PIPs that have extended end date < today
    @Query("SELECT p FROM PerformanceImprovementPlanEntity p WHERE p.status = 'EXTENDED' AND p.extendedEndDate < CURRENT_DATE")
    List<PerformanceImprovementPlanEntity> findExtendedPipsPastDue();
    
    // Auto-activate DRAFT PIPs
    @Modifying
    @Transactional
    @Query("UPDATE PerformanceImprovementPlanEntity p SET p.status = 'ACTIVE', p.updatedAt = CURRENT_TIMESTAMP WHERE p.status = 'DRAFT' AND p.startDate <= CURRENT_DATE")
    int autoActivatePips();
    
    List<PerformanceImprovementPlanEntity> findByStatus(String status);
    

@Query("SELECT DISTINCT p FROM PerformanceImprovementPlanEntity p " +
       "WHERE p.employee.id IN (" +
       "   SELECT r.subordinate.id FROM ReportingLineEntity r " +
       "   WHERE r.manager.id = :managerId " +
       "   AND r.isPrimary = true " +
       "   AND r.effectiveTo IS NULL" +
       ") " +
       "ORDER BY p.createdAt DESC")
Page<PerformanceImprovementPlanEntity> findByTeamMembersForManager(
    @Param("managerId") Long managerId, 
    Pageable pageable
);

    // Find PIPs for team members with search filter - FIXED: Use TeamMemberEntity
@Query("SELECT DISTINCT p FROM PerformanceImprovementPlanEntity p " +
        "WHERE p.employee.id IN (" +
        "   SELECT r.subordinate.id FROM ReportingLineEntity r " +
        "   WHERE r.manager.id = :managerId " +
        "   AND r.isPrimary = true " +
        "   AND r.effectiveTo IS NULL" +
        ") " +
        "AND (LOWER(p.title) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
        "     LOWER(p.employee.staffName) LIKE LOWER(CONCAT('%', :search, '%'))) " +
        "ORDER BY p.createdAt DESC")
 Page<PerformanceImprovementPlanEntity> findByTeamMembersForManagerWithSearch(
        @Param("managerId") Long managerId, 
        @Param("search") String search, 
        Pageable pageable);

    
 // Add these methods to PipRepository interface

    Page<PerformanceImprovementPlanEntity> findByEmployeeIdIn(List<Long> employeeIds, Pageable pageable);

    Page<PerformanceImprovementPlanEntity> findByEmployeeIdInAndTitleContainingIgnoreCase(
            List<Long> employeeIds, String title, Pageable pageable);

   
    // ==================== REPORTING METHODS by THH ====================

    @Query("SELECT p FROM PerformanceImprovementPlanEntity p WHERE p.employee.id = :employeeId " +
           "AND p.status = 'ACTIVE' " +
           "AND p.startDate <= :endDate AND p.endDate >= :startDate")
    List<PerformanceImprovementPlanEntity> findActivePipByEmployeeAndDateRange(
            @Param("employeeId") Long employeeId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    /**
     * DRAFT, ACTIVE, EXTENDED - Date Range အတွင်းမှာရှိတဲ့ဟာ
     * (ဒါက Admin Dashboard အတွက် "Active" လို့ပြချင်ရင် သုံးနိုင်တယ်)
     */
    @Query("SELECT p FROM PerformanceImprovementPlanEntity p " +
           "WHERE p.employee.id = :employeeId " +
           "AND p.status IN ('DRAFT', 'ACTIVE', 'EXTENDED') " +
           "AND p.startDate <= :endDate AND p.endDate >= :startDate " +
           "ORDER BY p.createdAt DESC")
    List<PerformanceImprovementPlanEntity> findActiveOrDraftPipByEmployeeAndDateRange(
            @Param("employeeId") Long employeeId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    /**
     * Completed (Successful) PIP - Date Range အတွင်းမှာ endDate ရှိတဲ့ဟာ
     */
    @Query("SELECT p FROM PerformanceImprovementPlanEntity p WHERE p.employee.id = :employeeId " +
           "AND p.status = 'COMPLETED' " +
           "AND p.outcome = 'SUCCESSFUL' " +
           "AND p.endDate BETWEEN :startDate AND :endDate")
    List<PerformanceImprovementPlanEntity> findCompletedPipByEmployeeAndDateRange(
            @Param("employeeId") Long employeeId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    /**
     * Unsuccessful PIP - Date Range အတွင်းမှာ endDate ရှိပြီး outcome က UNSUCCESSFUL ဖြစ်တဲ့ဟာ
     */
    @Query("SELECT p FROM PerformanceImprovementPlanEntity p WHERE p.employee.id = :employeeId " +
           "AND p.status = 'COMPLETED' " +
           "AND p.outcome = 'UNSUCCESSFUL' " +
           "AND p.endDate BETWEEN :startDate AND :endDate")
    List<PerformanceImprovementPlanEntity> findUnsuccessfulPipByEmployeeAndDateRange(
            @Param("employeeId") Long employeeId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    /**
     * PIP History (Date Range အတွင်းမှာ ပြီးဆုံးတဲ့ သို့မဟုတ် ဖျက်သိမ်းတဲ့ PIP အားလုံး)
     */
    @Query("SELECT p FROM PerformanceImprovementPlanEntity p " +
           "WHERE p.employee.id = :employeeId " +
           "AND p.status IN ('COMPLETED', 'CANCELLED') " +
           "AND p.endDate BETWEEN :startDate AND :endDate " +
           "ORDER BY p.endDate DESC")
    List<PerformanceImprovementPlanEntity> findHistoryPipByEmployeeAndDateRange(
            @Param("employeeId") Long employeeId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    /**
     * Date Range မပါဘဲ History အကုန်ယူရန် (Preview Page အတွက်)
     * (ဒါပေမယ့် Date Range ရွေးထားရင် အပေါ်က method သုံးပါ)
     */
    @Query("SELECT p FROM PerformanceImprovementPlanEntity p " +
           "WHERE p.employee.id = :employeeId " +
           "ORDER BY p.createdAt DESC")
    List<PerformanceImprovementPlanEntity> findAllByEmployeeIdOrderByCreatedAtDesc(@Param("employeeId") Long employeeId);
       
   //==================== SIMPLE ACTIVE PIP CHECK (NO DATE RANGE) ====================

   /**
   * Get active PIP by employee ID (no date range - returns any active PIP)
   */
   @Query("SELECT p FROM PerformanceImprovementPlanEntity p " +
        "WHERE p.employee.id = :employeeId " +
        "AND p.status = 'ACTIVE'")
   List<PerformanceImprovementPlanEntity> findActivePipByEmployeeId(@Param("employeeId") Long employeeId);
      
}