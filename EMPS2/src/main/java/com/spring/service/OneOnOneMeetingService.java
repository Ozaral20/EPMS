
package com.spring.service;

import com.spring.dto.*;
import com.spring.model.OneOnOneMeetingEntity;
import com.spring.model.UserEntity;
import com.spring.repository.OneOnOneMeetingRepository;
import com.spring.repository.ReportingLineRepository;
import com.spring.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class OneOnOneMeetingService {

    private final OneOnOneMeetingRepository meetingRepository;
    private final UserRepository userRepository;
    private final ReportingLineRepository reportingLineRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;
    private final PermissionService permissionService;

    private static final String MODULE = "ContinuousFeedback";
    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    // ==================== HELPER METHODS ====================
    
    private String formatDateTime(LocalDateTime dateTime) {
        if (dateTime == null) return "";
        return dateTime.format(DATE_TIME_FORMATTER);
    }
    
    private String formatDate(LocalDate date) {
        if (date == null) return "";
        return date.format(DATE_FORMATTER);
    }

    private void checkPermission(UserEntity user, String action) {
        if (!permissionService.hasPermission(user, MODULE, action)) {
            throw new RuntimeException("You don't have permission to " + action);
        }
    }
    
    private void checkDataAccess(UserEntity user, OneOnOneMeetingEntity meeting, String action) {
        String dataScope = permissionService.getDataScope(user, MODULE, action);
        Long userId = user.getId();
        
        if ("OWN".equals(dataScope)) {
            if (!meeting.getEmployee().getId().equals(userId) && !meeting.getManager().getId().equals(userId)) {
                throw new RuntimeException("You can only access your own meetings");
            }
        } else if ("TEAM".equals(dataScope)) {
            boolean isManagerForThisEmployee = reportingLineRepository.existsByManagerAndSubordinate(userId, meeting.getEmployee().getId());
            if (!isManagerForThisEmployee && !meeting.getManager().getId().equals(userId)) {
                throw new RuntimeException("You can only access your team's meetings");
            }
        } else if (!"ALL".equals(dataScope)) {
            throw new RuntimeException("Insufficient data access");
        }
    }

// 
    // ==================== CREATE MEETING ====================
//    @Transactional
//    public OneOnOneMeetingResponseDTO createMeeting(Long managerId, OneOnOneMeetingRequestDTO request) {
//        UserEntity manager = userRepository.findById(managerId)
//                .orElseThrow(() -> new RuntimeException("Manager not found"));
//        UserEntity employee = userRepository.findById(request.getEmployeeId())
//                .orElseThrow(() -> new RuntimeException("Employee not found"));
//
//        // permission checks (as in your original code)
//
//        OneOnOneMeetingEntity meeting = new OneOnOneMeetingEntity();
//        meeting.setManager(manager);
//        meeting.setEmployee(employee);
//        meeting.setMeetingDate(request.getMeetingDate());
//        meeting.setDurationMinutes(request.getDurationMinutes() != null ? request.getDurationMinutes() : 30);
//        meeting.setLocation(request.getLocation());
//        meeting.setDiscussionTopics(request.getDiscussionTopics());
//        meeting.setStatus("SCHEDULED");
//        meeting.setAttendanceStatus("SCHEDULED");
//        meeting.setIsShared(request.getIsShared() != null ? request.getIsShared() : true);
//        meeting.setIsDeleted(false);
//        meeting.setIsAcknowledged(false);
//        meeting.setCreatedAt(LocalDateTime.now());
//        meeting.setUpdatedAt(LocalDateTime.now());
//
//        OneOnOneMeetingEntity saved = meetingRepository.save(meeting);
//
//        // ✅ Notify employee (user‑specific)
//        notificationService.sendMeetingCreatedEvent(
//                employee.getId(),
//                saved.getId(),
//                "New 1:1 meeting scheduled with " + manager.getStaffName() + " on " + formatDateTime(request.getMeetingDate()),
//                employee.getStaffName(),
//                formatDateTime(request.getMeetingDate())
//        );
//
//        // Optional: notify manager
//        notificationService.sendMeetingCreatedEvent(
//                manager.getId(),
//                saved.getId(),
//                "You scheduled a 1:1 meeting with " + employee.getStaffName() + " on " + formatDateTime(request.getMeetingDate()),
//                employee.getStaffName(),
//                formatDateTime(request.getMeetingDate())
//        );
//
//        auditLogService.logMeetingAudit(managerId, MODULE, "CREATE", saved.getId(), null, null,
//                "Meeting created for " + employee.getStaffName());
//        return convertToDTO(saved);
//    }
 // OneOnOneMeetingService.java - Update createMeeting method

    @Transactional
    public OneOnOneMeetingResponseDTO createMeeting(Long managerId, OneOnOneMeetingRequestDTO request) {
        UserEntity manager = userRepository.findById(managerId)
                .orElseThrow(() -> new RuntimeException("Manager not found"));
        UserEntity employee = userRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        OneOnOneMeetingEntity meeting = new OneOnOneMeetingEntity();
        meeting.setManager(manager);
        meeting.setEmployee(employee);
        meeting.setMeetingDate(request.getMeetingDate());
        meeting.setDurationMinutes(request.getDurationMinutes() != null ? request.getDurationMinutes() : 30);
        meeting.setLocation(request.getLocation());
        meeting.setDiscussionTopics(request.getDiscussionTopics());
        meeting.setStatus("SCHEDULED");
        meeting.setAttendanceStatus("SCHEDULED");
        meeting.setIsShared(request.getIsShared() != null ? request.getIsShared() : true);
        meeting.setIsDeleted(false);
        meeting.setIsAcknowledged(false);
        meeting.setCreatedAt(LocalDateTime.now());
        meeting.setUpdatedAt(LocalDateTime.now());

        OneOnOneMeetingEntity saved = meetingRepository.save(meeting);

        // ✅ Send notification to EMPLOYEE (receiver)
        String formattedDate = formatDateTime(request.getMeetingDate());
        String message = String.format("New meeting scheduled with %s on %s", manager.getStaffName(), formattedDate);
        
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("meetingId", saved.getId());
        metadata.put("eventType", "CREATED");
        metadata.put("managerName", manager.getStaffName());
        metadata.put("meetingDate", formattedDate);
        metadata.put("location", request.getLocation());
        
        notificationService.sendNotification(
            employee,
            "📅 New Meeting Scheduled",
            message,
            "MEETING_CREATED",
            metadata
        );
        
        // ✅ Also send WebSocket real-time notification
        notificationService.sendMeetingCreatedEvent(
            employee.getId(),
            saved.getId(),
            message,
            manager.getStaffName(),
            formattedDate
        );

        // Optional: Notify manager too (confirm)
        notificationService.sendNotification(
            manager,
            "✅ Meeting Created",
            "You scheduled a meeting with " + employee.getStaffName() + " on " + formattedDate,
            "MEETING_CREATED_CONFIRM",
            metadata
        );

        auditLogService.logMeetingAudit(managerId, MODULE, "CREATE", saved.getId(), null, null,
                "Meeting created for " + employee.getStaffName());
        return convertToDTO(saved);
    }
    
    
//   
    @Transactional
    public OneOnOneMeetingResponseDTO updatePostMeetingDetails(Long meetingId, Long managerId, MeetingUpdateDTO dto) {
        log.info("=== UPDATE POST MEETING NOTES ===");
        log.info("Meeting ID: {}", meetingId);
        log.info("Manager ID: {}", managerId);
        
        UserEntity manager = userRepository.findById(managerId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        OneOnOneMeetingEntity meeting = meetingRepository.findByIdAndManagerId(meetingId, managerId);
        if (meeting == null) {
            throw new RuntimeException("Meeting not found or not manager");
        }

        ///checkPermission(manager, "MEETING_MANAGE");
        
        if ("CANCELLED".equals(meeting.getStatus())) {
            throw new RuntimeException("Cannot update a cancelled meeting");
        }

        boolean hasUpdates = false;
        StringBuilder updateSummary = new StringBuilder();
        
        // Update decisionsMade
        if (dto.getDecisionsMade() != null && !dto.getDecisionsMade().trim().isEmpty()) {
            meeting.setDecisionsMade(dto.getDecisionsMade());
            hasUpdates = true;
            updateSummary.append("- Decisions made added\n");
            log.info("✅ Updated decisionsMade");
        }
        
        // Update actionItems
        if (dto.getActionItems() != null && !dto.getActionItems().trim().isEmpty()) {
            meeting.setActionItems(dto.getActionItems());
            hasUpdates = true;
            updateSummary.append("- Action items added\n");
            log.info("✅ Updated actionItems");
        }
        
        // Update nextMeetingDate
        if (dto.getNextMeetingDate() != null) {
            meeting.setNextMeetingDate(dto.getNextMeetingDate());
            hasUpdates = true;
            updateSummary.append("- Next meeting date: ").append(dto.getNextMeetingDate()).append("\n");
            log.info("✅ Updated nextMeetingDate: {}", dto.getNextMeetingDate());
        }
        
        // Update status to COMPLETED if decisions or actions were added
        if (hasUpdates && !"COMPLETED".equals(meeting.getStatus())) {
            meeting.setStatus("COMPLETED");
            updateSummary.append("- Meeting status: COMPLETED\n");
            log.info("✅ Status changed to COMPLETED");
        }
        
        if (dto.getStatus() != null) {
            meeting.setStatus(dto.getStatus());
            log.info("✅ Status updated to: {}", dto.getStatus());
        }
        
        if (!hasUpdates) {
            throw new RuntimeException("Please add at least Decisions Made or Action Items");
        }

        meeting.setUpdatedAt(LocalDateTime.now());
        OneOnOneMeetingEntity updated = meetingRepository.save(meeting);
        
        log.info("✅ Meeting notes saved successfully for meeting ID: {}", updated.getId());
        
        // ✅ Send notification to employee using UserEntity
        if (Boolean.TRUE.equals(meeting.getIsShared())) {
            UserEntity employee = meeting.getEmployee();
            
            Map<String, Object> metadata = new HashMap<>();
            metadata.put("meetingId", meeting.getId());
            metadata.put("decisionsAdded", dto.getDecisionsMade() != null);
            metadata.put("actionItemsAdded", dto.getActionItems() != null);
            metadata.put("nextMeetingDate", dto.getNextMeetingDate() != null ? dto.getNextMeetingDate().toString() : null);
            
            String message = String.format(
                "Post-meeting notes have been added for meeting on %s\n%s",
                formatDateTime(meeting.getMeetingDate()),
                updateSummary.toString()
            );
            
            notificationService.sendNotification(
                employee,
                "Post Meeting Notes Added",
                message,
                "POST_MEETING_NOTES_ADDED",
                metadata
            );
        }
        
        return convertToDTO(updated);
    }

//    // ==================== CANCEL MEETING WITH REASON ====================

//    @Transactional
//    public OneOnOneMeetingResponseDTO cancelMeeting(Long meetingId, Long managerId, String reason) {
//        // ✅ Fetch meeting first
//        OneOnOneMeetingEntity meeting = meetingRepository.findById(meetingId)
//                .orElseThrow(() -> new RuntimeException("Meeting not found with id: " + meetingId));
//
//        // Verify manager permission
//        if (!meeting.getManager().getId().equals(managerId)) {
//            throw new RuntimeException("You are not authorized to cancel this meeting");
//        }
//
//        if ("CANCELLED".equals(meeting.getStatus())) {
//            throw new RuntimeException("Meeting already cancelled");
//        }
//
//        meeting.setStatus("CANCELLED");
//        meeting.setCancellationReason(reason);
//        meeting.setCancelledAt(LocalDateTime.now());
//        meeting.setCancelledBy(managerId);
//        meeting.setUpdatedAt(LocalDateTime.now());
//        OneOnOneMeetingEntity saved = meetingRepository.save(meeting);
//
//        // ✅ Notify employee (use meeting.getEmployee())
//        notificationService.sendMeetingCancelledEvent(
//                meeting.getEmployee().getId(),
//                meetingId,
//                "Meeting on " + formatDateTime(meeting.getMeetingDate()) + " has been cancelled. Reason: " + reason,
//                meeting.getEmployee().getStaffName(),
//                formatDateTime(meeting.getMeetingDate()),
//                reason
//        );
//
//        auditLogService.logMeetingAudit(managerId, MODULE, "CANCEL", meetingId, null, reason,
//                "Meeting cancelled by manager");
//        return convertToDTO(saved);
//    }
    
    
 // OneOnOneMeetingService.java - Update cancelMeeting method

    @Transactional
    public OneOnOneMeetingResponseDTO cancelMeeting(Long meetingId, Long managerId, String reason) {
        OneOnOneMeetingEntity meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found with id: " + meetingId));

        if (!meeting.getManager().getId().equals(managerId)) {
            throw new RuntimeException("You are not authorized to cancel this meeting");
        }

        if ("CANCELLED".equals(meeting.getStatus())) {
            throw new RuntimeException("Meeting already cancelled");
        }

        meeting.setStatus("CANCELLED");
        meeting.setCancellationReason(reason);
        meeting.setCancelledAt(LocalDateTime.now());
        meeting.setCancelledBy(managerId);
        meeting.setUpdatedAt(LocalDateTime.now());
        OneOnOneMeetingEntity saved = meetingRepository.save(meeting);

        // ✅ Send notification to EMPLOYEE (receiver) about cancellation
        String formattedDate = formatDateTime(meeting.getMeetingDate());
        String message = String.format("Meeting with %s on %s has been CANCELLED. Reason: %s", 
                meeting.getManager().getStaffName(), formattedDate, reason);
        
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("meetingId", meetingId);
        metadata.put("eventType", "CANCELLED");
        metadata.put("managerName", meeting.getManager().getStaffName());
        metadata.put("meetingDate", formattedDate);
        metadata.put("reason", reason);
        
        notificationService.sendNotification(
            meeting.getEmployee(),
            "❌ Meeting Cancelled",
            message,
            "MEETING_CANCELLED",
            metadata
        );
        
        // ✅ Also send WebSocket real-time notification
        notificationService.sendMeetingCancelledEvent(
            meeting.getEmployee().getId(),
            meetingId,
            message,
            meeting.getManager().getStaffName(),
            formattedDate,
            reason
        );

        // ✅ Also notify manager (optional)
        notificationService.sendNotification(
            meeting.getManager(),
            "✅ Meeting Cancelled",
            "You cancelled meeting with " + meeting.getEmployee().getStaffName() + " on " + formattedDate,
            "MEETING_CANCELLED_CONFIRM",
            metadata
        );

        auditLogService.logMeetingAudit(managerId, MODULE, "CANCEL", meetingId, null, reason,
                "Meeting cancelled by manager");
        return convertToDTO(saved);
    }

    // ==================== DELETE WITH REASON ====================
//    @Transactional
//    public void deleteMeetingNoteWithReason(Long meetingId, Long managerId, String reason) {
//        UserEntity manager = userRepository.findById(managerId)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        checkPermission(manager, "MEETING_MANAGE");
//        
//        OneOnOneMeetingEntity meeting = meetingRepository.findById(meetingId)
//                .orElseThrow(() -> new RuntimeException("Meeting not found"));
//        
//        if (!meeting.getManager().getId().equals(managerId)) {
//            String dataScope = permissionService.getDataScope(manager, MODULE, "MEETING_MANAGE");
//            if ("TEAM".equals(dataScope)) {
//                boolean isInTeam = reportingLineRepository.existsByManagerAndSubordinate(managerId, meeting.getEmployee().getId());
//                if (!isInTeam) {
//                    throw new RuntimeException("You can only delete meetings of your direct reports");
//                }
//            } else if (!"ALL".equals(dataScope)) {
//                throw new RuntimeException("Insufficient data scope to delete");
//            }
//        }
//        
//        if (reason == null || reason.trim().isEmpty()) {
//            throw new RuntimeException("Deletion reason is required");
//        }
//        
//        String contentSummary = "Meeting with " + meeting.getEmployee().getStaffName() + 
//                                 " on " + formatDateTime(meeting.getMeetingDate()) +
//                                 ", Topics: " + (meeting.getDiscussionTopics() != null ? meeting.getDiscussionTopics().substring(0, Math.min(50, meeting.getDiscussionTopics().length())) : "N/A");
//        
//        meeting.setIsDeleted(true);
//        meeting.setDeletedAt(LocalDateTime.now());
//        meeting.setDeletionReason(reason);
//        meeting.setUpdatedAt(LocalDateTime.now());
//        
//        meetingRepository.save(meeting);
//        
//        auditLogService.logMeetingAudit(managerId, MODULE, "DELETE", meetingId,
//                null, null, "Meeting deleted. Reason: " + reason + ". Content: " + contentSummary);
//        
//        log.info("Meeting {} deleted by manager {} with reason: {}", meetingId, managerId, reason);
//    }
    @Transactional
    public void deleteMeetingNoteWithReason(Long meetingId, Long managerId, String reason) {
        UserEntity manager = userRepository.findById(managerId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        checkPermission(manager, "MEETING_MANAGE");
        
        OneOnOneMeetingEntity meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));
        
        if (!meeting.getManager().getId().equals(managerId)) {
            String dataScope = permissionService.getDataScope(manager, MODULE, "MEETING_MANAGE");
            if ("TEAM".equals(dataScope)) {
                boolean isInTeam = reportingLineRepository.existsByManagerAndSubordinate(managerId, meeting.getEmployee().getId());
                if (!isInTeam) {
                    throw new RuntimeException("You can only delete meetings of your direct reports");
                }
            } else if (!"ALL".equals(dataScope)) {
                throw new RuntimeException("Insufficient data scope to delete");
            }
        }
        
        if (reason == null || reason.trim().isEmpty()) {
            throw new RuntimeException("Deletion reason is required");
        }
        
        String contentSummary = "Meeting with " + meeting.getEmployee().getStaffName() + 
                                 " on " + formatDateTime(meeting.getMeetingDate()) +
                                 ", Topics: " + (meeting.getDiscussionTopics() != null ? meeting.getDiscussionTopics().substring(0, Math.min(50, meeting.getDiscussionTopics().length())) : "N/A");
        
        meeting.setIsDeleted(true);
        meeting.setDeletedAt(LocalDateTime.now());
        meeting.setDeletionReason(reason);
        meeting.setUpdatedAt(LocalDateTime.now());
        
        meetingRepository.save(meeting);
        
        // ✅ Add WebSocket notification for cancellation
        String formattedDate = formatDateTime(meeting.getMeetingDate());
        String message = String.format("Meeting with %s on %s has been CANCELLED. Reason: %s", 
                meeting.getManager().getStaffName(), formattedDate, reason);
        
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("meetingId", meetingId);
        metadata.put("eventType", "CANCELLED");
        metadata.put("managerName", meeting.getManager().getStaffName());
        metadata.put("meetingDate", formattedDate);
        metadata.put("reason", reason);
        
        notificationService.sendNotification(
            meeting.getEmployee(),
            "❌ Meeting Cancelled",
            message,
            "MEETING_CANCELLED",
            metadata
        );
        
        // ✅ Also send WebSocket real-time notification
        notificationService.sendMeetingCancelledEvent(
            meeting.getEmployee().getId(),
            meetingId,
            message,
            meeting.getManager().getStaffName(),
            formattedDate,
            reason
        );
        
        auditLogService.logMeetingAudit(managerId, MODULE, "DELETE", meetingId,
                null, null, "Meeting deleted. Reason: " + reason + ". Content: " + contentSummary);
        
        log.info("Meeting {} deleted by manager {} with reason: {}", meetingId, managerId, reason);
    }

////    }
//    // ==================== UPDATE ATTENDANCE ====================
//    @Transactional
//    public void updateAttendance(Long meetingId, Long userId, String status) {
//        OneOnOneMeetingEntity meeting = meetingRepository.findById(meetingId)
//                .orElseThrow(() -> new RuntimeException("Meeting not found"));
//
//        // Only employee or manager can update attendance
//        if (!meeting.getEmployee().getId().equals(userId) && !meeting.getManager().getId().equals(userId)) {
//            throw new RuntimeException("Not authorized");
//        }
//
//        meeting.setAttendanceStatus(status);
//        meeting.setUpdatedAt(LocalDateTime.now());
//        meetingRepository.save(meeting);
//
//        notificationService.sendAttendanceUpdatedEvent(
//                meeting.getEmployee().getId(),
//                meetingId,
//                "Attendance marked as " + status,
//                meeting.getEmployee().getStaffName(),
//                formatDateTime(meeting.getMeetingDate()),
//                status
//        );
//    }  
    

    // ==================== UPDATE ATTENDANCE STATUS (4 parameters) ====================
    @Transactional
    public OneOnOneMeetingResponseDTO updateAttendanceStatus(Long meetingId, Long userId, String status, String note) {
        OneOnOneMeetingEntity meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));

        // Authorize: employee or manager
        if (!meeting.getEmployee().getId().equals(userId) && !meeting.getManager().getId().equals(userId)) {
            throw new RuntimeException("Not authorized to update attendance");
        }

        meeting.setAttendanceStatus(status);
        meeting.setUpdatedAt(LocalDateTime.now());
        
     // ✅ Save note to database
        if (note != null && !note.trim().isEmpty()) {
            meeting.setAttendanceNote(note);
            log.info("📝 Attendance note saved: {}", note);
        }
        
        
        meetingRepository.save(meeting);

        // Build message including optional note
        String msg = "Attendance marked as " + status;
        if (note != null && !note.trim().isEmpty()) {
            msg += " – Note: " + note;
        }

        // Notify the employee (always)
        notificationService.sendAttendanceUpdatedEvent(
                meeting.getEmployee().getId(),
                meetingId,
                msg,
                meeting.getEmployee().getStaffName(),
                formatDateTime(meeting.getMeetingDate()),
                status
        );

        // If the updater is the manager, also notify the manager (optional)
        if (meeting.getManager().getId().equals(userId)) {
            notificationService.sendAttendanceUpdatedEvent(
                    meeting.getManager().getId(),
                    meetingId,
                    "You updated attendance for " + meeting.getEmployee().getStaffName() + " to " + status,
                    meeting.getEmployee().getStaffName(),
                    formatDateTime(meeting.getMeetingDate()),
                    status
            );
        }

        log.info("Attendance updated for meeting {} to {} by user {}", meetingId, status, userId);
        return convertToDTO(meeting);
    }
