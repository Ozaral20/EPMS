
package com.spring.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.dto.CycleOptionDTO;
import com.spring.model.AppraisalCycleEntity;

@Repository
public interface AppraisalCycleRepository extends JpaRepository<AppraisalCycleEntity, Long> {
    
    List<AppraisalCycleEntity> findByStatusOrderByStartDateDesc(String status);
    //MT
    List<AppraisalCycleEntity> findByStatusOrderByCreatedAtDesc(String status);
    //MT
    Optional<AppraisalCycleEntity> findFirstByStatusOrderByCreatedAtDesc(String status);
    @Query("SELECT a FROM AppraisalCycleEntity a WHERE a.status = 'ACTIVE' AND CURRENT_DATE BETWEEN a.startDate AND a.endDate")
    List<AppraisalCycleEntity> findActiveCycles();
    
    Optional<AppraisalCycleEntity> findByName(String name);
    
    // ✅ For auto-close expired cycles
    @Query("SELECT a FROM AppraisalCycleEntity a WHERE a.status = 'ACTIVE' AND a.endDate < :date")
    List<AppraisalCycleEntity> findActiveCyclesWithEndDateBefore(@Param("date") LocalDate date);
    
    // ✅ For checking manually closed cycles
    List<AppraisalCycleEntity> findByManuallyClosedTrue();
    
    // ✅ Get cycles that were manually closed
    @Query("SELECT a FROM AppraisalCycleEntity a WHERE a.manuallyClosed = true AND a.status = 'CLOSED'")
    List<AppraisalCycleEntity> findManuallyClosedCycles();
    
    // ✅ Query for period days
    @Query("SELECT a FROM AppraisalCycleEntity a WHERE a.periodDays BETWEEN :minDays AND :maxDays")
    List<AppraisalCycleEntity> findByPeriodDaysBetween(@Param("minDays") int minDays, @Param("maxDays") int maxDays);
    
    // ✅ Search by period type
    @Query("SELECT a FROM AppraisalCycleEntity a WHERE " +
           "(:periodType = 'ANNUAL' AND (a.periodDays = 365 OR a.periodDays = 366)) OR " +
           "(:periodType = 'SEMI_ANNUAL' AND a.periodDays BETWEEN 180 AND 184) OR " +
           "(:periodType = 'QUARTER' AND a.periodDays BETWEEN 90 AND 92) OR " +
           "(:periodType = 'CUSTOM' AND a.isCustom = true)")
    List<AppraisalCycleEntity> findByPeriodType(@Param("periodType") String periodType);
    
    // Add this method to repository
    List<AppraisalCycleEntity> findByIsCustomTrue();
    
    // ✅ Get all versions of a cycle by name
    @Query("SELECT a FROM AppraisalCycleEntity a WHERE a.name = :name ORDER BY a.version DESC")
    List<AppraisalCycleEntity> findAllVersionsByName(@Param("name") String name);
    
    // ✅ NEW: Check for EXACT same date range (for create)
    @Query("SELECT a FROM AppraisalCycleEntity a WHERE a.startDate = :startDate AND a.endDate = :endDate")
    List<AppraisalCycleEntity> findByExactDateRange(
        @Param("startDate") LocalDate startDate, 
        @Param("endDate") LocalDate endDate
    );
    
    // ✅ NEW: Check for EXACT same date range excluding current cycle (for update)
    @Query("SELECT a FROM AppraisalCycleEntity a WHERE a.startDate = :startDate AND a.endDate = :endDate AND a.id != :excludeId")
    List<AppraisalCycleEntity> findByExactDateRangeExcluding(
        @Param("startDate") LocalDate startDate, 
        @Param("endDate") LocalDate endDate,
        @Param("excludeId") Long excludeId
    );
    /**
     * ✅ Auto-start အတွက်
     * Status တူပြီး startDate ရောက်ပြီးသား cycle တွေကို ရှာ
     */
    @Query("SELECT c FROM AppraisalCycleEntity c WHERE c.status = :status AND c.startDate <= :date")
    List<AppraisalCycleEntity> findByStatusAndStartDateLessThanEqual(
        @Param("status") String status, 
        @Param("date") LocalDate date
    );
    
