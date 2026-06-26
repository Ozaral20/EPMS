

package com.spring.repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.AppraisalResponseEntity;
import com.spring.model.KpiResultEntity;

import jakarta.transaction.Transactional;

@Repository
public interface KpiResultRepository extends JpaRepository<KpiResultEntity, Long> {

	// EPMS-4.05: Get result by employee and appraisal cycle
	@Query("SELECT r FROM KpiResultEntity r WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId")
	Optional<KpiResultEntity> findByEmployeeIdAndCycleId(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);

	// ✅ NEW: Get result by employee, cycle, AND template (for multiple templates
	// per cycle)
	@Query("SELECT r FROM KpiResultEntity r WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId AND r.template.id = :templateId")
	Optional<KpiResultEntity> findByEmployeeIdAndCycleIdAndTemplateId(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId, @Param("templateId") Long templateId);

	@Query("SELECT kr FROM KpiResultEntity kr WHERE kr.appraisalCycle.id = :cycleId")
	List<KpiResultEntity> findAllByAppraisalCycleId(@Param("cycleId") Long cycleId);

	// ✅ NEW: Get all results for an employee in a cycle (multiple templates)
	@Query("SELECT r FROM KpiResultEntity r WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId")
	List<KpiResultEntity> findAllByEmployeeIdAndCycleId(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);

	// EPMS-4.10: Get all results for employee (history)
	@Query("SELECT r FROM KpiResultEntity r WHERE r.employee.id = :employeeId ORDER BY r.appraisalCycle.endDate DESC")
	List<KpiResultEntity> findAllByEmployeeId(@Param("employeeId") Long employeeId);

	// EPMS-4.13: Get average scores by department for a cycle
	@Query("SELECT u.department.id, AVG(r.totalScore) FROM KpiResultEntity r "
			+ "JOIN r.employee u WHERE r.appraisalCycle.id = :cycleId AND u.department.id IS NOT NULL "
			+ "GROUP BY u.department.id")
	List<Object[]> findAverageScoreByDepartment(@Param("cycleId") Long cycleId);

	// Add this method to KpiResultRepository.java
	@Modifying
	@Transactional
	@Query("UPDATE KpiResultEntity r SET r.updatedAt = :updatedAt WHERE r.id = :id")
	void updateUpdatedAt(@Param("id") Long id, @Param("updatedAt") LocalDateTime updatedAt);

	// EPMS-4.05: Update total score
	@Modifying
	@Transactional
	@Query("UPDATE KpiResultEntity r SET r.totalScore = :totalScore WHERE r.id = :id")
	void updateTotalScore(@Param("id") Long id, @Param("totalScore") BigDecimal totalScore);

	// EPMS-4.10: Get result with details (fetch join)
	@Query("SELECT DISTINCT r FROM KpiResultEntity r LEFT JOIN FETCH r.resultDetails WHERE r.id = :id")
	Optional<KpiResultEntity> findByIdWithDetails(@Param("id") Long id);

	// ✅ Get result with employee and cycle (fetch join)
	@Query("SELECT DISTINCT r FROM KpiResultEntity r " + "LEFT JOIN FETCH r.employee e " + "LEFT JOIN FETCH e.position "
			+ "LEFT JOIN FETCH e.department " + "WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId")
	Optional<KpiResultEntity> findByEmployeeIdAndCycleIdWithDetails(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);

	// ✅ NEW: Get result with employee, cycle, and template details
	@Query("SELECT DISTINCT r FROM KpiResultEntity r " + "LEFT JOIN FETCH r.resultDetails rd "
			+ "LEFT JOIN FETCH rd.templateDetail " + "LEFT JOIN FETCH r.template t "
			+ "WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId AND r.template.id = :templateId")
	Optional<KpiResultEntity> findByEmployeeIdAndCycleIdAndTemplateIdWithDetails(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId, @Param("templateId") Long templateId);

	// ✅ Get all results for a manager's team using ReportingLineEntity
	@Query("SELECT r FROM KpiResultEntity r "
			+ "WHERE r.employee.id IN (SELECT rl.subordinate.id FROM ReportingLineEntity rl WHERE rl.manager.id = :managerId AND rl.isPrimary = true) "
			+ "AND r.appraisalCycle.id = :cycleId")
	List<KpiResultEntity> findAllByManagerIdAndCycleId(@Param("managerId") Long managerId,
			@Param("cycleId") Long cycleId);

	// ✅ Check if result exists
	@Query("SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END FROM KpiResultEntity r "
			+ "WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId")
	boolean existsByEmployeeIdAndCycleId(@Param("employeeId") Long employeeId, @Param("cycleId") Long cycleId);