//    public void acknowledgeMeeting(Long meetingId, Long employeeId) {
//        UserEntity employee = userRepository.findById(employeeId)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//
//        checkPermission(employee, "MEETING_VIEW");
//
//        OneOnOneMeetingEntity meeting = meetingRepository.findById(meetingId)
//                .orElseThrow(() -> new RuntimeException("Meeting not found"));
//
//        if (!meeting.getEmployee().getId().equals(employeeId)) {
//            throw new RuntimeException("You can only acknowledge your own meeting notes");
//        }
//
//        if (!Boolean.TRUE.equals(meeting.getIsShared())) {
//            throw new RuntimeException("This meeting note is not shared with you");
//        }
//
//        if (Boolean.TRUE.equals(meeting.getIsAcknowledged())) {
//            throw new RuntimeException("Meeting already acknowledged");
//        }
//
//        meeting.setIsAcknowledged(true);
//        meeting.setAcknowledgedAt(LocalDateTime.now());
//        meeting.setUpdatedAt(LocalDateTime.now());
//        meetingRepository.save(meeting);
//
//        auditLogService.logMeetingAudit(employeeId, MODULE, "ACKNOWLEDGE",
//                meetingId, null, null, "Employee acknowledged meeting notes");
//
//        // ✅ Notify manager using user‑specific notification
//        String managerMessage = "Employee " + meeting.getEmployee().getStaffName() +
//                " has acknowledged meeting notes from " + formatDateTime(meeting.getMeetingDate());
//        notificationService.sendNotification(
//                meeting.getManager().getId(),
//                "ONE_ON_ONE_MEETING",
//                "ACKNOWLEDGED",
//                managerMessage
//        );
//
//        // ✅ Also send a meeting‑specific event to the manager (optional but consistent)
//        notificationService.sendMeetingAcknowledgedEvent(
//                meeting.getManager().getId(),
//                meetingId,
//                meeting.getEmployee().getStaffName() + " has acknowledged meeting notes from " + formatDateTime(meeting.getMeetingDate()),
//                meeting.getEmployee().getStaffName(),
//                formatDateTime(meeting.getMeetingDate())
//        );
//
//        log.info("Meeting {} acknowledged by employee {}", meetingId, employeeId);
//    }

