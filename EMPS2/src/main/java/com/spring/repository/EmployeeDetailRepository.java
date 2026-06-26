package com.spring.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.EmployeeDetailEntity;

@Repository
public interface EmployeeDetailRepository extends JpaRepository<EmployeeDetailEntity, Long> {
  Optional<EmployeeDetailEntity> findByUser_Id(Long userId);
  boolean existsByStaffNo(String staffNo);
  
  // ✅ Make sure this method exists
  Optional<EmployeeDetailEntity> findByStaffNo(String staffNo);
  
  // ✅ Alternative: case-insensitive search
  @Query("SELECT e FROM EmployeeDetailEntity e WHERE LOWER(e.staffNo) = LOWER(:staffNo)")
  Optional<EmployeeDetailEntity> findByStaffNoIgnoreCase(@Param("staffNo") String staffNo);
  //KKPT
  Optional<EmployeeDetailEntity> findByUserId(Long userId);
}