package com.spring.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.AuditLogEntity;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLogEntity, Long> {
    List<AuditLogEntity> findByUserIdOrderByTimestampDesc(Long userId);
    List<AuditLogEntity> findByActionOrderByTimestampDesc(String action);
    //AMMA
List<AuditLogEntity> findByModuleOrderByTimestampDesc(String module);
    
    @Query("SELECT a FROM AuditLogEntity a ORDER BY a.timestamp DESC")
    List<AuditLogEntity> findAllByOrderByTimestampDesc();
    
    //KKM

    // ==================== PAGINATION ====================
    
    Page<AuditLogEntity> findAllByOrderByTimestampDesc(Pageable pageable);
    Page<AuditLogEntity> findByUserId(Long userId, Pageable pageable);
    Page<AuditLogEntity> findByModule(String module, Pageable pageable);
    Page<AuditLogEntity> findByAction(String action, Pageable pageable);
    
    // ==================== DATE RANGE ====================
    
    Page<AuditLogEntity> findByTimestampBetween(LocalDateTime start, LocalDateTime end, Pageable pageable);
    Page<AuditLogEntity> findByUserIdAndTimestampBetween(Long userId, LocalDateTime start, LocalDateTime end, Pageable pageable);
    
    // ==================== YEAR & MONTH ====================
    
    @Query("SELECT a FROM AuditLogEntity a WHERE YEAR(a.timestamp) = :year")
    Page<AuditLogEntity> findByYear(@Param("year") int year, Pageable pageable);
    
    @Query("SELECT a FROM AuditLogEntity a WHERE YEAR(a.timestamp) = :year AND MONTH(a.timestamp) = :month")
    Page<AuditLogEntity> findByYearAndMonth(@Param("year") int year, @Param("month") int month, Pageable pageable);
    
    // ==================== COMBINED FILTERS WITH SEARCH ====================
    
    @Query("SELECT a FROM AuditLogEntity a WHERE " +
           "(:userId IS NULL OR a.user.id = :userId) AND " +
           "(:module IS NULL OR a.module = :module) AND " +
           "(:action IS NULL OR a.action = :action) AND " +
           "(:day IS NULL OR DAY(a.timestamp) = :day) AND " +
           "(:month IS NULL OR MONTH(a.timestamp) = :month) AND " +
           "(:year IS NULL OR YEAR(a.timestamp) = :year) AND " +
           "(:startDate IS NULL OR a.timestamp >= :startDate) AND " +
           "(:endDate IS NULL OR a.timestamp <= :endDate) AND " +
           "(:search IS NULL OR " +
           "LOWER(a.user.staffName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(a.user.email) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(a.user.staffNo) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(a.action) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(a.module) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(a.reason) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<AuditLogEntity> findWithFilters(@Param("userId") Long userId,
                                          @Param("module") String module,
                                          @Param("action") String action,
                                          @Param("day") Integer day,
                                          @Param("month") Integer month,
                                          @Param("year") Integer year,
                                          @Param("startDate") LocalDateTime startDate,
                                          @Param("endDate") LocalDateTime endDate,
                                          @Param("search") String search,
                                          Pageable pageable);
    
    // ==================== DISTINCT VALUES ====================
    
    @Query("SELECT DISTINCT a.module FROM AuditLogEntity a ORDER BY a.module")
    List<String> findAllModules();
    
    @Query("SELECT DISTINCT a.action FROM AuditLogEntity a ORDER BY a.action")
    List<String> findAllActions();
    
    // ==================== STATISTICS ====================
    
    long countByUserId(Long userId);
    long countByModule(String module);
    long countByAction(String action);
    
    @Query("SELECT COUNT(a) FROM AuditLogEntity a WHERE DATE(a.timestamp) = CURRENT_DATE")
    long countTodayLogs();
    
    // ==================== MODULE MANAGEMENT ====================
    
    Optional<AuditLogEntity> findFirstByModuleOrderByTimestampDesc(String module);
    
    // ❌ DELETE BY MODULE - REMOVED ❌
    
    // ==================== ACTION MANAGEMENT ====================
    
    @Query("SELECT DISTINCT a.action FROM AuditLogEntity a WHERE a.module = :module ORDER BY a.action")
    List<String> findActionsByModule(@Param("module") String module);
    
    @Query("SELECT a.module, a.action FROM AuditLogEntity a GROUP BY a.module, a.action ORDER BY a.module, a.action")
    List<Object[]> findAllActionsGroupedByModule();
    
    @Query("SELECT a.action, COUNT(a) FROM AuditLogEntity a WHERE a.module = :module GROUP BY a.action ORDER BY COUNT(a) DESC")
    List<Object[]> countActionsByModule(@Param("module") String module);
    
    long countByModuleAndAction(String module, String action);
    
    Page<AuditLogEntity> findByModuleAndAction(String module, String action, Pageable pageable);
    
    Optional<AuditLogEntity> findFirstByModuleAndActionOrderByTimestampDesc(String module, String action);
    //Minthant
    List<AuditLogEntity> findByModuleAndRecordIdOrderByTimestampDesc(String module, Long recordId);
}