//   
    @Transactional
    public void acknowledgeMeeting(Long meetingId, Long employeeId) {
        UserEntity employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        OneOnOneMeetingEntity meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));

        if (!meeting.getEmployee().getId().equals(employeeId)) {
            throw new RuntimeException("You can only acknowledge your own meeting notes");
        }

        if (!Boolean.TRUE.equals(meeting.getIsShared())) {
            throw new RuntimeException("This meeting note is not shared with you");
        }

        if (Boolean.TRUE.equals(meeting.getIsAcknowledged())) {
            throw new RuntimeException("Meeting already acknowledged");
        }

        meeting.setIsAcknowledged(true);
        meeting.setAcknowledgedAt(LocalDateTime.now());
        meeting.setUpdatedAt(LocalDateTime.now());
        meetingRepository.save(meeting);

        auditLogService.logMeetingAudit(employeeId, MODULE, "ACKNOWLEDGE",
                meetingId, null, null, "Employee acknowledged meeting notes");

        // ✅ Get manager UserEntity
        UserEntity manager = meeting.getManager();
        
        // ✅ Prepare notification metadata
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("meetingId", meetingId);
        metadata.put("employeeName", meeting.getEmployee().getStaffName());
        metadata.put("meetingDate", meeting.getMeetingDate() != null ? meeting.getMeetingDate().toString() : null);
        
        // ✅ Send notification with correct parameters
        notificationService.sendNotification(
                manager,
                "Meeting Acknowledged",
                meeting.getEmployee().getStaffName() + " has acknowledged the meeting notes",
                "ACKNOWLEDGED",
                metadata
        );

        log.info("Meeting {} acknowledged by employee {}", meetingId, employeeId);
    }
    @Transactional
    public OneOnOneMeetingResponseDTO rescheduleMeeting(Long meetingId, Long managerId,
                                                        LocalDateTime newDate, String reason) {
        OneOnOneMeetingEntity meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));

        if (!meeting.getManager().getId().equals(managerId)) {
            throw new RuntimeException("Not authorized");
        }

        String oldDateStr = formatDateTime(meeting.getMeetingDate());
        meeting.setMeetingDate(newDate);
        meeting.setStatus("RESCHEDULED");
        meeting.setUpdatedAt(LocalDateTime.now());
        OneOnOneMeetingEntity saved = meetingRepository.save(meeting);

        notificationService.sendMeetingRescheduledEvent(
                meeting.getEmployee().getId(),
                meetingId,
                "Meeting rescheduled from " + oldDateStr + " to " + formatDateTime(newDate),
                meeting.getEmployee().getStaffName(),
                oldDateStr,
                formatDateTime(newDate)
        );

        return convertToDTO(saved);
    }

    // ==================== GET MY MEETINGS (MANAGER VIEW) ====================
    @Transactional(readOnly = true)
    public Page<OneOnOneMeetingResponseDTO> getMyMeetingNotes(Long userId, int page, int size) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
