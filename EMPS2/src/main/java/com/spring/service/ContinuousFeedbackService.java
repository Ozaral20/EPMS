//package com.spring.service;
//
//import java.time.LocalDateTime;
//import java.util.HashMap;
//import java.util.List;
//import java.util.Map;
//import java.util.stream.Collectors;
//
//import org.springframework.data.domain.Page;
//import org.springframework.data.domain.PageRequest;
//import org.springframework.data.domain.Pageable;
//import org.springframework.data.domain.Sort;
//import org.springframework.scheduling.annotation.Scheduled;
//import org.springframework.security.core.Authentication;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import com.spring.dto.FeedbackRequestDTO;
//import com.spring.dto.FeedbackResponseDTO;
//import com.spring.dto.ReplyRequestDTO;
//import com.spring.dto.ReplyResponseDTO;
//import com.spring.model.ContinuousFeedbackEntity;
//import com.spring.model.FeedbackReplyEntity;
//import com.spring.model.UserEntity;
//import com.spring.repository.ContinuousFeedbackRepository;
//import com.spring.repository.FeedbackReplyRepository;
//import com.spring.repository.ReportingLineRepository;
//import com.spring.repository.UserRepository;
//
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class ContinuousFeedbackService {
//
//    private final ContinuousFeedbackRepository feedbackRepository;
//    private final FeedbackReplyRepository replyRepository;
//    private final UserRepository userRepository;
//    private final NotificationService notificationService;
//    private final AuditLogService auditLogService;
//    private final FeedbackTemplateService feedbackTemplateService;
//    private final ReportingLineRepository reportingLineRepository;
//
//    // ==================== HELPER PERMISSION METHODS ====================
//    
//    private boolean hasPermission(String permission) {
//        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
//        if (auth == null) return false;
//        return auth.getAuthorities().stream()
//                .anyMatch(grantedAuthority -> grantedAuthority.getAuthority().equals(permission));
//    }
//
//    private boolean hasAnyPermission(String... permissions) {
//        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
//        if (auth == null) return false;
//        return auth.getAuthorities().stream()
//                .anyMatch(grantedAuthority -> {
//                    for (String permission : permissions) {
//                        if (grantedAuthority.getAuthority().equals(permission)) {
//                            return true;
//                        }
//                    }
//                    return false;
//                });
//    }
//
//    private boolean isAdmin() {
//        return hasAnyPermission("ROLE_ADMIN", "ADMIN");
//    }
//
//    // ==================== CREATE FEEDBACK ====================
//    @Transactional
//    public FeedbackResponseDTO createFeedback(Long userId, FeedbackRequestDTO request) {
//        
//        UserEntity giver = userRepository.findById(userId)
//                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
//        
//        if (!hasPermission("ContinuousFeedback:CREATE")) {
//            throw new RuntimeException("You don't have permission to give feedback");
//        }
//        
//        UserEntity receiver = userRepository.findById(request.getReceiverId())
//                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + request.getReceiverId()));
//        
//        boolean isAdmin = isAdmin();
//        boolean isManager = reportingLineRepository.existsActiveBySubordinateAndManager(request.getReceiverId(), userId);
//        
//        if (!isAdmin && !isManager) {
//            throw new RuntimeException("You are not authorized to give feedback to this employee");
//        }
//        
//        boolean isShared = request.getIsShared() != null && request.getIsShared();
//        LocalDateTime scheduledFor = request.getScheduledFor();
//        
//        ContinuousFeedbackEntity feedback = ContinuousFeedbackEntity.builder()
//                .giver(giver)
//                .receiver(receiver)
//                .title(request.getTitle())
//                .content(request.getContent())
//                .type(request.getType())
//                .attachmentUrl(request.getAttachmentUrl())
//                .isSharedDb(isShared ? 1 : 0)
//                .scheduledFor(scheduledFor)
//                .givenAt(LocalDateTime.now())
//                .isDeleted(false)
//                .isRead(false)
//                .templateId(request.getTemplateId())
//                .templateTitle(request.getTemplateTitle())
//                .build();
//        
//        ContinuousFeedbackEntity saved = feedbackRepository.save(feedback);
//        
//        if (request.getTemplateId() != null) {
//            feedbackTemplateService.trackTemplateUsage(request.getTemplateId());
//        }
//        
//        boolean shouldNotify = isShared && (scheduledFor == null || scheduledFor.isBefore(LocalDateTime.now()));
//        
//        if (shouldNotify) {
//            Map<String, Object> metadata = new HashMap<>();
//            metadata.put("feedbackId", saved.getId());
//            metadata.put("feedbackTitle", request.getTitle());
//            metadata.put("feedbackType", request.getType());
//            metadata.put("giverName", giver.getStaffName());
//            metadata.put("giverId", giver.getId());
//            
//            String message = "You have received feedback from " + giver.getStaffName() +
//                             " | Title: " + request.getTitle() +
//                             " | Type: " + request.getType();
//            
//            notificationService.sendNotification(
//                receiver,
//                "New Feedback Received",
//                message,
//                "FEEDBACK_RECEIVED",
//                metadata
//            );
//            log.info("📧 Notification sent to receiver {}", receiver.getStaffName());
//        } else if (isShared && scheduledFor != null && scheduledFor.isAfter(LocalDateTime.now())) {
//            log.info("📅 Scheduled feedback created - will be delivered on {}", scheduledFor);
//        } else if (!isShared) {
//            log.info("🔒 Private feedback created - receiver will NOT see it");
//        }
//        
//        safeAudit(() -> auditLogService.logMeetingAudit(
//            userId,
//            "CONTINUOUS_FEEDBACK",
//            "CREATE",
//            saved.getId(),
//            null,
//            "Feedback created for employee: " + receiver.getStaffName(),
//            "Title: " + request.getTitle() + ", Type: " + request.getType() + ", Shared: " + isShared
//        ));
//        
//        log.info("✅ Feedback created: id={}, title={}, giver={}, receiver={}, shared={}, scheduled={}", 
//                 saved.getId(), saved.getTitle(), giver.getStaffName(), receiver.getStaffName(), isShared, scheduledFor);
//        
//        return convertToResponseDTO(saved);
//    }
//    
//    // ==================== GET FEEDBACK BY ID ====================
////    @Transactional(readOnly = true)
////    public FeedbackResponseDTO getFeedbackById(Long id, Long currentUserId) {
////        ContinuousFeedbackEntity feedback = feedbackRepository.findById(id)
////                .orElseThrow(() -> new RuntimeException("Feedback not found with id: " + id));
////        
////        UserEntity currentUser = userRepository.findById(currentUserId)
////                .orElseThrow(() -> new RuntimeException("User not found"));
////        
////        if (!canViewFeedback(currentUser, feedback)) {
////            throw new RuntimeException("You don't have permission to view this feedback");
////        }
////        
////        return convertToResponseDTO(feedback);
////    }
//    
// // ==================== GET FEEDBACK BY ID ====================
//    @Transactional(readOnly = true)
//    public FeedbackResponseDTO getFeedbackById(Long id, Long currentUserId) {
//        ContinuousFeedbackEntity feedback = feedbackRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Feedback not found with id: " + id));
//        
//        UserEntity currentUser = userRepository.findById(currentUserId)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        // ✅ ဒီနေရာကို အောက်ပါအတိုင်း ပြင်ပါ
//        if (!canViewFeedback(currentUser, feedback)) {
//            log.warn("User {} attempted to view feedback {} but has no permission", 
//                     currentUser.getStaffName(), feedback.getId());
//            throw new RuntimeException("You don't have permission to view this feedback");
//        }
//        
//        return convertToResponseDTO(feedback);
//    }
//    
//    // ==================== GET FEEDBACKS BY RECEIVER ====================
//    @Transactional(readOnly = true)
//    public Page<FeedbackResponseDTO> getFeedbacksByReceiver(Long receiverId, int page, int size, Long currentUserId) {
//        UserEntity currentUser = userRepository.findById(currentUserId)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        if (!receiverId.equals(currentUserId)) {
//            boolean isManager = reportingLineRepository.existsActiveBySubordinateAndManager(receiverId, currentUserId);
//            boolean isAdmin = isAdmin();
//            if (!isManager && !isAdmin) {
//                throw new RuntimeException("You are not authorized to view these feedbacks");
//            }
//        }
//        
//        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "givenAt"));
//        Page<ContinuousFeedbackEntity> feedbacks = feedbackRepository.findByReceiverIdAndIsDeletedFalse(receiverId, pageable);
//        return feedbacks.map(this::convertToResponseDTO);
//    }
//    
//    // ==================== GET FEEDBACKS BY GIVER ====================
//    @Transactional(readOnly = true)
//    public Page<FeedbackResponseDTO> getFeedbacksByGiver(Long giverId, int page, int size) {
//        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "givenAt"));
//        Page<ContinuousFeedbackEntity> feedbacks = feedbackRepository.findByGiverIdAndIsDeletedFalse(giverId, pageable);
//        return feedbacks.map(this::convertToResponseDTO);
//    }
//    
//    // ==================== GET FEEDBACK FOR SUBORDINATE ====================
//    @Transactional(readOnly = true)
//    public List<FeedbackResponseDTO> getFeedbackForSubordinate(Long viewerId, Long subordinateId) {
//        UserEntity viewer = userRepository.findById(viewerId)
//                .orElseThrow(() -> new RuntimeException("User not found with id: " + viewerId));
//        
//        UserEntity subordinate = userRepository.findById(subordinateId)
//                .orElseThrow(() -> new RuntimeException("Subordinate not found with id: " + subordinateId));
//        
//        if (!hasPermission("ContinuousFeedback:READ")) {
//            throw new RuntimeException("You don't have permission to view feedback");
//        }
//        
//        boolean isSelf = viewerId.equals(subordinateId);
//        boolean isManager = reportingLineRepository.existsActiveBySubordinateAndManager(subordinateId, viewerId);
//        boolean isAdmin = isAdmin();
//        
//        if (!isSelf && !isManager && !isAdmin) {
//            throw new RuntimeException("You are not authorized to view feedback for this employee");
//        }
//        
//        List<ContinuousFeedbackEntity> feedbacks = feedbackRepository.findAllByReceiverIdAndIsDeletedFalse(subordinateId);
//        
//        return feedbacks.stream()
//                .map(this::convertToResponseDTO)
//                .collect(Collectors.toList());
//    }
//    
//    // ==================== MARK AS READ ====================
//    @Transactional
//    public void markAsRead(Long feedbackId, Long userId) {
//        ContinuousFeedbackEntity feedback = feedbackRepository.findById(feedbackId)
//                .orElseThrow(() -> new RuntimeException("Feedback not found with id: " + feedbackId));
//        
//        if (!feedback.getReceiver().getId().equals(userId)) {
//            throw new RuntimeException("You can only mark your own feedback as read");
//        }
//        
//        if (feedback.getIsRead() == null || !feedback.getIsRead()) {
//            feedback.setIsRead(true);
//            feedbackRepository.save(feedback);
//            log.info("📖 Feedback id={} marked as read by user {}", feedbackId, userId);
//        }
//    }
//    
//    // ==================== SOFT DELETE ====================
//    @Transactional
//    public void softDeleteFeedback(Long id, Long userId, String reason) {
//        ContinuousFeedbackEntity feedback = feedbackRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Feedback not found with id: " + id));
//        
//        UserEntity currentUser = userRepository.findById(userId).orElse(null);
//        boolean isAdmin = currentUser != null && isAdmin();
//        
//        if (!feedback.getGiver().getId().equals(userId) && !isAdmin) {
//            throw new RuntimeException("You are not authorized to delete this feedback");
//        }
//        
//        feedback.setIsDeleted(true);
//        feedback.setDeletedAt(LocalDateTime.now());
//        feedback.setDeletedReason(reason);
//        feedbackRepository.save(feedback);
//        
//        safeAudit(() -> auditLogService.logMeetingAudit(
//            userId,
//            "CONTINUOUS_FEEDBACK",
//            "DELETE",
//            id,
//            feedback.getTitle(),
//            null,
//            "Feedback deleted. Reason: " + reason
//        ));
//        
//        log.info("🗑️ Feedback deleted: id={}, by={}, reason={}", id, userId, reason);
//    }
//    
//    // ==================== GET FEEDBACK COUNT ====================
//    public long getFeedbackCountByReceiver(Long receiverId) {
//        return feedbackRepository.countByReceiverIdAndIsDeletedFalse(receiverId);
//    }
//    
//    // ==================== GET EMPLOYEES FOR FEEDBACK DROPDOWN ====================
//    @Transactional(readOnly = true)
//    public List<UserEntity> getEmployeesForFeedback(UserEntity currentUser) {
//        if (currentUser == null) return List.of();
//
//        if (!hasPermission("ContinuousFeedback:CREATE")) {
//            log.debug("User {} cannot give feedback - no ContinuousFeedback:CREATE permission", currentUser.getStaffName());
//            return List.of();
//        }
//
//        log.info("===== getEmployeesForFeedback =====");
//        log.info("User: {} (ID: {})", currentUser.getStaffName(), currentUser.getId());
//
//        // Check if user is ADMIN
//        if (isAdmin()) {
//            log.info("ADMIN - returning all active employees");
//            return userRepository.findAll().stream()
//                    .filter(user -> Boolean.TRUE.equals(user.getIsActive()))
//                    .filter(user -> !user.getId().equals(currentUser.getId()))
//                    .collect(Collectors.toList());
//        }
//        
//        // Check DEPARTMENT permission
//        if (hasPermission("ContinuousFeedback:VIEW_DEPARTMENT_FEEDBACK")) {
//            Long departmentId = currentUser.getDepartment() != null 
//                    ? currentUser.getDepartment().getId() 
//                    : null;
//            
//            if (departmentId == null) {
//                log.warn("User has DEPARTMENT permission but no department assigned");
//                return List.of();
//            }
//            
//            log.info("DEPARTMENT - departmentId: {}", departmentId);
//            List<UserEntity> departmentEmployees = userRepository.findActiveEmployeesByDepartmentId(departmentId);
//            return departmentEmployees.stream()
//                    .filter(user -> !user.getId().equals(currentUser.getId()))
//                    .collect(Collectors.toList());
//        }
//        
//        // Default: Return subordinates for manager
//        log.info("Fetching subordinates for manager ID: {}", currentUser.getId());
//        
//        List<UserEntity> subordinates = userRepository.findSubordinatesByManagerId(currentUser.getId());
//        
//        if (subordinates == null || subordinates.isEmpty()) {
//            log.warn("No subordinates found for manager ID: {}", currentUser.getId());
//            return List.of();
//        }
//        
//        log.info("Found {} subordinates", subordinates.size());
//        subordinates.forEach(sub -> log.info("  - {} ({})", sub.getStaffName(), sub.getStaffNo()));
//        
//        return subordinates;
//    }
//    
//    // ==================== GET ALL FEEDBACKS (ADMIN ONLY) ====================
//    public Page<FeedbackResponseDTO> getAllFeedbacks(int page, int size) {
//        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "givenAt"));
//        Page<ContinuousFeedbackEntity> feedbacks = feedbackRepository.findAllByIsDeletedFalse(pageable);
//        return feedbacks.map(this::convertToResponseDTO);
//    }
//    
//    // ==================== GET USER DATA SCOPE ====================
//    public String getUserDataScopeForContinuousFeedback(UserEntity user) {
//        if (user == null) return "NO_ACCESS";
//        if (isAdmin()) return "ALL";
//        if (hasPermission("ContinuousFeedback:VIEW_DEPARTMENT_FEEDBACK")) return "DEPARTMENT";
//        return "OWN";
//    }
//    
//    // ==================== CHECK IF MANAGER OF SUBORDINATE ====================
//    public boolean isManagerOfSubordinate(Long managerId, Long subordinateId) {
//        return reportingLineRepository.existsActiveBySubordinateAndManager(subordinateId, managerId);
//    }
//    
//    // ==================== GET FEEDBACKS BY TYPE ====================
//    public Page<FeedbackResponseDTO> getFeedbacksByType(String type, int page, int size) {
//        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "givenAt"));
//        Page<ContinuousFeedbackEntity> feedbacks = feedbackRepository.findByTypeAndIsDeletedFalse(type, pageable);
//        return feedbacks.map(this::convertToResponseDTO);
//    }
//    
//    // ==================== SCHEDULED FEEDBACKS ====================
//    @Scheduled(cron = "0 * * * * ?")
//    @Transactional
//    public void processScheduledFeedbacks() {
//        log.info("🕐 Checking for scheduled feedbacks at: {}", LocalDateTime.now());
//        
//        List<ContinuousFeedbackEntity> scheduledFeedbacks = 
//            feedbackRepository.findScheduledFeedbacksToSend(LocalDateTime.now());
//
//        for (ContinuousFeedbackEntity feedback : scheduledFeedbacks) {
//            try {
//                notificationService.sendScheduledFeedbackNotification(
//                    feedback.getReceiver().getId(),
//                    feedback.getGiver().getStaffName(),
//                    feedback.getTitle(),
//                    feedback.getContent()
//                );
//                
//                log.info("✅ Notification sent for scheduled feedback: {}", feedback.getId());
//                
//                feedback.setScheduledFor(null);
//                feedbackRepository.save(feedback);
//                
//            } catch (Exception e) {
//                log.error("Failed to process scheduled feedback: {}", e.getMessage());
//            }
//        }
//    }
//    
//    // ==================== GET UNREAD COUNT FOR RECEIVER ====================
//    @Transactional(readOnly = true)
//    public long getUnreadCountForReceiver(Long receiverId) {
//        return feedbackRepository.countUnreadByReceiverId(receiverId);
//    }
//    
//    // ==================== REPLY METHODS ====================
//    
//    @Transactional
//    public ReplyResponseDTO addReply(Long userId, ReplyRequestDTO request) {
//        UserEntity user = userRepository.findById(userId)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        if (!hasPermission("ContinuousFeedback:REPLY_CREATE")) {
//            throw new RuntimeException("You don't have permission to create replies");
//        }
//        
//        ContinuousFeedbackEntity feedback = feedbackRepository.findById(request.getFeedbackId())
//                .orElseThrow(() -> new RuntimeException("Feedback not found with id: " + request.getFeedbackId()));
//        
//        FeedbackReplyEntity reply = new FeedbackReplyEntity();
//        reply.setFeedback(feedback);
//        reply.setReplyBy(user);
//        reply.setContent(request.getContent());
//        reply.setRepliedAt(LocalDateTime.now());
//        reply.setIsDeleted(false);
//        
//        FeedbackReplyEntity saved = replyRepository.save(reply);
//        
//        Map<String, Object> metadata = new HashMap<>();
//        metadata.put("feedbackId", feedback.getId());
//        metadata.put("feedbackTitle", feedback.getTitle());
//        metadata.put("replyId", saved.getId());
//        metadata.put("replyBy", user.getStaffName());
//        
//        notificationService.sendNotification(
//            feedback.getReceiver(),
//            "New Reply on Your Feedback",
//            user.getStaffName() + " replied to your feedback: " + feedback.getTitle(),
//            "FEEDBACK_REPLY",
//            metadata
//        );
//        
//        
//        log.info("💬 Reply added: id={}, feedbackId={}, userId={}", saved.getId(), request.getFeedbackId(), userId);
//        
//        return convertToReplyResponseDTO(saved);
//    }
//    
//    @Transactional(readOnly = true)
//    public List<ReplyResponseDTO> getReplies(Long feedbackId, Long userId) {
//        ContinuousFeedbackEntity feedback = feedbackRepository.findById(feedbackId)
//                .orElseThrow(() -> new RuntimeException("Feedback not found"));
//        
//        UserEntity user = userRepository.findById(userId)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        if (!canViewFeedback(user, feedback)) {
//            throw new RuntimeException("You don't have permission to view replies");
//        }
//        
//        List<FeedbackReplyEntity> replies = replyRepository.findActiveRepliesByFeedbackId(feedbackId);
//        
//        return replies.stream()
//                .map(this::convertToReplyResponseDTO)
//                .collect(Collectors.toList());
//    }
//    
//    @Transactional
//    public ReplyResponseDTO editReply(Long replyId, Long userId, String content) {
//        log.info("✏️ EDIT REPLY - replyId: {}, userId: {}", replyId, userId);
//        
//        FeedbackReplyEntity reply = replyRepository.findById(replyId)
//                .orElseThrow(() -> new RuntimeException("Reply not found with id: " + replyId));
//        
//        if (!reply.getReplyBy().getId().equals(userId)) {
//            throw new RuntimeException("You can only edit your own replies");
//        }
//        
//        if (reply.getIsDeleted() != null && reply.getIsDeleted()) {
//            throw new RuntimeException("Cannot edit a deleted reply");
//        }
//        
//        reply.setContent(content);
//        reply.setUpdatedAt(LocalDateTime.now());
//        FeedbackReplyEntity saved = replyRepository.save(reply);
//        
//        log.info("✅ Reply edited successfully - id: {}", saved.getId());
//        
//        return convertToReplyResponseDTO(saved);
//    }
//    
//    @Transactional
//    public void deleteReply(Long replyId, Long userId) {
//        log.info("🗑️ DELETE REPLY - replyId: {}, userId: {}", replyId, userId);
//        
//        FeedbackReplyEntity reply = replyRepository.findById(replyId)
//                .orElseThrow(() -> new RuntimeException("Reply not found with id: " + replyId));
//        
//        if (!reply.getReplyBy().getId().equals(userId)) {
//            throw new RuntimeException("You can only delete your own replies");
//        }
//        
//        if (reply.getIsDeleted() != null && reply.getIsDeleted()) {
//            throw new RuntimeException("Reply already deleted");
//        }
//        
//        reply.setIsDeleted(true);
//        reply.setDeletedAt(LocalDateTime.now());
//        replyRepository.save(reply);
//        
//        log.info("✅ Reply deleted successfully - id: {}", replyId);
//    }
//    
//    // ==================== UPDATE FEEDBACK SHARING STATUS ====================
//    @Transactional
//    public FeedbackResponseDTO updateSharingStatus(Long feedbackId, Long userId, Boolean isShared) {
//        ContinuousFeedbackEntity feedback = feedbackRepository.findById(feedbackId)
//                .orElseThrow(() -> new RuntimeException("Feedback not found with id: " + feedbackId));
//        
//        if (!feedback.getGiver().getId().equals(userId)) {
//            throw new RuntimeException("Only the feedback giver can change sharing status");
//        }
//        
//        if (isShared && feedback.getScheduledFor() != null && 
//            feedback.getScheduledFor().isAfter(LocalDateTime.now())) {
//            throw new RuntimeException("Cannot share feedback until scheduled date has passed");
//        }
//        
//        String oldStatus = feedback.isShared() ? "Shared" : "Private";
//        feedback.setShared(isShared);
//        feedback.setUpdatedAt(LocalDateTime.now());
//        ContinuousFeedbackEntity saved = feedbackRepository.save(feedback);
//        
//        if (isShared && oldStatus.equals("Private")) {
//            Map<String, Object> metadata = new HashMap<>();
//            metadata.put("feedbackId", feedback.getId());
//            metadata.put("feedbackTitle", feedback.getTitle());
//            metadata.put("sharedBy", feedback.getGiver().getStaffName());
//            metadata.put("sharedAt", LocalDateTime.now().toString());
//            
//            notificationService.sendNotification(
//                feedback.getReceiver(),
//                "Feedback Shared With You",
//                feedback.getGiver().getStaffName() + " has shared feedback with you: " + feedback.getTitle(),
//                "FEEDBACK_SHARED",
//                metadata
//            );
//        }
//        
//        log.info("📝 Feedback {} sharing status changed from {} to {} by user {}", 
//                 feedbackId, oldStatus, isShared ? "Shared" : "Private", userId);
//        
//        return convertToResponseDTO(feedback);
//    }
//    
//    // ==================== GET FEEDBACKS BY DEPARTMENT ====================
//    @Transactional(readOnly = true)
//    public Page<FeedbackResponseDTO> getFeedbacksByDepartment(Long departmentId, int page, int size) {
//        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "givenAt"));
//        Page<ContinuousFeedbackEntity> feedbacks = feedbackRepository.findByDepartmentId(departmentId, pageable);
//        return feedbacks.map(this::convertToResponseDTO);
//    }
//    
//    // ==================== VIEW FEEDBACK PERMISSION ====================
////    private boolean canViewFeedback(UserEntity currentUser, ContinuousFeedbackEntity feedback) {
////        boolean isShared = feedback.getIsSharedDb() != null && feedback.getIsSharedDb() == 1;
////        boolean isDelivered = feedback.getScheduledFor() == null || 
////                              feedback.getScheduledFor().isBefore(LocalDateTime.now());
////        
////        if (isAdmin()) {
////            return isShared && isDelivered;
////        }
////        
////        if (feedback.getReceiver().getId().equals(currentUser.getId())) {
////            return isShared && isDelivered;
////        }
////        
////        boolean isManager = reportingLineRepository.existsActiveBySubordinateAndManager(
////            feedback.getReceiver().getId(), currentUser.getId());
////        
////        if (isManager) {
////            return isShared && isDelivered;
////        }
////        
////        return false;
////    }
////    
//    // ==================== CONVERT METHODS ====================
//    
//    
//    private boolean canViewFeedback(UserEntity currentUser, ContinuousFeedbackEntity feedback) {
//        boolean isShared = feedback.getIsSharedDb() != null && feedback.getIsSharedDb() == 1;
//        boolean isDelivered = feedback.getScheduledFor() == null || 
//                              feedback.getScheduledFor().isBefore(LocalDateTime.now());
//        
//        // ✅ 1. Giver can ALWAYS view (even private)
//        if (feedback.getGiver().getId().equals(currentUser.getId())) {
//            log.info("✅ Giver {} can view feedback {}", currentUser.getStaffName(), feedback.getId());
//            return true;
//        }
//        
//        // ✅ 2. Admin can ONLY view SHARED feedback (NOT private)
//        if (isAdmin()) {
//            boolean canView = isShared && isDelivered;
//            log.info("Admin can view shared feedback {}: {}", feedback.getId(), canView);
//            return canView;  // ✅ Admin က shared မှသာမြင်ရမယ်
//        }
//        
//        // ✅ 3. Receiver can view ONLY if shared AND delivered
//        if (feedback.getReceiver().getId().equals(currentUser.getId())) {
//            return isShared && isDelivered;
//        }
//        
//        // ✅ 4. Manager can view subordinates' feedback ONLY if shared AND delivered
//        boolean isManager = reportingLineRepository.existsActiveBySubordinateAndManager(
//            feedback.getReceiver().getId(), currentUser.getId());
//        
//        if (isManager) {
//            return isShared && isDelivered;
//        }
//        
//        return false;
//    }
//    private FeedbackResponseDTO convertToResponseDTO(ContinuousFeedbackEntity feedback) {
//        return FeedbackResponseDTO.builder()
//                .id(feedback.getId())
//                .title(feedback.getTitle())
//                .content(feedback.getContent())
//                .type(feedback.getType())
//                .givenAt(feedback.getGivenAt())
//                .isDeleted(feedback.getIsDeleted())
//                .isShared(feedback.getIsSharedDb() == 1)
//                .scheduledFor(feedback.getScheduledFor())
//                .attachmentUrl(feedback.getAttachmentUrl())
//                .giverId(feedback.getGiver().getId())
//                .giverName(feedback.getGiver().getStaffName())
//                .giverStaffNo(feedback.getGiver().getStaffNo())
//                .giverRole(feedback.getGiver().getRole() != null ? 
//                    feedback.getGiver().getRole().getName() : null)
//                .giverDepartmentId(feedback.getGiver().getDepartment() != null ? 
//                    feedback.getGiver().getDepartment().getId().intValue() : null)
//                .giverDepartmentName(feedback.getGiver().getDepartment() != null ? 
//                    feedback.getGiver().getDepartment().getName() : null)
//                .receiverId(feedback.getReceiver().getId())
//                .receiverName(feedback.getReceiver().getStaffName())
//                .receiverStaffNo(feedback.getReceiver().getStaffNo())
//                .receiverDepartmentId(feedback.getReceiver().getDepartment() != null ? 
//                    feedback.getReceiver().getDepartment().getId().intValue() : null)
//                .receiverDepartmentName(feedback.getReceiver().getDepartment() != null ? 
//                    feedback.getReceiver().getDepartment().getName() : null)
//                .replyCount((long) replyRepository.countByFeedbackId(feedback.getId()))
//                .templateId(feedback.getTemplateId())
//                .templateTitle(feedback.getTemplateTitle())
//                .isRead(feedback.getIsRead())
//                .build();
//    }
//    
//    private ReplyResponseDTO convertToReplyResponseDTO(FeedbackReplyEntity entity) {
//        if (entity == null) {
//            return null;
//        }
//        
//        Long feedbackId = entity.getFeedback() != null ? entity.getFeedback().getId() : null;
//        Long replyById = entity.getReplyBy() != null ? entity.getReplyBy().getId() : null;
//        String replyByName = entity.getReplyBy() != null ? entity.getReplyBy().getStaffName() : null;
//        
//        return ReplyResponseDTO.builder()
//                .id(entity.getId())
//                .feedbackId(feedbackId)
//                .replyById(replyById)
//                .replyByName(replyByName)
//                .content(entity.getContent())
//                .repliedAt(entity.getRepliedAt())
//                .updatedAt(entity.getUpdatedAt())
//                .isDeleted(entity.getIsDeleted() != null && entity.getIsDeleted())
//                .build();
//    }
//    
//    private void safeAudit(Runnable auditCall) {
//        try {
//            auditCall.run();
//        } catch (Exception e) {
//            log.warn("Audit log failed (operation continues): {}", e.getMessage());
//        }
//    }
//}     




package com.spring.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.dto.FeedbackRequestDTO;
import com.spring.dto.FeedbackResponseDTO;
import com.spring.dto.ReplyRequestDTO;
import com.spring.dto.ReplyResponseDTO;
import com.spring.model.ContinuousFeedbackEntity;
import com.spring.model.FeedbackReplyEntity;
import com.spring.model.UserEntity;
import com.spring.repository.ContinuousFeedbackRepository;
import com.spring.repository.FeedbackReplyRepository;
import com.spring.repository.ReportingLineRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class ContinuousFeedbackService {

    private final ContinuousFeedbackRepository feedbackRepository;
    private final FeedbackReplyRepository replyRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;
    private final FeedbackTemplateService feedbackTemplateService;
    private final ReportingLineRepository reportingLineRepository;

    // ==================== HELPER PERMISSION METHODS ====================
    
    private boolean hasPermission(String permission) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream()
                .anyMatch(grantedAuthority -> grantedAuthority.getAuthority().equals(permission));
    }

    private boolean hasAnyPermission(String... permissions) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream()
                .anyMatch(grantedAuthority -> {
                    for (String permission : permissions) {
                        if (grantedAuthority.getAuthority().equals(permission)) {
                            return true;
                        }
                    }
                    return false;
                });
    }

    private boolean isAdmin() {
        return hasAnyPermission("ROLE_ADMIN", "ADMIN");
    }

    // ==================== CREATE FEEDBACK ====================
    @Transactional
    public FeedbackResponseDTO createFeedback(Long userId, FeedbackRequestDTO request) {
        
        UserEntity giver = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        if (!hasPermission("ContinuousFeedback:CREATE")) {
            throw new RuntimeException("You don't have permission to give feedback");
        }
        
        UserEntity receiver = userRepository.findById(request.getReceiverId())
                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + request.getReceiverId()));
        
        boolean isAdmin = isAdmin();
        boolean isManager = reportingLineRepository.existsActiveBySubordinateAndManager(request.getReceiverId(), userId);
        
        if (!isAdmin && !isManager) {
            throw new RuntimeException("You are not authorized to give feedback to this employee");
        }
        
        boolean isShared = request.getIsShared() != null && request.getIsShared();
        LocalDateTime scheduledFor = request.getScheduledFor();
        
        ContinuousFeedbackEntity feedback = ContinuousFeedbackEntity.builder()
                .giver(giver)
                .receiver(receiver)
                .title(request.getTitle())
                .content(request.getContent())
                .type(request.getType())
                .attachmentUrl(request.getAttachmentUrl())
                .isSharedDb(isShared ? 1 : 0)
                .scheduledFor(scheduledFor)
                .givenAt(LocalDateTime.now())
                .isDeleted(false)
                .isRead(false)
                .templateId(request.getTemplateId())
                .templateTitle(request.getTemplateTitle())
                .build();
        
        ContinuousFeedbackEntity saved = feedbackRepository.save(feedback);
        
        if (request.getTemplateId() != null) {
            feedbackTemplateService.trackTemplateUsage(request.getTemplateId());
        }
        
        boolean shouldNotify = isShared && (scheduledFor == null || scheduledFor.isBefore(LocalDateTime.now()));
        
        if (shouldNotify) {
            Map<String, Object> metadata = new HashMap<>();
            metadata.put("feedbackId", saved.getId());
            metadata.put("feedbackTitle", request.getTitle());
            metadata.put("feedbackType", request.getType());
            metadata.put("giverName", giver.getStaffName());
            metadata.put("giverId", giver.getId());
            
            String message = "You have received feedback from " + giver.getStaffName() +
                             " | Title: " + request.getTitle() +
                             " | Type: " + request.getType();
            
            notificationService.sendNotification(
                receiver,
                "New Feedback Received",
                message,
                "FEEDBACK_RECEIVED",
                metadata
            );
            log.info("📧 Notification sent to receiver {}", receiver.getStaffName());
        } else if (isShared && scheduledFor != null && scheduledFor.isAfter(LocalDateTime.now())) {
            log.info("📅 Scheduled feedback created - will be delivered on {}", scheduledFor);
        } else if (!isShared) {
            log.info("🔒 Private feedback created - receiver will NOT see it");
        }
        
        safeAudit(() -> auditLogService.logMeetingAudit(
            userId,
            "CONTINUOUS_FEEDBACK",
            "CREATE",
            saved.getId(),
            null,
            "Feedback created for employee: " + receiver.getStaffName(),
            "Title: " + request.getTitle() + ", Type: " + request.getType() + ", Shared: " + isShared
        ));
        
        log.info("✅ Feedback created: id={}, title={}, giver={}, receiver={}, shared={}, scheduled={}", 
                 saved.getId(), saved.getTitle(), giver.getStaffName(), receiver.getStaffName(), isShared, scheduledFor);
        
        return convertToResponseDTO(saved);
    }
    
    // ==================== GET FEEDBACK BY ID ====================
    @Transactional(readOnly = true)
    public FeedbackResponseDTO getFeedbackById(Long id, Long currentUserId) {
        ContinuousFeedbackEntity feedback = feedbackRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Feedback not found with id: " + id));
        
        UserEntity currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (!canViewFeedback(currentUser, feedback)) {
            throw new RuntimeException("You don't have permission to view this feedback");
        }
        
        return convertToResponseDTO(feedback);
    }
    
    // ==================== GET FEEDBACKS BY RECEIVER ====================
    @Transactional(readOnly = true)
    public Page<FeedbackResponseDTO> getFeedbacksByReceiver(Long receiverId, int page, int size, Long currentUserId) {
        UserEntity currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (!receiverId.equals(currentUserId)) {
            boolean isManager = reportingLineRepository.existsActiveBySubordinateAndManager(receiverId, currentUserId);
            boolean isAdmin = isAdmin();
            if (!isManager && !isAdmin) {
                throw new RuntimeException("You are not authorized to view these feedbacks");
            }
        }
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "givenAt"));
        Page<ContinuousFeedbackEntity> feedbacks = feedbackRepository.findByReceiverIdAndIsDeletedFalse(receiverId, pageable);
        return feedbacks.map(this::convertToResponseDTO);
    }
    
    // ==================== GET FEEDBACKS BY GIVER ====================
    @Transactional(readOnly = true)
    public Page<FeedbackResponseDTO> getFeedbacksByGiver(Long giverId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "givenAt"));
        Page<ContinuousFeedbackEntity> feedbacks = feedbackRepository.findByGiverIdAndIsDeletedFalse(giverId, pageable);
        return feedbacks.map(this::convertToResponseDTO);
    }
    
    // ==================== GET FEEDBACK FOR SUBORDINATE ====================
    @Transactional(readOnly = true)
    public List<FeedbackResponseDTO> getFeedbackForSubordinate(Long viewerId, Long subordinateId) {
        UserEntity viewer = userRepository.findById(viewerId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + viewerId));
        
        UserEntity subordinate = userRepository.findById(subordinateId)
                .orElseThrow(() -> new RuntimeException("Subordinate not found with id: " + subordinateId));
        
        if (!hasPermission("ContinuousFeedback:READ")) {
            throw new RuntimeException("You don't have permission to view feedback");
        }
        
        boolean isSelf = viewerId.equals(subordinateId);
        boolean isManager = reportingLineRepository.existsActiveBySubordinateAndManager(subordinateId, viewerId);
        boolean isAdmin = isAdmin();
        
        if (!isSelf && !isManager && !isAdmin) {
            throw new RuntimeException("You are not authorized to view feedback for this employee");
        }
        
        List<ContinuousFeedbackEntity> feedbacks = feedbackRepository.findAllByReceiverIdAndIsDeletedFalse(subordinateId);
        
        return feedbacks.stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }
    
    // ==================== MARK AS READ ====================
    @Transactional
    public void markAsRead(Long feedbackId, Long userId) {
        ContinuousFeedbackEntity feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new RuntimeException("Feedback not found with id: " + feedbackId));
        
        if (!feedback.getReceiver().getId().equals(userId)) {
            throw new RuntimeException("You can only mark your own feedback as read");
        }
        
        if (feedback.getIsRead() == null || !feedback.getIsRead()) {
            feedback.setIsRead(true);
            feedbackRepository.save(feedback);
            log.info("📖 Feedback id={} marked as read by user {}", feedbackId, userId);
        }
    }
    
    // ==================== SOFT DELETE ====================
    @Transactional
    public void softDeleteFeedback(Long id, Long userId, String reason) {
        ContinuousFeedbackEntity feedback = feedbackRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Feedback not found with id: " + id));
        
        UserEntity currentUser = userRepository.findById(userId).orElse(null);
        boolean isAdmin = currentUser != null && isAdmin();
        
        if (!feedback.getGiver().getId().equals(userId) && !isAdmin) {
            throw new RuntimeException("You are not authorized to delete this feedback");
        }
        
        feedback.setIsDeleted(true);
        feedback.setDeletedAt(LocalDateTime.now());
        feedback.setDeletedReason(reason);
        feedbackRepository.save(feedback);
        
        safeAudit(() -> auditLogService.logMeetingAudit(
            userId,
            "CONTINUOUS_FEEDBACK",
            "DELETE",
            id,
            feedback.getTitle(),
            null,
            "Feedback deleted. Reason: " + reason
        ));
        
        log.info("🗑️ Feedback deleted: id={}, by={}, reason={}", id, userId, reason);
    }
    
    // ==================== GET FEEDBACK COUNT ====================
    public long getFeedbackCountByReceiver(Long receiverId) {
        return feedbackRepository.countByReceiverIdAndIsDeletedFalse(receiverId);
    }
    
    // ==================== GET EMPLOYEES FOR FEEDBACK DROPDOWN ====================
    @Transactional(readOnly = true)
    public List<UserEntity> getEmployeesForFeedback(UserEntity currentUser) {
        if (currentUser == null) return List.of();

        if (!hasPermission("ContinuousFeedback:CREATE")) {
            log.debug("User {} cannot give feedback - no ContinuousFeedback:CREATE permission", currentUser.getStaffName());
            return List.of();
        }

        log.info("===== getEmployeesForFeedback =====");
        log.info("User: {} (ID: {})", currentUser.getStaffName(), currentUser.getId());

        // Check if user is ADMIN
        if (isAdmin()) {
            log.info("ADMIN - returning all active employees");
            return userRepository.findAll().stream()
                    .filter(user -> Boolean.TRUE.equals(user.getIsActive()))
                    .filter(user -> !user.getId().equals(currentUser.getId()))
                    .collect(Collectors.toList());
        }
        
        // Check DEPARTMENT permission
        if (hasPermission("ContinuousFeedback:VIEW_DEPARTMENT_FEEDBACK")) {
            Long departmentId = currentUser.getDepartment() != null 
                    ? currentUser.getDepartment().getId() 
                    : null;
            
            if (departmentId == null) {
                log.warn("User has DEPARTMENT permission but no department assigned");
                return List.of();
            }
            
            log.info("DEPARTMENT - departmentId: {}", departmentId);
            List<UserEntity> departmentEmployees = userRepository.findActiveEmployeesByDepartmentId(departmentId);
            return departmentEmployees.stream()
                    .filter(user -> !user.getId().equals(currentUser.getId()))
                    .collect(Collectors.toList());
        }
        
        // Default: Return subordinates for manager
        log.info("Fetching subordinates for manager ID: {}", currentUser.getId());
        
        List<UserEntity> subordinates = userRepository.findSubordinatesByManagerId(currentUser.getId());
        
        if (subordinates == null || subordinates.isEmpty()) {
            log.warn("No subordinates found for manager ID: {}", currentUser.getId());
            return List.of();
        }
        
        log.info("Found {} subordinates", subordinates.size());
        subordinates.forEach(sub -> log.info("  - {} ({})", sub.getStaffName(), sub.getStaffNo()));
        
        return subordinates;
    }
    
    // ==================== GET ALL FEEDBACKS (ADMIN ONLY) ====================
    public Page<FeedbackResponseDTO> getAllFeedbacks(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "givenAt"));
        Page<ContinuousFeedbackEntity> feedbacks = feedbackRepository.findAllByIsDeletedFalse(pageable);
        return feedbacks.map(this::convertToResponseDTO);
    }
    
    // ==================== GET USER DATA SCOPE ====================
    public String getUserDataScopeForContinuousFeedback(UserEntity user) {
        if (user == null) return "NO_ACCESS";
        if (isAdmin()) return "ALL";
        if (hasPermission("ContinuousFeedback:VIEW_DEPARTMENT_FEEDBACK")) return "DEPARTMENT";
        return "OWN";
    }
    
    // ==================== CHECK IF MANAGER OF SUBORDINATE ====================
    public boolean isManagerOfSubordinate(Long managerId, Long subordinateId) {
        return reportingLineRepository.existsActiveBySubordinateAndManager(subordinateId, managerId);
    }
    
    // ==================== GET FEEDBACKS BY TYPE ====================
    public Page<FeedbackResponseDTO> getFeedbacksByType(String type, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "givenAt"));
        Page<ContinuousFeedbackEntity> feedbacks = feedbackRepository.findByTypeAndIsDeletedFalse(type, pageable);
        return feedbacks.map(this::convertToResponseDTO);
    }
    
