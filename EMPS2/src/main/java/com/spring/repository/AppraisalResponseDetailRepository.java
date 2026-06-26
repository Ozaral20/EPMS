package com.spring.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.AppraisalResponseDetailEntity;

import jakarta.transaction.Transactional;

@Repository
public interface AppraisalResponseDetailRepository extends JpaRepository<AppraisalResponseDetailEntity, Long> {
	
List<AppraisalResponseDetailEntity> findByResponseId(Long responseId);
    
    @Modifying
    @Transactional
    @Query("DELETE FROM AppraisalResponseDetailEntity d WHERE d.response.id = :responseId")
    void deleteByResponseId(@Param("responseId") Long responseId);
}