//        checkPermission(user, "CREATE");
        
        String dataScope = permissionService.getDataScope(user, MODULE, "CREATE");
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "meetingDate"));
        
        Page<OneOnOneMeetingEntity> meetings;
        
        if ("ALL".equals(dataScope)) {
            meetings = meetingRepository.findAllNotDeleted(pageable);
            log.debug("User {} with ALL scope - viewing all meetings", userId);
        } else if ("TEAM".equals(dataScope)) {
            List<Long> teamEmployeeIds = userRepository.findActiveSubordinateIdsByManagerId(userId);
            teamEmployeeIds.add(userId);
            if (teamEmployeeIds.isEmpty()) {
                meetings = Page.empty(pageable);
            } else {
                meetings = meetingRepository.findByManagerIdOrEmployeeIds(userId, teamEmployeeIds, pageable);
            }
            log.debug("User {} with TEAM scope - viewing team meetings for {} employees", userId, teamEmployeeIds.size());
        } else {
            meetings = meetingRepository.findByManagerIdOrEmployeeId(userId, userId, pageable);
            log.debug("User {} with OWN scope - viewing own meetings", userId);
        }
        
        return meetings.map(this::convertToDTO);
    }

    // ==================== GET SHARED MEETINGS (EMPLOYEE VIEW) ====================
