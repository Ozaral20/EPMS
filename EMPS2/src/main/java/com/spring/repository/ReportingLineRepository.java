package com.spring.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.spring.model.ReportingLineEntity;
import com.spring.model.UserEntity;

@Repository
public interface ReportingLineRepository extends JpaRepository<ReportingLineEntity, Long> {

    // ==================== BASIC QUERIES (SIMPLE) ====================
    
    /**
     * Find active reporting line for a subordinate (only checks effectiveTo)
     */
	// In TeamAssignmentService.java - use this existing method
	@Query("SELECT r FROM ReportingLineEntity r WHERE r.subordinate.id = :subordinateId AND r.effectiveTo IS NULL")
	List<ReportingLineEntity> findActiveBySubordinateId(@Param("subordinateId") Long subordinateId);
    
    /**
     * Find all active direct reports for a manager (only checks effectiveTo)
     */
    //List<ReportingLineEntity> findByManagerIdAndEffectiveToIsNull(Long managerId);
	@Query("SELECT r FROM ReportingLineEntity r WHERE r.manager.id = :managerId AND r.effectiveTo IS NULL")
    List<ReportingLineEntity> findByManagerIdAndEffectiveToIsNull(@Param("managerId") Long managerId);

    /**
     * Count active direct reports (only checks effectiveTo)
     */
    long countByManagerIdAndEffectiveToIsNull(Long managerId);
    
    // ==================== ALL RECORDS (INCLUDING HISTORICAL) ====================
    
    /**
     * Find ALL reporting lines for a manager (including historical/inactive)
     */
    @Query("SELECT rl FROM ReportingLineEntity rl WHERE rl.manager.id = :managerId")
    List<ReportingLineEntity> findByManagerId(@Param("managerId") Long managerId);
    
    /**
     * Find ALL reporting lines for a subordinate (including historical/inactive)
     */
    @Query("SELECT rl FROM ReportingLineEntity rl WHERE rl.subordinate.id = :subordinateId")
    Optional<ReportingLineEntity> findBySubordinateId(@Param("subordinateId") Long subordinateId);
    
    // ==================== TEAM-AWARE ACTIVE QUERIES ====================
    
   
    
    /**
     * Find active direct reports for manager with team validation
     * Checks: effectiveTo IS NULL + effectiveFrom <= today + team is active/not deleted
     */
    @Query("SELECT rl FROM ReportingLineEntity rl " +
           "LEFT JOIN rl.teamAssignment ta " +
           "WHERE rl.manager.id = :managerId " +
           "AND rl.effectiveTo IS NULL " +
           "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE) " +
           "AND (ta IS NULL OR (ta.status = 'ACTIVE' AND ta.isDeleted = false))")
    List<ReportingLineEntity> findActiveByManagerId(@Param("managerId") Long managerId);
    
    /**
     * Count active direct reports with team validation
     */
    @Query("SELECT COUNT(rl) FROM ReportingLineEntity rl " +
           "LEFT JOIN rl.teamAssignment ta " +
           "WHERE rl.manager.id = :managerId " +
           "AND rl.effectiveTo IS NULL " +
           "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE) " +
           "AND (ta IS NULL OR (ta.status = 'ACTIVE' AND ta.isDeleted = false))")
    long countActiveByManagerId(@Param("managerId") Long managerId);
    
    // ==================== TEAM ASSIGNMENT QUERIES ====================
    
    /**
     * Find all reporting lines for a specific team assignment
     */
    @Query("SELECT rl FROM ReportingLineEntity rl WHERE rl.teamAssignment.id = :teamAssignmentId")
    List<ReportingLineEntity> findByTeamAssignmentId(@Param("teamAssignmentId") Long teamAssignmentId);
    
    /**
     * Find active reporting lines for a specific team assignment
     */
    @Query("SELECT rl FROM ReportingLineEntity rl " +
    	       "WHERE rl.teamAssignment.id = :teamAssignmentId " +
    	       "AND (rl.effectiveTo IS NULL OR rl.effectiveTo >= CURRENT_DATE) " +  // ← Changed: include future end dates
    	       "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE)")
    	List<ReportingLineEntity> findActiveByTeamAssignmentId(@Param("teamAssignmentId") Long teamAssignmentId);// ==================== PRIMARY REPORTING LINE QUERIES ====================
    
