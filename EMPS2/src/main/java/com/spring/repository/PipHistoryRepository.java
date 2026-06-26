package com.spring.repository;

import com.spring.model.PerformanceImprovementPlanEntity;
import com.spring.model.PipHistoryEntity;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PipHistoryRepository extends JpaRepository<PipHistoryEntity, Long> {
	
	//KKPT
	List<PipHistoryEntity> findByPipIdOrderByPerformedAtDesc(Long pipId);
	 List<PipHistoryEntity> findByPipId(Long pipId);
	
}