//    @Transactional(readOnly = true)
//    public Page<OneOnOneMeetingResponseDTO> getSharedMeetingNotesForEmployee(Long employeeId, int page, int size) {
//        UserEntity user = userRepository.findById(employeeId)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        checkPermission(user, "MEETING_VIEW");
//        
//        String dataScope = permissionService.getDataScope(user, MODULE, "MEETING_VIEW");
//        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "meetingDate"));
//        
//        Page<OneOnOneMeetingEntity> meetings;
//        
//        if ("ALL".equals(dataScope)) {
//            meetings = meetingRepository.findAllSharedNotDeleted(pageable);
//            log.debug("User {} with ALL scope - viewing all shared meetings", employeeId);
//        } else if ("TEAM".equals(dataScope)) {
//            List<Long> teamEmployeeIds = userRepository.findActiveSubordinateIdsByManagerId(employeeId);
//            if (teamEmployeeIds.isEmpty()) {
//                meetings = Page.empty(pageable);
//            } else {
//                meetings = meetingRepository.findSharedByEmployeeIds(teamEmployeeIds, pageable);
//            }
//            log.debug("User {} with TEAM scope - viewing team shared meetings for {} employees", employeeId, teamEmployeeIds.size());
//        } else {
//            meetings = meetingRepository.findSharedByEmployeeId(employeeId, pageable);
//            log.debug("User {} with OWN scope - viewing own shared meetings", employeeId);
//        }
//        
//        return meetings.map(this::convertToDTO);
//    }
//    @Transactional(readOnly = true)
//    public Page<OneOnOneMeetingResponseDTO> getSharedMeetingNotesForEmployee(Long employeeId, int page, int size) {
//        UserEntity user = userRepository.findById(employeeId)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        // Use READ permission instead of MEETING_VIEW (which doesn't exist)
//        if (!permissionService.hasPermission(user, MODULE, "READ")) {
//            throw new RuntimeException("You don't have permission to view meetings");
//        }
//        
//        String dataScope = permissionService.getDataScope(user, MODULE, "READ");
//        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "meetingDate"));
//        
//        Page<OneOnOneMeetingEntity> meetings;
//        
//        if ("ALL".equals(dataScope)) {
//            meetings = meetingRepository.findAllSharedNotDeleted(pageable);
//            log.debug("User {} with ALL scope - viewing all shared meetings", employeeId);
//        } else if ("TEAM".equals(dataScope)) {
//            List<Long> teamEmployeeIds = userRepository.findActiveSubordinateIdsByManagerId(employeeId);
//            if (teamEmployeeIds.isEmpty()) {
//                meetings = Page.empty(pageable);
//            } else {
//                meetings = meetingRepository.findSharedByEmployeeIds(teamEmployeeIds, pageable);
//            }
//            log.debug("User {} with TEAM scope - viewing team shared meetings for {} employees", employeeId, teamEmployeeIds.size());
//        } else {
//            meetings = meetingRepository.findSharedByEmployeeId(employeeId, pageable);
//            log.debug("User {} with OWN scope - viewing own shared meetings", employeeId);
//        }
//        
//        return meetings.map(this::convertToDTO);
//    }
//    @Transactional(readOnly = true)
//    public Page<OneOnOneMeetingResponseDTO> getSharedMeetingNotesForEmployee(Long employeeId, int page, int size) {
//        UserEntity user = userRepository.findById(employeeId)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        // ✅ Get current authenticated user's permissions from SecurityContext (JWT token)
//        List<String> tokenPermissions = getCurrentUserPermissionsFromToken();
//        
//        boolean hasReadPermission = tokenPermissions.contains("ContinuousFeedback:READ") ||
//                                    tokenPermissions.contains("ContinuousFeedback:READ:OWN") ||
//                                    tokenPermissions.contains("ContinuousFeedback:READ:TEAM") ||
//                                    tokenPermissions.contains("ContinuousFeedback:READ:ALL");
//        
//        if (!hasReadPermission) {
//            throw new RuntimeException("You don't have permission to view meetings");
//        }
//        
//        // Determine data scope from token permissions
//        String dataScope = "OWN";
//        if (tokenPermissions.contains("ContinuousFeedback:READ:ALL")) {
//            dataScope = "ALL";
//        } else if (tokenPermissions.contains("ContinuousFeedback:READ:TEAM")) {
//            dataScope = "TEAM";
//        }
//        
//        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "meetingDate"));
//        Page<OneOnOneMeetingEntity> meetings;
//        
//        if ("ALL".equals(dataScope)) {
//            meetings = meetingRepository.findAllSharedNotDeleted(pageable);
//        } else if ("TEAM".equals(dataScope)) {
//            List<Long> teamEmployeeIds = userRepository.findActiveSubordinateIdsByManagerId(employeeId);
//            if (teamEmployeeIds.isEmpty()) {
//                meetings = Page.empty(pageable);
//            } else {
//                meetings = meetingRepository.findSharedByEmployeeIds(teamEmployeeIds, pageable);
//            }
//        } else {
//            meetings = meetingRepository.findSharedByEmployeeId(employeeId, pageable);
//        }
//        
//        return meetings.map(this::convertToDTO);
//    }
//    @Transactional(readOnly = true)
//    public Page<OneOnOneMeetingResponseDTO> getSharedMeetingNotesForEmployee(Long employeeId, int page, int size) {
//        UserEntity user = userRepository.findById(employeeId)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        // ✅ Get current authenticated user's permissions from SecurityContext (JWT token)
//        List<String> tokenPermissions = getCurrentUserPermissionsFromToken();
//        
//        boolean hasReadPermission = tokenPermissions.contains("ContinuousFeedback:READ") ||
//                                    tokenPermissions.contains("ContinuousFeedback:READ:OWN") ||
//                                    tokenPermissions.contains("ContinuousFeedback:READ:TEAM") ||
//                                    tokenPermissions.contains("ContinuousFeedback:READ:ALL") ||
//                                    tokenPermissions.contains("VIEW_DEPARTMENT_FEEDBACK");  // ✅ DEPARTMENT ထည့်
//        
//        if (!hasReadPermission) {
//            throw new RuntimeException("You don't have permission to view meetings");
//        }
//        
//        // Determine data scope from token permissions (PRIORITY: ALL > DEPARTMENT > TEAM > OWN)
//        String dataScope = "OWN";
//        if (tokenPermissions.contains("ContinuousFeedback:READ:ALL")) {
//            dataScope = "ALL";
//        } else if (tokenPermissions.contains("VIEW_DEPARTMENT_FEEDBACK")) {  // ✅ DEPARTMENT
//            dataScope = "DEPARTMENT";
//        } else if (tokenPermissions.contains("ContinuousFeedback:READ:TEAM")) {
//            dataScope = "TEAM";
//        } else if (tokenPermissions.contains("ContinuousFeedback:READ:OWN")) {
//            dataScope = "OWN";
//        }
//        
//        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "meetingDate"));
//        Page<OneOnOneMeetingEntity> meetings;
//        
//        if ("ALL".equals(dataScope)) {
//            meetings = meetingRepository.findAllSharedNotDeleted(pageable);
//        } else if ("DEPARTMENT".equals(dataScope)) {  // ✅ DEPARTMENT scope
//            // Get current user's department
//            UserEntity currentUser = getCurrentUser();
//            Long departmentId = currentUser.getDepartment() != null ? currentUser.getDepartment().getId() : null;
//            
//            if (departmentId == null) {
//                meetings = Page.empty(pageable);
//            } else {
//                // Find all users in the same department
//                List<UserEntity> departmentUsers = userRepository.findByDepartmentId(departmentId);
//                List<Long> departmentUserIds = departmentUsers.stream()
//                        .map(UserEntity::getId)
//                        .collect(Collectors.toList());
//                
//                if (departmentUserIds.isEmpty()) {
//                    meetings = Page.empty(pageable);
//                } else {
//                    meetings = meetingRepository.findSharedByEmployeeIds(departmentUserIds, pageable);
//                }
//            }
//        } else if ("TEAM".equals(dataScope)) {
//            List<Long> teamEmployeeIds = userRepository.findActiveSubordinateIdsByManagerId(employeeId);
//            if (teamEmployeeIds.isEmpty()) {
//                meetings = Page.empty(pageable);
//            } else {
//                meetings = meetingRepository.findSharedByEmployeeIds(teamEmployeeIds, pageable);
//            }
//        } else {
//            meetings = meetingRepository.findSharedByEmployeeId(employeeId, pageable);
//        }
//        
//        return meetings.map(this::convertToDTO);
//    }
    
