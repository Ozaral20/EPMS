// com.spring.repository.AppraisalTemplateDetailRepository.java
package com.spring.repository;

import com.spring.model.AppraisalTemplateDetailEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Repository
public interface AppraisalTemplateDetailRepository extends JpaRepository<AppraisalTemplateDetailEntity, Long> {
    
    List<AppraisalTemplateDetailEntity> findByTemplateIdOrderBySortOrderAsc(Long templateId);
    
    @Modifying
    @Transactional
    @Query("DELETE FROM AppraisalTemplateDetailEntity a WHERE a.template.id = :templateId")
    void deleteByTemplateId(@Param("templateId") Long templateId);
    
    @Query("SELECT d FROM AppraisalTemplateDetailEntity d WHERE d.template.id = :templateId AND d.criteriaName = :criteriaName")
    List<AppraisalTemplateDetailEntity> findByTemplateIdAndCriteriaName(
            @Param("templateId") Long templateId, 
            @Param("criteriaName") String criteriaName);
    
    @Query("SELECT d FROM AppraisalTemplateDetailEntity d WHERE d.template.id = :templateId AND d.sectionName = :sectionName")
    List<AppraisalTemplateDetailEntity> findByTemplateIdAndSectionName(
            @Param("templateId") Long templateId, 
            @Param("sectionName") String sectionName);
}