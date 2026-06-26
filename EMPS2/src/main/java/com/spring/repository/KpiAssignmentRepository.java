

package com.spring.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.dto.SpecificItemDTO;
import com.spring.model.AssignmentType;
import com.spring.model.KpiAssignmentEntity;
import com.spring.model.KpiTemplateEntity;

import jakarta.transaction.Transactional;

@Repository
public interface KpiAssignmentRepository extends JpaRepository<KpiAssignmentEntity, Long> {

	// ==================== FIND BY ASSIGNMENT TYPE ====================

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.position.id = :positionId AND a.template.isLatest = true")
	Optional<KpiAssignmentEntity> findActiveByPositionId(@Param("positionId") Long positionId);

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.department.id = :departmentId AND a.template.isLatest = true")
	Optional<KpiAssignmentEntity> findActiveByDepartmentId(@Param("departmentId") Long departmentId);

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.employee.id = :employeeId AND a.template.isLatest = true")
	Optional<KpiAssignmentEntity> findActiveByEmployeeId(@Param("employeeId") Long employeeId);

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.position.id = :positionId ORDER BY a.createdAt DESC")
	List<KpiAssignmentEntity> findAllByPositionId(@Param("positionId") Long positionId);

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.department.id = :departmentId ORDER BY a.createdAt DESC")
	List<KpiAssignmentEntity> findAllByDepartmentId(@Param("departmentId") Long departmentId);

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.employee.id = :employeeId ORDER BY a.createdAt DESC")
	List<KpiAssignmentEntity> findAllByEmployeeId(@Param("employeeId") Long employeeId);

	// ==================== GET ALL ASSIGNMENTS ====================

