package com.spring.repository;

import com.spring.model.ContinuousFeedbackEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ContinuousFeedbackRepository extends JpaRepository<ContinuousFeedbackEntity, Long> {
    
    // ==================== READ FEEDBACKS ====================
    
    /**
     * Get employee's feedback history with pagination
     * ✅ Only SHARED and DELIVERED feedback
     */
    @Query("SELECT f FROM ContinuousFeedbackEntity f WHERE f.receiver.id = :receiverId " +
           "AND f.isDeleted = false " +
           "AND f.isSharedDb = 1 " +
           "AND (f.scheduledFor IS NULL OR f.scheduledFor <= CURRENT_TIMESTAMP) " +
           "ORDER BY f.givenAt DESC")
    Page<ContinuousFeedbackEntity> findByReceiverIdAndIsDeletedFalse(
        @Param("receiverId") Long receiverId, 
        Pageable pageable);
    
    /**
     * Get ALL feedback for an employee (without pagination)
     * ✅ Only SHARED and DELIVERED feedback
     */
    @Query("SELECT f FROM ContinuousFeedbackEntity f WHERE f.receiver.id = :receiverId " +
           "AND f.isDeleted = false " +
           "AND f.isSharedDb = 1 " +
           "AND (f.scheduledFor IS NULL OR f.scheduledFor <= CURRENT_TIMESTAMP) " +
           "ORDER BY f.givenAt DESC")
    List<ContinuousFeedbackEntity> findAllByReceiverIdAndIsDeletedFalse(@Param("receiverId") Long receiverId);
    
    /**
     * Get manager's given feedbacks with pagination
     * ✅ Giver sees ALL their feedback (including private and scheduled)
     */
    @Query("SELECT f FROM ContinuousFeedbackEntity f WHERE f.giver.id = :giverId " +
           "AND f.isDeleted = false " +
           "ORDER BY f.givenAt DESC")
    Page<ContinuousFeedbackEntity> findByGiverIdAndIsDeletedFalse(@Param("giverId") Long giverId, Pageable pageable);
    
    /**
     * Get feedback by ID (check if exists and not deleted)
     */
    ContinuousFeedbackEntity findByIdAndIsDeletedFalse(Long id);
    
    /**
     * Get all active feedbacks (not deleted)
     */
    List<ContinuousFeedbackEntity> findAllByIsDeletedFalse();
    
    // ==================== SCHEDULED FEEDBACKS ====================
    
    /**
     * Get scheduled feedbacks that need to be delivered
     */
 
    
    // ==================== SOFT DELETE ====================
    
    @Modifying
    @Transactional
    @Query("UPDATE ContinuousFeedbackEntity c SET c.isDeleted = true, c.deletedAt = :deletedAt, c.deletedReason = :reason WHERE c.id = :id")
    void softDelete(@Param("id") Long id, @Param("deletedAt") LocalDateTime deletedAt, @Param("reason") String reason);
    
    // ==================== COUNT QUERIES ====================
    
    @Query("SELECT COUNT(f) FROM ContinuousFeedbackEntity f WHERE f.receiver.id = :receiverId " +
           "AND f.isDeleted = false " +
           "AND f.isSharedDb = 1 " +
           "AND (f.scheduledFor IS NULL OR f.scheduledFor <= CURRENT_TIMESTAMP)")
    long countByReceiverIdAndIsDeletedFalse(@Param("receiverId") Long receiverId);
    
    long countByGiverIdAndIsDeletedFalse(Long giverId);
    
    // ==================== ANALYTICS METHODS ====================

    @Query("SELECT COUNT(f) FROM ContinuousFeedbackEntity f WHERE f.givenAt BETWEEN :startDate AND :endDate")
    long countByDateRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    @Query("SELECT COUNT(f) FROM ContinuousFeedbackEntity f WHERE f.givenAt BETWEEN :startDate AND :endDate AND f.receiver.department.id = :departmentId")
    long countByDateRangeAndDepartment(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate, @Param("departmentId") Long departmentId);

    @Query("SELECT COUNT(f) FROM ContinuousFeedbackEntity f WHERE f.givenAt BETWEEN :startDate AND :endDate AND f.giver.id = :managerId")
    long countByDateRangeAndManager(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate, @Param("managerId") Long managerId);

    @Query("SELECT f.type, COUNT(f) FROM ContinuousFeedbackEntity f WHERE f.givenAt BETWEEN :startDate AND :endDate GROUP BY f.type")
    List<Object[]> countByTypeAndDateRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    @Query("SELECT f.giver.id, f.giver.staffName, COUNT(f) as total, SUM(CASE WHEN f.isSharedDb = 1 THEN 1 ELSE 0 END) as shared " +
           "FROM ContinuousFeedbackEntity f WHERE f.givenAt BETWEEN :startDate AND :endDate " +
           "GROUP BY f.giver.id, f.giver.staffName ORDER BY total DESC")
    List<Object[]> getFeedbackByGiver(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    @Query("SELECT f.receiver.id, f.receiver.staffName, COUNT(f) as total " +
           "FROM ContinuousFeedbackEntity f WHERE f.givenAt BETWEEN :startDate AND :endDate AND f.isSharedDb = 1 " +
           "GROUP BY f.receiver.id, f.receiver.staffName ORDER BY total DESC")
    List<Object[]> getFeedbackByReceiver(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT f FROM ContinuousFeedbackEntity f WHERE f.receiver.id IN :receiverIds " +
           "AND f.givenAt BETWEEN :startDate AND :endDate " +
           "AND f.isDeleted = false " +
           "AND f.isSharedDb = 1 " +
           "ORDER BY f.givenAt DESC")
    List<ContinuousFeedbackEntity> findByReceiverIdInAndGivenAtBetweenAndIsDeletedFalse(
        @Param("receiverIds") List<Long> receiverIds,
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate);
    
    // ==================== MARK AS READ / UNREAD COUNT ====================
    
    @Modifying
    @Transactional
    @Query("UPDATE ContinuousFeedbackEntity c SET c.isRead = true WHERE c.id = :id")
    void markAsRead(@Param("id") Long id);
    
    @Query("SELECT COUNT(c) FROM ContinuousFeedbackEntity c WHERE c.receiver.id = :receiverId " +
           "AND c.isDeleted = false " +
           "AND c.isRead = false " +
           "AND c.isSharedDb = 1 " +
           "AND (c.scheduledFor IS NULL OR c.scheduledFor <= CURRENT_TIMESTAMP)")
    long countUnreadByReceiverId(@Param("receiverId") Long receiverId);
    
    // ==================== GET ALL FEEDBACKS (ADMIN ONLY) ====================

    
    // ==================== GET FEEDBACKS BY TYPE (ADMIN ONLY) ====================
    
       
 // ContinuousFeedbackRepository.java

 // ✅ Admin အတွက် getAllFeedbacks - schedule date ရောက်မှပဲပြရန်
 @Query("SELECT f FROM ContinuousFeedbackEntity f WHERE f.isDeleted = false " +
        "AND f.isSharedDb = 1 " +
        "AND (f.scheduledFor IS NULL OR f.scheduledFor <= CURRENT_TIMESTAMP) " +
        "ORDER BY f.givenAt DESC")
 Page<ContinuousFeedbackEntity> findAllByIsDeletedFalse(Pageable pageable);

 // ✅ Admin အတွက် getFeedbacksByType - schedule date ရောက်မှပဲပြရန်
 @Query("SELECT f FROM ContinuousFeedbackEntity f WHERE f.type = :type " +
        "AND f.isDeleted = false " +
        "AND f.isSharedDb = 1 " +
        "AND (f.scheduledFor IS NULL OR f.scheduledFor <= CURRENT_TIMESTAMP) " +
        "ORDER BY f.givenAt DESC")
 Page<ContinuousFeedbackEntity> findByTypeAndIsDeletedFalse(@Param("type") String type, Pageable pageable);

 // ✅ Scheduled feedback တွေကို deliver လုပ်ဖို့ (Scheduler အတွက်)
 @Query("SELECT f FROM ContinuousFeedbackEntity f WHERE f.scheduledFor <= :now " +
        "AND f.isDeleted = false " +
        "AND f.isSharedDb = 1 " +
        "AND f.scheduledFor IS NOT NULL")
 List<ContinuousFeedbackEntity> findScheduledFeedbacksToSend(@Param("now") LocalDateTime now);
 
 
//ContinuousFeedbackRepository.java
 
//Count by single receiver
@Query("SELECT COUNT(f) FROM ContinuousFeedbackEntity f WHERE f.receiver.id = :receiverId " +
     "AND f.isDeleted = false AND f.isSharedDb = 1 " +
     "AND (f.scheduledFor IS NULL OR f.scheduledFor <= CURRENT_TIMESTAMP) " +
     "AND f.givenAt BETWEEN :startDate AND :endDate")
long countByReceiverIdAndDateRange(@Param("receiverId") Long receiverId,
                                 @Param("startDate") LocalDateTime startDate,
                                 @Param("endDate") LocalDateTime endDate);

//Count by multiple receivers
@Query("SELECT COUNT(f) FROM ContinuousFeedbackEntity f WHERE f.receiver.id IN :receiverIds " +
     "AND f.isDeleted = false AND f.isSharedDb = 1 " +
     "AND (f.scheduledFor IS NULL OR f.scheduledFor <= CURRENT_TIMESTAMP) " +
     "AND f.givenAt BETWEEN :startDate AND :endDate")
long countByReceiverIdsAndDateRange(@Param("receiverIds") List<Long> receiverIds,
                                  @Param("startDate") LocalDateTime startDate,
                                  @Param("endDate") LocalDateTime endDate);

//Get receiver stats for a list of users
@Query("SELECT f.receiver.id, f.receiver.staffName, COUNT(f) as total " +
     "FROM ContinuousFeedbackEntity f WHERE f.receiver.id IN :receiverIds " +
     "AND f.givenAt BETWEEN :startDate AND :endDate AND f.isSharedDb = 1 " +
     "AND f.isDeleted = false " +
     "GROUP BY f.receiver.id, f.receiver.staffName ORDER BY total DESC")
List<Object[]> getFeedbackByReceiverIds(@Param("receiverIds") List<Long> receiverIds,
                                      @Param("startDate") LocalDateTime startDate,
                                      @Param("endDate") LocalDateTime endDate);


// ✅ ADD THIS METHOD - for DEPARTMENT scope
@Query("SELECT f FROM ContinuousFeedbackEntity f " +
       "WHERE f.isDeleted = false " +
       "AND f.isSharedDb = 1 " +
       "AND (f.scheduledFor IS NULL OR f.scheduledFor <= CURRENT_TIMESTAMP) " +
       "AND (f.giver.department.id = :departmentId OR f.receiver.department.id = :departmentId) " +
       "ORDER BY f.givenAt DESC")
Page<ContinuousFeedbackEntity> findByDepartmentId(@Param("departmentId") Long departmentId, Pageable pageable);

// ✅ OPTIONAL - for counting by department
@Query("SELECT COUNT(f) FROM ContinuousFeedbackEntity f " +
       "WHERE f.isDeleted = false " +
       "AND f.isSharedDb = 1 " +
       "AND (f.scheduledFor IS NULL OR f.scheduledFor <= CURRENT_TIMESTAMP) " +
       "AND (f.giver.department.id = :departmentId OR f.receiver.department.id = :departmentId)")
long countByDepartmentId(@Param("departmentId") Long departmentId);

//KKPT
	// ContinuousFeedbackRepository.java - Add this method
	long countByReceiverId(Long receiverId);
}







