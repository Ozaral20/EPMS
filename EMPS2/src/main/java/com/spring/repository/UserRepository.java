
package com.spring.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.UserEntity;

@Repository
public interface UserRepository extends JpaRepository<UserEntity, Long> {
	// 🔥 FIX ALL LAZY PROBLEMS HERE
	@Query("SELECT u FROM UserEntity u " + "LEFT JOIN FETCH u.position " + "LEFT JOIN FETCH u.role "
			+ "LEFT JOIN FETCH u.department " + "WHERE u.email = :email")
	Optional<UserEntity> findByEmail(@Param("email") String email);

	// AMMA
	@Query("SELECT DISTINCT u FROM UserEntity u " + "LEFT JOIN FETCH u.position " + "LEFT JOIN FETCH u.department "
			+ "LEFT JOIN FETCH u.role " + "WHERE u.id = :id")
	Optional<UserEntity> findByIdWithPositionAndDepartment(@Param("id") Long id);

	List<UserEntity> findByDepartmentIdAndPositionId(Long departmentId, Long positionId);

	// Optional<UserEntity> findByEmail(String email);
	Optional<UserEntity> findByStaffNo(String staffNo);

	boolean existsByEmail(String email);

	boolean existsByEmailAndIsActiveTrue(String email);

	boolean existsByEmailAndIdNot(String email, Long id);

	boolean existsByStaffNo(String staffNo);

	boolean existsByNrcNo(String nrcNo);

	boolean existsByNrcNoAndIdNot(String nrc, Long id);

//    Bro Min Thant
	@Query("SELECT DISTINCT u FROM UserEntity u " + "LEFT JOIN FETCH u.role " + "LEFT JOIN FETCH u.position p "
			+ "LEFT JOIN FETCH u.department " + "WHERE u.email = :email")
	Optional<UserEntity> findByEmailWithRelations(@Param("email") String email);

// MT
	@Query("SELECT u.position.id FROM UserEntity u WHERE u.id = :userId")
	Long findPositionIdByUserId(@Param("userId") Long userId);

	// Amma
	// For pagination - count query
	@Query("SELECT COUNT(u) FROM UserEntity u WHERE u.role.name IN ('USER', 'EMPLOYEE')")
	long countAllEmployees();

	// For pagination with search
	@Query("SELECT COUNT(u) FROM UserEntity u WHERE u.role.name IN ('USER', 'EMPLOYEE') "
			+ "AND (LOWER(u.staffName) LIKE LOWER(CONCAT('%', :search, '%')) "
			+ "OR LOWER(u.staffNo) LIKE LOWER(CONCAT('%', :search, '%')) "
			+ "OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%')) "
			+ "OR LOWER(u.position.name) LIKE LOWER(CONCAT('%', :search, '%')))")
	long countEmployeesBySearch(@Param("search") String search);

	// Returns Page - proper pagination
	@Query("SELECT u FROM UserEntity u " + "LEFT JOIN FETCH u.position " + "LEFT JOIN FETCH u.department "
			+ "WHERE u.role.name IN ('USER', 'EMPLOYEE') " + "ORDER BY u.staffName ASC")
	Page<UserEntity> findEmployeesWithPagination(Pageable pageable);

	// Returns Page - proper pagination with search
	@Query("SELECT u FROM UserEntity u " + "LEFT JOIN FETCH u.position " + "LEFT JOIN FETCH u.department "
			+ "WHERE u.role.name IN ('USER', 'EMPLOYEE') "
			+ "AND (LOWER(u.staffName) LIKE LOWER(CONCAT('%', :search, '%')) "
			+ "OR LOWER(u.staffNo) LIKE LOWER(CONCAT('%', :search, '%')) "
			+ "OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%')) "
			+ "OR LOWER(u.position.name) LIKE LOWER(CONCAT('%', :search, '%'))) " + "ORDER BY u.staffName ASC")
	Page<UserEntity> findEmployeesBySearchWithPagination(@Param("search") String search, Pageable pageable);

	@Query("SELECT u FROM UserEntity u WHERE u.role.name = 'USER' OR u.role.name = 'EMPLOYEE'")
	List<UserEntity> findAllEmployeesWithDetails();

	@Query("SELECT u FROM UserEntity u LEFT JOIN FETCH u.position LEFT JOIN FETCH u.department WHERE u.role.name != 'ADMIN'")
	List<UserEntity> findAllEmployeesWithPositionAndDepartment();

	@Query("SELECT u FROM UserEntity u WHERE u.role.name = 'ADMIN'")
	List<UserEntity> findAllAdmins();

	@Query("SELECT u FROM UserEntity u WHERE u.isActive = true")
	List<UserEntity> findAllActiveUsers();