	@Query("SELECT a FROM KpiAssignmentEntity a ORDER BY a.createdAt DESC")
	List<KpiAssignmentEntity> findAllAssignments();

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.assignmentType = :assignmentType ORDER BY a.createdAt DESC")
	List<KpiAssignmentEntity> findByAssignmentType(@Param("assignmentType") AssignmentType assignmentType);

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE "
			+ "LOWER(a.template.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR "
			+ "LOWER(a.positionName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR "
			+ "LOWER(a.departmentName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR "
			+ "LOWER(a.employeeName) LIKE LOWER(CONCAT('%', :keyword, '%'))")
	List<KpiAssignmentEntity> searchAssignments(@Param("keyword") String keyword);

	// ==================== INHERITED ASSIGNMENTS ====================

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.employee.id = :employeeId OR "
			+ "a.position.id = (SELECT u.position.id FROM UserEntity u WHERE u.id = :employeeId) OR "
			+ "a.department.id = (SELECT u.department.id FROM UserEntity u WHERE u.id = :employeeId)")
	List<KpiAssignmentEntity> findAllByEmployeeIdInherited(@Param("employeeId") Long employeeId);

	// ==================== DISTINCT ASSIGNED TARGETS ====================

	@Query("SELECT DISTINCT a.position FROM KpiAssignmentEntity a WHERE a.position IS NOT NULL")
	List<Object> findAllAssignedPositions();

	@Query("SELECT DISTINCT a.department FROM KpiAssignmentEntity a WHERE a.department IS NOT NULL")
	List<Object> findAllAssignedDepartments();

	// ==================== EXISTENCE CHECKS ====================

	@Query("SELECT CASE WHEN COUNT(a) > 0 THEN true ELSE false END FROM KpiAssignmentEntity a WHERE a.position.id = :positionId")
	boolean existsByPositionId(@Param("positionId") Long positionId);

	@Query("SELECT CASE WHEN COUNT(a) > 0 THEN true ELSE false END FROM KpiAssignmentEntity a WHERE a.department.id = :departmentId")
	boolean existsByDepartmentId(@Param("departmentId") Long departmentId);

	@Query("SELECT CASE WHEN COUNT(a) > 0 THEN true ELSE false END FROM KpiAssignmentEntity a "
			+ "WHERE a.employee.id = :employeeId AND a.assignmentType = 'INDIVIDUAL'")
	boolean existsIndividualAssignmentByEmployeeId(@Param("employeeId") Long employeeId);

	// ==================== BASIC FIND METHODS ====================

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.position.id = :positionId")
	List<KpiAssignmentEntity> findByPositionId(@Param("positionId") Long positionId);

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.department.id = :departmentId")
	List<KpiAssignmentEntity> findByDepartmentId(@Param("departmentId") Long departmentId);

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.employee.id = :employeeId")
	List<KpiAssignmentEntity> findByEmployeeId(@Param("employeeId") Long employeeId);

	// ==================== TEMPLATE RELATED ====================

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.template.id = :templateId")
	List<KpiAssignmentEntity> findByTemplateId(@Param("templateId") Long templateId);

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.template.id = :templateId AND a.assignmentType = :assignmentType")
	List<KpiAssignmentEntity> findByTemplateIdAndAssignmentType(@Param("templateId") Long templateId,
			@Param("assignmentType") AssignmentType assignmentType);

	// ==================== DETAILS WITH FETCH ====================

	@Query("SELECT DISTINCT a FROM KpiAssignmentEntity a " + "LEFT JOIN FETCH a.template "
			+ "LEFT JOIN FETCH a.position " + "LEFT JOIN FETCH a.department " + "LEFT JOIN FETCH a.employee "
			+ "ORDER BY a.createdAt DESC")
	List<KpiAssignmentEntity> findAllWithDetails();

	@Query("SELECT a FROM KpiAssignmentEntity a " + "LEFT JOIN FETCH a.template " + "LEFT JOIN FETCH a.position "
			+ "LEFT JOIN FETCH a.department " + "LEFT JOIN FETCH a.employee " + "WHERE a.id = :id")
	Optional<KpiAssignmentEntity> findByIdWithDetails(@Param("id") Long id);

	// ==================== DUPLICATE CHECKS ====================

	@Query("SELECT CASE WHEN COUNT(a) > 0 THEN true ELSE false END "
			+ "FROM KpiAssignmentEntity a WHERE a.template.id = :templateId AND a.position.id = :positionId")
	boolean existsByTemplateIdAndPositionId(@Param("templateId") Long templateId, @Param("positionId") Long positionId);

	@Query("SELECT CASE WHEN COUNT(a) > 0 THEN true ELSE false END "
			+ "FROM KpiAssignmentEntity a WHERE a.template.id = :templateId AND a.department.id = :departmentId")
	boolean existsByTemplateIdAndDepartmentId(@Param("templateId") Long templateId,
			@Param("departmentId") Long departmentId);

	@Query("SELECT CASE WHEN COUNT(a) > 0 THEN true ELSE false END "
			+ "FROM KpiAssignmentEntity a WHERE a.template.id = :templateId AND a.employee.id = :employeeId")
	boolean existsByTemplateIdAndEmployeeId(@Param("templateId") Long templateId, @Param("employeeId") Long employeeId);

	// ==================== ASSIGN PAGE FILTER METHODS ====================

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.assignmentType = :type AND a.isActive = true")
	List<KpiAssignmentEntity> findByAssignmentTypeAndIsActiveTrue(@Param("type") AssignmentType type);

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.position.id = :positionId ORDER BY a.createdAt DESC")
	List<KpiAssignmentEntity> findByPositionIdWithDetails(@Param("positionId") Long positionId);

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.department.id = :departmentId ORDER BY a.createdAt DESC")
	List<KpiAssignmentEntity> findByDepartmentIdWithDetails(@Param("departmentId") Long departmentId);

	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.employee.id = :employeeId ORDER BY a.createdAt DESC")
	List<KpiAssignmentEntity> findByEmployeeIdWithDetails(@Param("employeeId") Long employeeId);

	// ✅ FIXED: Find by Cycle ID using cycle_template_assignment table
	@Query("SELECT DISTINCT a FROM KpiAssignmentEntity a " + "JOIN a.template t "
			+ "JOIN CycleTemplateAssignmentEntity cta ON cta.template.id = t.id "
			+ "WHERE cta.cycle.id = :cycleId AND cta.isActive = true")
	List<KpiAssignmentEntity> findByCycleId(@Param("cycleId") Long cycleId);

	@Query("SELECT a.assignmentType, COUNT(a) FROM KpiAssignmentEntity a GROUP BY a.assignmentType")
	List<Object[]> countByAssignmentType();

	// ✅ Alternative: Simpler version
	@Query("SELECT " + "SUM(CASE WHEN a.isActive = true THEN 1 ELSE 0 END) as activeCount, "
			+ "SUM(CASE WHEN a.isActive = false OR a.isActive IS NULL THEN 1 ELSE 0 END) as inactiveCount "
			+ "FROM KpiAssignmentEntity a")
	List<Object[]> countByIsActive();

	// Specific Item DTO queries
	@Query("SELECT new com.spring.dto.SpecificItemDTO(p.id, p.name, 'POSITION', CAST(COUNT(a.id) AS long)) "
			+ "FROM KpiAssignmentEntity a " + "JOIN a.position p " + "GROUP BY p.id, p.name")
	List<SpecificItemDTO> findAllDistinctPositionsWithCount();

	@Query("SELECT new com.spring.dto.SpecificItemDTO(d.id, d.name, 'DEPARTMENT', CAST(COUNT(a.id) AS long)) "
			+ "FROM KpiAssignmentEntity a " + "JOIN a.department d " + "GROUP BY d.id, d.name")
	List<SpecificItemDTO> findAllDistinctDepartmentsWithCount();

	@Query("SELECT new com.spring.dto.SpecificItemDTO(e.id, e.staffName, 'INDIVIDUAL', CAST(COUNT(a.id) AS long)) "
			+ "FROM KpiAssignmentEntity a " + "JOIN a.employee e " + "GROUP BY e.id, e.staffName")
	List<SpecificItemDTO> findAllDistinctEmployeesWithCount();

	// ✅ FIXED: Main filter method using cycle_template_assignment table
	@Query("SELECT DISTINCT a FROM KpiAssignmentEntity a " + "LEFT JOIN a.template t " + "LEFT JOIN a.position p "
			+ "LEFT JOIN a.department d " + "LEFT JOIN a.employee e "
			+ "WHERE (:type IS NULL OR a.assignmentType = :type) "
			+ "AND (:isActive IS NULL OR a.isActive = :isActive) "
			+ "AND (:cycleId IS NULL OR EXISTS (SELECT 1 FROM CycleTemplateAssignmentEntity cta WHERE cta.template.id = t.id AND cta.cycle.id = :cycleId AND cta.isActive = true)) "
			+ "AND (:specificPositionId IS NULL OR a.position.id = :specificPositionId) "
			+ "AND (:specificDepartmentId IS NULL OR a.department.id = :specificDepartmentId) "
			+ "AND (:specificEmployeeId IS NULL OR a.employee.id = :specificEmployeeId) "
			+ "AND (:search IS NULL OR LOWER(t.name) LIKE LOWER(CONCAT('%', :search, '%')) OR "
			+ "LOWER(a.positionName) LIKE LOWER(CONCAT('%', :search, '%')) OR "
			+ "LOWER(a.departmentName) LIKE LOWER(CONCAT('%', :search, '%')) OR "
			+ "LOWER(a.employeeName) LIKE LOWER(CONCAT('%', :search, '%'))) " + "ORDER BY a.createdAt DESC")
	List<KpiAssignmentEntity> findByFilters(@Param("type") AssignmentType type, @Param("isActive") Boolean isActive,
			@Param("cycleId") Long cycleId, @Param("specificPositionId") Long specificPositionId,
			@Param("specificDepartmentId") Long specificDepartmentId,
			@Param("specificEmployeeId") Long specificEmployeeId, @Param("search") String search);

	@Modifying
	@Transactional
	@Query("UPDATE KpiAssignmentEntity a SET a.isActive = :isActive, a.updatedAt = CURRENT_TIMESTAMP WHERE a.id = :id")
	void updateIsActive(@Param("id") Long id, @Param("isActive") Boolean isActive);

	// AMMA old one
	// Add this method to KpiAssignmentRepository.java