//    // ==================== SCHEDULED FEEDBACKS ====================
//    @Scheduled(cron = "0 * * * * ?")
//    @Transactional
//    public void processScheduledFeedbacks() {
//        log.info("🕐 Checking for scheduled feedbacks at: {}", LocalDateTime.now());
//        
//        List<ContinuousFeedbackEntity> scheduledFeedbacks = 
//            feedbackRepository.findScheduledFeedbacksToSend(LocalDateTime.now());
//
//        for (ContinuousFeedbackEntity feedback : scheduledFeedbacks) {
//            try {
//                notificationService.sendScheduledFeedbackNotification(
//                    feedback.getReceiver().getId(),
//                    feedback.getGiver().getStaffName(),
//                    feedback.getTitle(),
//                    feedback.getContent()
//                );
//                
//                log.info("✅ Notification sent for scheduled feedback: {}", feedback.getId());
//                
//                feedback.setScheduledFor(null);
//                feedbackRepository.save(feedback);
//                
//            } catch (Exception e) {
//                log.error("Failed to process scheduled feedback: {}", e.getMessage());
//            }
//        }
//    }
    @Scheduled(cron = "0 * * * * ?")
    @Transactional
    public void processScheduledFeedbacks() {
        log.info("🕐 Checking for scheduled feedbacks at: {}", LocalDateTime.now());
        
        List<ContinuousFeedbackEntity> scheduledFeedbacks = 
            feedbackRepository.findScheduledFeedbacksToSend(LocalDateTime.now());

        for (ContinuousFeedbackEntity feedback : scheduledFeedbacks) {
            try {
                // ✅ Metadata ပြင်ဆင်မယ် (immediate feedback လိုမျိုး)
                Map<String, Object> metadata = new HashMap<>();
                metadata.put("feedbackId", feedback.getId());
                metadata.put("feedbackTitle", feedback.getTitle());
                metadata.put("feedbackType", feedback.getType());
                metadata.put("giverName", feedback.getGiver().getStaffName());
                metadata.put("giverId", feedback.getGiver().getId());
                
                String message = "You have received feedback from " + feedback.getGiver().getStaffName() +
                                 " | Title: " + feedback.getTitle() +
                                 " | Type: " + feedback.getType();
                
                // ✅ sendScheduledFeedbackNotification အစား sendNotification ကိုသုံး
                notificationService.sendNotification(
                    feedback.getReceiver(),
                    "New Feedback Received",
                    message,
                    "FEEDBACK_RECEIVED",   // ✅ immediate feedback နဲ့ type တူအောင်
                    metadata
                );
                
                log.info("✅ Notification sent for scheduled feedback: {}", feedback.getId());
                
                feedback.setScheduledFor(null);
                feedbackRepository.save(feedback);
                
            } catch (Exception e) {
                log.error("Failed to process scheduled feedback: {}", e.getMessage());
            }
        }
    }
    // ==================== GET UNREAD COUNT FOR RECEIVER ====================
    @Transactional(readOnly = true)
    public long getUnreadCountForReceiver(Long receiverId) {
        return feedbackRepository.countUnreadByReceiverId(receiverId);
    }
    
    // ==================== REPLY METHODS ====================
    
    @Transactional
    public ReplyResponseDTO addReply(Long userId, ReplyRequestDTO request) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (!hasPermission("ContinuousFeedback:REPLY_CREATE")) {
            throw new RuntimeException("You don't have permission to create replies");
        }
        
        ContinuousFeedbackEntity feedback = feedbackRepository.findById(request.getFeedbackId())
                .orElseThrow(() -> new RuntimeException("Feedback not found with id: " + request.getFeedbackId()));
        
        FeedbackReplyEntity reply = new FeedbackReplyEntity();
        reply.setFeedback(feedback);
        reply.setReplyBy(user);
        reply.setContent(request.getContent());
        reply.setRepliedAt(LocalDateTime.now());
        reply.setIsDeleted(false);
        
        FeedbackReplyEntity saved = replyRepository.save(reply);
        
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("feedbackId", feedback.getId());
        metadata.put("feedbackTitle", feedback.getTitle());
        metadata.put("replyId", saved.getId());
        metadata.put("replyBy", user.getStaffName());
        
        notificationService.sendNotification(
            feedback.getReceiver(),
            "New Reply on Your Feedback",
            user.getStaffName() + " replied to your feedback: " + feedback.getTitle(),
            "FEEDBACK_REPLY",
            metadata
        );
        
        log.info("💬 Reply added: id={}, feedbackId={}, userId={}", saved.getId(), request.getFeedbackId(), userId);
        
        return convertToReplyResponseDTO(saved);
    }
    
    @Transactional(readOnly = true)
    public List<ReplyResponseDTO> getReplies(Long feedbackId, Long userId) {
        ContinuousFeedbackEntity feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new RuntimeException("Feedback not found"));
        
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (!canViewFeedback(user, feedback)) {
            throw new RuntimeException("You don't have permission to view replies");
        }
        
        List<FeedbackReplyEntity> replies = replyRepository.findActiveRepliesByFeedbackId(feedbackId);
        
        return replies.stream()
                .map(this::convertToReplyResponseDTO)
                .collect(Collectors.toList());
    }
    
    @Transactional
    public ReplyResponseDTO editReply(Long replyId, Long userId, String content) {
        log.info("✏️ EDIT REPLY - replyId: {}, userId: {}", replyId, userId);
        
        FeedbackReplyEntity reply = replyRepository.findById(replyId)
                .orElseThrow(() -> new RuntimeException("Reply not found with id: " + replyId));
        
        if (!reply.getReplyBy().getId().equals(userId)) {
            throw new RuntimeException("You can only edit your own replies");
        }
        
        if (reply.getIsDeleted() != null && reply.getIsDeleted()) {
            throw new RuntimeException("Cannot edit a deleted reply");
        }
        
        reply.setContent(content);
        reply.setUpdatedAt(LocalDateTime.now());
        FeedbackReplyEntity saved = replyRepository.save(reply);
        
        log.info("✅ Reply edited successfully - id: {}", saved.getId());
        
        return convertToReplyResponseDTO(saved);
    }
    
    @Transactional
    public void deleteReply(Long replyId, Long userId) {
        log.info("🗑️ DELETE REPLY - replyId: {}, userId: {}", replyId, userId);
        
        FeedbackReplyEntity reply = replyRepository.findById(replyId)
                .orElseThrow(() -> new RuntimeException("Reply not found with id: " + replyId));
        
        if (!reply.getReplyBy().getId().equals(userId)) {
            throw new RuntimeException("You can only delete your own replies");
        }
        
        if (reply.getIsDeleted() != null && reply.getIsDeleted()) {
            throw new RuntimeException("Reply already deleted");
        }
        
        reply.setIsDeleted(true);
        reply.setDeletedAt(LocalDateTime.now());
        replyRepository.save(reply);
        
        log.info("✅ Reply deleted successfully - id: {}", replyId);
    }
    
    // ==================== UPDATE FEEDBACK SHARING STATUS ====================
    @Transactional
    public FeedbackResponseDTO updateSharingStatus(Long feedbackId, Long userId, Boolean isShared) {
        ContinuousFeedbackEntity feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new RuntimeException("Feedback not found with id: " + feedbackId));
        
        if (!feedback.getGiver().getId().equals(userId)) {
            throw new RuntimeException("Only the feedback giver can change sharing status");
        }
        
        if (isShared && feedback.getScheduledFor() != null && 
            feedback.getScheduledFor().isAfter(LocalDateTime.now())) {
            throw new RuntimeException("Cannot share feedback until scheduled date has passed");
        }
        
        String oldStatus = feedback.isShared() ? "Shared" : "Private";
        feedback.setShared(isShared);
        feedback.setUpdatedAt(LocalDateTime.now());
        ContinuousFeedbackEntity saved = feedbackRepository.save(feedback);
        
        if (isShared && oldStatus.equals("Private")) {
            Map<String, Object> metadata = new HashMap<>();
            metadata.put("feedbackId", feedback.getId());
            metadata.put("feedbackTitle", feedback.getTitle());
            metadata.put("sharedBy", feedback.getGiver().getStaffName());
            metadata.put("sharedAt", LocalDateTime.now().toString());
            
            notificationService.sendNotification(
                feedback.getReceiver(),
                "Feedback Shared With You",
                feedback.getGiver().getStaffName() + " has shared feedback with you: " + feedback.getTitle(),
                "FEEDBACK_SHARED",
                metadata
            );
        }
        
        log.info("📝 Feedback {} sharing status changed from {} to {} by user {}", 
                 feedbackId, oldStatus, isShared ? "Shared" : "Private", userId);
        
        return convertToResponseDTO(feedback);
    }
    
    // ==================== GET FEEDBACKS BY DEPARTMENT ====================
    @Transactional(readOnly = true)
    public Page<FeedbackResponseDTO> getFeedbacksByDepartment(Long departmentId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "givenAt"));
        Page<ContinuousFeedbackEntity> feedbacks = feedbackRepository.findByDepartmentId(departmentId, pageable);
        return feedbacks.map(this::convertToResponseDTO);
    }
    
