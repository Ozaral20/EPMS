package com.spring.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.PositionEntity;
import com.spring.model.RolePermissionEntity;

import jakarta.transaction.Transactional;

@Repository
public interface RolePermissionRepository extends JpaRepository<RolePermissionEntity, Long> {
    
    List<RolePermissionEntity> findByPosition(PositionEntity position);
    
    List<RolePermissionEntity> findByPositionId(Long positionId);
    
    Optional<RolePermissionEntity> findByPositionIdAndPermissionId(Long positionId, Long permissionId);
    
    @Modifying
    @Transactional
    @Query("DELETE FROM RolePermissionEntity rp WHERE rp.position.id = :positionId")
    void deleteByPositionId(Long positionId);
    
    boolean existsByPositionIdAndPermissionId(Long positionId, Long permissionId);
    
    long countByPositionId(Long positionId);
    
    // ✅ Get all permissions with grant status for a position
    @Query("SELECT rp FROM RolePermissionEntity rp " +
           "LEFT JOIN FETCH rp.permission p " +
           "WHERE rp.position.id = :positionId")
    List<RolePermissionEntity> findByPositionIdWithPermission(@Param("positionId") Long positionId);
    
    // ✅ Check if position has permission template
    @Query("SELECT CASE WHEN COUNT(rp) > 0 THEN true ELSE false END " +
           "FROM RolePermissionEntity rp WHERE rp.position.id = :positionId")
    boolean hasPermissionTemplate(@Param("positionId") Long positionId);
}