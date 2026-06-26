//package com.spring.repository;
//
//import com.spring.model.FeedbackReplyEntity;
//import org.springframework.data.jpa.repository.JpaRepository;
//import org.springframework.data.jpa.repository.Modifying;
//import org.springframework.data.jpa.repository.Query;
//import org.springframework.data.repository.query.Param;
//import org.springframework.transaction.annotation.Transactional;
//
//import java.time.LocalDateTime;
//import java.util.List;
//
//public interface FeedbackReplyRepository extends JpaRepository<FeedbackReplyEntity, Long> {
//
//    // Get only active (non‑deleted) replies for a given feedback, ordered oldest first
//    @Query("SELECT r FROM FeedbackReplyEntity r WHERE r.feedback.id = :feedbackId AND r.isDeleted = false ORDER BY r.repliedAt ASC")
//    List<FeedbackReplyEntity> findActiveRepliesByFeedbackId(@Param("feedbackId") Long feedbackId);
//
//    // Count active (non‑deleted) replies – used for replyCount in FeedbackResponseDTO
//    @Query("SELECT COUNT(r) FROM FeedbackReplyEntity r WHERE r.feedback.id = :feedbackId AND r.isDeleted = false")
//    long countActiveRepliesByFeedbackId(@Param("feedbackId") Long feedbackId);
//
//    // Soft delete a reply by marking isDeleted = true and setting deletedAt timestamp
//    @Modifying
//    @Transactional
//    @Query("UPDATE FeedbackReplyEntity r SET r.isDeleted = true, r.deletedAt = :now WHERE r.id = :replyId")
//    void softDeleteReply(@Param("replyId") Long replyId, @Param("now") LocalDateTime now);
//    
//    
//}
// com.spring.repository.FeedbackReplyRepository.java
package com.spring.repository;

import com.spring.model.FeedbackReplyEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

public interface FeedbackReplyRepository extends JpaRepository<FeedbackReplyEntity, Long> {

    // Get only active (non‑deleted) replies for a given feedback, ordered oldest first
    @Query("SELECT r FROM FeedbackReplyEntity r WHERE r.feedback.id = :feedbackId AND r.isDeleted = false ORDER BY r.repliedAt ASC")
    List<FeedbackReplyEntity> findActiveRepliesByFeedbackId(@Param("feedbackId") Long feedbackId);

    // Count active (non‑deleted) replies – used for replyCount in FeedbackResponseDTO
    @Query("SELECT COUNT(r) FROM FeedbackReplyEntity r WHERE r.feedback.id = :feedbackId AND r.isDeleted = false")
    long countActiveRepliesByFeedbackId(@Param("feedbackId") Long feedbackId);

    // Soft delete a reply by marking isDeleted = true and setting deletedAt timestamp
    @Modifying
    @Transactional
    @Query("UPDATE FeedbackReplyEntity r SET r.isDeleted = true, r.deletedAt = :now WHERE r.id = :replyId")
    void softDeleteReply(@Param("replyId") Long replyId, @Param("now") LocalDateTime now);
    

    List<FeedbackReplyEntity> findByFeedbackIdAndIsDeletedFalseOrderByRepliedAtAsc(Long feedbackId);
    
    long countByFeedbackIdAndIsDeletedFalse(Long feedbackId);
    

    // ✅ ဒီမှာ ထည့်ပါ – မှန်ကန်တဲ့နေရာ
    @Query("SELECT COUNT(r) FROM FeedbackReplyEntity r WHERE r.feedback.id = :feedbackId AND (r.isDeleted = false OR r.isDeleted IS NULL)")
    long countByFeedbackId(@Param("feedbackId") Long feedbackId);

}