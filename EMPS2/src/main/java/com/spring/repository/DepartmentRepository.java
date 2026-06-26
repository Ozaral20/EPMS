package com.spring.repository;

import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.DepartmentEntity;

import jakarta.transaction.Transactional;

@Repository
public interface DepartmentRepository extends JpaRepository<DepartmentEntity, Long> {
    //Optional<DepartmentEntity> findByName(String name);
    //KKPT
    @Query("SELECT d FROM DepartmentEntity d LEFT JOIN FETCH d.subDepartments WHERE d.parentDepartment IS NULL")
    List<DepartmentEntity> findAllParentDepartments();
    
    //TDS
 // Find by code (only active)
    @Query("SELECT d FROM DepartmentEntity d WHERE d.code = :code AND d.isActive = true")
    Optional<DepartmentEntity> findByCode(@Param("code") String code);
    
    // Find by name (only active)
    @Query("SELECT d FROM DepartmentEntity d WHERE d.name = :name AND d.isActive = true")
    Optional<DepartmentEntity> findByName(@Param("name") String name);
    
    // Check if code exists (only active)
    @Query("SELECT CASE WHEN COUNT(d) > 0 THEN true ELSE false END FROM DepartmentEntity d WHERE d.code = :code AND d.isActive = true")
    boolean existsByCode(@Param("code") String code);
    
    // Check if name exists (only active)
    @Query("SELECT CASE WHEN COUNT(d) > 0 THEN true ELSE false END FROM DepartmentEntity d WHERE d.name = :name AND d.isActive = true")
    boolean existsByName(@Param("name") String name);
    
    // Count sub-departments (only active)
    @Query("SELECT COUNT(d) FROM DepartmentEntity d WHERE d.parentDepartment.id = :departmentId AND d.isActive = true")
    long countSubDepartments(@Param("departmentId") Long departmentId);
    
    // Count employees in department (only active)
    @Query("SELECT COUNT(u) FROM UserEntity u WHERE u.department.id = :departmentId AND u.isActive = true")
    long countEmployeesInDepartment(@Param("departmentId") Long departmentId);
    
    // Count KPI assignments
    @Query("SELECT COUNT(k) FROM KpiAssignmentEntity k WHERE k.department.id = :departmentId")
    long countKpiAssignmentsByDepartment(@Param("departmentId") Long departmentId);
    
    // Get all top-level departments (only active)
    @Query("SELECT d FROM DepartmentEntity d WHERE d.parentDepartment IS NULL AND d.isActive = true")
    List<DepartmentEntity> findByParentDepartmentIsNull();
    
    // Get all active departments
    @Query("SELECT d FROM DepartmentEntity d WHERE d.isActive = true")
    List<DepartmentEntity> findAllActive();
    
    // Get all deleted departments (isActive = false)
    @Query("SELECT d FROM DepartmentEntity d WHERE d.isActive = false")
    List<DepartmentEntity> findAllDeleted();
    
    // Get all departments including deleted (for admin/trash view)
    @Query("SELECT d FROM DepartmentEntity d")
    List<DepartmentEntity> findAllIncludingDeleted();
    
    // Soft delete by ID
    @Modifying
    @Transactional
    @Query("UPDATE DepartmentEntity d SET d.isActive = false WHERE d.id = :id")
    void softDeleteById(@Param("id") Long id);
    
    // Restore soft deleted department
    @Modifying
    @Transactional
    @Query("UPDATE DepartmentEntity d SET d.isActive = true WHERE d.id = :id")
    void restoreById(@Param("id") Long id);
    
    //THH
    @Query("SELECT DISTINCT u.department FROM UserEntity u WHERE u.id IN :employeeIds AND u.department IS NOT NULL")
    List<DepartmentEntity> findDistinctByEmployeeIds(@Param("employeeIds") Set<Long> employeeIds);
    
    //Min thant for department comparison report
    
    // Count total employees in department (active only)
       @Query("SELECT COUNT(u) FROM UserEntity u WHERE u.department.id = :departmentId AND u.isActive = true")
       long countActiveEmployeesInDepartment(@Param("departmentId") Long departmentId);

       // Get all active departments with employee count
       @Query("SELECT d FROM DepartmentEntity d WHERE d.isActive = true ORDER BY d.name")
       List<DepartmentEntity> findAllActiveOrderByName();

       // Get department by ID with parent info
       @Query("SELECT d FROM DepartmentEntity d LEFT JOIN FETCH d.parentDepartment WHERE d.id = :id")
       Optional<DepartmentEntity> findByIdWithParent(@Param("id") Long id);
       
}