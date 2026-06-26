package com.spring.repository;

import com.spring.model.KpiResultDetailEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import jakarta.transaction.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface KpiResultDetailRepository extends JpaRepository<KpiResultDetailEntity, Long> {
    
    // EPMS-4.04: Get all result details by result ID
    @Query("SELECT rd FROM KpiResultDetailEntity rd WHERE rd.result.id = :resultId")
    List<KpiResultDetailEntity> findByResultId(@Param("resultId") Long resultId);
    
    // ✅ NEW: Get result detail by ID with result (for validation)
    @Query("SELECT rd FROM KpiResultDetailEntity rd WHERE rd.id = :id")
    Optional<KpiResultDetailEntity> findByIdWithResult(@Param("id") Long id);
 // KpiResultDetailRepository.java
    Optional<KpiResultDetailEntity> findByResultIdAndTemplateDetailId(Long resultId, Long templateDetailId);
    // EPMS-4.04: Update actual value and recalculate scores
    @Modifying
    @Transactional
    @Query("UPDATE KpiResultDetailEntity rd SET rd.actualValue = :actualValue, " +
           "rd.scorePercent = :scorePercent, rd.weightedScore = :weightedScore WHERE rd.id = :id")
    void updateActualAndScores(@Param("id") Long id,
                               @Param("actualValue") BigDecimal actualValue,
                               @Param("scorePercent") BigDecimal scorePercent,
                               @Param("weightedScore") BigDecimal weightedScore);
    
    // ✅ NEW: Batch update actual values (more efficient)
    @Modifying
    @Transactional
    @Query("UPDATE KpiResultDetailEntity rd SET " +
           "rd.actualValue = CASE WHEN rd.id IN :ids THEN :actualValues END, " +
           "rd.scorePercent = CASE WHEN rd.id IN :ids THEN :scorePercents END, " +
           "rd.weightedScore = CASE WHEN rd.id IN :ids THEN :weightedScores END " +
           "WHERE rd.id IN :ids")
    void batchUpdateActualAndScores(@Param("ids") List<Long> ids,
                                    @Param("actualValues") List<BigDecimal> actualValues,
                                    @Param("scorePercents") List<BigDecimal> scorePercents,
                                    @Param("weightedScores") List<BigDecimal> weightedScores);
    
    // EPMS-4.05: Delete by result ID (for recalculation)
    @Modifying
    @Transactional
    @Query("DELETE FROM KpiResultDetailEntity rd WHERE rd.result.id = :resultId")
    void deleteByResultId(@Param("resultId") Long resultId);
 // Add this method to KpiResultDetailRepository.java
    @Modifying
    @Transactional
    @Query("UPDATE KpiResultDetailEntity rd SET rd.updatedAt = :updatedAt WHERE rd.id = :id")
    void updateUpdatedAt(@Param("id") Long id, @Param("updatedAt") LocalDateTime updatedAt);
    // ✅ NEW: Get count of details by result ID
    @Query("SELECT COUNT(rd) FROM KpiResultDetailEntity rd WHERE rd.result.id = :resultId")
    int countByResultId(@Param("resultId") Long resultId);
    //AMMA
    @Query("SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END FROM KpiResultDetailEntity r WHERE r.templateDetail.template.id = :templateId")
    boolean existsByTemplateDetail_Template_Id(@Param("templateId") Long templateId);
    //AMMA
    @Query("SELECT rd FROM KpiResultDetailEntity rd " +
            "WHERE rd.result.id = :resultId AND rd.customDetail.id = :customDetailId")
     Optional<KpiResultDetailEntity> findByResultIdAndCustomDetailId(
         @Param("resultId") Long resultId, 
         @Param("customDetailId") Long customDetailId);
}