//    
// // ==================== GET SHARED MEETINGS (EMPLOYEE VIEW) ====================
//    @Transactional(readOnly = true)
//    public Page<OneOnOneMeetingResponseDTO> getSharedMeetingNotesForEmployee(Long employeeId, int page, int size) {
//        UserEntity user = userRepository.findById(employeeId)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        // ✅ Get current authenticated user's permissions from JWT token
//        List<String> tokenPermissions = getCurrentUserPermissionsFromToken();
//        
//        // ✅ Use existing VIEW_OWN_FEEDBACK / VIEW_TEAM_FEEDBACK permissions (no READ needed)
//        boolean hasViewPermission = tokenPermissions.contains("ContinuousFeedback:VIEW_OWN_FEEDBACK") ||
//                                    tokenPermissions.contains("ContinuousFeedback:VIEW_TEAM_FEEDBACK") ||
//                                    tokenPermissions.contains("ContinuousFeedback:VIEW_DEPARTMENT_FEEDBACK") ||
//                                    tokenPermissions.contains("VIEW_DEPARTMENT_FEEDBACK");
//        
//        if (!hasViewPermission) {
//            throw new RuntimeException("You don't have permission to view meetings");
//        }
//        
//        // ✅ Employee sees only meetings where they are the employee, shared, and not deleted
//        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "meetingDate"));
//        Page<OneOnOneMeetingEntity> meetings = meetingRepository.findSharedByEmployeeId(employeeId, pageable);
//        
//        return meetings.map(this::convertToDTO);
////    }
//  
////    @Transactional(readOnly = true)
//    public Page<OneOnOneMeetingResponseDTO> getSharedMeetingNotesForEmployee(Long employeeId, int page, int size) {
//        // ✅ Use unsorted Pageable because the native query already orders by meeting_date DESC
//        Pageable pageable = PageRequest.of(page, size);
//        Page<OneOnOneMeetingEntity> meetings = meetingRepository.findSharedByEmployeeIdNative(employeeId, pageable);
//        return meetings.map(this::convertToDTO);
//    }
    
    
 // OneOnOneMeetingService.java

    @Transactional(readOnly = true)
    public Page<OneOnOneMeetingResponseDTO> getSharedMeetingNotesForEmployee(Long employeeId, int page, int size) {
        log.info("🔍 Getting shared meetings for employee ID: {}", employeeId);
        
        // ✅ Add sorting
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "meetingDate"));
        
        // ✅ Use the JPQL method (not native)
        Page<OneOnOneMeetingEntity> meetings = meetingRepository.findSharedByEmployeeId(employeeId, pageable);
        
        log.info("📊 Found {} active shared meetings for employee {}", meetings.getTotalElements(), employeeId);
        
        // Debug log to see actual meetings
        meetings.getContent().forEach(meeting -> {
            log.info("  - Meeting ID: {}, Date: {}, Shared: {}, Deleted: {}", 
                     meeting.getId(), meeting.getMeetingDate(), meeting.getIsShared(), meeting.getIsDeleted());
        });
        
        return meetings.map(this::convertToDTO);
    }
 // ==================== GET ALL MEETINGS FOR ADMIN ====================
    @Transactional(readOnly = true)
    public Page<OneOnOneMeetingResponseDTO> getAllMeetings(int page, int size, String search, 
                                                            String status, String startDate, String endDate) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "meetingDate"));
        Page<OneOnOneMeetingEntity> meetings;
        
        if (search != null && !search.trim().isEmpty()) {
            meetings = meetingRepository.findByEmployeeNameOrManagerNameContainingIgnoreCaseAndIsDeletedFalse(search.trim(), pageable);
        } else if (status != null && !status.isEmpty() && !"ALL".equals(status)) {
            meetings = meetingRepository.findByStatusAndIsDeletedFalse(status, pageable);
        } else if (startDate != null && !startDate.isEmpty() && endDate != null && !endDate.isEmpty()) {
            LocalDateTime start = LocalDateTime.parse(startDate + "T00:00:00");
            LocalDateTime end = LocalDateTime.parse(endDate + "T23:59:59");
            meetings = meetingRepository.findByMeetingDateBetweenAndIsDeletedFalse(start, end, pageable);
        } else {
            meetings = meetingRepository.findAllNotDeleted(pageable);
        }
        
        return meetings.map(this::convertToDTO);
    }
    // ==================== GET SINGLE MEETING BY ID ====================
