// com.spring.repository.AppraisalAssignmentRepository.java (Clean - POSITION Only)

package com.spring.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.AppraisalAssignmentEntity;

@Repository
public interface AppraisalAssignmentRepository extends JpaRepository<AppraisalAssignmentEntity, Long> {
    
    // ==================== BASIC FINDERS ====================
    
	List<AppraisalAssignmentEntity> findByActiveStatusTrue();
	
    // ==================== POSITION QUERIES ====================
    
	@Query("SELECT a FROM AppraisalAssignmentEntity a WHERE a.activeStatus = true AND a.position.id = :positionId")
    List<AppraisalAssignmentEntity> findActiveByPositionId(@Param("positionId") Long positionId);
	
	@Query("SELECT a FROM AppraisalAssignmentEntity a WHERE a.activeStatus = true AND a.cycle.id = :cycleId")
    List<AppraisalAssignmentEntity> findActiveByCycleId(@Param("cycleId") Long cycleId);
	
	@Query("SELECT a FROM AppraisalAssignmentEntity a WHERE a.activeStatus = true AND a.position.id = :positionId AND a.cycle.id = :cycleId")
    Optional<AppraisalAssignmentEntity> findActiveByPositionAndCycle(
            @Param("positionId") Long positionId, 
            @Param("cycleId") Long cycleId);
	
	@Query("SELECT a FROM AppraisalAssignmentEntity a WHERE a.activeStatus = true AND a.template.id = :templateId")
    List<AppraisalAssignmentEntity> findActiveByTemplateId(@Param("templateId") Long templateId);

	@Query("SELECT a FROM AppraisalAssignmentEntity a WHERE a.position.id = :positionId")
    List<AppraisalAssignmentEntity> findByPositionId(@Param("positionId") Long positionId);
	
    @Query("SELECT a FROM AppraisalAssignmentEntity a WHERE a.cycle.id = :cycleId")
    List<AppraisalAssignmentEntity> findByCycleId(@Param("cycleId") Long cycleId);
    
    @Query("SELECT a FROM AppraisalAssignmentEntity a " +
            "LEFT JOIN FETCH a.position " +
            "LEFT JOIN FETCH a.template " +
            "LEFT JOIN FETCH a.selfAssessmentTemplate " +
            "WHERE a.cycle.id = :cycleId")
     List<AppraisalAssignmentEntity> findByCycleIdWithDetails(@Param("cycleId") Long cycleId);
    @Query("SELECT a FROM AppraisalAssignmentEntity a WHERE a.activeStatus = true AND a.position.id = :positionId AND a.cycle.id = :cycleId AND a.formType = :formType")
    Optional<AppraisalAssignmentEntity> findActiveByPositionAndCycleAndFormType(
            @Param("positionId") Long positionId, 
            @Param("cycleId") Long cycleId,
            @Param("formType") String formType);
    
 // ✅ Cycle တစ်ခုအတွက် Active Assignment အရေအတွက်
    @Query("SELECT COUNT(a) FROM AppraisalAssignmentEntity a WHERE a.cycle.id = :cycleId AND a.activeStatus = true")
    long countByCycleIdAndActiveStatusTrue(@Param("cycleId") Long cycleId);
    
    // ✅ Cycle List အတွက် Assignment Count တွေ တစ်ခါတည်းရယူ
    @Query("SELECT a.cycle.id, COUNT(a) FROM AppraisalAssignmentEntity a " +
           "WHERE a.cycle.id IN :cycleIds AND a.activeStatus = true " +
           "GROUP BY a.cycle.id")
    List<Object[]> countAssignmentsByCycleIds(@Param("cycleIds") List<Long> cycleIds);
    
    @Query("SELECT COUNT(DISTINCT a.position.id) FROM AppraisalAssignmentEntity a " +
    	       "WHERE a.cycle.id = :cycleId AND a.activeStatus = true")
    	long countDistinctPositionsByCycleId(@Param("cycleId") Long cycleId);

    	/**
    	 * ✅ Cycle List အတွက် Unique Position Count တွေ
    	 */
    	@Query("SELECT a.cycle.id, COUNT(DISTINCT a.position.id) FROM AppraisalAssignmentEntity a " +
    	       "WHERE a.cycle.id IN :cycleIds AND a.activeStatus = true " +
    	       "GROUP BY a.cycle.id")
    	List<Object[]> countDistinctPositionsByCycleIds(@Param("cycleIds") List<Long> cycleIds);
}