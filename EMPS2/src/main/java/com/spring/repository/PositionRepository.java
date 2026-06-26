package com.spring.repository;

import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.PositionEntity;

import jakarta.transaction.Transactional;

@Repository
public interface PositionRepository extends JpaRepository<PositionEntity, Long> {
    
    Optional<PositionEntity> findByName(String name);
    
    List<PositionEntity> findAllByOrderByNameAsc();
    
//    // ✅ Get position with permissions eagerly
//    @Query("SELECT DISTINCT p FROM PositionEntity p " +
//           "LEFT JOIN FETCH p.rolePermissions rp " +
//           "LEFT JOIN FETCH rp.permission " +
//           "WHERE p.id = :id")
//    Optional<PositionEntity> findByIdWithPermissions(Long id);
//    
    //AMMA
    @Query("SELECT p FROM PositionEntity p ORDER BY p.name ASC")
    List<PositionEntity> findAllSorted();
    
    //TDS
  boolean existsByName(String name);
    
    // Count employees in position (only active)
    @Query("SELECT COUNT(u) FROM UserEntity u WHERE u.position.id = :positionId AND u.isActive = true")
    long countEmployeesInPosition(@Param("positionId") Long positionId);
    
    List<PositionEntity> findByIsSystemFalse();
    
    List<PositionEntity> findByIsSystemTrue();
    
    // ✅ Get all active positions
    @Query("SELECT p FROM PositionEntity p WHERE p.isActive = true")
    List<PositionEntity> findAllActive();
    
    // ✅ Get all deleted positions
    @Query("SELECT p FROM PositionEntity p WHERE p.isActive = false")
    List<PositionEntity> findAllDeleted();
    
    // ✅ Get all positions including deleted
    @Query("SELECT p FROM PositionEntity p")
    List<PositionEntity> findAllIncludingDeleted();
    
    // ✅ Soft delete by ID
    @Modifying
    @Transactional
    @Query("UPDATE PositionEntity p SET p.isActive = false WHERE p.id = :id")
    void softDeleteById(@Param("id") Long id);
    
    // ✅ Restore soft deleted position
    @Modifying
    @Transactional
    @Query("UPDATE PositionEntity p SET p.isActive = true WHERE p.id = :id")
    void restoreById(@Param("id") Long id);
    
    //THH
    @Query("SELECT DISTINCT u.position FROM UserEntity u WHERE u.department.id = :departmentId AND u.position IS NOT NULL AND u.isActive = true")
    List<PositionEntity> findByDepartmentId(@Param("departmentId") Long departmentId);
    
    //THH
    @Query("SELECT DISTINCT u.position FROM UserEntity u WHERE u.department.id = :departmentId AND u.id IN :employeeIds AND u.position IS NOT NULL")
    List<PositionEntity> findByDepartmentIdAndEmployeeIds(@Param("departmentId") Long departmentId, @Param("employeeIds") Set<Long> employeeIds);
    
    //THH
    @Query("SELECT DISTINCT u.position FROM UserEntity u WHERE u.id IN :employeeIds AND u.position IS NOT NULL")
    List<PositionEntity> findDistinctByEmployeeIds(@Param("employeeIds") Set<Long> employeeIds);
    
 // ==================== New KPI REPORT METHODS THH ====================


    @Query(value = "SELECT DISTINCT level_code FROM positions WHERE is_active = 1 AND level_code IS NOT NULL", nativeQuery = true)
    List<String> findDistinctLevelCodes();
    /**
     * Get positions by level code
     */
    @Query("SELECT p FROM PositionEntity p WHERE p.levelCode = :levelCode AND p.isActive = true")
    List<PositionEntity> findByLevelCode(@Param("levelCode") String levelCode);

}