    //THS

    // EPMS-5.02: Get active cycle by date
    @Query("SELECT a FROM AppraisalCycleEntity a WHERE a.startDate <= :date AND a.endDate >= :date AND a.status = 'ACTIVE'")
    Optional<AppraisalCycleEntity> findActiveCycleByDate(@Param("date") LocalDate date);
    
    // EPMS-4.10: Get current active cycle
    @Query("SELECT a FROM AppraisalCycleEntity a WHERE a.status = 'ACTIVE' AND a.startDate <= CURRENT_DATE AND a.endDate >= CURRENT_DATE")
    Optional<AppraisalCycleEntity> findCurrentActiveCycle();
    
    // EPMS-4.10: Get all cycles for dropdown
    @Query("SELECT a FROM AppraisalCycleEntity a ORDER BY a.startDate DESC")
    List<AppraisalCycleEntity> findAllOrderByStartDateDesc();
    
    // EPMS-5.02: Get cycles by type (Semi-annual/Annual)
 // Remove the method or change to a simpler query
    @Query("SELECT a FROM AppraisalCycleEntity a ORDER BY a.startDate DESC")
    Page<AppraisalCycleEntity> findAllOrderByStartDateDesc(Pageable pageable);
    
    // ✅ NEW: Get cycle by ID (used in KpiResultService.getOrCreateResult)
    Optional<AppraisalCycleEntity> findById(Long id);
    
    // ✅ NEW: Get active cycles (status = ACTIVE)
    @Query("SELECT a FROM AppraisalCycleEntity a WHERE a.status = 'ACTIVE' ORDER BY a.startDate DESC")
    List<AppraisalCycleEntity> findAllActiveCycles();
    
    // ✅ NEW: Get cycles that have ended (status = COMPLETED)
    @Query("SELECT a FROM AppraisalCycleEntity a WHERE a.status = 'COMPLETED' ORDER BY a.endDate DESC")
    List<AppraisalCycleEntity> findAllCompletedCycles();
    
    // ✅ NEW: Get cycles by status
    @Query("SELECT a FROM AppraisalCycleEntity a WHERE a.status = :status ORDER BY a.startDate DESC")
    List<AppraisalCycleEntity> findByStatus(@Param("status") String status);
    
    // ✅ NEW: Check if cycle exists by ID
    boolean existsById(Long id);
    
    // ✅ NEW: Get cycles for a specific year
    @Query("SELECT a FROM AppraisalCycleEntity a WHERE YEAR(a.startDate) = :year ORDER BY a.startDate DESC")
    List<AppraisalCycleEntity> findByYear(@Param("year") int year);
    
    // ✅ NEW: Get latest cycle by type (for default selection)
    @Query("SELECT a FROM AppraisalCycleEntity a WHERE a.isActive = true ORDER BY a.endDate DESC LIMIT 1")
    AppraisalCycleEntity findLatestActiveCycle();
    // ✅ NEW: Check if cycle name exists
    boolean existsByName(String name);
 // ✅ Get cycle by ID with KPI template (for filter)
    
    //THH
    @Query("SELECT new com.spring.dto.CycleOptionDTO(a.id, a.name, a.status, a.startDate, a.endDate) " +
           "FROM AppraisalCycleEntity a ORDER BY a.startDate DESC")
    List<CycleOptionDTO> findAllCycleOptions();
    
    
    
 // ==================== REPORTING METHODS ====================

    /**
     * Get cycle by ID with all relations for report
     */
    @Query("SELECT c FROM AppraisalCycleEntity c " +
           "LEFT JOIN FETCH c.createdByAdmin " +
           "WHERE c.id = :cycleId")
    Optional<AppraisalCycleEntity> findByIdWithRelationsForReport(@Param("cycleId") Long cycleId);

