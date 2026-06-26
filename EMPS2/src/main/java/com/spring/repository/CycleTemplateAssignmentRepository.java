package com.spring.repository;

import com.spring.model.CycleTemplateAssignmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CycleTemplateAssignmentRepository extends JpaRepository<CycleTemplateAssignmentEntity, Long> {
    
    @Query("SELECT cta FROM CycleTemplateAssignmentEntity cta " +
           "WHERE cta.cycle.id = :cycleId AND cta.template.id = :templateId")
    Optional<CycleTemplateAssignmentEntity> findByCycleIdAndTemplateId(
        @Param("cycleId") Long cycleId, 
        @Param("templateId") Long templateId);
    
    @Query("SELECT cta FROM CycleTemplateAssignmentEntity cta " +
           "LEFT JOIN FETCH cta.template " +
           "WHERE cta.cycle.id = :cycleId AND cta.isActive = true")
    List<CycleTemplateAssignmentEntity> findActiveByCycleId(@Param("cycleId") Long cycleId);
    
    @Query("SELECT cta.template.id FROM CycleTemplateAssignmentEntity cta " +
           "WHERE cta.cycle.id = :cycleId")
    List<Long> findTemplateIdsByCycleId(@Param("cycleId") Long cycleId);
    
    @Query("SELECT cta FROM CycleTemplateAssignmentEntity cta " +
           "WHERE cta.template.id = :templateId")
    List<CycleTemplateAssignmentEntity> findByTemplateId(@Param("templateId") Long templateId);
    
 // AMMA
    boolean existsByCycleIdAndTemplateId(Long cycleId, Long templateId);
}