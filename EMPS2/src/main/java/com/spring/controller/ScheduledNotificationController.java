//package com.spring.controller;
//
//import java.time.LocalDateTime;
//import java.util.HashMap;
//import java.util.List;
//import java.util.Map;
//import java.util.stream.Collectors;
//
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.access.prepost.PreAuthorize;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.web.bind.annotation.DeleteMapping;
//import org.springframework.web.bind.annotation.GetMapping;
//import org.springframework.web.bind.annotation.PathVariable;
//import org.springframework.web.bind.annotation.PostMapping;
//import org.springframework.web.bind.annotation.RequestBody;
//import org.springframework.web.bind.annotation.RequestMapping;
//import org.springframework.web.bind.annotation.RestController;
//
//import com.spring.dto.ScheduledNotificationDTO;
//import com.spring.model.ScheduledNotificationEntity;
//import com.spring.model.UserEntity;
//import com.spring.repository.UserRepository;
//import com.spring.service.ScheduledNotificationService;
//
//import lombok.RequiredArgsConstructor;
//
//@RestController
//@RequestMapping("/api/v1/scheduled-notifications")
//@RequiredArgsConstructor
//public class ScheduledNotificationController {
//
//    private final ScheduledNotificationService scheduledService;
//    private final UserRepository userRepository;
//
//    // ==================== ADMIN TEMPLATE ENDPOINTS ====================
//
//    /**
//     * ✅ Get all templates (Admin only)
//     */
//    @GetMapping("/templates")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
//    public ResponseEntity<List<ScheduledNotificationDTO>> getAllTemplates() {
//        List<ScheduledNotificationEntity> templates = scheduledService.getAllTemplates();
//        return ResponseEntity.ok(templates.stream().map(this::toDTO).collect(Collectors.toList()));
//    }
//
//    /**
//     * ✅ Get template by key (Admin only)
//     */
//    @GetMapping("/templates/{templateKey}")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
//    public ResponseEntity<ScheduledNotificationDTO> getTemplate(@PathVariable String templateKey) {
//        ScheduledNotificationEntity template = scheduledService.getTemplate(templateKey);
//        if (template == null) return ResponseEntity.notFound().build();
//        return ResponseEntity.ok(toDTO(template));
//    }
//
//    /**
//     * ✅ Save or update a template (Admin only)
//     */
//    @PostMapping("/templates")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
//    public ResponseEntity<ScheduledNotificationDTO> saveTemplate(@RequestBody ScheduledNotificationEntity template) {
//        // Make sure this line is NOT ignoring the scheduledAt from frontend
//        ScheduledNotificationEntity saved = scheduledService.saveTemplate(template);
//        return ResponseEntity.ok(toDTO(saved));
//    }
//
//    /**
//     * ✅ Delete a template (Admin only)
//     */
//    @DeleteMapping("/templates/{templateKey}")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
//    public ResponseEntity<Map<String, Object>> deleteTemplate(@PathVariable String templateKey) {
//        scheduledService.deleteTemplate(templateKey);
//        return ResponseEntity.ok(Map.of("message", "Template deleted", "key", templateKey));
//    }
//
//    /**
//     * ✅ Apply template to ALL relevant entities (Admin only)
//     */
// // In ScheduledNotificationController.java
//    @PostMapping("/templates/{templateKey}/apply-all")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
//    public ResponseEntity<Map<String, Object>> applyToAll(@PathVariable String templateKey) {
//        UserEntity currentUser = getCurrentUser();
//        
//        scheduledService.applyTemplateToAll(templateKey, currentUser);
//        return ResponseEntity.ok(Map.of("message", "Template applied to all", "key", templateKey));
//    }
//
//    // ==================== PERSONAL SCHEDULE ENDPOINTS ====================
//
//    /**
//     * ✅ Get my personal schedules
//     */
//    @GetMapping("/personal")
//    @PreAuthorize("isAuthenticated()")
//    public ResponseEntity<List<ScheduledNotificationDTO>> getMyPersonalSchedules() {
//        UserEntity currentUser = getCurrentUser();
//        List<ScheduledNotificationEntity> list = scheduledService.getPersonalSchedules(currentUser.getId());
//        return ResponseEntity.ok(list.stream().map(this::toDTO).collect(Collectors.toList()));
//    }
//
//    /**
//     * ✅ Schedule a personal notification
//     */
//    @PostMapping("/personal")
//    @PreAuthorize("isAuthenticated()")
//    public ResponseEntity<ScheduledNotificationDTO> schedulePersonal(@RequestBody Map<String, Object> body) {
//        UserEntity currentUser = getCurrentUser();
//        
//        ScheduledNotificationEntity saved = scheduledService.schedulePersonal(
//            currentUser,
//            (String) body.get("title"),
//            (String) body.get("content"),
//            (String) body.get("type"),
//            (Map<String, Object>) body.get("metadata"),
//            LocalDateTime.parse((String) body.get("scheduledAt")),
//            (String) body.get("deliveryMethod"),
//            (String) body.get("referenceType"),
//            body.get("referenceId") != null ? Long.valueOf(body.get("referenceId").toString()) : null
//        );
//        return ResponseEntity.ok(toDTO(saved));
//    }
//
//    /**
//     * ✅ Cancel my personal schedule
//     */
//    @DeleteMapping("/personal/{id}")
//    @PreAuthorize("isAuthenticated()")
//    public ResponseEntity<Map<String, Object>> cancelPersonal(@PathVariable Long id) {
//        UserEntity currentUser = getCurrentUser();
//        scheduledService.cancelPersonalSchedule(id, currentUser.getId());
//        return ResponseEntity.ok(Map.of("message", "Cancelled", "id", id));
//    }
//
//    // ==================== GENERAL ENDPOINTS ====================
//
//    /**
//     * ✅ Get all scheduled notifications (admin only)
//     */
//    @GetMapping
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
//    public ResponseEntity<List<ScheduledNotificationDTO>> getAllScheduled() {
//        List<ScheduledNotificationEntity> all = scheduledService.getAllScheduled();
//        return ResponseEntity.ok(all.stream().map(this::toDTO).collect(Collectors.toList()));
//    }
//
//    /**
//     * ✅ Get pending notifications for a user
//     */
//    @GetMapping("/user/{userId}")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
//    public ResponseEntity<List<ScheduledNotificationDTO>> getForUser(@PathVariable Long userId) {
//        List<ScheduledNotificationEntity> list = scheduledService.getPendingForUser(userId);
//        return ResponseEntity.ok(list.stream().map(this::toDTO).collect(Collectors.toList()));
//    }
//
//    /**
//     * ✅ Cancel a scheduled notification
//     */
//    @PostMapping("/{id}/cancel")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
//    public ResponseEntity<Map<String, Object>> cancel(@PathVariable Long id) {
//        scheduledService.cancelScheduled(id);
//        return ResponseEntity.ok(Map.of("message", "Cancelled", "id", id));
//    }
//
//    /**
//     * ✅ Reschedule a notification
//     */
//    @PostMapping("/{id}/reschedule")
//    @PreAuthorize("isAuthenticated()")
//    public ResponseEntity<ScheduledNotificationDTO> reschedule(
//            @PathVariable Long id,
//            @RequestBody Map<String, String> body) {
//        LocalDateTime newTime = LocalDateTime.parse(body.get("scheduledAt"));
//        ScheduledNotificationEntity updated = scheduledService.reschedule(id, newTime);
//        return ResponseEntity.ok(toDTO(updated));
//    }
//
//    /**
//     * ✅ Manually trigger/send a scheduled notification immediately
//     */
//    @PostMapping("/{id}/send-now")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
//    public ResponseEntity<Map<String, Object>> sendNow(@PathVariable Long id) {
//        scheduledService.reschedule(id, LocalDateTime.now().minusMinutes(1));
//        return ResponseEntity.ok(Map.of("message", "Will be sent in the next minute", "id", id));
//    }
//
//    private UserEntity getCurrentUser() {
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        return userRepository.findByEmail(email)
//            .orElseThrow(() -> new RuntimeException("User not found"));
//    }
//
//    @PostMapping("/force-process")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
//    public ResponseEntity<Map<String, Object>> forceProcessPending() {
//        int processed = scheduledService.forceProcessPendingNotifications();
//        Map<String, Object> response = new HashMap<>();
//        response.put("message", "Force processed pending notifications");
//        response.put("processedCount", processed);
//        return ResponseEntity.ok(response);
//    }
//    private ScheduledNotificationDTO toDTO(ScheduledNotificationEntity entity) {
//        return ScheduledNotificationDTO.builder()
//            .id(entity.getId())
//            .title(entity.getTitle())
//            .content(entity.getContent())
//            .type(entity.getType())
//            .scheduledAt(entity.getScheduledAt())
//            .status(entity.getStatus())
//            .deliveryMethod(entity.getDeliveryMethod())
//            .userEmail(entity.getUser() != null ? entity.getUser().getEmail() : null)
//            .userName(entity.getUser() != null ? entity.getUser().getStaffName() : null)
//            .referenceType(entity.getReferenceType())
//            .referenceId(entity.getReferenceId())
//            .sentAt(entity.getSentAt())
//            .createdAt(entity.getCreatedAt())
//            .isTemplate(entity.getIsTemplate())
//            .templateKey(entity.getTemplateKey())
//            .daysBefore(entity.getDaysBefore())
//            .triggerTime(entity.getTriggerTime())
//            .isPersonal(entity.getIsPersonal())
//            .build();
//    }
//}


