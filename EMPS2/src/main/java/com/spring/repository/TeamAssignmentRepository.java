package com.spring.repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.spring.model.TeamAssignmentEntity;
import com.spring.model.TeamAssignmentStatus;
import com.spring.model.UserEntity;

@Repository
public interface TeamAssignmentRepository extends JpaRepository<TeamAssignmentEntity, Long> {

    Optional<TeamAssignmentEntity> findByIdAndIsDeletedFalse(Long id);
    
    List<TeamAssignmentEntity> findByManagerIdAndIsDeletedFalse(Long managerId);
    
    List<TeamAssignmentEntity> findByStatusAndIsDeletedFalse(TeamAssignmentStatus status);
    
    boolean existsByTeamNameAndIsDeletedFalse(String teamName);
    
    long countByStatusAndIsDeletedFalse(TeamAssignmentStatus status);
    
    @Query(value = "SELECT COUNT(*) FROM team_assignments WHERE is_deleted = 1", nativeQuery = true)
    long countDeleted();
    
    @Query("SELECT t FROM TeamAssignmentEntity t WHERE t.isDeleted = true")
    Page<TeamAssignmentEntity> findAllDeleted(Pageable pageable);
    
    @Query(value = "SELECT * FROM team_assignments WHERE is_deleted = 1", 
           countQuery = "SELECT COUNT(*) FROM team_assignments WHERE is_deleted = 1",
           nativeQuery = true)
    Page<TeamAssignmentEntity> findAllDeletedNative(Pageable pageable);
    
    @Query("SELECT t FROM TeamAssignmentEntity t WHERE " +
           "t.status = :status AND " +
           "t.effectiveTo <= :now AND " +
           "t.isDeleted = false")
    List<TeamAssignmentEntity> findByStatusAndEffectiveToBeforeAndIsDeletedFalse(
        @Param("status") TeamAssignmentStatus status,
        @Param("now") LocalDateTime now);
    
    @Query("SELECT COUNT(t) FROM TeamAssignmentEntity t WHERE " +
           "t.status = :status AND " +
           "t.effectiveTo <= :now AND " +
           "t.isDeleted = false")
    long countByStatusAndEffectiveToBeforeAndIsDeletedFalse(
        @Param("status") TeamAssignmentStatus status,
        @Param("now") LocalDateTime now);
    
    @Modifying
    @Transactional
    @Query("UPDATE TeamAssignmentEntity t SET " +
           "t.status = 'INACTIVE', " +
           "t.isActive = false, " +
           "t.updatedAt = CURRENT_TIMESTAMP " +
           "WHERE t.status = 'ACTIVE' AND " +
           "t.effectiveTo <= :now AND " +
           "t.isDeleted = false")
    int deactivateExpiredAssignments(@Param("now") LocalDateTime now);
    
    // ✅ FIXED: Use manager.id correctly
    @Query("SELECT t FROM TeamAssignmentEntity t WHERE " +
           "(:teamName IS NULL OR LOWER(t.teamName) LIKE LOWER(CONCAT('%', :teamName, '%'))) AND " +
           "(:departmentName IS NULL OR LOWER(t.departmentName) LIKE LOWER(CONCAT('%', :departmentName, '%'))) AND " +
           "(:managerId IS NULL OR t.manager.id = :managerId) AND " +
           "(:status IS NULL OR t.status = :status) AND " +
           "(:isActive IS NULL OR t.isActive = :isActive) AND " +
           "t.isDeleted = false")
    Page<TeamAssignmentEntity> findAllWithFilters(@Param("teamName") String teamName,
                                                   @Param("departmentName") String departmentName,
                                                   @Param("managerId") Long managerId,
                                                   @Param("status") TeamAssignmentStatus status,
                                                   @Param("isActive") Boolean isActive,
                                                   Pageable pageable);
    
    // ✅ ADD: Simplified query without filters (fallback)
    @Query("SELECT t FROM TeamAssignmentEntity t WHERE t.isDeleted = false ORDER BY t.assignedAt DESC")
    Page<TeamAssignmentEntity> findAllNonDeleted(Pageable pageable);
 // In TeamAssignmentRepository.java
    @Query(value = "SELECT * FROM team_assignments WHERE is_deleted = true " +
    	       "AND (:teamName IS NULL OR LOWER(team_name) LIKE LOWER(CONCAT('%', :teamName, '%'))) " +
    	       "AND (:departmentName IS NULL OR LOWER(department_name) LIKE LOWER(CONCAT('%', :departmentName, '%'))) " +
    	       "AND (:managerId IS NULL OR manager_id = :managerId)",
    	       nativeQuery = true)
    	Page<TeamAssignmentEntity> findDeletedWithFilters(
    	        @Param("teamName") String teamName,
    	        @Param("departmentName") String departmentName,
    	        @Param("managerId") Long managerId,
    	        Pageable pageable);
 // Add this method to TeamAssignmentRepository
    @Query("SELECT t FROM TeamAssignmentEntity t WHERE t.isDeleted = true")
    List<TeamAssignmentEntity> findAllDeletedSimple();
    