//    @Transactional(readOnly = true)
//    public OneOnOneMeetingResponseDTO getMeetingNoteById(Long noteId, Long currentUserId, boolean isManager) {
//        UserEntity user = userRepository.findById(currentUserId)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        //checkPermission(user, "ContinuousFeedback:CREATE");
//        
//        OneOnOneMeetingEntity meeting;
//        if (isManager) {
//            meeting = meetingRepository.findByIdAndManagerId(noteId, currentUserId);
//            if (meeting == null) {
//                String dataScope = permissionService.getDataScope(user, MODULE, "ContinuousFeedback:CREATE");
//                if ("TEAM".equals(dataScope) || "ALL".equals(dataScope)) {
//                    meeting = meetingRepository.findById(noteId).orElse(null);
//                    if (meeting != null) {
//                        checkDataAccess(user, meeting, "ContinuousFeedback:CREATE");
//                    }
//                }
//            }
//        } else {
//            meeting = meetingRepository.findSharedByIdAndEmployeeId(noteId, currentUserId);
//            if (meeting == null) {
//                String dataScope = permissionService.getDataScope(user, MODULE, "ContinuousFeedback:CREATE");
//                if ("TEAM".equals(dataScope) || "ALL".equals(dataScope)) {
//                    meeting = meetingRepository.findById(noteId).orElse(null);
//                    if (meeting != null) {
//                        checkDataAccess(user, meeting, "CREATE");
//                    }
//                }
//            }
//        }
//        if (meeting == null) throw new RuntimeException("Meeting not found or access denied");
//        
//        return convertToDTO(meeting);
//    }
    
    public OneOnOneMeetingResponseDTO getMeetingNoteById(Long meetingId, Long userId) {
        OneOnOneMeetingEntity meeting = meetingRepository.findById(meetingId)
            .orElseThrow(() -> new RuntimeException("Meeting not found with id: " + meetingId));
        
        // ✅ REMOVE this line completely:
        // checkPermission(user, "ContinuousFeedback:CREATE");
        
        // ✅ Only check access
//        if (!canViewAll && !meeting.getManager().getId().equals(userId) && !meeting.getEmployee().getId().equals(userId)) {
//            throw new RuntimeException("You don't have permission to view this meeting");
//        }
        
        return convertToDTO(meeting);
    }

    // ==================== LEGACY DELETE ====================
    @Transactional
    public void deleteMeetingNote(Long noteId, Long managerId) {
        deleteMeetingNoteWithReason(noteId, managerId, "No reason provided (legacy delete)");
    }

    // ==================== CONVERT TO DTO ====================
    private OneOnOneMeetingResponseDTO convertToDTO(OneOnOneMeetingEntity entity) {
        String employeeStaffNo = entity.getEmployee().getStaffNo();
        
        return OneOnOneMeetingResponseDTO.builder()
                .id(entity.getId())
                .managerId(entity.getManager().getId())
                .managerName(entity.getManager().getStaffName())
                .employeeId(entity.getEmployee().getId())
                .employeeName(entity.getEmployee().getStaffName())
                .employeeStaffNo(employeeStaffNo != null ? employeeStaffNo : "")
                .meetingDate(entity.getMeetingDate())
                .durationMinutes(entity.getDurationMinutes())
                .location(entity.getLocation() != null ? entity.getLocation() : "")
                .discussionTopics(entity.getDiscussionTopics() != null ? entity.getDiscussionTopics() : "")
                .decisionsMade(entity.getDecisionsMade() != null ? entity.getDecisionsMade() : "")
                .actionItems(entity.getActionItems() != null ? entity.getActionItems() : "")
                .status(entity.getStatus() != null ? entity.getStatus() : "SCHEDULED")
                .attendanceStatus(entity.getAttendanceStatus() != null ? entity.getAttendanceStatus() : "SCHEDULED")
                .cancellationReason(entity.getCancellationReason())
                .cancelledAt(entity.getCancelledAt())
                .cancelledBy(entity.getCancelledBy())
                .nextMeetingDate(entity.getNextMeetingDate())
                .isShared(entity.getIsShared() != null ? entity.getIsShared() : false)
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .isDeleted(entity.getIsDeleted() != null ? entity.getIsDeleted() : false)
                .deletionReason(entity.getDeletionReason())
                .isAcknowledged(entity.getIsAcknowledged() != null ? entity.getIsAcknowledged() : false)
                .acknowledgedAt(entity.getAcknowledgedAt())
                .personalReflection(entity.getPersonalReflection())
                .reflectionUpdatedAt(entity.getReflectionUpdatedAt())
                .attendanceStatus(entity.getAttendanceStatus())
                .attendanceNote(entity.getAttendanceNote())  // ✅ Add this line
                // ... rest ...
                .build();
    }
 // OneOnOneMeetingService.java

 // ==================== GET ELIGIBLE EMPLOYEES FOR MEETING ====================