	// ✅ NEW: Check if result exists by employee, cycle, and template
	@Query("SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END FROM KpiResultEntity r "
			+ "WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId AND r.template.id = :templateId")
	boolean existsByEmployeeIdAndCycleIdAndTemplateId(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId, @Param("templateId") Long templateId);

	// ✅ Check if result exists for assignment (used in edit flow)
	@Query("SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END FROM KpiResultEntity r WHERE r.assignment.id = :assignmentId")
	boolean existsByAssignmentId(@Param("assignmentId") Long assignmentId);

	// KpiResultRepository.java
	@Query("SELECT r FROM KpiResultEntity r WHERE r.assignment.id = :assignmentId")
	List<KpiResultEntity> findByAssignmentId(@Param("assignmentId") Long assignmentId);

	// AMMA
	// Find by employee, cycle, and assignment
	@Query("SELECT r FROM KpiResultEntity r WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId AND r.assignment.id = :assignmentId")
	Optional<KpiResultEntity> findByEmployeeIdAndCycleIdAndAssignmentId(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId, @Param("assignmentId") Long assignmentId);

	// Find all results for employee in cycle (ordered by measurement number)
	@Query("SELECT r FROM KpiResultEntity r WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId ORDER BY r.measurementNumber ASC")
	List<KpiResultEntity> findAllByEmployeeIdAndCycleIdOrderByMeasurementNumber(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);

	// Find unlocked result for employee in cycle
	@Query("SELECT r FROM KpiResultEntity r WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId AND r.isLocked = false")
	Optional<KpiResultEntity> findByEmployeeIdAndCycleIdAndIsLockedFalse(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);

	// Find locked results (history)
	@Query("SELECT r FROM KpiResultEntity r WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId AND r.isLocked = true ORDER BY r.measurementNumber ASC")
	List<KpiResultEntity> findLockedResultsByEmployeeIdAndCycleId(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);

	// Get max measurement number
	@Query("SELECT MAX(r.measurementNumber) FROM KpiResultEntity r WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId")
	Integer getMaxMeasurementNumber(@Param("employeeId") Long employeeId, @Param("cycleId") Long cycleId);

	// Count measurements
	@Query("SELECT COUNT(r) FROM KpiResultEntity r WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId")
	int countByEmployeeIdAndCycleId(@Param("employeeId") Long employeeId, @Param("cycleId") Long cycleId);

	// KpiResultRepository.java

	/**
	 * Find unlocked result for employee in cycle (current in-progress measurement)
	 */
	@Query("SELECT r FROM KpiResultEntity r " + "LEFT JOIN FETCH r.assignment a " + "LEFT JOIN FETCH a.template t "
			+ "WHERE r.employee.id = :employeeId " + "AND r.appraisalCycle.id = :cycleId " + "AND r.isLocked = false")
	Optional<KpiResultEntity> findUnlockedByEmployeeIdAndCycleId(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);

	/**
	 * Find locked results for employee in cycle (historical measurements)
	 */
	@Query("SELECT r FROM KpiResultEntity r " + "LEFT JOIN FETCH r.assignment a " + "LEFT JOIN FETCH a.template t "
			+ "WHERE r.employee.id = :employeeId " + "AND r.appraisalCycle.id = :cycleId " + "AND r.isLocked = true "
			+ "ORDER BY r.measurementNumber ASC")
	List<KpiResultEntity> findLockedByEmployeeIdAndCycleId(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);