    @Query("SELECT t FROM TeamAssignmentEntity t")
    List<TeamAssignmentEntity> findAllWithDeleted();
    
    // ✅ ADD: Count method that handles null safely
    default long countByStatusSafely(String status) {
        try {
            if (status == null || status.isEmpty()) {
                return 0;
            }
            TeamAssignmentStatus statusEnum = TeamAssignmentStatus.valueOf(status);
            return countByStatusAndIsDeletedFalse(statusEnum);
        } catch (IllegalArgumentException e) {
            return 0;
        }
    }
    
    //AMMA
    @Query(value = "SELECT * FROM team_assignments WHERE id = :id", nativeQuery = true)
    Optional<TeamAssignmentEntity> findByIdIncludingDeleted(@Param("id") Long id);
    
    //AMMA
 // In TeamAssignmentRepository.java
 // In TeamAssignmentRepository.java

    @Query("SELECT t FROM TeamAssignmentEntity t WHERE t.isDeleted = false " +
           "AND (:teamName IS NULL OR LOWER(t.teamName) LIKE LOWER(CONCAT('%', :teamName, '%'))) " +
           "AND (:departmentName IS NULL OR LOWER(t.departmentName) LIKE LOWER(CONCAT('%', :departmentName, '%'))) " +
           "AND (:managerId IS NULL OR t.manager.id = :managerId) " +
           "AND (:status IS NULL OR t.status = :status) " +
           "AND (:fromDate IS NULL OR DATE(t.effectiveFrom) >= :fromDate) " +
           "AND (:toDate IS NULL OR DATE(t.effectiveFrom) <= :toDate)")
    Page<TeamAssignmentEntity> findWithFilters(
            @Param("teamName") String teamName,
            @Param("departmentName") String departmentName,
            @Param("managerId") Long managerId,
            @Param("status") TeamAssignmentStatus status,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate,
            Pageable pageable);

    @Query("SELECT COUNT(rl) FROM ReportingLineEntity rl WHERE rl.teamAssignment.id = :teamId AND rl.effectiveTo IS NULL")
    int countActiveByTeamAssignmentId(@Param("teamId") Long teamId);
    
    List<TeamAssignmentEntity> findAllByIsDeletedFalse();
    
 // Add this method to TeamAssignmentRepository.java
    @Query("SELECT t FROM TeamAssignmentEntity t WHERE t.isDeleted = false")
    List<TeamAssignmentEntity> findAllActiveTeams();
    
 // For debugging - native query
    @Query(value = "SELECT * FROM team_assignments WHERE is_deleted = 0", nativeQuery = true)
    List<TeamAssignmentEntity> findAllActiveTeamsNative();
    
  //TDS added
    // ✅ Get all managers - Native Query
       @Query(value = "SELECT DISTINCT t.manager_id as managerId, " +
              "u.staff_name as managerName, " +
              "u.staff_no as managerStaffNo " +
              "FROM team_assignments t " +
              "JOIN users u ON u.id = t.manager_id " +
              "WHERE t.is_deleted = 0",
              nativeQuery = true)
       List<Object[]> findAllManagersNative();

       // ✅ Get managers by department - Native Query
       @Query(value = "SELECT DISTINCT t.manager_id as managerId, " +
              "u.staff_name as managerName, " +
              "u.staff_no as managerStaffNo " +
              "FROM team_assignments t " +
              "JOIN users u ON u.id = t.manager_id " +
              "WHERE t.department_name = :departmentName AND t.is_deleted = 0",
              nativeQuery = true)
       List<Object[]> findManagersByDepartmentNative(@Param("departmentName") String departmentName);    // ✅ Get team members where this user is the PRIMARY manager
       @Query("SELECT DISTINCT rl.subordinate FROM ReportingLineEntity rl " +
              "WHERE rl.manager.id = :managerId " +
              "AND rl.isPrimary = true " +
              "AND rl.effectiveTo IS NULL")
       List<UserEntity> findSubordinatesByPrimaryManager(@Param("managerId") Long managerId);
       
}