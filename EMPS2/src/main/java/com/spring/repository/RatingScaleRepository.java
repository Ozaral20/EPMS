
package com.spring.repository;

import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.RatingScaleEntity;

@Repository
public interface RatingScaleRepository extends JpaRepository<RatingScaleEntity, Long> {
    //===========AMMA==============
    List<RatingScaleEntity> findByType(String type);
    
    Optional<RatingScaleEntity> findByTypeAndIsDefaultTrue(String type);
    
    List<RatingScaleEntity> findByIsDefaultTrue();
    
    @Query("SELECT r FROM RatingScaleEntity r WHERE r.type = :type ORDER BY r.isDefault DESC")
    List<RatingScaleEntity> findByTypeOrderByIsDefaultDesc(@Param("type") String type);
    
    boolean existsByType(String type);
    
    Optional<RatingScaleEntity> findFirstByOrderByCreatedAtDesc();
    
    // Check if rating scale is being used in KPI table
    @Query(value = "SELECT COUNT(*) > 0 FROM kpi WHERE rating_scale_id = :scaleId", nativeQuery = true)
    boolean isUsedInKpi(@Param("scaleId") Long scaleId);
    
    // Check if rating scale is being used in Appraisal table
    @Query(value = "SELECT COUNT(*) > 0 FROM appraisals WHERE rating_scale_id = :scaleId", nativeQuery = true)
    boolean isUsedInAppraisal(@Param("scaleId") Long scaleId);
    
    // Check if rating scale is being used in Feedback_360 table
    @Query(value = "SELECT COUNT(*) > 0 FROM feedback_360 WHERE rating_scale_id = :scaleId", nativeQuery = true)
    boolean isUsedInFeedback360(@Param("scaleId") Long scaleId);
    
    // Check if rating scale is being used in Final Report table
    @Query(value = "SELECT COUNT(*) > 0 FROM final_reports WHERE rating_scale_id = :scaleId", nativeQuery = true)
    boolean isUsedInFinalReport(@Param("scaleId") Long scaleId);
    
    //MT
    List<RatingScaleEntity> findByTypeOrderByCreatedAtDesc(String type);
    Optional<RatingScaleEntity> findByIsDefaultTrueAndType(String type);
 
    
    //AMMA
    
    @Query("SELECT COUNT(f) > 0 FROM AppraisalFormTemplateEntity f WHERE f.ratingScaleEntity.id = :scaleId")
    boolean isUsedInAppraisalForm(@Param("scaleId") Long scaleId);
    @Query("SELECT COUNT(f) > 0 FROM Feedback360FormVersionEntity f WHERE f.ratingScaleEntity.id = :scaleId")
    boolean isUsedInFeedback360Form(@Param("scaleId") Long scaleId);
    
    @Query("SELECT COUNT(s) > 0 FROM SelfAssessmentTemplateEntity s WHERE s.ratingScaleEntity.id = :scaleId")
    boolean isUsedInSelfAssessmentTemplate(@Param("scaleId") Long scaleId);
    
    //AMMA
 // Check if rating scale is used in any 360 cycle (DRAFT or ACTIVE)
    @Query("SELECT COUNT(c) > 0 FROM Feedback360CycleEntity c WHERE c.formTemplate IS NOT NULL AND " +
           "EXISTS (SELECT 1 FROM Feedback360FormVersionEntity fv WHERE fv.form.id = c.formTemplate.id AND fv.ratingScaleEntity.id = :scaleId)")
    boolean isUsedInAnyFeedbackCycle(@Param("scaleId") Long scaleId);

    // Check if rating scale is used in ACTIVE cycles only
    @Query("SELECT COUNT(c) > 0 FROM Feedback360CycleEntity c WHERE c.formTemplate IS NOT NULL AND " +
           "c.status = 'ACTIVE' AND " +
           "EXISTS (SELECT 1 FROM Feedback360FormVersionEntity fv WHERE fv.form.id = c.formTemplate.id AND fv.ratingScaleEntity.id = :scaleId)")
    boolean isUsedInActiveFeedbackCycle(@Param("scaleId") Long scaleId);

    // Check if rating scale is used in cycles with submitted responses
    @Query("SELECT COUNT(p) > 0 FROM Feedback360ProviderEntity p WHERE " +
           "p.status = 'SUBMITTED' AND " +
           "EXISTS (SELECT 1 FROM Feedback360FormVersionEntity fv WHERE fv.form.id = p.cycle.formTemplate.id AND fv.ratingScaleEntity.id = :scaleId)")
    boolean isUsedInCycleWithSubmittedResponses(@Param("scaleId") Long scaleId);
    
    
   
}