    /**
     * Find primary active reporting line for a subordinate
     */
    @Query("SELECT rl FROM ReportingLineEntity rl " +
    	       "LEFT JOIN rl.teamAssignment ta " +
    	       "WHERE rl.subordinate.id = :subordinateId " +
    	       "AND rl.isPrimary = true " +
    	       "AND rl.effectiveTo IS NULL " +
    	       "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE) " +
    	       "AND (ta IS NULL OR (ta.status = 'ACTIVE' AND ta.isDeleted = false))")
    	Optional<ReportingLineEntity> findPrimaryActiveBySubordinateId(@Param("subordinateId") Long subordinateId);
    // ==================== EXISTENCE CHECKS ====================
 // ✅ Simple query - only checks isPrimary = true and effectiveTo IS NULL (ignores team status)
    @Query("SELECT rl FROM ReportingLineEntity rl " +
           "WHERE rl.subordinate.id = :subordinateId " +
           "AND rl.isPrimary = true " +
           "AND rl.effectiveTo IS NULL")
    Optional<ReportingLineEntity> findSimplePrimaryBySubordinateId(@Param("subordinateId") Long subordinateId);
    
 // ✅ Simple query - finds if employee has ANY primary manager (regardless of team status)
    @Query("SELECT rl FROM ReportingLineEntity rl " +
           "WHERE rl.subordinate.id = :subordinateId " +
           "AND rl.isPrimary = true " +
           "AND (rl.effectiveTo IS NULL OR rl.effectiveTo >= CURRENT_DATE)")
    List<ReportingLineEntity> findAnyPrimaryManagerBySubordinateId(@Param("subordinateId") Long subordinateId);
    
    /**
     * Check if active relationship exists between subordinate and manager
     */
    @Query("SELECT COUNT(rl) > 0 FROM ReportingLineEntity rl " +
           "LEFT JOIN rl.teamAssignment ta " +
           "WHERE rl.subordinate.id = :subordinateId " +
           "AND rl.manager.id = :managerId " +
           "AND rl.effectiveTo IS NULL " +
           "AND (ta IS NULL OR (ta.status = 'ACTIVE' AND ta.isDeleted = false))")
    boolean existsActiveBySubordinateAndManager(@Param("subordinateId") Long subordinateId, 
                                                 @Param("managerId") Long managerId);
    
    // ==================== BATCH OPERATIONS ====================
       @Modifying
    @Transactional
    @Query("UPDATE ReportingLineEntity rl " +
           "SET rl.effectiveTo = CURRENT_DATE, rl.updatedAt = CURRENT_TIMESTAMP " +
           "WHERE rl.teamAssignment.id = :teamAssignmentId " +
           "AND rl.effectiveTo IS NULL")
    void endAllActiveRelationshipsForTeam(@Param("teamAssignmentId") Long teamAssignmentId);
    
    //AMMA
    
   @Query("SELECT rl FROM ReportingLineEntity rl " +
    	       "WHERE rl.subordinate.id = :subordinateId " +
    	       "AND rl.isPrimary = true " +
    	       "AND (rl.effectiveTo IS NULL OR rl.effectiveTo >= CURRENT_DATE)")  // ✅ Include future end dates
    	List<ReportingLineEntity> findAllPrimaryActiveBySubordinateIdSimple(@Param("subordinateId") Long subordinateId);
    // Find the most recent primary manager for a subordinate
 // ✅ Finds ANY active manager (primary or not) - for conflict detection
    @Query("SELECT rl FROM ReportingLineEntity rl " +
           "WHERE rl.subordinate.id = :subordinateId " +
           "AND (rl.effectiveTo IS NULL OR rl.effectiveTo >= CURRENT_DATE)")
    Optional<ReportingLineEntity> findActiveManagerBySubordinateId(@Param("subordinateId") Long subordinateId);
 // Find the most recent primary manager for a subordinate
    @Query("SELECT rl FROM ReportingLineEntity rl " +
           "LEFT JOIN rl.teamAssignment ta " +
           "WHERE rl.subordinate.id = :subordinateId " +
           "AND rl.isPrimary = true " +
           "AND rl.effectiveTo IS NULL " +
           "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE) " +
           "AND (ta IS NULL OR (ta.status = 'ACTIVE' AND ta.isDeleted = false)) " +
           "ORDER BY rl.effectiveFrom DESC")
    List<ReportingLineEntity> findPrimaryActiveBySubordinateIdOrderByEffectiveFrom(@Param("subordinateId") Long subordinateId);
    
    
 // ✅ CORRECT - Return List to handle multiple results
    @Query("SELECT rl FROM ReportingLineEntity rl " +
           "WHERE rl.subordinate.id = :subordinateId " +
           "AND (rl.effectiveTo IS NULL OR rl.effectiveTo >= CURRENT_DATE)")
    List<ReportingLineEntity> findActiveManagersBySubordinateId(@Param("subordinateId") Long subordinateId);
    
    
 // Add this method - finds ANY active reporting line for a subordinate (ignores is_primary flag)
    Optional<ReportingLineEntity> findBySubordinateIdAndEffectiveToIsNull(Long subordinateId);
    
