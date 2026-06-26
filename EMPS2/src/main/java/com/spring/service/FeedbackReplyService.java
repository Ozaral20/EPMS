package com.spring.service;

import com.spring.dto.ReplyRequestDTO;
import com.spring.dto.ReplyResponseDTO;
import com.spring.model.ContinuousFeedbackEntity;
import com.spring.model.FeedbackReplyEntity;
import com.spring.model.UserEntity;
import com.spring.repository.ContinuousFeedbackRepository;
import com.spring.repository.FeedbackReplyRepository;
import com.spring.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class FeedbackReplyService {

    private final FeedbackReplyRepository replyRepository;
    private final ContinuousFeedbackRepository feedbackRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final ModelMapper modelMapper;
    private final SimpMessagingTemplate messagingTemplate;
    private final PermissionService permissionService;

    @Transactional
    public ReplyResponseDTO addReply(Long userId, ReplyRequestDTO request) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // ✅ Bypass permission check for now
        // if (!permissionService.canCreateReply(user)) {
        //     throw new RuntimeException("You don't have permission to create replies");
        // }

        ContinuousFeedbackEntity feedback = feedbackRepository.findById(request.getFeedbackId())
                .orElseThrow(() -> new RuntimeException("Feedback not found"));

        if (!Boolean.TRUE.equals(feedback.getIsShared())) {
            throw new RuntimeException("Cannot reply to private feedback");
        }

        FeedbackReplyEntity reply = new FeedbackReplyEntity();
        reply.setFeedback(feedback);
        reply.setReplyBy(user);
        reply.setContent(request.getContent());
        reply.setIsDeleted(false);
        reply.setRepliedAt(LocalDateTime.now());

        FeedbackReplyEntity saved = replyRepository.save(reply);

        Long otherPartyId = user.getId().equals(feedback.getGiver().getId())
                ? feedback.getReceiver().getId()
                : feedback.getGiver().getId();

        UserEntity otherParty = userRepository.findById(otherPartyId).orElse(null);
        if (otherParty != null) {
            // ✅ Prepare metadata
            Map<String, Object> metadata = new HashMap<>();
            metadata.put("feedbackId", feedback.getId());
            metadata.put("feedbackTitle", feedback.getTitle());
            metadata.put("replyId", saved.getId());
            metadata.put("replyContent", request.getContent());
            metadata.put("replyBy", user.getStaffName());
            metadata.put("replyByUserId", user.getId());

            String message = user.getStaffName() + " replied to your feedback: \"" + feedback.getTitle() + "\"\n\nReply: " + request.getContent();

            notificationService.sendNotification(
                otherParty,
                "New Reply on Feedback",
                message,
                "REPLY_RECEIVED",
                metadata
            );
            sendWebSocketReplyNotification(saved, feedback.getId(), otherPartyId, user.getStaffName());
        }

        log.info("Reply added to feedback {} by user {}", feedback.getId(), userId);
        return convertToDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ReplyResponseDTO> getRepliesByFeedbackId(Long feedbackId, Long userId) {
        try {
            List<FeedbackReplyEntity> replies = replyRepository.findActiveRepliesByFeedbackId(feedbackId);
            if (replies == null) {
                return new ArrayList<>();
            }
            return replies.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        } catch (Exception e) {
            log.error("Error getting replies: {}", e.getMessage());
            return new ArrayList<>();
        }
    }
    
    @Transactional
    public ReplyResponseDTO editReply(Long userId, Long replyId, String newContent) {
        log.info("✏️ EDIT REPLY - userId: {}, replyId: {}, content: {}", userId, replyId, newContent);
        
        // Find reply
        FeedbackReplyEntity reply = replyRepository.findById(replyId)
                .orElseThrow(() -> new RuntimeException("Reply not found with id: " + replyId));
        
        Long ownerId = reply.getReplyBy().getId();
        log.info("Reply ownerId: {}, requesting userId: {}", ownerId, userId);
        
        // ✅ ONLY check if user is owner (no permission check)
        if (!ownerId.equals(userId)) {
            log.warn("User {} is not owner of reply {}", userId, replyId);
            throw new RuntimeException("You can only edit your own replies");
        }
        
        // Check if already deleted
        if (reply.getIsDeleted() != null && reply.getIsDeleted()) {
            throw new RuntimeException("Cannot edit a deleted reply");
        }
        
        // Update content
        reply.setContent(newContent);
        reply.setUpdatedAt(LocalDateTime.now());
        FeedbackReplyEntity saved = replyRepository.save(reply);
        
        log.info("✅ Reply edited - id: {}", saved.getId());
        
        return convertToDTO(saved);
    }

    @Transactional
    public void deleteReply(Long userId, Long replyId) {
        log.info("🗑️ DELETE REPLY - userId: {}, replyId: {}", userId, replyId);
        
        // Find reply
        FeedbackReplyEntity reply = replyRepository.findById(replyId)
                .orElseThrow(() -> new RuntimeException("Reply not found with id: " + replyId));
        
        Long ownerId = reply.getReplyBy().getId();
        log.info("Reply ownerId: {}, requesting userId: {}", ownerId, userId);
        
        // ✅ ONLY check if user is owner (no permission check)
        if (!ownerId.equals(userId)) {
            log.warn("User {} is not owner of reply {}", userId, replyId);
            throw new RuntimeException("You can only delete your own replies");
        }
        
        // Check if already deleted
        if (reply.getIsDeleted() != null && reply.getIsDeleted()) {
            throw new RuntimeException("Reply already deleted");
        }
        
        // Soft delete
        reply.setIsDeleted(true);
        reply.setDeletedAt(LocalDateTime.now());
        replyRepository.save(reply);
        
        log.info("✅ Reply deleted - id: {}", replyId);
    }

    private void sendWebSocketReplyNotification(FeedbackReplyEntity reply, Long feedbackId, Long recipientId, String replierName) {
        try {
            String repliedAtStr = reply.getRepliedAt() != null
                    ? reply.getRepliedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME)
                    : LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);

            Map<String, Object> notification = new HashMap<>();
            notification.put("type", "NEW_REPLY");
            notification.put("feedbackId", feedbackId);
            notification.put("replyId", reply.getId());
            notification.put("replyById", reply.getReplyBy().getId());
            notification.put("replyByName", replierName);
            notification.put("replyByStaffNo", reply.getReplyBy().getStaffNo());
            notification.put("content", reply.getContent());
            notification.put("repliedAt", repliedAtStr);

            messagingTemplate.convertAndSendToUser(
                recipientId.toString(),
                "/queue/replies",
                notification
            );
            messagingTemplate.convertAndSend("/topic/replies", (Object) notification);

            log.info("WebSocket notification sent to user {}", recipientId);
        } catch (Exception e) {
            log.error("Failed to send WebSocket notification: {}", e.getMessage(), e);
        }
    }

    private ReplyResponseDTO convertToDTO(FeedbackReplyEntity entity) {
        ReplyResponseDTO dto = modelMapper.map(entity, ReplyResponseDTO.class);
        dto.setFeedbackId(entity.getFeedback().getId());
        dto.setReplyById(entity.getReplyBy().getId());
        dto.setReplyByName(entity.getReplyBy().getStaffName());
        dto.setRepliedAt(entity.getRepliedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }
}