package com.spring.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.PasswordResetRequestDto;
import com.spring.model.PasswordResetRequestEntity;
import com.spring.model.UserEntity;
import com.spring.service.EmailService;
import com.spring.service.NotificationService;
import com.spring.service.PasswordResetRequestService;
import com.spring.service.UserService;
import com.spring.utils.PasswordGenerator;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/password")
@RequiredArgsConstructor
public class ForgotPasswordController {

    private final UserService userService;
    private final PasswordResetRequestService passwordResetRequestService;
    private final EmailService emailService;
    private final NotificationService notificationService;
    private final SimpMessagingTemplate messagingTemplate;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        log.info("📧 Password reset requested for email: {}", email);
        
        UserEntity user = userService.getUserByEmail(email);
        if (user == null) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "If your email is registered, an administrator has been notified.");
            return ResponseEntity.ok(response);
        }
        
        try {
            PasswordResetRequestEntity resetRequest = passwordResetRequestService.createRequest(user);
            log.info("✅ Password reset request created with ID: {}", resetRequest.getId());
            
            // ✅ 1. Send email to USER
            emailService.sendPasswordResetRequestConfirmation(user, resetRequest);
            log.info("📧 Confirmation email sent to user: {}", user.getEmail());
            
            // ✅ 2. Save notification to USER (Database only)
            Map<String, Object> userMetadata = new HashMap<>();
            userMetadata.put("requestId", resetRequest.getId());
            userMetadata.put("status", "PENDING");
            notificationService.createNotification(
                user,
                "Password Reset Request Submitted",
                "Your password reset request has been submitted. An administrator will review it shortly.",
                "PASSWORD_RESET_REQUEST_SUBMITTED",
                userMetadata,
                false
            );
            
            // ✅ 3. Get all admins
            List<UserEntity> admins = userService.getAllAdmins();
            log.info("📋 Found {} admin(s)", admins.size());
            
            for (UserEntity admin : admins) {
                // ✅ Send email to admin
                emailService.sendPasswordResetRequestToAdmin(admin, user, resetRequest);
                log.info("📧 Email sent to admin: {}", admin.getEmail());
                
                // ✅ Save notification to admin (Database)
                Map<String, Object> adminMetadata = new HashMap<>();
                adminMetadata.put("requestId", resetRequest.getId());
                adminMetadata.put("userName", user.getStaffName());
                adminMetadata.put("userEmail", user.getEmail());
                adminMetadata.put("userStaffNo", user.getStaffNo());
                
                notificationService.createNotification(
                    admin,
                    "Password Reset Request",
                    user.getStaffName() + " (" + user.getEmail() + ") requested a password reset.",
                    "PASSWORD_RESET_REQUEST",
                    adminMetadata,
                    true
                );
            }
            
            // ✅ 4. Send WebSocket notification to all admins (real-time)
            Map<String, Object> wsNotification = new HashMap<>();
            wsNotification.put("type", "PASSWORD_RESET_REQUEST");
            wsNotification.put("requestId", resetRequest.getId());
            wsNotification.put("userName", user.getStaffName());
            wsNotification.put("userEmail", user.getEmail());
            wsNotification.put("userStaffNo", user.getStaffNo());
            wsNotification.put("requestedAt", resetRequest.getRequestedAt().toString());
            
            messagingTemplate.convertAndSend("/topic/admin/password-reset-requests", (Object) wsNotification);
            log.info("🔔 WebSocket notification sent to all admins");
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Your password reset request has been sent to administrators. You will receive an email once your password has been reset.");
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("❌ Failed to create password reset request for: {}", email, e);
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/password-reset-requests/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PasswordResetRequestDto>> getPendingRequests() {
        List<PasswordResetRequestEntity> pendingRequests = passwordResetRequestService.getAllPendingRequests();
        
        List<PasswordResetRequestDto> dtos = pendingRequests.stream()
            .map(req -> new PasswordResetRequestDto(
                req.getId(),
                req.getUser().getId(),
                req.getUser().getStaffNo(),
                req.getUser().getStaffName(),
                req.getUser().getEmail(),
                req.getRequestedAt(),
                req.getStatus()
            ))
            .collect(Collectors.toList());
        
        return ResponseEntity.ok(dtos);
    }
    
    @PostMapping("/password-reset-requests/{requestId}/process")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> processResetRequest(
            @PathVariable Long requestId,
            @AuthenticationPrincipal UserDetails adminDetails) {
        
        UserEntity admin = userService.getUserByEmail(adminDetails.getUsername());
        PasswordResetRequestEntity request = passwordResetRequestService.getRequestById(requestId);
        UserEntity user = request.getUser();
        
        String tempPassword = PasswordGenerator.generateTemporaryPassword();
        String encodedPassword = passwordEncoder.encode(tempPassword);
        
        user.setPasswordHash(encodedPassword);
        userService.updateUserPassword(user);
        
        passwordResetRequestService.processRequest(requestId, admin, encodedPassword);
        
        // ✅ 1. Send email to USER only (no WebSocket to admin)
        emailService.sendPasswordResetEmail(user, tempPassword);
        log.info("📧 Password reset email sent to user: {}", user.getEmail());
        
        // ✅ 2. Save notification to USER (Database only)
        Map<String, Object> userMetadata = new HashMap<>();
        userMetadata.put("requestId", requestId);
        userMetadata.put("processedBy", admin.getStaffName());
        userMetadata.put("processedAt", java.time.LocalDateTime.now().toString());
        
        notificationService.createNotification(
            user,
            "Password Reset Complete",
            "Your password has been reset by an administrator. Please check your email for temporary password.",
            "PASSWORD_RESET_COMPLETE",
            userMetadata,
            true
        );
        
        // ✅ 3. Save notification to ADMIN (Database only - no WebSocket)
        Map<String, Object> adminMetadata = new HashMap<>();
        adminMetadata.put("requestId", requestId);
        adminMetadata.put("userName", user.getStaffName());
        adminMetadata.put("userEmail", user.getEmail());
        adminMetadata.put("temporaryPassword", tempPassword);
        
        notificationService.createNotification(
            admin,
            "Password Reset Processed",
            "You have successfully reset password for " + user.getStaffName() + " (" + user.getEmail() + ")",
            "PASSWORD_RESET_PROCESSED",
            adminMetadata,
            false
        );
        
        // ✅ NO WebSocket notification for process
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Password has been reset. Temporary password has been sent to the user's email.");
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/password-reset-requests/{requestId}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> rejectResetRequest(
            @PathVariable Long requestId,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserDetails adminDetails) {
        
        UserEntity admin = userService.getUserByEmail(adminDetails.getUsername());
        PasswordResetRequestEntity request = passwordResetRequestService.getRequestById(requestId);
        UserEntity user = request.getUser();  // ✅ Add this line - get user from request
        String reason = body.getOrDefault("reason", "No reason provided");
        
        passwordResetRequestService.rejectRequest(requestId, admin, reason);
        
        // ✅ 1. Send email to USER about rejection (now using the correct method)
        emailService.sendPasswordResetRejectedEmail(user, reason);
        log.info("📧 Rejection email sent to user: {}", user.getEmail());
        
        // ✅ 2. Save notification to ADMIN (Database only)
        Map<String, Object> adminMetadata = new HashMap<>();
        adminMetadata.put("requestId", requestId);
        adminMetadata.put("reason", reason);
        adminMetadata.put("userName", user.getStaffName());
        adminMetadata.put("userEmail", user.getEmail());
        adminMetadata.put("rejectedAt", java.time.LocalDateTime.now().toString());
        
        notificationService.createNotification(
            admin,
            "Password Reset Request Rejected",
            "You have rejected password reset request for " + user.getStaffName() + ". Reason: " + reason,
            "PASSWORD_RESET_REJECTED",
            adminMetadata,
            false
        );
        
        // ✅ NO WebSocket notification for reject
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Password reset request has been rejected.");
        return ResponseEntity.ok(response);
    }
}