	// AMMA
	// ✅ Get all assignment IDs that have results (for batch checking)
	@Query("SELECT DISTINCT r.assignment.id FROM KpiResultEntity r WHERE r.assignment.id IS NOT NULL")
	List<Long> findAllAssignmentIdsWithResults();
	//AMMA
	// ✅ Check by employee and custom details (for POSITION/DEPARTMENT view)
	@Query("SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END " + "FROM KpiResultEntity r "
			+ "JOIN KpiResultDetailEntity rd ON rd.result.id = r.id " + "WHERE r.employee.id = :employeeId "
			+ "AND rd.customDetail.id IN :customDetailIds")
	boolean existsByEmployeeIdAndCustomDetailIds(@Param("employeeId") Long employeeId,
			@Param("customDetailIds") List<Long> customDetailIds);
	//AMMA
	// ✅ Check by multiple employees and custom details
	@Query("SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END " + "FROM KpiResultEntity r "
			+ "JOIN KpiResultDetailEntity rd ON rd.result.id = r.id " + "WHERE r.employee.id IN :employeeIds "
			+ "AND rd.customDetail.id IN :customDetailIds")
	boolean existsByEmployeeIdsAndCustomDetailIds(@Param("employeeIds") List<Long> employeeIds,
			@Param("customDetailIds") List<Long> customDetailIds);
	//AMMA
	@Query("SELECT DISTINCT r.assignment.id FROM KpiResultEntity r WHERE r.assignment.id IN :assignmentIds")
	List<Long> findDistinctAssignmentIdsByAssignmentIds(@Param("assignmentIds") List<Long> assignmentIds);
	
//	 Optional<KpiResultEntity> findByDepartmentAndAppraisalCycle(DepartmentEntity department, AppraisalCycleEntity cycle);
//	    
    @Query("SELECT r FROM KpiResultEntity r WHERE r.department.id = :departmentId AND r.appraisalCycle.id = :cycleId")
    Optional<KpiResultEntity> findByDepartmentIdAndCycleId(
        @Param("departmentId") Long departmentId, 
        @Param("cycleId") Long cycleId
    );   
    Optional<KpiResultEntity> findByEmployeeIdAndAppraisalCycleIdAndTemplateId(
            Long employeeId, Long cycleId, Long templateId);
    Optional<KpiResultEntity> findByDepartmentIdAndAppraisalCycleId(Long departmentId, Long cycleId);        

    
    
    
    
//    @Query("SELECT DISTINCT r FROM KpiResultEntity r " +
//           "LEFT JOIN FETCH r.template t " +
//           "LEFT JOIN FETCH r.assignment a " +
//           "LEFT JOIN FETCH r.employee e " +
//           "LEFT JOIN FETCH e.department " +
//           "LEFT JOIN FETCH e.position " +
//           "LEFT JOIN FETCH r.resultDetails rd " +
//           "LEFT JOIN FETCH rd.templateDetail td " +
//           "LEFT JOIN FETCH td.category " +
//           "LEFT JOIN FETCH td.unit " +
//           "WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId " +
//           "ORDER BY r.measurementNumber ASC")
//    List<KpiResultEntity> findAllByEmployeeIdAndCycleIdWithFullDetails(
//        @Param("employeeId") Long employeeId, 
//        @Param("cycleId") Long cycleId);
    @Query("SELECT DISTINCT r FROM KpiResultEntity r " +
    	       "LEFT JOIN FETCH r.template t " +
    	       "LEFT JOIN FETCH r.assignment a " +
    	       "LEFT JOIN FETCH r.employee e " +
    	       "LEFT JOIN FETCH e.department " +
    	       "LEFT JOIN FETCH e.position " +
    	       "LEFT JOIN FETCH r.resultDetails rd " +
    	       "LEFT JOIN FETCH rd.templateDetail td " +
    	       "LEFT JOIN FETCH td.category " +
    	       "LEFT JOIN FETCH td.unit " +
    	       "WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId " +
    	       "ORDER BY r.measurementNumber ASC")
    	List<KpiResultEntity> findAllByEmployeeIdAndCycleIdWithFullDetails(
    	    @Param("employeeId") Long employeeId, 
    	    @Param("cycleId") Long cycleId);
    
 // ==================== REPORTING METHODS by THH====================

	   /**
	    * Get KPI Result with details including custom detail and template detail
	    */
	   @Query("SELECT DISTINCT r FROM KpiResultEntity r " +
	          "LEFT JOIN FETCH r.resultDetails rd " +
	          "LEFT JOIN FETCH rd.customDetail cd " +
	          "LEFT JOIN FETCH rd.templateDetail td " +
	          "WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId")
	   Optional<KpiResultEntity> findByEmployeeIdAndCycleIdWithFullDetails(
	       @Param("employeeId") Long employeeId, 
	       @Param("cycleId") Long cycleId);

	   /**
	    * Get KPI Result by employee and cycle - simplified for report
	    */
	   @Query("SELECT r FROM KpiResultEntity r " +
	          "WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId")
	   Optional<KpiResultEntity> findByEmployeeIdAndCycleIdForReport(
	       @Param("employeeId") Long employeeId, 
	       @Param("cycleId") Long cycleId);

	   /**
	    * Get total KPI score for employee in specific cycle
	    */
	   @Query("SELECT r.totalScore FROM KpiResultEntity r " +
	          "WHERE r.employee.id = :employeeId AND r.appraisalCycle.id = :cycleId")
	   Optional<BigDecimal> findTotalScoreByEmployeeIdAndCycleId(
	       @Param("employeeId") Long employeeId, 
	       @Param("cycleId") Long cycleId);
	   
	   
	
	   
	   
