// com.spring.repository.AppraisalTemplateRepository.java
package com.spring.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.AppraisalTemplateEntity;

@Repository
public interface AppraisalTemplateRepository extends JpaRepository<AppraisalTemplateEntity, Long> {
    
    Optional<AppraisalTemplateEntity> findByNameAndIsLatestTrue(String name);
    
    List<AppraisalTemplateEntity> findByIsLatestTrueOrderByCreatedAtDesc();
    
    @Query("SELECT a FROM AppraisalTemplateEntity a WHERE a.parentTemplate.id = :parentId ORDER BY a.version DESC")
    List<AppraisalTemplateEntity> findAllVersionsByParentId(@Param("parentId") Long parentId);
}