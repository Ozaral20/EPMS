package com.spring.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.spring.model.Feedback360CycleEntity;
import com.spring.model.ScheduledNotificationEntity;

@Repository
public interface ScheduledNotificationRepository extends JpaRepository<ScheduledNotificationEntity, Long> {
    
    @Query("SELECT s FROM ScheduledNotificationEntity s WHERE s.status = 'PENDING' AND s.scheduledAt <= :now")
    List<ScheduledNotificationEntity> findPendingAndDue(@Param("now") LocalDateTime now);
    
    List<ScheduledNotificationEntity> findByReferenceTypeAndReferenceIdAndStatus(String referenceType, Long referenceId, String status);
    
    boolean existsByReferenceIdAndReferenceTypeAndStatus(Long cycleId, String referenceType, String status);
//    @Modifying
//    @Transactional
//    @Query("UPDATE ScheduledNotificationEntity s SET s.status = 'CANCELLED' WHERE s.referenceType = :refType AND s.referenceId = :refId AND s.status = 'PENDING'")
//    void cancelByReference(@Param("refType") String referenceType, @Param("refId") Long referenceId);
//   
    
    long countByUserIdAndStatus(Long userId, String status);
    
    List<ScheduledNotificationEntity> findByUserIdAndStatus(Long userId, String status);

    // Additional query methods
    List<ScheduledNotificationEntity> findByType(String type);
    
    List<ScheduledNotificationEntity> findByStatus(String status);
    
    @Query("SELECT s FROM ScheduledNotificationEntity s WHERE s.status = 'PENDING' ORDER BY s.scheduledAt ASC")
    List<ScheduledNotificationEntity> findAllPendingOrderByDate();
    
 // Add to ScheduledNotificationRepository.java

 // Templates
 @Query("SELECT s FROM ScheduledNotificationEntity s WHERE s.isTemplate = true")
 List<ScheduledNotificationEntity> findAllTemplates();

 Optional<ScheduledNotificationEntity> findByTemplateKeyAndIsTemplateTrue(String templateKey);

 // Personal schedules by user
 List<ScheduledNotificationEntity> findByUserIdAndIsPersonalTrue(Long userId);

 @Query("SELECT s FROM ScheduledNotificationEntity s WHERE s.user.id = :userId AND s.isPersonal = true AND s.status = 'PENDING'")
 List<ScheduledNotificationEntity> findPersonalPendingByUser(@Param("userId") Long userId);

 @Modifying
 @Transactional
 @Query("UPDATE ScheduledNotificationEntity s SET s.status = 'CANCELLED' WHERE s.user.id = :userId AND s.referenceType = :refType AND s.referenceId = :refId AND s.isPersonal = true AND s.status = 'PENDING'")
 void cancelPersonalByReference(@Param("userId") Long userId, @Param("refType") String refType, @Param("refId") Long refId);
 
//In ScheduledNotificationRepository.java
@Modifying
@Transactional
@Query("UPDATE ScheduledNotificationEntity s SET s.status = 'CANCELLED' " +
     "WHERE s.referenceType = :referenceType " +
     "AND s.referenceId = :referenceId " +
     "AND s.status = 'PENDING'")
int cancelByReference(@Param("referenceType") String referenceType, 
                     @Param("referenceId") Long referenceId);
 
}