	   @Query("SELECT kr.totalScore FROM KpiResultEntity kr " +
		       "WHERE kr.employee.id = :employeeId " +
		       "AND kr.createdAt BETWEEN :startDate AND :endDate")
		Optional<BigDecimal> findKpiScoreByEmployeeAndDateRange(
		    @Param("employeeId") Long employeeId,
		    @Param("startDate") LocalDateTime startDate,
		    @Param("endDate") LocalDateTime endDate);
	   
	// In KpiResultRepository.java

	   /**
	    * Get KPI score for specific cycle
	    */
	   
	   
	   
	   @Query("SELECT AVG(kr.totalScore) FROM KpiResultEntity kr " +
	          "WHERE kr.employee.id = :employeeId " +
	          "AND kr.createdAt BETWEEN :startDate AND :endDate")
	   Optional<BigDecimal> findAverageKpiScoreByEmployeeAndDateRange(@Param("employeeId") Long employeeId, 
	                                                                   @Param("startDate") LocalDateTime startDate, 
	                                                                   @Param("endDate") LocalDateTime endDate);
	   @Query("SELECT kr FROM KpiResultEntity kr " +
		       "WHERE kr.employee.id = :employeeId " +
		       "AND kr.createdAt BETWEEN :startDate AND :endDate")
		List<KpiResultEntity> findAllByEmployeeIdAndDateRange(@Param("employeeId") Long employeeId,
		                                                       @Param("startDate") LocalDateTime startDate,
		                                                       @Param("endDate") LocalDateTime endDate);
	   /**
	    * Get average KPI score across all cycles
	    */
	   @Query("SELECT AVG(kr.totalScore) FROM KpiResultEntity kr " +
	          "WHERE kr.employee.id = :employeeId AND kr.totalScore IS NOT NULL")
	   Optional<BigDecimal> findAverageKpiScoreByEmployee(@Param("employeeId") Long employeeId);
	   @Query("SELECT DISTINCT kr.employee.id FROM KpiResultEntity kr WHERE kr.appraisalCycle.id = :cycleId")
	   List<Long> findEmployeeIdsByCycleId(@Param("cycleId") Long cycleId);

	   @Query("SELECT DISTINCT kr.employee.id FROM KpiResultEntity kr WHERE kr.createdAt BETWEEN :startDate AND :endDate")
	   List<Long> findEmployeeIdsByDateRange(@Param("startDate") LocalDateTime startDate, 
	                                          @Param("endDate") LocalDateTime endDate);
	   /**
	    * Get all KPI results for an employee (all cycles)
	    */
	   @Query("SELECT r FROM KpiResultEntity r WHERE r.employee.id = :employeeId ORDER BY r.appraisalCycle.endDate DESC")
	   List<KpiResultEntity> findAllByEmployeeIdOrderByCycleDesc(@Param("employeeId") Long employeeId);
	   

	    
	
////=======================MT REPORT=====================================
	 	   
	 	// Minthant department comparison
			

			// Get all locked appraisal responses for a cycle with employee department
			@Query("SELECT ar FROM AppraisalResponseEntity ar " +
			       "LEFT JOIN FETCH ar.employee e " +
			       "LEFT JOIN FETCH e.department " +
			       "WHERE ar.appraisalCycle.id = :cycleId " +
			       "AND ar.status = 'LOCKED'")
			List<AppraisalResponseEntity> findAllLockedByCycleIdWithEmployee(@Param("cycleId") Long cycleId);
			
			// ✅ FIXED: Use correct field name 'scorePercentage'
		    @Query("SELECT ar.employee.department.id, AVG(ar.scorePercentage) " +
		           "FROM AppraisalResponseEntity ar " +
		           "WHERE ar.appraisalCycle.id = :cycleId " +
		           "AND ar.status = 'LOCKED' " +
		           "AND ar.employee.department IS NOT NULL " +
		           "GROUP BY ar.employee.department.id")
		    List<Object[]> findAverageAppraisalScoreByDepartmentForCycle(@Param("cycleId") Long cycleId);

		    // ✅ FIXED: Count appraisals by department
		    @Query("SELECT ar.employee.department.id, COUNT(DISTINCT ar.id) " +
		           "FROM AppraisalResponseEntity ar " +
		           "WHERE ar.appraisalCycle.id = :cycleId " +
		           "AND ar.status = 'LOCKED' " +
		           "AND ar.employee.department IS NOT NULL " +
		           "GROUP BY ar.employee.department.id")
		    List<Object[]> countAppraisalsByDepartmentForCycle(@Param("cycleId") Long cycleId);
		    