//	@Query("SELECT DISTINCT a FROM KpiAssignmentEntity a " + "LEFT JOIN FETCH a.template t "
//			+ "LEFT JOIN FETCH t.kpiDetails kd " + "WHERE a.employee.id = :employeeId AND a.isActive = true")
//	Optional<KpiAssignmentEntity> findActiveByEmployeeIdWithDetails(@Param("employeeId") Long employeeId);

	// AMMA
	@Query("SELECT DISTINCT a FROM KpiAssignmentEntity a " + "LEFT JOIN FETCH a.template t "
			+ "LEFT JOIN FETCH t.kpiDetails kd " + "WHERE a.position.id = :positionId AND a.isActive = true")
	Optional<KpiAssignmentEntity> findActiveByPositionIdWithDetails(@Param("positionId") Long positionId);
	//AMMA
	@Query("SELECT DISTINCT a FROM KpiAssignmentEntity a " + "LEFT JOIN FETCH a.template t "
			+ "LEFT JOIN FETCH t.kpiDetails kd " + "WHERE a.department.id = :departmentId AND a.isActive = true")
	Optional<KpiAssignmentEntity> findActiveByDepartmentIdWithDetails(@Param("departmentId") Long departmentId);
	
	//AMMA
	// Add these methods for better performance
	@Query("SELECT DISTINCT a FROM KpiAssignmentEntity a " +
	       "LEFT JOIN FETCH a.template t " +
	       "LEFT JOIN FETCH t.kpiDetails " +
	       "WHERE a.assignmentType = 'INDIVIDUAL' " +
	       "AND a.employee.id = :employeeId " +
	       "AND a.isActive = true")
	Optional<KpiAssignmentEntity> findActiveByEmployeeIdWithDetails(@Param("employeeId") Long employeeId);
	
	//AMMA
	// Find all ACTIVE assignments for a position
	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.position.id = :positionId AND a.isActive = true")
	List<KpiAssignmentEntity> findByPositionIdAndIsActiveTrue(@Param("positionId") Long positionId);

	// Find all ACTIVE assignments for a department
	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.department.id = :departmentId AND a.isActive = true")
	List<KpiAssignmentEntity> findByDepartmentIdAndIsActiveTrue(@Param("departmentId") Long departmentId);

	// Find all ACTIVE assignments for an employee
	@Query("SELECT a FROM KpiAssignmentEntity a WHERE a.employee.id = :employeeId AND a.isActive = true")
	List<KpiAssignmentEntity> findByEmployeeIdAndIsActiveTrue(@Param("employeeId") Long employeeId);
	
	
	//===============================AMMA=======================================================
	@Query("SELECT DISTINCT a FROM KpiAssignmentEntity a " +
	       "LEFT JOIN FETCH a.template t " +
	       "LEFT JOIN FETCH t.kpiDetails " +
	       "WHERE a.assignmentType = 'INDIVIDUAL' " +
	       "AND a.employee.id = :employeeId " +
	       "AND a.isActive = true " +
	       "AND EXISTS (SELECT 1 FROM CycleTemplateAssignmentEntity cta " +
	       "            WHERE cta.template.id = t.id " +
	       "            AND cta.cycle.id = :cycleId " +
	       "            AND cta.isActive = true)")
	Optional<KpiAssignmentEntity> findActiveByEmployeeIdAndCycleId(
	    @Param("employeeId") Long employeeId,
	    @Param("cycleId") Long cycleId);

	@Query("SELECT DISTINCT a FROM KpiAssignmentEntity a " +
	       "LEFT JOIN FETCH a.template t " +
	       "LEFT JOIN FETCH t.kpiDetails " +
	       "WHERE a.assignmentType = 'POSITION' " +
	       "AND a.position.id = :positionId " +
	       "AND a.isActive = true " +
	       "AND EXISTS (SELECT 1 FROM CycleTemplateAssignmentEntity cta " +
	       "            WHERE cta.template.id = t.id " +
	       "            AND cta.cycle.id = :cycleId " +
	       "            AND cta.isActive = true)")
	Optional<KpiAssignmentEntity> findActiveByPositionIdAndCycleId(
	    @Param("positionId") Long positionId,
	    @Param("cycleId") Long cycleId);

	/**
	 * Find active DEPARTMENT assignment for a department in a specific cycle
	 */
	@Query("SELECT DISTINCT a FROM KpiAssignmentEntity a " +
	       "LEFT JOIN FETCH a.template t " +
	       "LEFT JOIN FETCH t.kpiDetails " +
	       "WHERE a.assignmentType = 'DEPARTMENT' " +
	       "AND a.department.id = :departmentId " +
	       "AND a.isActive = true " +
	       "AND EXISTS (SELECT 1 FROM CycleTemplateAssignmentEntity cta " +
	       "            WHERE cta.template.id = t.id " +
	       "            AND cta.cycle.id = :cycleId " +
	       "            AND cta.isActive = true)")
	Optional<KpiAssignmentEntity> findActiveByDepartmentIdAndCycleId(
	    @Param("departmentId") Long departmentId,
	    @Param("cycleId") Long cycleId);

	// ==================== FIND ALL ACTIVE ASSIGNMENTS (for multiple results) ====================

	/**
	 * Find ALL active INDIVIDUAL assignments for employee in cycle (returns list)
	 */
	@Query("SELECT DISTINCT a FROM KpiAssignmentEntity a " +
	       "LEFT JOIN FETCH a.template t " +
	       "LEFT JOIN FETCH t.kpiDetails " +
	       "WHERE a.assignmentType = 'INDIVIDUAL' " +
	       "AND a.employee.id = :employeeId " +
	       "AND a.isActive = true " +
	       "AND EXISTS (SELECT 1 FROM CycleTemplateAssignmentEntity cta " +
	       "            WHERE cta.template.id = t.id " +
	       "            AND cta.cycle.id = :cycleId " +
	       "            AND cta.isActive = true)")
	List<KpiAssignmentEntity> findAllActiveByEmployeeIdAndCycleId(
	    @Param("employeeId") Long employeeId,
	    @Param("cycleId") Long cycleId);

	/**
	 * Find ALL active POSITION assignments for position in cycle (returns list)
	 */
	@Query("SELECT DISTINCT a FROM KpiAssignmentEntity a " +
	       "LEFT JOIN FETCH a.template t " +
	       "LEFT JOIN FETCH t.kpiDetails " +
	       "WHERE a.assignmentType = 'POSITION' " +
	       "AND a.position.id = :positionId " +
	       "AND a.isActive = true " +
	       "AND EXISTS (SELECT 1 FROM CycleTemplateAssignmentEntity cta " +
	       "            WHERE cta.template.id = t.id " +
	       "            AND cta.cycle.id = :cycleId " +
	       "            AND cta.isActive = true)")
	List<KpiAssignmentEntity> findAllActiveByPositionIdAndCycleId(
	    @Param("positionId") Long positionId,
	    @Param("cycleId") Long cycleId);

	/**
	 * Find ALL active DEPARTMENT assignments for department in cycle (returns list)
	 */
	@Query("SELECT DISTINCT a FROM KpiAssignmentEntity a " +
	       "LEFT JOIN FETCH a.template t " +
	       "LEFT JOIN FETCH t.kpiDetails " +
	       "WHERE a.assignmentType = 'DEPARTMENT' " +
	       "AND a.department.id = :departmentId " +
	       "AND a.isActive = true " +
	       "AND EXISTS (SELECT 1 FROM CycleTemplateAssignmentEntity cta " +
	       "            WHERE cta.template.id = t.id " +
	       "            AND cta.cycle.id = :cycleId " +
	       "            AND cta.isActive = true)")
	List<KpiAssignmentEntity> findAllActiveByDepartmentIdAndCycleId(
	    @Param("departmentId") Long departmentId,
	    @Param("cycleId") Long cycleId);

	//AMMA
		Optional<KpiAssignmentEntity> findByTemplateAndAssignmentType(KpiTemplateEntity template, AssignmentType type);
		
		//AMMA
		// In KpiAssignmentRepository.java
		Optional<KpiAssignmentEntity> findByDepartmentIdAndAssignmentTypeAndTemplateIdAndIsActiveTrue(
		    Long departmentId, 
		    AssignmentType assignmentType, 
		    Long templateId
		);

}