	// KKM
	@Query("SELECT u FROM UserEntity u ORDER BY u.staffName ASC")
	List<UserEntity> findAllByOrderByStaffNameAsc();

	//KKM
	@Query("SELECT u FROM UserEntity u " + "WHERE u.department.id = :departmentId " + "AND u.isActive = true "
			+ "AND u.role.name != 'ADMIN' " + "ORDER BY u.staffName")
	List<UserEntity> findActiveEmployeesByDepartmentId(@Param("departmentId") Long departmentId);

	// KKPT
	@Query("SELECT u FROM UserEntity u")
	Page<UserEntity> findAllEmployeesWithPagination(Pageable pageable);

	// ✅ Search ALL users
	@Query("SELECT u FROM UserEntity u " + "WHERE (LOWER(u.staffName) LIKE LOWER(CONCAT('%', :search, '%')) OR "
			+ "LOWER(u.staffNo) LIKE LOWER(CONCAT('%', :search, '%')) OR "
			+ "LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%')))")
	Page<UserEntity> searchEmployeesWithPagination(@Param("search") String search, Pageable pageable);

	// UserRepository.java - Add this new method

	@Query("SELECT DISTINCT u FROM UserEntity u " + "LEFT JOIN FETCH u.position p " + "LEFT JOIN FETCH u.department d "
			+ "WHERE u.role.name IN ('USER', 'EMPLOYEE') " + "AND (:search IS NULL OR :search = '' OR "
			+ "     LOWER(u.staffName) LIKE LOWER(CONCAT('%', :search, '%')) OR "
			+ "     LOWER(u.staffNo) LIKE LOWER(CONCAT('%', :search, '%')) OR "
			+ "     LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))) "
			+ "AND (:department IS NULL OR :department = '' OR d.name = :department) "
			+ "AND (:position IS NULL OR :position = '' OR p.name = :position) "
			+ "AND (:isActive IS NULL OR u.isActive = :isActive) " + "ORDER BY u.staffName ASC")
	Page<UserEntity> findEmployeesWithFilters(@Param("search") String search, @Param("department") String department,
			@Param("position") String position, @Param("isActive") Boolean isActive,
			@Param("shift") String employmentType, // Note: employmentType may need additional mapping
			Pageable pageable);

	// AMMA
	// UserRepository.java - Add this method
	@Query("SELECT u FROM UserEntity u WHERE u.department.id = :departmentId AND u.isActive = true")
	List<UserEntity> findByDepartmentIdAndIsActiveTrue(@Param("departmentId") Long departmentId);

	@Query("SELECT u FROM UserEntity u WHERE u.isActive = true")
	List<UserEntity> findAllByIsActiveTrue();

	// In UserRepository.java
	List<UserEntity> findByStaffNameContainingIgnoreCaseOrStaffNoContainingIgnoreCase(String staffName, String staffNo);

	// TDS
	@Query("SELECT DISTINCT u FROM UserEntity u " + "LEFT JOIN FETCH u.position p " + "LEFT JOIN FETCH u.department d "
			+ "WHERE u.isActive = true " + "ORDER BY u.staffName ASC")
	List<UserEntity> findAllActiveUsersForTeamAssignment();

	// MT
	List<UserEntity> findByPositionId(Long positionId);

	// ====================================================by Kyi Moe Continuous
	// Feedback===========================================
	// KKM
	@Query(value = "SELECT u.id, u.staff_no, u.staff_name, u.email, "
			+ "d.id as department_id, d.name as department_name, " + "p.name as position_name " + "FROM users u "
			+ "LEFT JOIN departments d ON u.department_id = d.id " + "LEFT JOIN positions p ON u.position_id = p.id "
			+ "WHERE u.is_active = 1 " + "AND u.role_id != (SELECT id FROM roles WHERE name = 'ADMIN') "
			+ "ORDER BY u.staff_name", nativeQuery = true)
	List<Object[]> findAllActiveEmployeesNative();

	@Query("SELECT DISTINCT u FROM UserEntity u "
			+ "WHERE EXISTS (SELECT 1 FROM ReportingLineEntity rl WHERE rl.manager.id = u.id) "
			+ "AND u.isActive = true " + "AND (:departmentId IS NULL OR u.department.id = :departmentId) "
			+ "ORDER BY u.staffName")
	List<UserEntity> findManagersByDepartmentId(@Param("departmentId") Long departmentId);

	// KKM
	// ✅ UNCOMMENT THIS - remove the // comments
	@Query("SELECT DISTINCT u FROM UserEntity u "
			+ "WHERE EXISTS (SELECT 1 FROM ReportingLineEntity rl WHERE rl.manager.id = u.id) "
			+ "AND u.isActive = true " + "ORDER BY u.staffName")
	List<UserEntity> findAllManagers();