		    // Alternative: Native query (safer)
		    @Query(value = "SELECT u.department_id, AVG(ar.score_percentage) " +
		           "FROM appraisal_response ar " +
		           "INNER JOIN users u ON u.id = ar.employee_id " +
		           "WHERE ar.appraisal_cycle_id = :cycleId " +
		           "AND ar.status = 'LOCKED' " +
		           "AND u.department_id IS NOT NULL " +
		           "GROUP BY u.department_id", nativeQuery = true)
		    List<Object[]> findAverageAppraisalScoreByDepartmentForCycleNative(@Param("cycleId") Long cycleId);
		    
		    @Query("SELECT r FROM KpiResultEntity r " +
			          "LEFT JOIN FETCH r.department d " +
			          "WHERE r.appraisalCycle.id = :cycleId " +
			          "AND r.department IS NOT NULL")
			   List<KpiResultEntity> findAllByCycleIdWithDepartment(@Param("cycleId") Long cycleId);
		    
		    @Query("SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END " +
			          "FROM KpiResultEntity r " +
			          "WHERE r.department.id = :departmentId " +
			          "AND r.appraisalCycle.id = :cycleId")
			   boolean existsByDepartmentIdAndCycleId(@Param("departmentId") Long departmentId,
			                                          @Param("cycleId") Long cycleId);
		    
		    
//=====================================	AMMA ========================================
		    @Query("SELECT DISTINCT r FROM KpiResultEntity r " +
		 	         "LEFT JOIN FETCH r.resultDetails rd " +
		 	         "LEFT JOIN FETCH rd.customDetail " +
		 	         "LEFT JOIN FETCH rd.templateDetail " +
		 	         "WHERE r.department.id = :departmentId " +
		 	         "AND r.appraisalCycle.id = :cycleId " +
		 	         "ORDER BY r.assignment.id, r.measurementNumber ASC")
		 	  List<KpiResultEntity> findAllByDepartmentIdAndCycleId(
		 	      @Param("departmentId") Long departmentId, 
		 	      @Param("cycleId") Long cycleId
		 	  );
		 	  
		 	// Add this method - find by department, cycle, AND assignment today
		 	 @Query("SELECT r FROM KpiResultEntity r WHERE r.department.id = :departmentId AND r.appraisalCycle.id = :cycleId AND r.assignment.id = :assignmentId")
		 	 Optional<KpiResultEntity> findByDepartmentIdAndCycleIdAndAssignmentId(
		 	     @Param("departmentId") Long departmentId, 
		 	     @Param("cycleId") Long cycleId,
		 	     @Param("assignmentId") Long assignmentId
		 	 );
	///==============================KKPT Dashboard============================================
		 	 
		 	   Optional<KpiResultEntity> findTopByEmployeeIdOrderByCreatedAtDesc(@Param("employeeId") Long employeeId);
		 	  // KpiResultRepository.java - Add this method
		 	   List<KpiResultEntity> findByEmployeeIdOrderByCreatedAtDesc(Long employeeId);
		 	   
		 	 
		 	// Add this method to KpiResultRepository.java
		 	  @Query("SELECT kr FROM KpiResultEntity kr WHERE kr.department.id = :departmentId AND YEAR(kr.createdAt) = :year ORDER BY kr.createdAt ASC")
		 	  List<KpiResultEntity> findByDepartmentIdAndYear(@Param("departmentId") Long departmentId, @Param("year") int year);

		 	// Add this method to KpiResultRepository.java
		 	  @Query(value = "SELECT kr.department_id, AVG(kr.total_score) as avg_score, COUNT(DISTINCT kr.employee_id) as employee_count " +
		 	         "FROM kpi_result kr " +
		 	         "WHERE kr.department_id IS NOT NULL " +
		 	         "AND YEAR(kr.created_at) = :year " +
		 	         "GROUP BY kr.department_id", nativeQuery = true)
		 	  List<Object[]> findAverageScoreByDepartmentAndYear(@Param("year") int year);
		 	   
		 	   
		 	   @Query(value = "SELECT d.id as departmentId, d.name as departmentName, " +
		                "AVG(kr.total_score) as averageScore, " +
		                "COUNT(DISTINCT ka.id) as employeeCount " +
		                "FROM kpi_result kr " +
		                "JOIN kpi_assignment ka ON kr.assignment_id = ka.id " +
		                "JOIN departments d ON ka.department_id = d.id " +
		                "WHERE ka.assignment_type = 'DEPARTMENT' " +
		                "AND YEAR(kr.created_at) = :year " +
		                "AND kr.total_score IS NOT NULL " +
		                "GROUP BY d.id, d.name", nativeQuery = true)
		 List<Map<String, Object>> findDepartmentKpiByYear(@Param("year") int year);
		 	   
