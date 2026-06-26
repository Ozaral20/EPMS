// com.spring.repository.AppraisalFormTemplateRepository.java
package com.spring.repository;

import com.spring.model.AppraisalFormTemplateEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AppraisalFormTemplateRepository extends JpaRepository<AppraisalFormTemplateEntity, Long> {
    
    List<AppraisalFormTemplateEntity> findByIsActiveTrueOrderByCreatedAtDesc();
    
   Optional<AppraisalFormTemplateEntity> findByNameAndIsActiveTrue(String name);
    
    @Query("SELECT a FROM AppraisalFormTemplateEntity a WHERE a.isActive = true AND a.name LIKE %:name%")
    List<AppraisalFormTemplateEntity> searchByName(@Param("name") String name);
    
   boolean existsByNameAndIsActiveTrue(String name);
 // ✅ Find forms that use a specific formula
    List<AppraisalFormTemplateEntity> findByFormulaConfigId(Long formulaConfigId);
    
    @Query("SELECT f FROM AppraisalFormTemplateEntity f WHERE f.isActive = true AND f.formulaConfig IS NOT NULL")
    List<AppraisalFormTemplateEntity> findAllActiveWithFormula();
    List<AppraisalFormTemplateEntity> findByNameOrderByVersionDesc(String name);
    @Query("SELECT f FROM AppraisalFormTemplateEntity f WHERE f.name = :name ORDER BY f.version DESC")
    List<AppraisalFormTemplateEntity> findAllVersionsByName(@Param("name") String name);
    long countByFormulaConfigId(Long formulaConfigId);

    //add version by Minthant
    
    // ✅ Get specific version
    @Query("SELECT f FROM AppraisalFormTemplateEntity f WHERE f.name = :name AND f.version = :version")
    Optional<AppraisalFormTemplateEntity> findByVersion(@Param("name") String name, @Param("version") Integer version);
    
    // ✅ Get latest version
    @Query("SELECT f FROM AppraisalFormTemplateEntity f WHERE f.name = :name AND f.isActive = true ORDER BY f.version DESC")
    Optional<AppraisalFormTemplateEntity> findLatestActiveVersion(@Param("name") String name);
    
    // ✅ Get child versions (versions that have this as parent)
    List<AppraisalFormTemplateEntity> findByParentTemplateId(Long parentTemplateId);
}