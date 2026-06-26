package com.spring.repository;

import com.spring.model.EmployeePermissionEntity;
import com.spring.model.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface EmployeePermissionRepository extends JpaRepository<EmployeePermissionEntity, Long> {
    
    List<EmployeePermissionEntity> findByUser(UserEntity user);
    
    List<EmployeePermissionEntity> findByUserId(Long userId);
    
    @Modifying
    @Transactional
    @Query("DELETE FROM EmployeePermissionEntity ep WHERE ep.user.id = :userId")
    void deleteByUserId(@Param("userId") Long userId);
    
    @Query("SELECT ep FROM EmployeePermissionEntity ep " +
           "LEFT JOIN FETCH ep.permission p " +
           "WHERE ep.user.id = :userId")
    List<EmployeePermissionEntity> findByUserIdWithPermissions(@Param("userId") Long userId);
    
    @Query("SELECT ep FROM EmployeePermissionEntity ep WHERE ep.action = :action")
    List<EmployeePermissionEntity> findByAction(@Param("action") String action);
    
    boolean existsByUserIdAndPermissionIdAndAction(Long userId, Long permissionId, String action);
}