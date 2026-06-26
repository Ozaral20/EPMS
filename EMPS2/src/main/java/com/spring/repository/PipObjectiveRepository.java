package com.spring.repository;

import com.spring.model.PerformanceImprovementPlanEntity;
import com.spring.model.PipObjectiveEntity;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface PipObjectiveRepository extends JpaRepository<PipObjectiveEntity, Long> {
	
	//KKPT
	 List<PipObjectiveEntity> findByPipIdOrderByOrderIndexAsc(Long pipId);
	 int countByPipId(Long pipId);
	 @Query("SELECT COALESCE(AVG(po.progressPercentage), 0) FROM PipObjectiveEntity po WHERE po.pip.id = :pipId")
	 Double calculateOverallProgressByPipId(@Param("pipId") Long pipId);
	 
	 @Query("SELECT po FROM PipObjectiveEntity po WHERE po.pip.id = :pipId AND (po.extensionCount > 0 OR po.extendedTargetCompletionDate IS NOT NULL)")
	    List<PipObjectiveEntity> findExtendedObjectivesByPipId(@Param("pipId") Long pipId);
}
