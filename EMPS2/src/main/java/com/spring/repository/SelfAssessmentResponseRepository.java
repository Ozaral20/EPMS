package com.spring.repository;

import com.spring.model.SelfAssessmentResponseEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SelfAssessmentResponseRepository extends JpaRepository<SelfAssessmentResponseEntity, Long> {
    
    Optional<SelfAssessmentResponseEntity> findByEmployeeIdAndAppraisalCycleId(Long employeeId, Long cycleId);
    
    List<SelfAssessmentResponseEntity> findByEmployeeId(Long employeeId);
    
    List<SelfAssessmentResponseEntity> findByAppraisalCycleId(Long cycleId);
    
    @Query("SELECT r FROM SelfAssessmentResponseEntity r WHERE r.appraisalCycle.id = :cycleId AND r.status = 'SUBMITTED'")
    List<SelfAssessmentResponseEntity> findSubmittedByCycleId(@Param("cycleId") Long cycleId);
    
    @Query("SELECT r FROM SelfAssessmentResponseEntity r WHERE r.employee.id = :employeeId AND r.status = 'SUBMITTED'")
    List<SelfAssessmentResponseEntity> findSubmittedByEmployeeId(@Param("employeeId") Long employeeId);
    
    boolean existsByEmployeeIdAndAppraisalCycleId(Long employeeId, Long cycleId);
 // Add to SelfAssessmentResponseRepository.java
    Optional<SelfAssessmentResponseEntity> findByAppraisalAssignmentId(Long assignmentId);
}