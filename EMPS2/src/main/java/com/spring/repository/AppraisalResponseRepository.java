package com.spring.repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.AppraisalResponseEntity;
import com.spring.model.SelfAssessmentResponseEntity;

@Repository
public interface AppraisalResponseRepository extends JpaRepository<AppraisalResponseEntity, Long> {

	// KKPT
	Optional<AppraisalResponseEntity> findTopByEmployeeIdAndStatusOrderBySubmittedAtDesc(
			@Param("employeeId") Long employeeId, @Param("status") String status);

	// AppraisalResponseRepository.java - Add this method
	List<AppraisalResponseEntity> findByEmployeeIdOrderByCreatedAtDesc(Long employeeId);

	Optional<AppraisalResponseEntity> findByAssignmentIdAndEmployeeId(Long assignmentId, Long employeeId);

	List<AppraisalResponseEntity> findByEmployeeId(Long employeeId);

	List<AppraisalResponseEntity> findByAppraisalCycleId(Long cycleId);

	List<AppraisalResponseEntity> findByAssignmentId(Long assignmentId);

	@Query("SELECT r FROM AppraisalResponseEntity r WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId")
	Optional<AppraisalResponseEntity> findByEmployeeIdAndCycleId(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);

	Optional<SelfAssessmentResponseEntity> findByEmployeeIdAndAppraisalCycleId(Long employeeId, Long cycleId);

	// ✅ Add this method - Get responses by multiple employee IDs
	@Query("SELECT ar FROM AppraisalResponseEntity ar WHERE ar.employee.id IN :employeeIds")
	List<AppraisalResponseEntity> findByEmployeeIds(@Param("employeeIds") List<Long> employeeIds);

	// ✅ Add this method - Get responses by multiple employee IDs and cycle ID
	@Query("SELECT ar FROM AppraisalResponseEntity ar WHERE ar.employee.id IN :employeeIds AND ar.appraisalCycle.id = :cycleId")
	List<AppraisalResponseEntity> findByEmployeeIdsAndCycleId(@Param("employeeIds") List<Long> employeeIds,
			@Param("cycleId") Long cycleId);
//mt

	List<AppraisalResponseEntity> findByEmployeeIdAndStatus(Long employeeId, String status);

	// ==================== REPORTING METHODS by THH====================
	@Query("SELECT DISTINCT kr.employee.id FROM KpiResultEntity kr WHERE kr.appraisalCycle.id = :cycleId AND kr.employee.id IS NOT NULL")
	List<Long> findEmployeeIdsByCycleId(@Param("cycleId") Long cycleId);

	@Query("SELECT DISTINCT ar.employee.id FROM AppraisalResponseEntity ar WHERE ar.createdAt BETWEEN :startDate AND :endDate")
	List<Long> findEmployeeIdsByDateRange(@Param("startDate") LocalDateTime startDate,
			@Param("endDate") LocalDateTime endDate);

	@Query("SELECT a FROM AppraisalResponseEntity a " + "LEFT JOIN FETCH a.assignment "
			+ "LEFT JOIN FETCH a.assignment.template "
			+ "WHERE a.employee.id = :employeeId AND a.appraisalCycle.id = :cycleId")
	Optional<AppraisalResponseEntity> findByEmployeeIdAndCycleIdForReport(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);

	/**
	 * Get total appraisal score by employee and cycle
	 */
	@Query("SELECT a.scorePercentage FROM AppraisalResponseEntity a "
			+ "WHERE a.employee.id = :employeeId AND a.appraisalCycle.id = :cycleId")
	Optional<BigDecimal> findScorePercentageByEmployeeIdAndCycleId(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);

