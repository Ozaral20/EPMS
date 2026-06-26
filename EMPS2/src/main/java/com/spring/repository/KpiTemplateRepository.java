package com.spring.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.KpiTemplateEntity;
import com.spring.model.TemplateStatus;

import jakarta.transaction.Transactional;

@Repository
public interface KpiTemplateRepository extends JpaRepository<KpiTemplateEntity, Long> {
    
    @Query("SELECT t FROM KpiTemplateEntity t WHERE t.category = :category AND t.status = 'ACTIVE'")
    List<KpiTemplateEntity> findActiveTemplatesByCategory(@Param("category") String category);
    
    @Query("SELECT t FROM KpiTemplateEntity t WHERE t.parentTemplate.id = :parentId ORDER BY t.version DESC")
    List<KpiTemplateEntity> findVersionHistoryByParentId(@Param("parentId") Long parentId);
    
    @Query("SELECT CASE WHEN COUNT(t) > 0 THEN true ELSE false END FROM KpiTemplateEntity t WHERE t.name = :name AND t.status != 'ARCHIVED'")
    boolean existsByName(@Param("name") String name);
    
    @Query("SELECT t FROM KpiTemplateEntity t WHERE t.name = :name AND t.isLatest = true")
    Optional<KpiTemplateEntity> findLatestByName(@Param("name") String name);
    
    @Modifying
    @Transactional
    @Query("UPDATE KpiTemplateEntity t SET t.usageCount = t.usageCount + 1 WHERE t.id = :id")
    void incrementUsageCount(@Param("id") Long id);
    
    @Modifying
    @Transactional
    @Query("UPDATE KpiTemplateEntity t SET t.usageCount = t.usageCount - 1 WHERE t.id = :id AND t.usageCount > 0")
    void decrementUsageCount(@Param("id") Long id);
    
    @Query("SELECT DISTINCT t FROM KpiTemplateEntity t LEFT JOIN FETCH t.kpiDetails WHERE t.id = :id")
    Optional<KpiTemplateEntity> findByIdWithDetails(@Param("id") Long id);
    
    @Query("SELECT t FROM KpiTemplateEntity t WHERE t.name LIKE CONCAT('%', :keyword, '%') AND t.status = 'ACTIVE'")
    List<KpiTemplateEntity> searchByName(@Param("keyword") String keyword);
    
    @Query("SELECT t FROM KpiTemplateEntity t WHERE t.status = 'ACTIVE' ORDER BY t.usageCount DESC")
    List<KpiTemplateEntity> findAllActiveOrderByUsageCountDesc();
    
    // ✅ FIXED: Added LEFT JOIN FETCH t.createdByAdmin
    @Query("SELECT DISTINCT t FROM KpiTemplateEntity t " +
           "LEFT JOIN FETCH t.createdByAdmin " +
           "WHERE t.status = 'ACTIVE' ORDER BY t.createdAt DESC")
    List<KpiTemplateEntity> findAllActiveTemplates();

    // ✅ FIXED: Added LEFT JOIN FETCH t.createdByAdmin
    @Query("SELECT DISTINCT t FROM KpiTemplateEntity t " +
           "LEFT JOIN FETCH t.createdByAdmin " +
           "WHERE t.status = 'INACTIVE' ORDER BY t.createdAt DESC")
    List<KpiTemplateEntity> findAllInactiveTemplates();

    // ✅ FIXED: Added LEFT JOIN FETCH t.createdByAdmin
    @Query("SELECT DISTINCT t FROM KpiTemplateEntity t " +
           "LEFT JOIN FETCH t.createdByAdmin " +
           "WHERE t.status != 'ARCHIVED'")
    List<KpiTemplateEntity> findAllNonArchived();
    
    // ✅ FIXED: Get templates by cycle ID with FETCH
    @Query("SELECT DISTINCT cta.template FROM CycleTemplateAssignmentEntity cta " +
           "LEFT JOIN FETCH cta.template.createdByAdmin " +
           "WHERE cta.cycle.id = :cycleId AND cta.isActive = true")
    List<KpiTemplateEntity> findByCycleId(@Param("cycleId") Long cycleId);

    // ✅ FIXED: Get templates by cycle ID with status filter and FETCH
    @Query("SELECT DISTINCT cta.template FROM CycleTemplateAssignmentEntity cta " +
           "LEFT JOIN FETCH cta.template.createdByAdmin " +
           "WHERE cta.cycle.id = :cycleId AND cta.isActive = true AND cta.template.status = :status")
    List<KpiTemplateEntity> findByCycleIdAndStatus(@Param("cycleId") Long cycleId, 
                                                    @Param("status") String status);
    //AMMA
    List<KpiTemplateEntity> findAllByOrderByCreatedAtDesc();
    //AMMA
    List<KpiTemplateEntity> findByStatus(TemplateStatus status);
    //===============================By AMMA ===========================

    @Query("SELECT DISTINCT t FROM KpiTemplateEntity t " +
           "LEFT JOIN FETCH t.createdByAdmin " +
           "ORDER BY t.createdAt DESC")
    Page<KpiTemplateEntity> findAllWithFetch(Pageable pageable);
    
    @Query("SELECT DISTINCT t FROM KpiTemplateEntity t " +
           "LEFT JOIN FETCH t.createdByAdmin " +
           "WHERE t.status = :status")
    Page<KpiTemplateEntity> findByStatusWithFetch(@Param("status") TemplateStatus status, Pageable pageable);
    
    @Query("SELECT DISTINCT t FROM KpiTemplateEntity t " +
           "LEFT JOIN FETCH t.createdByAdmin " +
           "WHERE LOWER(t.name) LIKE LOWER(CONCAT('%', :name, '%'))")
    Page<KpiTemplateEntity> findByNameContainingIgnoreCaseWithFetch(@Param("name") String name, Pageable pageable);
    
    @Query("SELECT DISTINCT t FROM KpiTemplateEntity t " +
           "LEFT JOIN FETCH t.createdByAdmin " +
           "WHERE t.status = :status AND LOWER(t.name) LIKE LOWER(CONCAT('%', :name, '%'))")
    Page<KpiTemplateEntity> findByStatusAndNameContainingIgnoreCaseWithFetch(
            @Param("status") TemplateStatus status, 
            @Param("name") String name, 
            Pageable pageable);
    long countByStatus(TemplateStatus status);
    
 // Add this to KpiTemplateRepository.java
    @Query("SELECT DISTINCT t FROM KpiTemplateEntity t " +
           "LEFT JOIN FETCH t.createdByAdmin " +
           "WHERE t.status = :status")
    List<KpiTemplateEntity> findByStatusWithFetch(@Param("status") TemplateStatus status);
}