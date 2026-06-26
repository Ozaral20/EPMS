// controller/NotificationController.java
package com.spring.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.NotificationDTO;
import com.spring.model.UserEntity;
import com.spring.repository.UserRepository;
import com.spring.service.NotificationService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    private UserEntity getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // ==================== GET NOTIFICATIONS ====================
    
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get all notifications for current user (paginated)")
    public ResponseEntity<List<NotificationDTO>> getUserNotifications(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        UserEntity currentUser = getCurrentUser();
        List<NotificationDTO> notifications = notificationService.getUserNotifications(currentUser, page, size);
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/unread")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get unread notifications for current user")
    public ResponseEntity<List<NotificationDTO>> getUnreadNotifications() {
        UserEntity currentUser = getCurrentUser();
        List<NotificationDTO> notifications = notificationService.getUnreadNotifications(currentUser);
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/unread/count")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get unread notification count")
    public ResponseEntity<Long> getUnreadCount() {
        UserEntity currentUser = getCurrentUser();
        long count = notificationService.getUnreadCount(currentUser);
        return ResponseEntity.ok(count);
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get notification by ID")
    public ResponseEntity<NotificationDTO> getNotificationById(@PathVariable Long id) {
        UserEntity currentUser = getCurrentUser();
        NotificationDTO notification = notificationService.getNotificationById(id, currentUser);
        return ResponseEntity.ok(notification);
    }

    // ==================== UPDATE NOTIFICATIONS ====================
    
    @PutMapping("/{id}/read")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Mark notification as read")
    public ResponseEntity<NotificationDTO> markAsRead(@PathVariable Long id) {
        UserEntity currentUser = getCurrentUser();
        NotificationDTO notification = notificationService.markAsRead(id, currentUser);
        return ResponseEntity.ok(notification);
    }

    @PutMapping("/read-all")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Mark all notifications as read")
    public ResponseEntity<Long> markAllAsRead() {
        UserEntity currentUser = getCurrentUser();
        long count = notificationService.markAllAsRead(currentUser);
        return ResponseEntity.ok(count);
    }

    // ==================== DELETE NOTIFICATIONS ====================
    
    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Delete notification")
    public ResponseEntity<Void> deleteNotification(@PathVariable Long id) {
        UserEntity currentUser = getCurrentUser();
        notificationService.deleteNotification(id, currentUser);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/delete-read")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Delete all read notifications")
    public ResponseEntity<Void> deleteAllRead() {
        UserEntity currentUser = getCurrentUser();
        notificationService.deleteAllRead(currentUser);
        return ResponseEntity.noContent().build();
    }
  
    @DeleteMapping("/delete-all")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Delete all notifications for current user")
    public ResponseEntity<Void> deleteAllNotifications() {
        UserEntity currentUser = getCurrentUser();
        notificationService.deleteAllNotifications(currentUser);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/delete-selected")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Delete selected notifications by IDs")
    public ResponseEntity<Void> deleteSelectedNotifications(@RequestParam List<Long> ids) {
        UserEntity currentUser = getCurrentUser();
        notificationService.deleteSelectedNotifications(ids, currentUser);
        return ResponseEntity.noContent().build();
    }
}