 Optional<ReportingLineEntity> findBySubordinateIdAndIsPrimaryTrueAndEffectiveToIsNull(Long subordinateId);
    
    @Query("SELECT r FROM ReportingLineEntity r WHERE r.subordinate.id IN :employeeIds AND r.isPrimary = true AND r.effectiveTo IS NULL")
    List<ReportingLineEntity> findAllBySubordinateIdInAndIsPrimaryTrueAndEffectiveToIsNull(@Param("employeeIds") List<Long> employeeIds);

    //AMMA for 360
 // Find PRIMARY/DIRECT manager only (isPrimary = true)
    @Query("SELECT r FROM ReportingLineEntity r " +
           "WHERE r.subordinate.id = :subordinateId " +
           "AND r.isPrimary = true " +
           "AND r.effectiveTo IS NULL")
    Optional<ReportingLineEntity> findPrimaryManagerBySubordinateId(@Param("subordinateId") Long subordinateId);
    
    
 // Find direct subordinates where this user is the PRIMARY manager
    @Query("SELECT r FROM ReportingLineEntity r " +
           "WHERE r.manager.id = :managerId " +
           "AND r.isPrimary = true " +
           "AND r.effectiveTo IS NULL")
    List<ReportingLineEntity> findPrimarySubordinatesByManagerId(@Param("managerId") Long managerId);
    
    
    //TDS
   @Query("SELECT r FROM ReportingLineEntity r WHERE r.subordinate.id = :subordinateId " +
           "AND (r.effectiveTo IS NULL OR r.effectiveTo >= :date)")
    List<ReportingLineEntity> findBySubordinateIdAndEffectiveToIsNullOrEffectiveToAfter(
        @Param("subordinateId") Long subordinateId, @Param("date") LocalDate date);
    
    //MT
   @Query("SELECT r.subordinate.id FROM ReportingLineEntity r " +
           "WHERE r.manager.id = :managerId AND r.isPrimary = true")
    Set<Long> findSubordinateIdsByManagerId(@Param("managerId") Long managerId);
   //MT
   @Query("SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END FROM ReportingLineEntity r " +
           "WHERE r.manager.id = :managerId AND r.subordinate.id = :subordinateId AND r.isPrimary = true")
    boolean existsByManagerIdAndSubordinateId(@Param("managerId") Long managerId, 
                                               @Param("subordinateId") Long subordinateId);


  
    
    
    @Query("SELECT r FROM ReportingLineEntity r WHERE r.subordinate.id = :subordinateId " +
           "AND r.teamAssignment.id = :teamAssignmentId")
    Optional<ReportingLineEntity> findBySubordinateIdAndTeamAssignmentId(
        @Param("subordinateId") Long subordinateId, @Param("teamAssignmentId") Long teamAssignmentId);
    
    @Modifying
    @Transactional
    @Query("UPDATE ReportingLineEntity rl " +
           "SET rl.effectiveTo = CURRENT_DATE, rl.updatedAt = CURRENT_TIMESTAMP " +
           "WHERE rl.subordinate.id = :subordinateId " +
           "AND rl.effectiveTo IS NULL")
    void endAllActiveRelationshipsForSubordinate(@Param("subordinateId") Long subordinateId);

    // ✅ Update manager for all team members
    @Modifying
    @Transactional
    @Query("UPDATE ReportingLineEntity r " +
           "SET r.manager.id = :managerId, r.updatedAt = CURRENT_TIMESTAMP " +
           "WHERE r.teamAssignment.id = :teamAssignmentId " +
           "AND (r.effectiveTo IS NULL OR r.effectiveTo >= CURRENT_DATE)")
    int updateManagerForTeam(@Param("teamAssignmentId") Long teamAssignmentId, 
                             @Param("managerId") Long managerId);