		 	// Add these methods to KpiResultRepository.java

		 	   @Query("SELECT FUNCTION('MONTHNAME', kr.createdAt) as month, AVG(kr.totalScore) as avgScore " +
		 	          "FROM KpiResultEntity kr " +
		 	          "WHERE kr.employee.department.id = :departmentId " +
		 	          "AND FUNCTION('YEAR', kr.createdAt) = :year " +
		 	          "AND kr.totalScore IS NOT NULL " +
		 	          "GROUP BY FUNCTION('MONTH', kr.createdAt), FUNCTION('MONTHNAME', kr.createdAt) " +
		 	          "ORDER BY FUNCTION('MONTH', kr.createdAt)")
		 	   List<Object[]> findMonthlyAverageByDepartment(@Param("departmentId") Long departmentId, @Param("year") int year);

		 	   @Query("SELECT kr.employee.staffName as name, kr.totalScore as score " +
		 	          "FROM KpiResultEntity kr " +
		 	          "WHERE kr.employee.department.id = :departmentId " +
		 	          "AND kr.totalScore IS NOT NULL " +
		 	          "ORDER BY kr.totalScore DESC")
		 	   List<Object[]> findTopPerformerByDepartment(@Param("departmentId") Long departmentId, Pageable pageable);
		 	   
		 	   
		//AMMA
		 	// ✅ CORRECT - Use 'appraisalCycle' not 'cycle'
		 	  @Query("SELECT kr.totalScore FROM KpiResultEntity kr WHERE kr.employee.id = :employeeId AND kr.appraisalCycle.id = :cycleId AND kr.totalScore IS NOT NULL ORDER BY kr.createdAt DESC")
		 	  List<BigDecimal> findKpiScoresByEmployeeAndCycleOrderByDate(@Param("employeeId") Long employeeId, @Param("cycleId") Long cycleId);

		 	  // ✅ CORRECT - For getting list of scores (no order)
		 	  @Query("SELECT kr.totalScore FROM KpiResultEntity kr WHERE kr.employee.id = :employeeId AND kr.appraisalCycle.id = :cycleId AND kr.totalScore IS NOT NULL")
		 	  List<BigDecimal> findKpiScoresByEmployeeAndCycle(@Param("employeeId") Long employeeId, @Param("cycleId") Long cycleId);

		 	  // ✅ CORRECT - For getting single score
		 	  @Query("SELECT kr.totalScore FROM KpiResultEntity kr WHERE kr.employee.id = :employeeId AND kr.appraisalCycle.id = :cycleId")
		 	  Optional<BigDecimal> findKpiScoreByEmployeeAndCycle(@Param("employeeId") Long employeeId, @Param("cycleId") Long cycleId);

		 	
		 	   
				 // ==================== New KPI REPORT METHODS THH ====================

				    /**
				     * Get all KPI results for a cycle with employee, position, department
				     * For KPI Report table
				     */
				  
				    /**
				     * Get KPI results for multiple employees (for HR multi-select)
				     */
				    @Query("SELECT DISTINCT kr FROM KpiResultEntity kr " +
				           "LEFT JOIN FETCH kr.employee e " +
				           "LEFT JOIN FETCH e.position p " +
				           "LEFT JOIN FETCH e.department d " +
				           "WHERE kr.appraisalCycle.id = :cycleId " +
				           "AND kr.employee.id IN :employeeIds")
				    List<KpiResultEntity> findAllByCycleIdAndEmployeeIds(
				        @Param("cycleId") Long cycleId,
				        @Param("employeeIds") List<Long> employeeIds);

				    /**
				     * Get KPI results for multiple positions (for HR position comparison)
				     */
				    @Query("SELECT DISTINCT kr FROM KpiResultEntity kr " +
				           "LEFT JOIN FETCH kr.employee e " +
				           "LEFT JOIN FETCH e.position p " +
				           "WHERE kr.appraisalCycle.id = :cycleId " +
				           "AND p.id IN :positionIds")
				    List<KpiResultEntity> findAllByCycleIdAndPositionIds(
				        @Param("cycleId") Long cycleId,
				        @Param("positionIds") List<Long> positionIds);

				    /**
				     * Get KPI results for multiple departments (for HR department comparison)
				     */
				    @Query("SELECT DISTINCT kr FROM KpiResultEntity kr " +
				           "LEFT JOIN FETCH kr.employee e " +
				           "LEFT JOIN FETCH e.department d " +
				           "WHERE kr.appraisalCycle.id = :cycleId " +
				           "AND d.id IN :departmentIds")
				    List<KpiResultEntity> findAllByCycleIdAndDepartmentIds(
				        @Param("cycleId") Long cycleId,
				        @Param("departmentIds") List<Long> departmentIds);

