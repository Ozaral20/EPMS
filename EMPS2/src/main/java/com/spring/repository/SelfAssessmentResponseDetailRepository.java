package com.spring.repository;

import com.spring.model.SelfAssessmentResponseDetailEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SelfAssessmentResponseDetailRepository extends JpaRepository<SelfAssessmentResponseDetailEntity, Long> {
    
    List<SelfAssessmentResponseDetailEntity> findByResponseId(Long responseId);
    
    void deleteByResponseId(Long responseId);
}