package com.spring.repository;

import com.spring.model.Feedback360FormEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface Feedback360FormRepository extends JpaRepository<Feedback360FormEntity, Long> {
    
    boolean existsByName(String name);
    
    boolean existsByNameAndIdNot(String name, Long id);
    
    @Query("SELECT f FROM Feedback360FormEntity f WHERE LOWER(f.name) LIKE LOWER(CONCAT('%', :search, '%')) AND (f.isDeleted = false OR f.isDeleted IS NULL)")
    Page<Feedback360FormEntity> searchByName(@Param("search") String search, Pageable pageable);
    
    @Query("SELECT f FROM Feedback360FormEntity f WHERE f.isDeleted = false OR f.isDeleted IS NULL")
    List<Feedback360FormEntity> findAllActive();
    
    @Query("SELECT f FROM Feedback360FormEntity f WHERE f.isDeleted = false OR f.isDeleted IS NULL")
    Page<Feedback360FormEntity> findAllActive(Pageable pageable);
    
    @Query("SELECT f FROM Feedback360FormEntity f")
    Page<Feedback360FormEntity> findAllIncludingDeleted(Pageable pageable);
    
    @Modifying
    @Transactional
    @Query("UPDATE Feedback360FormEntity f SET f.isDeleted = true, f.deletedAt = CURRENT_TIMESTAMP, f.deletedByAdminId = :adminId, f.deletedReason = :reason WHERE f.id = :id")
    void softDelete(@Param("id") Long id, @Param("adminId") Long adminId, @Param("reason") String reason);
    
    @Modifying
    @Transactional
    @Query("UPDATE Feedback360FormEntity f SET f.isDeleted = false, f.deletedAt = null, f.deletedByAdminId = null, f.deletedReason = null WHERE f.id = :id")
    void restore(@Param("id") Long id);
    
    @Query("SELECT f FROM Feedback360FormEntity f WHERE f.isDeleted = true")
    List<Feedback360FormEntity> findAllDeleted();
    
    @Query("SELECT COUNT(c) > 0 FROM Feedback360CycleEntity c WHERE c.formTemplate.id = :formId")
    boolean isFormUsedInCycle(@Param("formId") Long formId);
    
    Optional<Feedback360FormEntity> findByIdAndIsDeletedFalse(Long id);
}