    // ✅ Deactivate all reporting lines for a team
    @Modifying
    @Transactional
    @Query("UPDATE ReportingLineEntity r " +
           "SET r.effectiveTo = :endDate, r.updatedAt = CURRENT_TIMESTAMP " +
           "WHERE r.teamAssignment.id = :teamAssignmentId " +
           "AND (r.effectiveTo IS NULL OR r.effectiveTo > :endDate)")
    int deactivateByTeamAssignment(@Param("teamAssignmentId") Long teamAssignmentId, 
                                    @Param("endDate") LocalDate endDate);
    
    // ✅ Delete all reporting lines for a team (hard delete)
    @Modifying
    @Transactional
    @Query("DELETE FROM ReportingLineEntity r WHERE r.teamAssignment.id = :teamAssignmentId")
    void deleteByTeamAssignmentId(@Param("teamAssignmentId") Long teamAssignmentId);
    
    // ✅ Check if employee is in team (active)
    @Query("SELECT COUNT(r) > 0 FROM ReportingLineEntity r WHERE r.subordinate.id = :subordinateId " +
           "AND r.teamAssignment.id = :teamAssignmentId " +
           "AND (r.effectiveTo IS NULL OR r.effectiveTo >= CURRENT_DATE)")
    boolean isEmployeeActiveInTeam(@Param("subordinateId") Long subordinateId, 
                                    @Param("teamAssignmentId") Long teamAssignmentId);
    
    //AMMA
 // In ReportingLineRepository.java
    @Query("SELECT COUNT(rl) FROM ReportingLineEntity rl WHERE rl.teamAssignment.id = :teamId AND (rl.effectiveTo IS NULL OR rl.effectiveTo >= CURRENT_DATE)")
    int countActiveByTeamAssignmentId(@Param("teamId") Long teamId);
    
    //KKM
    @Query("SELECT COUNT(rl) > 0 FROM ReportingLineEntity rl " +
            "WHERE rl.manager.id = :managerId AND rl.subordinate.id = :subordinateId " +
            "AND (rl.effectiveTo IS NULL OR rl.effectiveTo >= CURRENT_DATE)")
     boolean existsByManagerAndSubordinate(@Param("managerId") Long managerId, 
                                           @Param("subordinateId") Long subordinateId);
     //KKM
    @Query("SELECT rl.subordinate FROM ReportingLineEntity rl " +
           "WHERE rl.manager.id = :managerId " +
           "AND rl.effectiveTo IS NULL " +
           "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE)")
    List<UserEntity> findTeamMembersByManagerId(@Param("managerId") Long managerId);
    
    //THH
//    @Query("SELECT DISTINCT rl.subordinate FROM ReportingLineEntity rl " +
//            "LEFT JOIN rl.teamAssignment ta " +
//            "WHERE rl.manager.id = :managerId " +
//            "AND rl.effectiveTo IS NULL " +
//            "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE) " +
//            "AND (ta IS NULL OR (ta.status = 'ACTIVE' AND ta.isDeleted = false))")
//     List<UserEntity> findSubordinatesByManagerId(@Param("managerId") Long managerId);
    @Query("SELECT DISTINCT rl.subordinate FROM ReportingLineEntity rl " +
    	       "LEFT JOIN rl.teamAssignment ta " +
    	       "WHERE rl.manager.id = :managerId " +
    	       "AND rl.isPrimary = true " +  // ✅ ADD THIS - only direct/primary reports
    	       "AND rl.effectiveTo IS NULL " +
    	       "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE) " +
    	       "AND (ta IS NULL OR (ta.status = 'ACTIVE' AND ta.isDeleted = false))")
    	List<UserEntity> findSubordinatesByManagerId(@Param("managerId") Long managerId);
    
    //THH
    @Query("SELECT COUNT(rl) > 0 FROM ReportingLineEntity rl " +
            "LEFT JOIN rl.teamAssignment ta " +
            "WHERE rl.subordinate.id = :subordinateId " +
            "AND rl.manager.id = :managerId " +
            "AND rl.effectiveTo IS NULL " +
            "AND rl.isPrimary = true " +
            "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE) " +
            "AND (ta IS NULL OR (ta.status = 'ACTIVE' AND ta.isDeleted = false))")
     boolean isManagerOf(@Param("managerId") Long managerId, @Param("subordinateId") Long subordinateId);
     //THH
//    @Query("SELECT DISTINCT rl.subordinate.id FROM ReportingLineEntity rl " +
//            "LEFT JOIN rl.teamAssignment ta " +
//            "WHERE rl.manager.id = :managerId " +
//            "AND rl.effectiveTo IS NULL " +
//            "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE) " +
//            "AND (ta IS NULL OR (ta.status = 'ACTIVE' AND ta.isDeleted = false))")
//     List<Long> findSubordinateIdsByManagerId(@Param("managerId") Long managerId);
    
    
// ==================== REPORTING METHODS ====================
    
