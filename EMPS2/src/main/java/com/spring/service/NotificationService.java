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
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring.dto.NotificationDTO;
import com.spring.model.NotificationEntity;
import com.spring.model.UserEntity;
import com.spring.repository.NotificationRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

	private final NotificationRepository notificationRepository;
	private final SimpMessagingTemplate messagingTemplate;
	private final ObjectMapper objectMapper;
	private final UserRepository userRepository;

	// ==================== CREATE NOTIFICATION ====================
	@Transactional
	public NotificationEntity createNotification(UserEntity user, String title, String content, String type,
			Map<String, Object> metadata, boolean isCritical) {
		try {
			String metadataJson = null;
			if (metadata != null && !metadata.isEmpty()) {
				metadataJson = objectMapper.writeValueAsString(metadata);
				log.info("📦 Storing metadata: {}", metadataJson);
			}

			NotificationEntity notification = NotificationEntity.builder().user(user).title(title).content(content)
					.type(type).isCritical(isCritical).isRead(false).sentAt(LocalDateTime.now()).metadata(metadataJson) // ✅
																														// This
																														// should
																														// be
																														// stored
					.build();

			NotificationEntity saved = notificationRepository.save(notification);
			log.info("📨 Notification saved with ID: {}, metadata: {}", saved.getId(), saved.getMetadata());

			// Send real-time WebSocket notification
			Map<String, Object> wsMessage = new HashMap<>();
			wsMessage.put("id", saved.getId());
			wsMessage.put("title", saved.getTitle());
			wsMessage.put("content", saved.getContent());
			wsMessage.put("type", saved.getType());
			wsMessage.put("isCritical", saved.getIsCritical());
			wsMessage.put("metadata", metadata); // Send metadata to frontend
			wsMessage.put("sentAt", saved.getSentAt().toString());

			try {
				messagingTemplate.convertAndSend("/topic/notifications/" + user.getId(), (Object) wsMessage);
				log.info("🔔 WebSocket notification sent to user: {}", user.getEmail());
			} catch (Exception e) {
				log.warn("WebSocket send failed: {}", e.getMessage());
			}

			return saved;
		} catch (Exception e) {
			log.error("Failed to create notification for user: {}", user.getEmail(), e);
			throw new RuntimeException("Failed to create notification", e);
		}
	}

	// ==================== SIMPLIFIED NOTIFICATION METHODS ====================

	// AMMA: Create notification with builder pattern (simplified)
	@Transactional
	public NotificationEntity sendNotification(UserEntity user, String title, String content, String type,
			Map<String, Object> metadata) {
		return createNotification(user, title, content, type, metadata, false);
	}

	// AMMA: Create critical notification
	@Transactional
	public NotificationEntity sendCriticalNotification(UserEntity user, String title, String content, String type,
			Map<String, Object> metadata) {
		return createNotification(user, title, content, type, metadata, true);
	}

	// AMMA: Send notification to multiple users
	@Transactional
	public List<NotificationEntity> sendBulkNotifications(List<UserEntity> users, String title, String content,
			String type, Map<String, Object> metadata, boolean isCritical) {
		return users.stream().map(user -> createNotification(user, title, content, type, metadata, isCritical))
				.collect(Collectors.toList());
	}

	// ==================== GET NOTIFICATIONS ====================

	// AMMA: Get notification by ID (returns entity)
	public NotificationEntity getNotificationByIdEntity(Long id) {
		return notificationRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("Notification not found: " + id));
	}

	// AMMA: Get notification by ID (returns DTO for controller)
	public NotificationDTO getNotificationById(Long id, UserEntity user) {
		NotificationEntity notification = notificationRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("Notification not found: " + id));

		if (!notification.getUser().getId().equals(user.getId())) {
			throw new RuntimeException("Unauthorized access to notification");
		}

		return convertToDTO(notification);
	}

	// AMMA: Get all user notifications (returns DTO list for controller)
	public List<NotificationDTO> getUserNotifications(UserEntity user, int page, int size) {
		Pageable pageable = PageRequest.of(page, size, Sort.by("sentAt").descending());
		Page<NotificationEntity> notificationPage = notificationRepository.findByUserOrderBySentAtDesc(user, pageable);
		return notificationPage.getContent().stream().map(this::convertToDTO).collect(Collectors.toList());
	}

	// AMMA: Get all user notifications (returns entities - for internal use)
	public List<NotificationEntity> getUserNotificationsEntity(UserEntity user) {
		return notificationRepository.findByUserOrderBySentAtDesc(user);
	}

	// AMMA: Get user notifications with pagination (returns Page)
	public Page<NotificationEntity> getUserNotificationsPaginated(UserEntity user, Pageable pageable) {
		return notificationRepository.findByUserOrderBySentAtDesc(user, pageable);
	}

	// AMMA: Get unread notifications (returns DTO list for controller)
	public List<NotificationDTO> getUnreadNotifications(UserEntity user) {
		return notificationRepository.findByUserAndIsReadFalseOrderBySentAtDesc(user).stream().map(this::convertToDTO)
				.collect(Collectors.toList());
	}

	// AMMA: Get notifications by type
	public List<NotificationEntity> getUserNotificationsByType(UserEntity user, String type) {
		return notificationRepository.findByUserAndTypeOrderBySentAtDesc(user, type);
	}

	// AMMA: Get unread notifications by type
	public List<NotificationEntity> getUnreadNotificationsByType(UserEntity user, String type) {
		return notificationRepository.findByUserAndIsReadFalseAndTypeOrderBySentAtDesc(user, type);
	}

	// AMMA: Get critical notifications
	public List<NotificationEntity> getCriticalNotifications(UserEntity user) {
		return notificationRepository.findByUserAndIsCriticalTrueOrderBySentAtDesc(user);
	}

	// AMMA: Get unread count
	public long getUnreadCount(UserEntity user) {
		return notificationRepository.countByUserAndIsReadFalse(user);
	}

	// AMMA: Get unread count with type filter
	public long getUnreadCountByType(UserEntity user, String type) {
		return notificationRepository.findByUserAndIsReadFalseAndTypeOrderBySentAtDesc(user, type).size();
	}

	// ==================== UPDATE NOTIFICATIONS ====================

	// AMMA: Mark notification as read (returns DTO for controller)
	@Transactional
	public NotificationDTO markAsRead(Long notificationId, UserEntity user) {
		NotificationEntity notification = notificationRepository.findById(notificationId)
				.orElseThrow(() -> new RuntimeException("Notification not found"));

		if (!notification.getUser().getId().equals(user.getId())) {
			throw new RuntimeException("Unauthorized access to notification");
		}

		notification.setIsRead(true);
		notification.setReadAt(LocalDateTime.now());
		NotificationEntity saved = notificationRepository.save(notification);
		log.info("✅ Notification {} marked as read", notificationId);

		return convertToDTO(saved);
	}

	// AMMA: Mark all as read (returns count)
	@Transactional
	public long markAllAsRead(UserEntity user) {
		long count = notificationRepository.countByUserAndIsReadFalse(user);
		notificationRepository.markAllAsRead(user);
		log.info("✅ All notifications marked as read for user: {}", user.getEmail());
		return count;
	}

	// ==================== DELETE NOTIFICATIONS ====================

	// AMMA: Delete single notification
	@Transactional
	public void deleteNotification(Long notificationId, UserEntity user) {
		NotificationEntity notification = notificationRepository.findById(notificationId)
				.orElseThrow(() -> new RuntimeException("Notification not found"));

		if (!notification.getUser().getId().equals(user.getId())) {
			throw new RuntimeException("Unauthorized access to notification");
		}

		notificationRepository.delete(notification);
		log.info("🗑️ Notification {} deleted", notificationId);
	}

	// AMMA: Delete all read notifications
	@Transactional
	public void deleteAllRead(UserEntity user) {
		notificationRepository.deleteAllRead(user);
		log.info("🗑️ All read notifications deleted for user: {}", user.getEmail());
	}

	// AMMA: Delete old notifications (e.g., older than daysOld)
	@Transactional
	public int deleteOldNotifications(UserEntity user, long daysOld) {
		LocalDateTime cutoffDate = LocalDateTime.now().minusDays(daysOld);
		notificationRepository.deleteOldNotifications(user, cutoffDate);
		log.info("🗑️ Deleted old notifications for user: {} older than {} days", user.getEmail(), daysOld);
		return 1;
	}

	@Transactional
	public void deleteAllNotifications(UserEntity user) {
		List<NotificationEntity> notifications = notificationRepository.findByUserOrderBySentAtDesc(user);
		if (notifications.isEmpty()) {
			log.info("No notifications to delete for user: {}", user.getEmail());
			return;
		}

		notificationRepository.deleteAll(notifications);
		log.info("🗑️ Deleted all {} notifications for user: {}", notifications.size(), user.getEmail());
	}

	@Transactional
	public void deleteSelectedNotifications(List<Long> ids, UserEntity user) {
		List<NotificationEntity> notifications = notificationRepository.findAllById(ids);

		// Verify all notifications belong to the current user
		for (NotificationEntity notification : notifications) {
			if (!notification.getUser().getId().equals(user.getId())) {
				throw new RuntimeException("Unauthorized access to notification: " + notification.getId());
			}
		}

		notificationRepository.deleteAll(notifications);
		log.info("🗑️ Deleted {} selected notifications for user: {}", notifications.size(), user.getEmail());
	}

	@Transactional
	public void notifyFeedbackSubmitted(UserEntity reviewee, Long cycleId, Long resultId, String cycleName) {
		// Create anonymous notification - NO role mentioned
		String title = "New 360° Feedback Received";
		String content = String.format("You have received new anonymous feedback for cycle '%s'.", cycleName);

		Map<String, Object> metadata = new HashMap<>();
		metadata.put("type", "FEEDBACK_SUBMITTED");
		metadata.put("cycleId", cycleId);
		metadata.put("resultId", resultId);
		metadata.put("cycleName", cycleName);
		metadata.put("anonymous", true);

		// Create system notification (in-app only)
		createNotification(reviewee, title, content, "FEEDBACK_SUBMITTED", metadata, false);

		log.info("📢 Anonymous system notification sent to reviewee: {} for cycle: {}", reviewee.getStaffName(),
				cycleName);
	}

	// ==================== HELPER METHODS ====================
	// AMMA
	private NotificationDTO convertToDTO(NotificationEntity entity) {
		Map<String, Object> metadataMap = null;
		if (entity.getMetadata() != null) {
			try {
				metadataMap = objectMapper.readValue(entity.getMetadata(), new TypeReference<Map<String, Object>>() {
				});
			} catch (Exception e) {
				log.warn("Failed to parse metadata for notification {}", entity.getId(), e);
			}
		}

		return NotificationDTO.builder().id(entity.getId()).userId(entity.getUser().getId())
				.userName(entity.getUser().getStaffName()).title(entity.getTitle()).content(entity.getContent())
				.type(entity.getType()).priority(entity.getIsCritical() ? "HIGH" : "LOW").isRead(entity.getIsRead())
				.sentAt(entity.getSentAt()).readAt(entity.getReadAt()).metadata(metadataMap) // ✅ Include metadata
				.build();
	}

	// KKM
	public void sendScheduledFeedbackNotification(Long userId, String giverName, String title, String content) {
		UserEntity user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));

		String notificationTitle = "📅 Scheduled Feedback Received";
		String notificationContent = String.format("You have received scheduled feedback from %s\n\nTitle: %s\n\n%s",
				giverName, title, content.length() > 200 ? content.substring(0, 200) + "..." : content);

		Map<String, Object> metadata = new HashMap<>();
		metadata.put("giverName", giverName);
		metadata.put("title", title);
		metadata.put("content", content);
		metadata.put("feedbackTitle", title);

		createNotification(user, notificationTitle, notificationContent, "SCHEDULED_FEEDBACK", metadata, false);
	}

	// KKM
	public void sendMeetingAcknowledgedEvent(Long userId, Long meetingId, String message, String employeeName,
			String meetingDate) {
		Map<String, Object> metadata = new HashMap<>();
		metadata.put("meetingId", meetingId);
		metadata.put("eventType", "ACKNOWLEDGED");
		metadata.put("employeeName", employeeName);
		metadata.put("meetingDate", meetingDate);
		sendWebSocketToUser(userId, "MEETING_ACKNOWLEDGED", message, metadata);
	}

	// KKM
	public void sendMeetingRescheduledEvent(Long userId, Long meetingId, String message, String employeeName,
			String oldDate, String newDate) {
		Map<String, Object> metadata = new HashMap<>();
		metadata.put("meetingId", meetingId);
		metadata.put("eventType", "RESCHEDULED");
		metadata.put("employeeName", employeeName);
		metadata.put("oldDate", oldDate);
		metadata.put("newDate", newDate);
		sendWebSocketToUser(userId, "MEETING_RESCHEDULED", message, metadata);
	}

	// KKM
	public void sendMeetingCreatedEvent(Long userId, Long meetingId, String message, String employeeName,
			String meetingDate) {
		Map<String, Object> metadata = new HashMap<>();
		metadata.put("meetingId", meetingId);
		metadata.put("eventType", "CREATED");
		metadata.put("employeeName", employeeName);
		metadata.put("meetingDate", meetingDate);
		sendWebSocketToUser(userId, "MEETING_CREATED", message, metadata);
	}

	// KKM
	public void sendMeetingCancelledEvent(Long userId, Long meetingId, String message, String employeeName,
			String meetingDate, String reason) {
		Map<String, Object> metadata = new HashMap<>();
		metadata.put("meetingId", meetingId);
		metadata.put("eventType", "CANCELLED");
		metadata.put("employeeName", employeeName);
		metadata.put("meetingDate", meetingDate);
		metadata.put("reason", reason);
		sendWebSocketToUser(userId, "MEETING_CANCELLED", message, metadata);
	}

	// KKM
	public void sendAttendanceUpdatedEvent(Long userId, Long meetingId, String message, String employeeName,
			String meetingDate, String status) {
		Map<String, Object> metadata = new HashMap<>();
		metadata.put("meetingId", meetingId);
		metadata.put("eventType", "ATTENDANCE_UPDATED");
		metadata.put("employeeName", employeeName);
		metadata.put("meetingDate", meetingDate);
		metadata.put("attendanceStatus", status);
		sendWebSocketToUser(userId, "MEETING_ATTENDANCE_UPDATED", message, metadata);
	}
	// ==================== PRIVATE WEB SOCKET HELPER by KKM====================

	private void sendWebSocketToUser(UserEntity user, String type, String message, Map<String, Object> extraData) {
		try {
			Map<String, Object> wsMessage = new HashMap<>();
			wsMessage.put("id", System.currentTimeMillis());
			wsMessage.put("type", type);
			wsMessage.put("message", message);
			wsMessage.put("timestamp", LocalDateTime.now().toString());
			if (extraData != null) {
				wsMessage.putAll(extraData);
			}

			// Must match the principal name used in JWT (email)
			messagingTemplate.convertAndSendToUser(user.getEmail(), "/queue/notifications", wsMessage);
			log.info("🔔 WebSocket sent to user: {}", user.getEmail());
		} catch (Exception e) {
			log.error("Failed to send WebSocket: {}", e.getMessage());
		}
	}

	private void sendWebSocketToUser(Long userId, String type, String message, Map<String, Object> extraData) {
		UserEntity user = userRepository.findById(userId)
				.orElseThrow(() -> new RuntimeException("User not found: " + userId));
		sendWebSocketToUser(user, type, message, extraData);
	}

}