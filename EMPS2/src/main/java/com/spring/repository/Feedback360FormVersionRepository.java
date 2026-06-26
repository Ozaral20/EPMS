//package com.spring.repository;
//
//import com.spring.model.Feedback360FormVersionEntity;
//import org.springframework.data.jpa.repository.JpaRepository;
//import org.springframework.data.jpa.repository.Modifying;
//import org.springframework.data.jpa.repository.Query;
//import org.springframework.data.repository.query.Param;
//import org.springframework.stereotype.Repository;
//import org.springframework.transaction.annotation.Transactional;
//
//import java.util.List;
//import java.util.Optional;
//
//@Repository
//public interface Feedback360FormVersionRepository extends JpaRepository<Feedback360FormVersionEntity, Long> {
//    
//    List<Feedback360FormVersionEntity> findByFormIdOrderByVersionDesc(Long formId);
//    
//    Optional<Feedback360FormVersionEntity> findByFormIdAndVersion(Long formId, Integer version);
//    
//    @Query("SELECT v FROM Feedback360FormVersionEntity v WHERE v.form.id = :formId ORDER BY v.version DESC LIMIT 1")
//    Optional<Feedback360FormVersionEntity> findLatestVersion(@Param("formId") Long formId);
//    
//    boolean existsByFormIdAndVersion(Long formId, Integer version);
//    
//    @Modifying
//    @Transactional
//    @Query("DELETE FROM Feedback360FormVersionEntity v WHERE v.form.id = :formId AND v.version < :keepVersion")
//    void deleteVersionsOlderThan(@Param("formId") Long formId, @Param("keepVersion") Integer keepVersion);
//    
//    long countByFormId(Long formId);
//}


package com.spring.repository;

import com.spring.model.Feedback360FormVersionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface Feedback360FormVersionRepository extends JpaRepository<Feedback360FormVersionEntity, Long> {
    
    // ==================== EXISTING METHODS ====================
    
    List<Feedback360FormVersionEntity> findByFormIdOrderByVersionDesc(Long formId);
    
    Optional<Feedback360FormVersionEntity> findByFormIdAndVersion(Long formId, Integer version);
    
    @Query("SELECT v FROM Feedback360FormVersionEntity v WHERE v.form.id = :formId ORDER BY v.version DESC LIMIT 1")
    Optional<Feedback360FormVersionEntity> findLatestVersion(@Param("formId") Long formId);
    
    boolean existsByFormIdAndVersion(Long formId, Integer version);
    
    @Modifying
    @Transactional
    @Query("DELETE FROM Feedback360FormVersionEntity v WHERE v.form.id = :formId AND v.version < :keepVersion")
    void deleteVersionsOlderThan(@Param("formId") Long formId, @Param("keepVersion") Integer keepVersion);
    
    long countByFormId(Long formId);
    
    // ==================== NEW METHODS FOR VERSION RETRIEVAL ====================
    
    /**
     * Get all versions including the current form state (if not already in version table)
     * Returns a list where the current version appears first (if not in history)
     */
    @Query(value = """
        SELECT id, form_id, version, name, description, criteria, rating_scale, 
               include_comments, is_editable, changed_by_admin_id, change_reason, changed_at, is_current
        FROM (
            -- Saved versions from history table
            SELECT 
                v.id, 
                v.form_id, 
                v.version, 
                v.name, 
                v.description, 
                v.criteria, 
                v.rating_scale, 
                v.include_comments, 
                v.is_editable, 
                v.changed_by_admin_id, 
                v.change_reason, 
                v.changed_at,
                0 as is_current
            FROM feedback_360_form_versions v
            WHERE v.form_id = :formId
            
            UNION ALL
            
            -- Current form state (if not already in history)
            SELECT 
                NULL as id,
                f.id as form_id, 
                f.version, 
                f.name, 
                f.description, 
                f.criteria, 
                f.rating_scale, 
                f.include_comments, 
                f.is_editable, 
                NULL as changed_by_admin_id, 
                'Current version' as change_reason, 
                COALESCE(f.updated_at, f.created_at) as changed_at,
                1 as is_current
            FROM feedback_360_forms f
            WHERE f.id = :formId
            AND NOT EXISTS (
                SELECT 1 FROM feedback_360_form_versions v2 
                WHERE v2.form_id = f.id AND v2.version = f.version
            )
        ) all_versions
        ORDER BY version DESC
        """, nativeQuery = true)
    List<Object[]> findAllVersionsIncludingCurrent(@Param("formId") Long formId);
    
    /**
     * Get all versions with a flag indicating which one is the current version
     */
    @Query(value = """
        SELECT 
            v.id, 
            v.form_id, 
            v.version, 
            v.name, 
            v.description, 
            v.criteria, 
            v.rating_scale, 
            v.include_comments, 
            v.is_editable, 
            v.changed_by_admin_id, 
            v.change_reason, 
            v.changed_at,
            CASE WHEN v.version = f.version THEN 1 ELSE 0 END as is_current
        FROM feedback_360_form_versions v
        JOIN feedback_360_forms f ON f.id = v.form_id
        WHERE v.form_id = :formId
        UNION ALL
        SELECT 
            NULL as id,
            f.id as form_id, 
            f.version, 
            f.name, 
            f.description, 
            f.criteria, 
            f.rating_scale, 
            f.include_comments, 
            f.is_editable, 
            NULL as changed_by_admin_id, 
            'Current version' as change_reason, 
            COALESCE(f.updated_at, f.created_at) as changed_at,
            1 as is_current
        FROM feedback_360_forms f
        WHERE f.id = :formId
        AND NOT EXISTS (
            SELECT 1 FROM feedback_360_form_versions v2 
            WHERE v2.form_id = f.id AND v2.version = f.version
        )
        ORDER BY version DESC
        """, nativeQuery = true)
    List<Object[]> findAllVersionsWithCurrentFlag(@Param("formId") Long formId);
    
    /**
     * Get only version numbers that exist (saved + current)
     */
    @Query(value = """
        SELECT DISTINCT version FROM (
            SELECT version FROM feedback_360_form_versions WHERE form_id = :formId
            UNION
            SELECT version FROM feedback_360_forms WHERE id = :formId
        ) all_versions
        ORDER BY version DESC
        """, nativeQuery = true)
    List<Integer> findAllVersionNumbers(@Param("formId") Long formId);
    
    /**
     * Get the maximum version number (from both saved versions and current form)
     */
    @Query(value = """
        SELECT MAX(version) FROM (
            SELECT version FROM feedback_360_form_versions WHERE form_id = :formId
            UNION
            SELECT version FROM feedback_360_forms WHERE id = :formId
        ) all_versions
        """, nativeQuery = true)
    Optional<Integer> findMaxVersionNumber(@Param("formId") Long formId);
}