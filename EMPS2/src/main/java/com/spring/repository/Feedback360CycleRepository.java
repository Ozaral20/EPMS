package com.spring.repository;

import com.spring.model.Feedback360CycleEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface Feedback360CycleRepository extends JpaRepository<Feedback360CycleEntity, Long> {
    
    Optional<Feedback360CycleEntity> findByIdAndStatus(Long id, String status);
    
    List<Feedback360CycleEntity> findByStatus(String status);
    
    @Query("SELECT c FROM Feedback360CycleEntity c WHERE c.status = 'ACTIVE' AND c.startDate <= :date AND c.endDate >= :date")
    List<Feedback360CycleEntity> findActiveCyclesOnDate(@Param("date") LocalDate date);
    
    @Query("SELECT c FROM Feedback360CycleEntity c WHERE c.formTemplate.id = :formTemplateId")
    List<Feedback360CycleEntity> findByFormTemplateId(@Param("formTemplateId") Long formTemplateId);
    
    @Modifying
    @Transactional
    @Query("UPDATE Feedback360CycleEntity c SET c.status = :status WHERE c.id = :id")
    void updateStatus(@Param("id") Long id, @Param("status") String status);
    
    boolean existsByName(String name);
    
    boolean existsByNameAndIdNot(String name, Long id);
    
    @Query("SELECT c FROM Feedback360CycleEntity c WHERE " +
           "(:search IS NULL OR :search = '' OR LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "AND (:status IS NULL OR :status = '' OR c.status = :status) " +
           "ORDER BY c.createdAt DESC")
    Page<Feedback360CycleEntity> searchCycles(@Param("search") String search, 
                                               @Param("status") String status, 
                                               Pageable pageable);
    
    @Query("SELECT COUNT(c) FROM Feedback360CycleEntity c WHERE c.status = 'ACTIVE'")
    long countActiveCycles();

    @Query("SELECT c FROM Feedback360CycleEntity c WHERE c.status = 'ACTIVE'")
    Optional<Feedback360CycleEntity> findActiveCycle();

    // Find DRAFT cycles whose start date has arrived (for auto-activation)
    @Query("SELECT c FROM Feedback360CycleEntity c WHERE c.status = 'DRAFT' AND c.startDate <= :today")
    List<Feedback360CycleEntity> findDraftCyclesReadyToActivate(@Param("today") LocalDate today);

    // Find ACTIVE cycles whose end date has passed (for auto-completion)

    @Query("SELECT c FROM Feedback360CycleEntity c WHERE c.status = 'ACTIVE' AND c.endDate < :today")
    List<Feedback360CycleEntity> findActiveCyclesPastEndDate(@Param("today") LocalDate today);
    
    List<Feedback360CycleEntity> findByStatusIn(List<String> statuses);
}