				    /**
				     * Get KPI results for multiple levels (for HR level comparison)
				     */
				    @Query("SELECT DISTINCT kr FROM KpiResultEntity kr " +
				           "LEFT JOIN FETCH kr.employee e " +
				           "LEFT JOIN FETCH e.position p " +
				           "WHERE kr.appraisalCycle.id = :cycleId " +
				           "AND p.levelCode IN :levelCodes")
				    List<KpiResultEntity> findAllByCycleIdAndLevelCodes(
				        @Param("cycleId") Long cycleId,
				        @Param("levelCodes") List<String> levelCodes);

				    /**
				     * Get KPI results for manager's team (for data scope)
				     */
				    @Query("SELECT DISTINCT kr FROM KpiResultEntity kr " +
				           "LEFT JOIN FETCH kr.employee e " +
				           "LEFT JOIN FETCH e.position p " +
				           "LEFT JOIN FETCH e.department d " +
				           "WHERE kr.appraisalCycle.id = :cycleId " +
				           "AND e.id IN (SELECT rl.subordinate.id FROM ReportingLineEntity rl WHERE rl.manager.id = :managerId AND rl.isPrimary = true)")
				    List<KpiResultEntity> findAllByCycleIdAndManagerId(
				        @Param("cycleId") Long cycleId,
				        @Param("managerId") Long managerId);

				    /**
				     * Get aggregated KPI score by position for a cycle
				     */
				    @Query("SELECT p.id, p.name, AVG(kr.totalScore), COUNT(DISTINCT kr.employee.id) " +
				           "FROM KpiResultEntity kr " +
				           "JOIN kr.employee e " +
				           "JOIN e.position p " +
				           "WHERE kr.appraisalCycle.id = :cycleId " +
				           "AND kr.totalScore IS NOT NULL " +
				           "GROUP BY p.id, p.name")
				    List<Object[]> findAggregatedByPosition(@Param("cycleId") Long cycleId);

				    /**
				     * Get aggregated KPI score by department for a cycle
				     */
				    @Query("SELECT d.id, d.name, AVG(kr.totalScore), COUNT(DISTINCT kr.employee.id) " +
				           "FROM KpiResultEntity kr " +
				           "JOIN kr.employee e " +
				           "JOIN e.department d " +
				           "WHERE kr.appraisalCycle.id = :cycleId " +
				           "AND kr.totalScore IS NOT NULL " +
				           "GROUP BY d.id, d.name")
				    List<Object[]> findAggregatedByDepartment(@Param("cycleId") Long cycleId);

				    /**
				     * Get aggregated KPI score by level for a cycle
				     */
				    @Query("SELECT p.levelCode, AVG(kr.totalScore), COUNT(DISTINCT kr.employee.id) " +
				           "FROM KpiResultEntity kr " +
				           "JOIN kr.employee e " +
				           "JOIN e.position p " +
				           "WHERE kr.appraisalCycle.id = :cycleId " +
				           "AND kr.totalScore IS NOT NULL " +
				           "AND p.levelCode IS NOT NULL " +
				           "GROUP BY p.levelCode")
				    List<Object[]> findAggregatedByLevel(@Param("cycleId") Long cycleId);    
				    
				    
				 // ==================== SINGLE EMPLOYEE QUERY (FOR EMPLOYEE FILTER) ====================

				    /**
				     * Get KPI results for a single employee in a cycle
				     * Used for Employee dropdown filter (when user selects specific employee)
				     */
				    @Query("SELECT DISTINCT kr FROM KpiResultEntity kr " +
				           "LEFT JOIN FETCH kr.employee e " +
				           "LEFT JOIN FETCH e.position p " +
				           "LEFT JOIN FETCH e.department d " +
				           "WHERE kr.appraisalCycle.id = :cycleId " +
				           "AND kr.employee.id = :employeeId")
				    List<KpiResultEntity> findAllByCycleIdAndEmployeeId(
				        @Param("cycleId") Long cycleId,
				        @Param("employeeId") Long employeeId); 
				    
				    
				    
				 // KpiResultRepository.java - ဒီ Method ကို ရှာပြီး ပြင်ပါ