//    // ==================== VIEW FEEDBACK PERMISSION ====================
//    private boolean canViewFeedback(UserEntity currentUser, ContinuousFeedbackEntity feedback) {
//        boolean isShared = feedback.getIsSharedDb() != null && feedback.getIsSharedDb() == 1;
//        boolean isDelivered = feedback.getScheduledFor() == null || 
//                              feedback.getScheduledFor().isBefore(LocalDateTime.now());
//        
//        if (isAdmin()) {
//            return isShared && isDelivered;
//        }
//        
//        if (feedback.getReceiver().getId().equals(currentUser.getId())) {
//            return isShared && isDelivered;
//        }
//        
//        boolean isManager = reportingLineRepository.existsActiveBySubordinateAndManager(
//            feedback.getReceiver().getId(), currentUser.getId());
//        
//        if (isManager) {
//            return isShared && isDelivered;
//        }
//        
//        return false;
//    }
    
    private boolean canViewFeedback(UserEntity currentUser, ContinuousFeedbackEntity feedback) {
        boolean isShared = feedback.getIsSharedDb() != null && feedback.getIsSharedDb() == 1;
        boolean isDelivered = feedback.getScheduledFor() == null || 
                              feedback.getScheduledFor().isBefore(LocalDateTime.now());
        
        // ✅ Giver can ALWAYS view their own feedback (even private)
        if (feedback.getGiver().getId().equals(currentUser.getId())) {
            return true;
        }
        
        // ✅ Receiver can ALWAYS view their own feedback (even private)
        if (feedback.getReceiver().getId().equals(currentUser.getId())) {
            return true;  // ← CHANGE THIS: removed `isShared && isDelivered` condition
        }
        
        // Admin can only view shared feedback
        if (isAdmin()) {
            return isShared && isDelivered;
        }
        
        // Manager can view subordinates' feedback only if shared AND delivered
        boolean isManager = reportingLineRepository.existsActiveBySubordinateAndManager(
            feedback.getReceiver().getId(), currentUser.getId());
        
        if (isManager) {
            return isShared && isDelivered;
        }
        
        return false;
    }
    
    // ==================== CONVERT METHODS ====================
    
    private FeedbackResponseDTO convertToResponseDTO(ContinuousFeedbackEntity feedback) {
        return FeedbackResponseDTO.builder()
                .id(feedback.getId())
                .title(feedback.getTitle())
                .content(feedback.getContent())
                .type(feedback.getType())
                .givenAt(feedback.getGivenAt())
                .isDeleted(feedback.getIsDeleted())
                .isShared(feedback.getIsSharedDb() == 1)
                .scheduledFor(feedback.getScheduledFor())
                .attachmentUrl(feedback.getAttachmentUrl())
                .giverId(feedback.getGiver().getId())
                .giverName(feedback.getGiver().getStaffName())
                .giverStaffNo(feedback.getGiver().getStaffNo())
                .giverRole(feedback.getGiver().getRole() != null ? 
                    feedback.getGiver().getRole().getName() : null)
                .giverDepartmentId(feedback.getGiver().getDepartment() != null ? 
                    feedback.getGiver().getDepartment().getId().intValue() : null)
                .giverDepartmentName(feedback.getGiver().getDepartment() != null ? 
                    feedback.getGiver().getDepartment().getName() : null)
                .receiverId(feedback.getReceiver().getId())
                .receiverName(feedback.getReceiver().getStaffName())
                .receiverStaffNo(feedback.getReceiver().getStaffNo())
                .receiverDepartmentId(feedback.getReceiver().getDepartment() != null ? 
                    feedback.getReceiver().getDepartment().getId().intValue() : null)
                .receiverDepartmentName(feedback.getReceiver().getDepartment() != null ? 
                    feedback.getReceiver().getDepartment().getName() : null)
                .replyCount((long) replyRepository.countByFeedbackId(feedback.getId()))
                .templateId(feedback.getTemplateId())
                .templateTitle(feedback.getTemplateTitle())
                .isRead(feedback.getIsRead())
                .build();
    }
    
    private ReplyResponseDTO convertToReplyResponseDTO(FeedbackReplyEntity entity) {
        if (entity == null) {
            return null;
        }
        
        Long feedbackId = entity.getFeedback() != null ? entity.getFeedback().getId() : null;
        Long replyById = entity.getReplyBy() != null ? entity.getReplyBy().getId() : null;
        String replyByName = entity.getReplyBy() != null ? entity.getReplyBy().getStaffName() : null;
        
        return ReplyResponseDTO.builder()
                .id(entity.getId())
                .feedbackId(feedbackId)
                .replyById(replyById)
                .replyByName(replyByName)
                .content(entity.getContent())
                .repliedAt(entity.getRepliedAt())
                .updatedAt(entity.getUpdatedAt())
                .isDeleted(entity.getIsDeleted() != null && entity.getIsDeleted())
                .build();
    }
    
    private void safeAudit(Runnable auditCall) {
        try {
            auditCall.run();
        } catch (Exception e) {
            log.warn("Audit log failed (operation continues): {}", e.getMessage());
        }
    }
}