	// KKM
	@Query("SELECT u FROM UserEntity u "
			+ "WHERE u.id IN (SELECT rl.subordinate.id FROM ReportingLineEntity rl WHERE rl.manager.id = :managerId) "
			+ "AND u.isActive = true " + "ORDER BY u.staffName")
	List<UserEntity> findSubordinatesByManagerId(@Param("managerId") Long managerId);

	// KKM
	@Query("SELECT u FROM UserEntity u WHERE u.id IN "
			+ "(SELECT r.subordinate.id FROM ReportingLineEntity r WHERE r.manager.id = :managerId) "
			+ "AND u.isActive = true ORDER BY u.staffName ASC")
	List<UserEntity> findSubordinatesByManagerIdFromReportingLine(@Param("managerId") Long managerId);

	// KKM
	@Query("SELECT DISTINCT u.id FROM UserEntity u "
			+ "WHERE u.id IN (SELECT rl.subordinate.id FROM ReportingLineEntity rl WHERE rl.manager.id = :managerId AND rl.effectiveTo IS NULL) "
			+ "AND u.id IN (SELECT ta.manager.id FROM TeamAssignmentEntity ta WHERE ta.status = 'ACTIVE' AND ta.isActive = true AND ta.isDeleted = false AND (ta.effectiveTo IS NULL OR ta.effectiveTo > CURRENT_DATE))")
	List<Long> findActiveSubordinateIdsByManagerId(@Param("managerId") Long managerId);

	// KKM
	@Query("SELECT u FROM UserEntity u WHERE u.department.id = :departmentId")
	List<UserEntity> findByDepartmentId(@Param("departmentId") Long departmentId);

//KMM
	@Query("SELECT u FROM UserEntity u " + "LEFT JOIN FETCH u.department d " + "LEFT JOIN FETCH u.position p "
			+ "WHERE u.isActive = true " + "AND u.role.name != 'ADMIN' " + "ORDER BY u.staffName")
	List<UserEntity> findAllActiveEmployees();

	// ==================== REPORTING METHODS by THH ====================
	@Query("SELECT u FROM UserEntity u " +
	           "LEFT JOIN FETCH u.position p " +
	           "LEFT JOIN FETCH u.department d " +
	           "WHERE u.department.id = :departmentId " +
	           "AND u.id IN :employeeIds " +
	           "AND u.isActive = true")
	    List<UserEntity> findByDepartmentIdAndEmployeeIdSet(@Param("departmentId") Long departmentId,
	                                                         @Param("employeeIds") Set<Long> employeeIds);

	    /**
	     * Find all employees by list of IDs (for cycle filtering when no department selected)
	     * Used in: KPIReportService.getPositionsByDepartmentForKpi()
	     * ✅ NEW NAME: findAllByIdSet
	     */
	    @Query("SELECT u FROM UserEntity u " +
	           "LEFT JOIN FETCH u.position p " +
	           "LEFT JOIN FETCH u.department d " +
	           "WHERE u.id IN :employeeIds " +
	           "AND u.isActive = true")
	    List<UserEntity> findAllByIdSet(@Param("employeeIds") Set<Long> employeeIds);

	    /**
	     * Count employees by department ID and filter by employee IDs (for department dropdown)
	     * Used in: KPIReportService.getDepartmentsForKpiReport()
	     * ✅ NEW NAME: countByDepartmentIdAndEmployeeIdSet
	     */
	    @Query("SELECT COUNT(u) FROM UserEntity u " +
	           "WHERE u.department.id = :departmentId " +
	           "AND u.id IN :employeeIds " +
	           "AND u.isActive = true")
	    long countByDepartmentIdAndEmployeeIdSet(@Param("departmentId") Long departmentId,
	                                              @Param("employeeIds") Set<Long> employeeIds);

	    /**
	     * Count employees by department ID (when no cycle filter)
	     * Used in: KPIReportService.getDepartmentsForKpiReport()
	     * ✅ NEW NAME: countActiveByDepartmentId
	     */
	    @Query("SELECT COUNT(u) FROM UserEntity u " +
	           "WHERE u.department.id = :departmentId " +
	           "AND u.isActive = true")
	    long countActiveByDepartmentId(@Param("departmentId") Long departmentId);

	    /**
	     * Find employees by department ID with active status and fetch position/department
	     * Used in: KPIReportService.getEmployeesByDepartmentAndPositionForKpi()
	     * ✅ NEW NAME: findActiveByDepartmentIdWithRelations
	     */
	    @Query("SELECT u FROM UserEntity u " +
	           "LEFT JOIN FETCH u.position p " +
	           "LEFT JOIN FETCH u.department d " +
	           "WHERE u.department.id = :departmentId " +
	           "AND u.isActive = true")
	    List<UserEntity> findActiveByDepartmentIdWithRelations(@Param("departmentId") Long departmentId);