				    /**
				     * Get all KPI results for a cycle with employee, position, department
				     * For KPI Report table
				     */
				    @Query("SELECT DISTINCT kr FROM KpiResultEntity kr " +
				           "LEFT JOIN FETCH kr.employee e " +
				           "LEFT JOIN FETCH e.position p " +
				           "LEFT JOIN FETCH e.department d " +
				           "WHERE kr.appraisalCycle.id = :cycleId " +
				           "AND (:employeeId IS NULL OR kr.employee.id = :employeeId) " +
				           "AND (:positionId IS NULL OR p.id = :positionId) " +
				           "AND (:departmentId IS NULL OR d.id = :departmentId) " +
				           "AND (:levelCode IS NULL OR p.levelCode = CAST(:levelCode AS com.spring.model.LevelCode))")
				    List<KpiResultEntity> findAllByCycleIdWithFilters(
				        @Param("cycleId") Long cycleId,
				        @Param("employeeId") Long employeeId,
				        @Param("positionId") Long positionId,
				        @Param("departmentId") Long departmentId,
				        @Param("levelCode") String levelCode);  // ← String အဖြစ် ထားပါ
				    
//				  ///==============================KKPT Dashboard============================================
//				 	 
//				 	   Optional<KpiResultEntity> findTopByEmployeeIdOrderByCreatedAtDesc(@Param("employeeId") Long employeeId);
//				 	  // KpiResultRepository.java - Add this method
//				 	   List<KpiResultEntity> findByEmployeeIdOrderByCreatedAtDesc(Long employeeId);
//				 	   
//				 	 
//				 	// Add this method to KpiResultRepository.java
//				 	// Add to KpiResultRepository.java
//				 	  @Query("SELECT kr FROM KpiResultEntity kr " +
//				 	         "WHERE kr.department.id = :departmentId " +
//				 	         "AND FUNCTION('YEAR', kr.createdAt) = :year " +
//				 	         "ORDER BY kr.createdAt ASC")
//				 	  List<KpiResultEntity> findByDepartmentIdAndYear(@Param("departmentId") Long departmentId, 
//				 	                                                   @Param("year") int year);
//
//				 	// Add this method to KpiResultRepository.java
//				 	  @Query(value = "SELECT kr.department_id, AVG(kr.total_score) as avg_score, COUNT(DISTINCT kr.employee_id) as employee_count " +
//				 	         "FROM kpi_result kr " +
//				 	         "WHERE kr.department_id IS NOT NULL " +
//				 	         "AND YEAR(kr.created_at) = :year " +
//				 	         "GROUP BY kr.department_id", nativeQuery = true)
//				 	  List<Object[]> findAverageScoreByDepartmentAndYear(@Param("year") int year);
//				 	   
//				 	   
//				 	   @Query(value = "SELECT d.id as departmentId, d.name as departmentName, " +
//				                "AVG(kr.total_score) as averageScore, " +
//				                "COUNT(DISTINCT ka.id) as employeeCount " +
//				                "FROM kpi_result kr " +
//				                "JOIN kpi_assignment ka ON kr.assignment_id = ka.id " +
//				                "JOIN departments d ON ka.department_id = d.id " +
//				                "WHERE ka.assignment_type = 'DEPARTMENT' " +
//				                "AND YEAR(kr.created_at) = :year " +
//				                "AND kr.total_score IS NOT NULL " +
//				                "GROUP BY d.id, d.name", nativeQuery = true)
//				 List<Map<String, Object>> findDepartmentKpiByYear(@Param("year") int year);
//				 	   
//				 	// Add these methods to KpiResultRepository.java
//
//				 	   @Query("SELECT FUNCTION('MONTHNAME', kr.createdAt) as month, AVG(kr.totalScore) as avgScore " +
//				 	          "FROM KpiResultEntity kr " +
//				 	          "WHERE kr.employee.department.id = :departmentId " +
//				 	          "AND FUNCTION('YEAR', kr.createdAt) = :year " +
//				 	          "AND kr.totalScore IS NOT NULL " +
//				 	          "GROUP BY FUNCTION('MONTH', kr.createdAt), FUNCTION('MONTHNAME', kr.createdAt) " +
//				 	          "ORDER BY FUNCTION('MONTH', kr.createdAt)")
//				 	   List<Object[]> findMonthlyAverageByDepartment(@Param("departmentId") Long departmentId, @Param("year") int year);
//
//				 	   @Query("SELECT kr.employee.staffName as name, kr.totalScore as score " +
//				 	          "FROM KpiResultEntity kr " +
//				 	          "WHERE kr.employee.department.id = :departmentId " +
//				 	          "AND kr.totalScore IS NOT NULL " +
//				 	          "ORDER BY kr.totalScore DESC")
//				 	   List<Object[]> findTopPerformerByDepartment(@Param("departmentId") Long departmentId, Pageable pageable);
//
//				 	 
				    
}		