// @Transactional(readOnly = true)
// public List<UserEntity> getEligibleEmployeesForMeeting(Long managerId) {
//     UserEntity manager = userRepository.findById(managerId)
//             .orElseThrow(() -> new RuntimeException("User not found"));
//     
//     String dataScope = permissionService.getDataScope(manager, MODULE, "MEETING_CREATE");
//     
//     log.info("Getting eligible employees for manager {} with data scope: {}", managerId, dataScope);
//     
//     if ("ALL".equals(dataScope)) {
//         return userRepository.findAllEmployeesWithDetails();
//     } else if ("TEAM".equals(dataScope)) {
//         // ✅ ရှိပြီးသား method ကိုသုံးပါ
//         return userRepository.findSubordinatesByManagerIdFromReportingLine(managerId);
//     } else {
//         return new ArrayList<>();
//     }
//     
//     
//     
// }
    
    @Transactional(readOnly = true)
    public List<UserEntity> getEligibleEmployeesForMeeting(Long managerId) {
        UserEntity manager = userRepository.findById(managerId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        String dataScope = getEffectiveMeetingCreateDataScope(manager);
        log.info("Getting eligible employees for manager {} with effective data scope: {}", managerId, dataScope);
        
        if ("ALL".equals(dataScope)) {
            return userRepository.findAllEmployeesWithDetails();
        } else if ("DEPARTMENT".equals(dataScope)) {
            Long deptId = manager.getDepartment() != null ? manager.getDepartment().getId() : null;
            if (deptId == null) {
                return new ArrayList<>();
            }
            // ✅ ဌာနတွင်းရှိ ဝန်ထမ်းအားလုံးကို ပြန်ပေးမယ်
            return userRepository.findByDepartmentId(deptId);
        } else if ("TEAM".equals(dataScope)) {
            // ✅ လက်အောက်ငယ်သားများကို ပြန်ပေးမယ်
            return userRepository.findSubordinatesByManagerIdFromReportingLine(managerId);
        } else {
            return new ArrayList<>();
        }
    }

//Helper method to extract permissions from JWT token in SecurityContext
private List<String> getCurrentUserPermissionsFromToken() {
  Authentication auth = SecurityContextHolder.getContext().getAuthentication();
  if (auth == null) return Collections.emptyList();
  
  // If your UserDetails implementation stores permissions as granted authorities
  // Assuming the authorities are the permission strings (e.g., "ContinuousFeedback:READ")
  return auth.getAuthorities().stream()
          .map(GrantedAuthority::getAuthority)
          .filter(authStr -> authStr.contains(":")) // filter to get permission-like strings
          .collect(Collectors.toList());
}
//Helper method to get current user from SecurityContext
private UserEntity getCurrentUser() {
 Authentication auth = SecurityContextHolder.getContext().getAuthentication();
 if (auth == null || !auth.isAuthenticated()) {
     throw new RuntimeException("User not authenticated");
 }
 String username = auth.getName();
 return userRepository.findByEmail(username)
         .orElseThrow(() -> new RuntimeException("User not found: " + username));
    
}  
//private String getEffectiveMeetingCreateDataScope(UserEntity user) {
//    // Priority 1: Check for DEPARTMENT scope via VIEW_DEPARTMENT_FEEDBACK
//    if (permissionService.hasPermission(user, MODULE, "VIEW_DEPARTMENT_FEEDBACK")) {
//        String deptScope = permissionService.getDataScope(user, MODULE, "VIEW_DEPARTMENT_FEEDBACK");
//        if ("DEPARTMENT".equals(deptScope)) {
//            return "DEPARTMENT";
//        }
//    }
//    
//    // Priority 2: Use CREATE permission's data scope (TEAM, ALL, etc.)
//    if (permissionService.hasPermission(user, MODULE, "CREATE")) {
//        return permissionService.getDataScope(user, MODULE, "CREATE");
//    }
//    
//    return "NONE";
//}


private String getEffectiveMeetingCreateDataScope(UserEntity user) {
    // ✅ အရင်ဆုံး CREATE permission ရဲ့ scope ကိုစစ် (TEAM/ALL)
    if (permissionService.hasPermission(user, MODULE, "CREATE")) {
        String scope = permissionService.getDataScope(user, MODULE, "CREATE");
        if ("TEAM".equals(scope) || "ALL".equals(scope)) {
            return scope;  // TEAM ဆိုရင် subordinates ပဲပြမယ်
        }
    }
    
    // မရှိမှ DEPARTMENT ကိုစစ် (ဒါမှမဟုတ် ဒီအတိုင်းမထားချင်ရင် ဖျက်ပစ်)
    if (permissionService.hasPermission(user, MODULE, "VIEW_DEPARTMENT_FEEDBACK")) {
        String deptScope = permissionService.getDataScope(user, MODULE, "VIEW_DEPARTMENT_FEEDBACK");
        if ("DEPARTMENT".equals(deptScope)) {
            return "DEPARTMENT";
        }
    }
    
    return "NONE";
}
@Transactional(readOnly = true)
public List<UserEntity> getSubordinatesForFilter(Long managerId) {
    return userRepository.findSubordinatesByManagerIdFromReportingLine(managerId);
}
}


//
//
//

