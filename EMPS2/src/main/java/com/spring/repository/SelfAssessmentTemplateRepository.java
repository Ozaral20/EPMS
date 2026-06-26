package com.spring.repository;

import com.spring.model.SelfAssessmentTemplateEntity;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SelfAssessmentTemplateRepository extends JpaRepository<SelfAssessmentTemplateEntity, Long> {
    
    Optional<SelfAssessmentTemplateEntity> findByName(String name);
    
    List<SelfAssessmentTemplateEntity> findByIsActiveTrue(Sort sort);
    
    @Query("SELECT t FROM SelfAssessmentTemplateEntity t WHERE t.isActive = true ORDER BY t.createdAt DESC")
    List<SelfAssessmentTemplateEntity> findAllActive();
    
    @Query("SELECT t FROM SelfAssessmentTemplateEntity t WHERE t.name LIKE %:keyword% ORDER BY t.createdAt DESC")
    List<SelfAssessmentTemplateEntity> searchByName(@Param("keyword") String keyword);
    
    // for version MT
    List<SelfAssessmentTemplateEntity> findByParentTemplateId(Long parentTemplateId);

    @Query("SELECT s FROM SelfAssessmentTemplateEntity s WHERE s.name = :name ORDER BY s.version DESC")
    List<SelfAssessmentTemplateEntity> findAllVersionsByName(@Param("name") String name);
}