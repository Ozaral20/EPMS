//package com.spring.repository;
//
//import com.spring.model.NotificationEntity;
//import com.spring.model.UserEntity;
//import org.springframework.data.domain.Page;
//import org.springframework.data.domain.Pageable;
//import org.springframework.data.jpa.repository.JpaRepository;
//import org.springframework.data.jpa.repository.Modifying;
//import org.springframework.data.jpa.repository.Query;
//import org.springframework.data.repository.query.Param;
//import org.springframework.stereotype.Repository;
//import org.springframework.transaction.annotation.Transactional;
//
//import java.util.List;
//
//@Repository
//public interface NotificationRepository extends JpaRepository<NotificationEntity, Long> {
//    
//    List<NotificationEntity> findByUserOrderBySentAtDesc(UserEntity user);
//    
//    Page<NotificationEntity> findByUserOrderBySentAtDesc(UserEntity user, Pageable pageable);
//    
//    long countByUserAndIsReadFalse(UserEntity user);
//    
//    @Modifying
//    @Transactional
//    @Query("UPDATE NotificationEntity n SET n.isRead = true, n.readAt = CURRENT_TIMESTAMP WHERE n.user = :user AND n.isRead = false")
//    void markAllAsRead(@Param("user") UserEntity user);
//    
//    @Modifying
//    @Transactional
//    @Query("DELETE FROM NotificationEntity n WHERE n.user = :user AND n.isRead = true")
//    void deleteAllRead(@Param("user") UserEntity user);
//}



package com.spring.repository;

import com.spring.model.NotificationEntity;
import com.spring.model.UserEntity;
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
public interface NotificationRepository extends JpaRepository<NotificationEntity, Long> {
    
    List<NotificationEntity> findByUserOrderBySentAtDesc(UserEntity user);
    
    Page<NotificationEntity> findByUserOrderBySentAtDesc(UserEntity user, Pageable pageable);
    //AMMA
    List<NotificationEntity> findByUserAndIsReadFalseOrderBySentAtDesc(UserEntity user);
    
    long countByUserAndIsReadFalse(UserEntity user);
    
    @Modifying
    @Transactional
    @Query("UPDATE NotificationEntity n SET n.isRead = true, n.readAt = CURRENT_TIMESTAMP WHERE n.user = :user AND n.isRead = false")
    void markAllAsRead(@Param("user") UserEntity user);
    
    @Modifying
    @Transactional
    @Query("DELETE FROM NotificationEntity n WHERE n.user = :user AND n.isRead = true")
    void deleteAllRead(@Param("user") UserEntity user);
    
    //AMMA: Get notifications by type
    List<NotificationEntity> findByUserAndTypeOrderBySentAtDesc(UserEntity user, String type);
    
    //AMMA: Get unread notifications by type
    List<NotificationEntity> findByUserAndIsReadFalseAndTypeOrderBySentAtDesc(UserEntity user, String type);
    
    //AMMA: Get critical notifications
    List<NotificationEntity> findByUserAndIsCriticalTrueOrderBySentAtDesc(UserEntity user);
 
    //AMMA: Delete old notifications (older than cutoff date)s
    @Modifying
    @Transactional
    @Query("DELETE FROM NotificationEntity n WHERE n.user = :user AND n.sentAt < :cutoffDate")
    void deleteOldNotifications(@Param("user") UserEntity user, @Param("cutoffDate") LocalDateTime cutoffDate);
    
    //AMMA: Get notifications by related entity (for provider/cycle tracking)
    @Query("SELECT n FROM NotificationEntity n WHERE n.metadata LIKE CONCAT('%', :relatedId, '%') AND n.type = :type")
    List<NotificationEntity> findByMetadataContainingAndType(@Param("relatedId") String relatedId, @Param("type") String type);
}