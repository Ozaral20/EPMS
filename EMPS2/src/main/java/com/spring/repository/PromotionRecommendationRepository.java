package com.spring.repository;

import com.spring.model.FinalPerformanceRatingEntity;
import com.spring.model.PromotionRecommendationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface PromotionRecommendationRepository extends JpaRepository<PromotionRecommendationEntity, Long> {

    Optional<PromotionRecommendationEntity> findByAppraisalCycleIdAndEmployeeId(Long cycleId, Long employeeId);

    
    List<PromotionRecommendationEntity> findByAppraisalCycleIdOrderByRatingValueDesc(Long cycleId);

    boolean existsByAppraisalCycleIdAndEmployeeId(Long cycleId, Long employeeId);
 // PromotionRecommendationRepository.java ထဲမှာ ဒီ method ရှိရမယ်
    List<PromotionRecommendationEntity> findByAppraisalCycleId(Long cycleId);

    @Modifying
    @Transactional
    @Query("UPDATE PromotionRecommendationEntity p SET p.hrNotes = :notes, p.updatedAt = CURRENT_TIMESTAMP WHERE p.id = :id")
    int updateHrNotes(@Param("id") Long id, @Param("notes") String notes);

    @Modifying
    @Transactional
    @Query("UPDATE PromotionRecommendationEntity p SET p.finalRecommendation = :recommendation, p.overrideReason = :reason, p.updatedAt = CURRENT_TIMESTAMP WHERE p.id = :id")
    int overrideRecommendation(@Param("id") Long id, 
                               @Param("recommendation") String recommendation, 
                               @Param("reason") String reason);

    @Modifying
    @Transactional
    @Query("UPDATE PromotionRecommendationEntity p SET p.recommendedPosition = :position, p.recommendedLevel = :level, p.updatedAt = CURRENT_TIMESTAMP WHERE p.id = :id")
    int updateRecommendedPositionAndLevel(@Param("id") Long id, 
                                          @Param("position") String position, 
                                          @Param("level") String level);

    @Query("SELECT COUNT(p) FROM PromotionRecommendationEntity p WHERE p.appraisalCycleId = :cycleId AND p.finalRecommendation = :recommendation")
    int countByCycleAndRecommendation(@Param("cycleId") Long cycleId, @Param("recommendation") String recommendation);
}