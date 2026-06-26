package com.spring.repository;

import com.spring.model.PipObjectiveEntity;
import com.spring.model.PipTaskEntity;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface PipTaskRepository extends JpaRepository<PipTaskEntity, Long> {
	
	//KKPT
	List<PipTaskEntity> findByObjectiveId(Long objectiveId);
}