package com.spring.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.model.PasswordResetRequestEntity;
import com.spring.model.UserEntity;
import com.spring.repository.PasswordResetRequestRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class PasswordResetRequestService {

    private final PasswordResetRequestRepository passwordResetRequestRepository;
    private static final int MAX_REQUESTS_PER_HOUR = 3;
    private static final int REQUEST_COOLDOWN_MINUTES = 5;

    @Transactional
    public PasswordResetRequestEntity createRequest(UserEntity user) {
        // Check for too many requests
        LocalDateTime oneHourAgo = LocalDateTime.now().minusHours(1);
        long recentRequests = passwordResetRequestRepository.countByUserAndStatusAndRequestedAtAfter(
            user, "PENDING", oneHourAgo);
        
        if (recentRequests >= MAX_REQUESTS_PER_HOUR) {
            throw new RuntimeException("Too many password reset requests. Please try again later.");
        }
        
        // Check for existing pending request
        LocalDateTime cooldownTime = LocalDateTime.now().minusMinutes(REQUEST_COOLDOWN_MINUTES);
        List<PasswordResetRequestEntity> pendingRequests = 
            passwordResetRequestRepository.findByUserOrderByRequestedAtDesc(user);
        
        for (PasswordResetRequestEntity req : pendingRequests) {
            if ("PENDING".equals(req.getStatus()) && 
                req.getRequestedAt().isAfter(cooldownTime)) {
                throw new RuntimeException("A password reset request is already pending. Please wait " + 
                    REQUEST_COOLDOWN_MINUTES + " minutes before requesting again.");
            }
        }
        
        PasswordResetRequestEntity request = new PasswordResetRequestEntity();
        request.setUser(user);
        request.setStatus("PENDING");
        request.setRequestedAt(LocalDateTime.now());
        
        PasswordResetRequestEntity saved = passwordResetRequestRepository.save(request);
        log.info("Password reset request created for user: {}", user.getEmail());
        
        return saved;
    }

//    public List<PasswordResetRequestEntity> getAllPendingRequests() {
//        return passwordResetRequestRepository.findAllPendingRequests();
//    }
    public List<PasswordResetRequestEntity> getAllPendingRequests() {
        // ဒီ method က null ပြန်နေလား စစ်ပါ
        List<PasswordResetRequestEntity> requests = passwordResetRequestRepository.findAllPendingRequests();
        log.info("Found {} pending requests", requests != null ? requests.size() : 0);
        return requests != null ? requests : new ArrayList<>();
    }

    @Transactional
    public PasswordResetRequestEntity processRequest(Long requestId, UserEntity admin, String temporaryPasswordHash) {
        PasswordResetRequestEntity request = passwordResetRequestRepository.findById(requestId)
            .orElseThrow(() -> new RuntimeException("Password reset request not found"));
        
        if (!"PENDING".equals(request.getStatus())) {
            throw new RuntimeException("This request has already been processed");
        }
        
        request.setStatus("PROCESSED");
        request.setProcessedAt(LocalDateTime.now());
        request.setProcessedByAdmin(admin);
        request.setTemporaryPasswordHash(temporaryPasswordHash);
        
        PasswordResetRequestEntity processed = passwordResetRequestRepository.save(request);
        log.info("Password reset request {} processed by admin: {}", requestId, admin.getEmail());
        
        return processed;
    }

    @Transactional
    public void rejectRequest(Long requestId, UserEntity admin, String reason) {
        PasswordResetRequestEntity request = passwordResetRequestRepository.findById(requestId)
            .orElseThrow(() -> new RuntimeException("Password reset request not found"));
        
        if (!"PENDING".equals(request.getStatus())) {
            throw new RuntimeException("This request has already been processed");
        }
        
        request.setStatus("REJECTED");
        request.setProcessedAt(LocalDateTime.now());
        request.setProcessedByAdmin(admin);
        
        passwordResetRequestRepository.save(request);
        log.info("Password reset request {} rejected by admin: {}, reason: {}", requestId, admin.getEmail(), reason);
    }
    public PasswordResetRequestEntity getRequestById(Long requestId) {
        return passwordResetRequestRepository.findById(requestId)
            .orElseThrow(() -> new RuntimeException("Password reset request not found with id: " + requestId));
    }
}