	    /**
	     * Find employees by position ID with active status (from ALL departments!)
	     * Used in: KPIReportService.getEmployeesByDepartmentAndPositionForKpi() - for position-only filter
	     * ✅ NEW NAME: findActiveByPositionIdWithRelations
	     */
	    @Query("SELECT u FROM UserEntity u " +
	           "LEFT JOIN FETCH u.position p " +
	           "LEFT JOIN FETCH u.department d " +
	           "WHERE u.position.id = :positionId " +
	           "AND u.isActive = true")
	    List<UserEntity> findActiveByPositionIdWithRelations(@Param("positionId") Long positionId);
	
	/**
	 * Get employee by ID with all necessary relations for report
	 */
	@Query("SELECT u FROM UserEntity u " + "LEFT JOIN FETCH u.position " + "LEFT JOIN FETCH u.department "
			+ "WHERE u.id = :employeeId")
	Optional<UserEntity> findByIdWithRelationsForReport(@Param("employeeId") Long employeeId);

	
	/**
	 * Admin အတွက် - Department/Position Filter ပါ
	 */
	@Query("SELECT u FROM UserEntity u WHERE u.isActive = true "
			+ "AND (:departmentId IS NULL OR u.department.id = :departmentId) "
			+ "AND (:positionId IS NULL OR u.position.id = :positionId)")
	List<UserEntity> findEmployeesByFilters(@Param("departmentId") Long departmentId,
			@Param("positionId") Long positionId);

	@Query("SELECT u FROM UserEntity u WHERE u.isActive = true "
			+ "AND u.id IN (SELECT r.subordinate.id FROM ReportingLineEntity r "
			+ "            WHERE r.manager.id = :managerId " + "            AND r.effectiveTo IS NULL "
			+ "            AND (r.effectiveFrom IS NULL OR r.effectiveFrom <= CURRENT_DATE))")
	List<UserEntity> findTeamMembersByManagerId(@Param("managerId") Long managerId);

	@Query("SELECT u FROM UserEntity u WHERE u.isActive = true AND u.role.name != 'ADMIN' ORDER BY u.staffName ASC")
	List<UserEntity> findAllActiveEmployeesForReport();
	
	 // ==================== ✅✅✅ NEW: For User Status Management (TDS) ✅✅✅ ====================
	  
	  /**
	   * Find all active users (isActive = true)
	   */
	  List<UserEntity> findByIsActiveTrue();
	  
	  /**
	   * Find all inactive users (isActive = false)
	   */
	  List<UserEntity> findByIsActiveFalse();
	  
	  /**
	   * Count active users
	   */
	  long countByIsActiveTrue();
	  
	  /**
	   * Count inactive users
	   */
	  long countByIsActiveFalse();
	  
	  
	//UserRepository.java
	  @Query("SELECT DISTINCT u FROM UserEntity u " +
	          "LEFT JOIN FETCH u.position p " +
	          "LEFT JOIN FETCH u.department d " +
	          "WHERE u.role.name IN ('USER', 'EMPLOYEE') " +
	          "AND (:search IS NULL OR :search = '' OR " +
	          "     LOWER(u.staffName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
	          "     LOWER(u.staffNo) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
	          "     LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))) " +
	          "AND (:department IS NULL OR :department = '' OR d.name = :department) " +
	          "AND (:position IS NULL OR :position = '' OR p.name = :position) " +
	          "AND (:isActive IS NULL OR u.isActive = :isActive) " +
	          "AND (:startDate IS NULL OR u.dateOfAppointment >= :startDate) " +
	          "AND (:endDate IS NULL OR u.dateOfAppointment <= :endDate)")
	   Page<UserEntity> findEmployeesWithFilters(
	       @Param("search") String search,
	       @Param("department") String department,
	       @Param("position") String position,
	       @Param("isActive") Boolean isActive,
	       @Param("shift") String employmentType,
	       @Param("startDate") LocalDate startDate,
	       @Param("endDate") LocalDate endDate,
	       Pageable pageable
	   );
	  
	  //KKPT
	  @Query("SELECT u FROM UserEntity u " +
		       "LEFT JOIN FETCH u.position " +
		       "LEFT JOIN FETCH u.department " +
		       "WHERE u.id IN :ids")
		List<UserEntity> findAllEmployeesWithPositionAndDepartmentByIds(@Param("ids") Set<Long> ids);
   
	// Add this method to UserRepository.java
	    @Query("SELECT COUNT(u) FROM UserEntity u WHERE u.department.id = :departmentId AND u.isActive = true")
	    int countByDepartmentIdAndIsActiveTrue(@Param("departmentId") Long departmentId);
	  
}