package com.spring.controller;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.PersonalScheduleRequestDTO;
import com.spring.dto.ScheduleTemplateRequestDTO;
import com.spring.dto.ScheduledNotificationDTO;
import com.spring.model.ScheduledNotificationEntity;
import com.spring.model.UserEntity;
import com.spring.repository.UserRepository;
import com.spring.service.ScheduledNotificationService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/scheduled-notifications")
@RequiredArgsConstructor
public class ScheduledNotificationController {

    private final ScheduledNotificationService scheduledService;
    private final UserRepository userRepository;

    // ==================== ADMIN TEMPLATE ENDPOINTS ====================

    @GetMapping("/templates")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<List<ScheduledNotificationDTO>> getAllTemplates() {
        List<ScheduledNotificationEntity> templates = scheduledService.getAllTemplates();
        return ResponseEntity.ok(templates.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @GetMapping("/templates/{templateKey}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ScheduledNotificationDTO> getTemplate(@PathVariable String templateKey) {
        ScheduledNotificationEntity template = scheduledService.getTemplate(templateKey);
        if (template == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(toDTO(template));
    }

    @PostMapping("/templates")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ScheduledNotificationDTO> saveTemplate(
            @Valid @RequestBody ScheduleTemplateRequestDTO request) {
        
        log.info("📝 Saving schedule template:");
        log.info("   Key: {}", request.getTemplateKey());
        log.info("   Type: {}", request.getScheduledAt() != null ? "EXACT DATE" : "RELATIVE");
        log.info("   scheduledAt: {}", request.getScheduledAt());
        log.info("   daysBefore: {}", request.getDaysBefore());
        
        ScheduledNotificationEntity template = new ScheduledNotificationEntity();
        template.setTemplateKey(request.getTemplateKey());
        template.setTitle(request.getTitle());
        template.setContent(request.getContent());
        template.setType(request.getType());
        template.setDeliveryMethod(request.getDeliveryMethod());
        template.setReferenceType(request.getReferenceType());
        
        if (request.getScheduledAt() != null) {
            // EXACT DATE template
            template.setScheduledAt(request.getScheduledAt());
            template.setDaysBefore(null);
            log.info("📅 Saving as EXACT DATE template: {}", request.getScheduledAt());
        } else {
            // RELATIVE template
            template.setScheduledAt(null);
            template.setDaysBefore(request.getDaysBefore());
            template.setTriggerTime(request.getTriggerTime());
            log.info("📅 Saving as RELATIVE template: {} days before at {}", 
                request.getDaysBefore(), request.getTriggerTime());
        }
        
        ScheduledNotificationEntity saved = scheduledService.saveTemplate(template);
        return ResponseEntity.ok(toDTO(saved));
    }

    @DeleteMapping("/templates/{templateKey}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Map<String, Object>> deleteTemplate(@PathVariable String templateKey) {
        scheduledService.deleteTemplate(templateKey);
        return ResponseEntity.ok(Map.of("message", "Template deleted", "key", templateKey));
    }

    @PostMapping("/templates/{templateKey}/apply-all")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Map<String, Object>> applyToAll(@PathVariable String templateKey) {
        UserEntity currentUser = getCurrentUser();
        scheduledService.applyTemplateToAll(templateKey, currentUser);
        return ResponseEntity.ok(Map.of("message", "Template applied to all", "key", templateKey));
    }

    // ==================== PERSONAL SCHEDULE ENDPOINTS ====================

    @GetMapping("/personal")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<ScheduledNotificationDTO>> getMyPersonalSchedules() {
        UserEntity currentUser = getCurrentUser();
        List<ScheduledNotificationEntity> list = scheduledService.getPersonalSchedules(currentUser.getId());
        return ResponseEntity.ok(list.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @PostMapping("/personal")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ScheduledNotificationDTO> schedulePersonal(
            @Valid @RequestBody PersonalScheduleRequestDTO request) {
        
        UserEntity currentUser = getCurrentUser();
        
        log.info("📅 Creating personal schedule for user: {}", currentUser.getEmail());
        log.info("   Type: {}", request.getType());
        log.info("   ScheduledAt: {}", request.getScheduledAt());
        
        ScheduledNotificationEntity saved = scheduledService.schedulePersonal(
            currentUser,
            request.getTitle(),
            request.getContent(),
            request.getType(),
            request.getMetadata(),
            request.getScheduledAt(),
            request.getDeliveryMethod(),
            request.getReferenceType(),
            request.getReferenceId()
        );
        
        return ResponseEntity.ok(toDTO(saved));
    }

    @DeleteMapping("/personal/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> cancelPersonalSchedule(@PathVariable Long id) {
        UserEntity currentUser = getCurrentUser();
        scheduledService.cancelPersonalSchedule(id, currentUser.getId());
        return ResponseEntity.ok(Map.of("message", "Personal schedule cancelled", "id", id));
    }

    // ==================== GENERAL ENDPOINTS ====================

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<List<ScheduledNotificationDTO>> getAllScheduled() {
        List<ScheduledNotificationEntity> all = scheduledService.getAllScheduled();
        return ResponseEntity.ok(all.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<List<ScheduledNotificationDTO>> getSchedulesForUser(@PathVariable Long userId) {
        List<ScheduledNotificationEntity> list = scheduledService.getPendingForUser(userId);
        return ResponseEntity.ok(list.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Map<String, Object>> cancelSchedule(@PathVariable Long id) {
        scheduledService.cancelScheduled(id);
        return ResponseEntity.ok(Map.of("message", "Schedule cancelled", "id", id));
    }

    @PostMapping("/{id}/reschedule")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ScheduledNotificationDTO> rescheduleSchedule(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        LocalDateTime newTime = LocalDateTime.parse(body.get("scheduledAt"));
        ScheduledNotificationEntity updated = scheduledService.reschedule(id, newTime);
        return ResponseEntity.ok(toDTO(updated));
    }

    @PostMapping("/{id}/send-now")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Map<String, Object>> sendNow(@PathVariable Long id) {
        scheduledService.reschedule(id, LocalDateTime.now().minusMinutes(1));
        return ResponseEntity.ok(Map.of("message", "Will be sent in the next minute", "id", id));
    }

    @PostMapping("/force-process")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Map<String, Object>> forceProcessPending() {
        int processed = scheduledService.forceProcessPendingNotifications();
        return ResponseEntity.ok(Map.of("message", "Force processed pending schedules", "processedCount", processed));
    }

    // ==================== HELPER METHODS ====================

    private UserEntity getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private ScheduledNotificationDTO toDTO(ScheduledNotificationEntity entity) {
        return ScheduledNotificationDTO.builder()
            .id(entity.getId())
            .title(entity.getTitle())
            .content(entity.getContent())
            .type(entity.getType())
            .scheduledAt(entity.getScheduledAt())
            .status(entity.getStatus())
            .deliveryMethod(entity.getDeliveryMethod())
            .userEmail(entity.getUser() != null ? entity.getUser().getEmail() : null)
            .userName(entity.getUser() != null ? entity.getUser().getStaffName() : null)
            .referenceType(entity.getReferenceType())
            .referenceId(entity.getReferenceId())
            .sentAt(entity.getSentAt())
            .createdAt(entity.getCreatedAt())
            .isTemplate(entity.getIsTemplate())
            .templateKey(entity.getTemplateKey())
            .daysBefore(entity.getDaysBefore())
            .triggerTime(entity.getTriggerTime())
            .isPersonal(entity.getIsPersonal())
            .build();
    }
}