    @Query("SELECT rl.manager FROM ReportingLineEntity rl " +
           "LEFT JOIN rl.teamAssignment ta " +
           "WHERE rl.subordinate.id = :employeeId " +
           "AND rl.isPrimary = true " +
           "AND rl.effectiveTo IS NULL " +
           "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE) " +
           "AND (ta IS NULL OR ta.status = 'ACTIVE')")
    Optional<UserEntity> findActiveManagerByEmployeeId(@Param("employeeId") Long employeeId);
    
    @Query("SELECT rl.manager.staffName FROM ReportingLineEntity rl " +
           "LEFT JOIN rl.teamAssignment ta " +
           "WHERE rl.subordinate.id = :employeeId " +
           "AND rl.isPrimary = true " +
           "AND rl.effectiveTo IS NULL " +
           "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE) " +
           "AND (ta IS NULL OR ta.status = 'ACTIVE')")
    Optional<String> findActiveManagerNameByEmployeeId(@Param("employeeId") Long employeeId);
    
    @Query("SELECT rl.manager.id FROM ReportingLineEntity rl " +
           "LEFT JOIN rl.teamAssignment ta " +
           "WHERE rl.subordinate.id = :employeeId " +
           "AND rl.isPrimary = true " +
           "AND rl.effectiveTo IS NULL " +
           "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE) " +
           "AND (ta IS NULL OR ta.status = 'ACTIVE')")
    Optional<Long> findActiveManagerIdByEmployeeId(@Param("employeeId") Long employeeId);
    
    @Query("SELECT rl.subordinate FROM ReportingLineEntity rl " +
           "LEFT JOIN rl.teamAssignment ta " +
           "WHERE rl.manager.id = :managerId " +
           "AND rl.isPrimary = true " +
           "AND rl.effectiveTo IS NULL " +
           "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE) " +
           "AND (ta IS NULL OR ta.status = 'ACTIVE') " +
           "ORDER BY rl.subordinate.staffName ASC")
    List<UserEntity> findActiveSubordinatesByManagerId(@Param("managerId") Long managerId);
    
    @Query("SELECT CASE WHEN COUNT(rl) > 0 THEN true ELSE false END FROM ReportingLineEntity rl " +
           "LEFT JOIN rl.teamAssignment ta " +
           "WHERE rl.subordinate.id = :employeeId " +
           "AND rl.isPrimary = true " +
           "AND rl.effectiveTo IS NULL " +
           "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE) " +
           "AND (ta IS NULL OR ta.status = 'ACTIVE')")
    boolean hasActiveManager(@Param("employeeId") Long employeeId);
    
    @Query("SELECT DISTINCT rl.subordinate FROM ReportingLineEntity rl " +
           "LEFT JOIN rl.teamAssignment ta " +
           "WHERE rl.manager.id = :managerId " +
           "AND rl.effectiveTo IS NULL " +
           "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE) " +
           "AND (ta IS NULL OR ta.status = 'ACTIVE') " +
           "ORDER BY rl.subordinate.staffName ASC")
    List<UserEntity> findAllActiveReportingToManager(@Param("managerId") Long managerId);
    
    @Query("SELECT COUNT(DISTINCT rl.subordinate) FROM ReportingLineEntity rl " +
           "LEFT JOIN rl.teamAssignment ta " +
           "WHERE rl.manager.id = :managerId " +
           "AND rl.isPrimary = true " +
           "AND rl.effectiveTo IS NULL " +
           "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE) " +
           "AND (ta IS NULL OR ta.status = 'ACTIVE')")
    long countActiveSubordinatesByManagerId(@Param("managerId") Long managerId);
    
    @Query("SELECT rl.manager, ta FROM ReportingLineEntity rl " +
           "LEFT JOIN rl.teamAssignment ta " +
           "WHERE rl.subordinate.id = :employeeId " +
           "AND rl.isPrimary = true " +
           "AND rl.effectiveTo IS NULL " +
           "AND (rl.effectiveFrom IS NULL OR rl.effectiveFrom <= CURRENT_DATE) " +
           "AND (ta IS NULL OR ta.status = 'ACTIVE')")
    Optional<Object[]> findActiveManagerWithTeam(@Param("employeeId") Long employeeId);

}