	@Query("SELECT ar.scorePercentage FROM AppraisalResponseEntity ar " + "WHERE ar.employee.id = :employeeId "
			+ "AND ar.submittedAt BETWEEN :startDate AND :endDate")
	Optional<BigDecimal> findAppraisalScoreByEmployeeAndDateRange(@Param("employeeId") Long employeeId,
			@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

	@Query("SELECT ar.scorePercentage FROM AppraisalResponseEntity ar "
			+ "WHERE ar.employee.id = :employeeId AND ar.appraisalCycle.id = :cycleId")
	Optional<BigDecimal> findAppraisalScoreByEmployeeAndCycle(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);

	/**
	 * Get average appraisal score for date range
	 */
	@Query("SELECT AVG(ar.scorePercentage) FROM AppraisalResponseEntity ar " + "WHERE ar.employee.id = :employeeId "
			+ "AND ar.createdAt BETWEEN :startDate AND :endDate")
	Optional<BigDecimal> findAverageAppraisalScoreByEmployeeAndDateRange(@Param("employeeId") Long employeeId,
			@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

	/**
	 * Get average appraisal score across all cycles
	 */
	@Query("SELECT AVG(ar.scorePercentage) FROM AppraisalResponseEntity ar "
			+ "WHERE ar.employee.id = :employeeId AND ar.scorePercentage IS NOT NULL")
	Optional<BigDecimal> findAverageAppraisalScoreByEmployee(@Param("employeeId") Long employeeId);

	/**
	 * Get all appraisal responses for an employee within a specific cycle (For
	 * cases where multiple managers can comment in the same cycle)
	 */
	@Query("SELECT ar FROM AppraisalResponseEntity ar " + "LEFT JOIN FETCH ar.manager "
			+ "LEFT JOIN FETCH ar.appraisalCycle "
			+ "WHERE ar.employee.id = :employeeId AND ar.appraisalCycle.id = :cycleId")
	List<AppraisalResponseEntity> findAllByEmployeeIdAndCycleId(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);

	/**
	 * Get all appraisal responses for an employee (all cycles)
	 */
	@Query("SELECT ar FROM AppraisalResponseEntity ar WHERE ar.employee.id = :employeeId")
	List<AppraisalResponseEntity> findAllByEmployeeId(@Param("employeeId") Long employeeId);
	
///=====================Reporting by MT ============================================
	// Minthant department comparison

	// Get all locked appraisal responses for a cycle with employee department
	@Query("SELECT ar FROM AppraisalResponseEntity ar " + "LEFT JOIN FETCH ar.employee e "
			+ "LEFT JOIN FETCH e.department " + "WHERE ar.appraisalCycle.id = :cycleId " + "AND ar.status = 'LOCKED'")
	List<AppraisalResponseEntity> findAllLockedByCycleIdWithEmployee(@Param("cycleId") Long cycleId);

	// ✅ FIXED: Use correct field name 'scorePercentage'
	@Query("SELECT ar.employee.department.id, AVG(ar.scorePercentage) " + "FROM AppraisalResponseEntity ar "
			+ "WHERE ar.appraisalCycle.id = :cycleId " + "AND ar.status = 'LOCKED' "
			+ "AND ar.employee.department IS NOT NULL " + "GROUP BY ar.employee.department.id")
	List<Object[]> findAverageAppraisalScoreByDepartmentForCycle(@Param("cycleId") Long cycleId);

	// ✅ FIXED: Count appraisals by department
	@Query("SELECT ar.employee.department.id, COUNT(DISTINCT ar.id) " + "FROM AppraisalResponseEntity ar "
			+ "WHERE ar.appraisalCycle.id = :cycleId " + "AND ar.status = 'LOCKED' "
			+ "AND ar.employee.department IS NOT NULL " + "GROUP BY ar.employee.department.id")
	List<Object[]> countAppraisalsByDepartmentForCycle(@Param("cycleId") Long cycleId);

	// Alternative: Native query (safer)
	@Query(value = "SELECT u.department_id, AVG(ar.score_percentage) " + "FROM appraisal_response ar "
			+ "INNER JOIN users u ON u.id = ar.employee_id " + "WHERE ar.appraisal_cycle_id = :cycleId "
			+ "AND ar.status = 'LOCKED' " + "AND u.department_id IS NOT NULL "
			+ "GROUP BY u.department_id", nativeQuery = true)
	List<Object[]> findAverageAppraisalScoreByDepartmentForCycleNative(@Param("cycleId") Long cycleId);
	
	
	//AMMA
	// AppraisalResponseRepository.java
	@Query("SELECT ar.scorePercentage FROM AppraisalResponseEntity ar " +
	       "WHERE ar.employee.id = :employeeId AND ar.appraisalCycle.id = :cycleId " +
	       "AND ar.scorePercentage IS NOT NULL")
	List<BigDecimal> findAppraisalScoresByEmployeeAndCycle(@Param("employeeId") Long employeeId, 
	                                                        @Param("cycleId") Long cycleId);

	
}
