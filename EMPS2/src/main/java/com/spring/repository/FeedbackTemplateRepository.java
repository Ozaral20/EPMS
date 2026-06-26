package com.spring.repository;

import com.spring.model.FeedbackTemplateEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface FeedbackTemplateRepository extends JpaRepository<FeedbackTemplateEntity, Long> {

    // Get all active and non-deleted templates (for manager dropdown)
    @Query("SELECT t FROM FeedbackTemplateEntity t WHERE t.isDeleted = false AND t.isActive = true ORDER BY t.usageCount DESC")
    List<FeedbackTemplateEntity> findActiveTemplates();

    // Get all templates with pagination (excluding deleted)
    @Query("SELECT t FROM FeedbackTemplateEntity t WHERE t.isDeleted = false")
    Page<FeedbackTemplateEntity> findAllActive(Pageable pageable);

    // Search templates by title
    @Query("SELECT t FROM FeedbackTemplateEntity t WHERE t.isDeleted = false AND LOWER(t.title) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<FeedbackTemplateEntity> searchTemplates(@Param("keyword") String keyword, Pageable pageable);

    // Filter by type/category
    @Query("SELECT t FROM FeedbackTemplateEntity t WHERE t.isDeleted = false AND t.type = :type")
    Page<FeedbackTemplateEntity> findByType(@Param("type") String type, Pageable pageable);

    // Increment usage count when template is used
    @Modifying
    @Transactional
    @Query("UPDATE FeedbackTemplateEntity t SET t.usageCount = t.usageCount + 1 WHERE t.id = :templateId")
    void incrementUsageCount(@Param("templateId") Long templateId);
}