    /**
     * Get cycle by ID (simple) - for basic info
     */
    @Query("SELECT c FROM AppraisalCycleEntity c WHERE c.id = :cycleId")
    Optional<AppraisalCycleEntity> findByIdForReport(@Param("cycleId") Long cycleId);

    /**
     * Get cycles between date range (for filter)
     */
    @Query("SELECT c FROM AppraisalCycleEntity c " +
           "WHERE (:startDate IS NULL OR c.startDate >= :startDate) " +
           "AND (:endDate IS NULL OR c.endDate <= :endDate) " +
           "ORDER BY c.startDate DESC")
    List<AppraisalCycleEntity> findByDateRangeForReport(
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate);

    /**
     * Get cycles by year (for filter)
     */
    @Query("SELECT c FROM AppraisalCycleEntity c " +
           "WHERE YEAR(c.startDate) = :year OR YEAR(c.endDate) = :year " +
           "ORDER BY c.startDate DESC")
    List<AppraisalCycleEntity> findByYearForReport(@Param("year") Integer year);

    /**
     * Get cycles by period type (ANNUAL, SEMI_ANNUAL)
     */
    @Query("SELECT c FROM AppraisalCycleEntity c " +
           "WHERE (:periodType = 'ANNUAL' AND (c.periodDays = 365 OR c.periodDays = 366)) " +
           "OR (:periodType = 'SEMI_ANNUAL' AND c.periodDays BETWEEN 180 AND 184) " +
           "ORDER BY c.startDate DESC")
    List<AppraisalCycleEntity> findByPeriodTypeForReport(@Param("periodType") String periodType);

    /**
     * Get cycle name by ID
     */
    @Query("SELECT c.name FROM AppraisalCycleEntity c WHERE c.id = :cycleId")
    Optional<String> findCycleNameById(@Param("cycleId") Long cycleId);

    /**
     * Get cycle period string (e.g., "Jan 2025 - Dec 2025")
     */
    @Query("SELECT CONCAT(FUNCTION('DATE_FORMAT', c.startDate, '%b %Y'), ' - ', FUNCTION('DATE_FORMAT', c.endDate, '%b %Y')) " +
           "FROM AppraisalCycleEntity c WHERE c.id = :cycleId")
    Optional<String> findCyclePeriodById(@Param("cycleId") Long cycleId);

    /**
     * Get active cycle by date range (for filter validation)
     */
    @Query("SELECT c FROM AppraisalCycleEntity c " +
           "WHERE c.startDate <= :endDate AND c.endDate >= :startDate " +
           "AND c.status = 'ACTIVE'")
    List<AppraisalCycleEntity> findActiveCyclesOverlappingDateRange(
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate);

    /**
     * Get all cycles that have completed (status = 'CLOSED' or 'COMPLETED')
     */
    @Query("SELECT c FROM AppraisalCycleEntity c " +
           "WHERE c.status IN ('CLOSED', 'COMPLETED') " +
           "ORDER BY c.endDate DESC")
    List<AppraisalCycleEntity> findAllCompletedCyclesForReport();

    /**
     * Get cycle by name and version (for specific version)
     */
    @Query("SELECT c FROM AppraisalCycleEntity c " +
           "WHERE c.name = :name AND c.version = :version")
    Optional<AppraisalCycleEntity> findByNameAndVersion(
        @Param("name") String name, 
        @Param("version") Integer version);
    
 //=================KKPT - For Dashboard year filtering=========================
    @Query("SELECT c FROM AppraisalCycleEntity c WHERE YEAR(c.startDate) = :year ORDER BY c.startDate DESC")
    Optional<AppraisalCycleEntity> findFirstCycleByYear(@Param("year") int year);
 // Make sure this method exists in AppraisalCycleRepository.java
    @Query("SELECT c FROM AppraisalCycleEntity c WHERE YEAR(c.startDate) = :year ORDER BY c.startDate DESC")
    Optional<AppraisalCycleEntity> findFirstByYearOrderByStartDateDesc(@Param("year") int year);

}