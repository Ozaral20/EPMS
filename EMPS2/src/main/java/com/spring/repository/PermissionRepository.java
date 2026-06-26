package com.spring.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.LevelCode;
import com.spring.model.PermissionEntity;

@Repository
public interface PermissionRepository extends JpaRepository<PermissionEntity, Long> {
  
	    @Query(value = "SELECT DISTINCT p.* FROM permissions p " +
	           "WHERE p.id IN (" +
	           "  SELECT rp.permission_id FROM role_permissions rp " +
	           "  WHERE rp.position_id = :positionId AND rp.is_granted = true" +
	           "  AND rp.permission_id NOT IN (" +
	           "    SELECT ep.permission_id FROM employee_permissions ep " +
	           "    WHERE ep.user_id = :userId AND ep.action = 'DENY'" +
	           "  )" +
	           "  UNION" +
	           "  SELECT ep.permission_id FROM employee_permissions ep " +
	           "  WHERE ep.user_id = :userId AND ep.action = 'GRANT'" +
	           ")", nativeQuery = true)
	    List<PermissionEntity> findEffectivePermissionsNative(
	        @Param("userId") Long userId, 
	        @Param("positionId") Long positionId);
	
    //Min thant add
Optional<PermissionEntity> findByModuleAndAction(String module, String action);
    
    List<PermissionEntity> findAllByOrderByModuleAscActionAsc();
    
    List<PermissionEntity> findByModule(String module);
    // ✅ Add this method to get permissions by position ID
    @Query("SELECT DISTINCT p FROM PermissionEntity p " +
           "JOIN RolePermissionEntity rp ON rp.permission.id = p.id " +
           "WHERE rp.position.id = :positionId AND rp.isGranted = true")
    List<PermissionEntity> findPermissionsByPositionId(@Param("positionId") Long positionId);
    
    //MT
    @Query("SELECT p.dataScope FROM PermissionEntity p " +
            "WHERE p.module = :module AND p.action = 'READ' " +
            "AND p.id IN (" +
            "  SELECT rp.permission.id FROM RolePermissionEntity rp " +
            "  WHERE rp.position.id = :positionId AND rp.isGranted = true" +
            "  AND rp.permission.id NOT IN (" +
            "    SELECT ep.permission.id FROM EmployeePermissionEntity ep " +
            "    WHERE ep.user.id = :userId AND ep.action = 'DENY'" +
            "  )" +
            "  UNION " +
            "  SELECT ep.permission.id FROM EmployeePermissionEntity ep " +
            "  WHERE ep.user.id = :userId AND ep.action = 'GRANT'" +
            ")")
     String getUserDataScopeForModule(
         @Param("userId") Long userId,
         @Param("positionId") Long positionId,
         @Param("module") String module);
    
    
    //mt
 // ✅ Get employee's position ID
    @Query("SELECT u.position.id FROM UserEntity u WHERE u.id = :userId")
    Long findPositionIdByUserId(@Param("userId") Long userId);
    
    // ✅ Get employee's data scope from employee_permissions (override)
    @Query("SELECT ep.permission.dataScope FROM EmployeePermissionEntity ep " +
           "WHERE ep.user.id = :userId " +
           "AND ep.permission.module = :module " +
           "AND ep.permission.action = 'VIEW_RESULT' " +
           "AND ep.action = 'GRANT'")
    String getEmployeeDataScopeForModule(@Param("userId") Long userId, 
                                          @Param("module") String module);
    
    // ✅ Get position's data scope from role_permissions
    @Query("SELECT rp.permission.dataScope FROM RolePermissionEntity rp " +
           "WHERE rp.position.id = :positionId " +
           "AND rp.permission.module = :module " +
           "AND rp.permission.action = 'VIEW_RESULT' " +
           "AND rp.isGranted = true")
    String getPositionDataScopeForModule(@Param("positionId") Long positionId, 
                                          @Param("module") String module);
}
