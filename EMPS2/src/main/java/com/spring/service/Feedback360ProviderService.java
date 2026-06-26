package com.spring.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.dto.Feedback360ProviderDTO;
import com.spring.dto.SubmissionStatusDTO;
import com.spring.model.Feedback360CycleEntity;
import com.spring.model.Feedback360ProviderEntity;
import com.spring.model.ReportingLineEntity;
import com.spring.model.UserEntity;
import com.spring.repository.Feedback360CycleRepository;
import com.spring.repository.Feedback360ProviderRepository;
import com.spring.repository.Feedback360ResponseRepository;
import com.spring.repository.ReportingLineRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class Feedback360ProviderService {

    private final Feedback360ProviderRepository providerRepository;
    private final Feedback360CycleRepository cycleRepository;
    private final UserRepository userRepository;
    private final ReportingLineRepository reportingLineRepository;
    private final Feedback360ResponseRepository responseRepository;
    private final AuditLogService auditLogService;
    private final EmailService emailService;
    private final NotificationService notificationService;
    private final TokenService tokenService;

    // ==================== GENERATE PROVIDERS ====================
    
    @Transactional
    public void generateProviders(Long cycleId) {

        Feedback360CycleEntity cycle = cycleRepository.findById(cycleId)
            .orElseThrow(() -> new RuntimeException("Cycle not found: " + cycleId));

        log.info("🚀 Generating providers for cycle: {}", cycle.getName());

        // =========================
        // Cycle Configuration
        // =========================
        int levelFrom = cycle.getParticipantLevelFrom() != null
            ? cycle.getParticipantLevelFrom()
            : 1;

        int levelTo = cycle.getParticipantLevelTo() != null
            ? cycle.getParticipantLevelTo()
            : 9;

        int numberOfPeers = cycle.getNumberOfPeers() != null
            ? cycle.getNumberOfPeers()
            : 3;

        int numberOfSubordinates = cycle.getNumberOfSubordinates() != null
            ? cycle.getNumberOfSubordinates()
            : 2;

        boolean sameDepartmentOnly = cycle.getPeerSameDepartmentOnly() != null
            ? cycle.getPeerSameDepartmentOnly()
            : true;

        // =========================
        // Load All Active Users Once
        // =========================
        List<UserEntity> allUsers = userRepository.findAllByIsActiveTrue();

        // =========================
        // Participants / Reviewees
        // =========================
        List<UserEntity> participants = allUsers.stream()
            .filter(u -> u.getRole() != null)
            .filter(u -> !"ADMIN".equalsIgnoreCase(u.getRole().getName()))
            .filter(u -> {
                int level = getEmployeeLevel(u);
                return level >= levelFrom && level <= levelTo;
            })
            .collect(Collectors.toList());

        log.info("📊 Found {} participants", participants.size());

        // =========================
        // ✅ FIX: Delete responses FIRST, then delete providers
        // =========================
        List<Feedback360ProviderEntity> existingProviders = providerRepository.findByCycleId(cycleId);
        int oldCount = existingProviders.size();

        if (oldCount > 0) {
            // Delete all responses for existing providers first
            for (Feedback360ProviderEntity provider : existingProviders) {
                responseRepository.deleteByProviderRecordId(provider.getId());
            }
            log.info("🗑️ Deleted responses for {} providers", oldCount);

            // Now safe to delete providers
            providerRepository.deleteByCycleId(cycleId);
            log.info("🗑️ Deleted {} old providers", oldCount);
        }

        // =========================
        // Generate Providers
        // =========================
        List<Feedback360ProviderEntity> allProviders = new ArrayList<>();

        for (UserEntity reviewee : participants) {

            List<Feedback360ProviderEntity> revieweeProviders = new ArrayList<>();

            // Prevent duplicate providers
            Set<Long> selectedProviderIds = new HashSet<>();

            Integer revieweeLevel = getEmployeeLevel(reviewee); // ✅ Use Integer, not int

            // =====================================
            // 1. SELF
            // =====================================
            if (Boolean.TRUE.equals(cycle.getRequireSelf())) {
                revieweeProviders.add(
                    createProviderEntity(cycle, reviewee, reviewee, "SELF", false)
                );
                selectedProviderIds.add(reviewee.getId());
            }

            // =====================================
            // 2. MANAGER
            // =====================================
            if (Boolean.TRUE.equals(cycle.getRequireManager())) {
                UserEntity manager = getManager(reviewee);
                if (manager != null && !selectedProviderIds.contains(manager.getId())) {
                    revieweeProviders.add(
                        createProviderEntity(cycle, reviewee, manager, "MANAGER", false)
                    );
                    selectedProviderIds.add(manager.getId());
                }
            }

            // =====================================
            // 3. SUBORDINATES
            // =====================================
            List<UserEntity> subordinates = getAllSubordinates(reviewee);
            if (!subordinates.isEmpty()) {
                Collections.shuffle(subordinates);
                int subCount = Math.min(numberOfSubordinates, subordinates.size());
                for (UserEntity subordinate : subordinates.subList(0, subCount)) {
                    if (!selectedProviderIds.contains(subordinate.getId())) {
                        revieweeProviders.add(
                            createProviderEntity(cycle, reviewee, subordinate, "SUBORDINATE", true)
                        );
                        selectedProviderIds.add(subordinate.getId());
                    }
                }
            }

            // =====================================
            // 4. PEERS
            // =====================================
            int currentCount = revieweeProviders.size();
            int minRequired = 3;
            int maxAllowed = 5;
            int peersNeeded = Math.max(0, minRequired - currentCount);
            int peersAllowed = maxAllowed - currentCount;
            int peersToSelect = Math.min(numberOfPeers, peersAllowed);
            peersToSelect = Math.max(peersNeeded, peersToSelect);

            List<UserEntity> potentialPeers = allUsers.stream()
                // not self
                .filter(u -> !u.getId().equals(reviewee.getId()))
                // ✅ FIX: Use .equals() for Integer comparison
                .filter(u -> {
                    Integer level = getEmployeeLevel(u);
                    return level != null && level.equals(revieweeLevel);
                })
                // not already selected
                .filter(u -> !selectedProviderIds.contains(u.getId()))
                // department rule
                .filter(u -> {
                    if (sameDepartmentOnly) {
                        return u.getDepartment() != null &&
                               reviewee.getDepartment() != null &&
                               u.getDepartment().getId().equals(reviewee.getDepartment().getId());
                    }
                    return true;
                })
                .collect(Collectors.toList());

            Collections.shuffle(potentialPeers);
            int actualPeerCount = Math.min(peersToSelect, potentialPeers.size());
            for (UserEntity peer : potentialPeers.subList(0, actualPeerCount)) {
                revieweeProviders.add(
                    createProviderEntity(cycle, reviewee, peer, "PEER", true)
                );
                selectedProviderIds.add(peer.getId());
            }

            // =====================================
            // 5. Backup Peers - Ensure Minimum 3 Providers
         while (revieweeProviders.size() < 3) {

             List<UserEntity> backups = allUsers.stream()
                 .filter(u -> !u.getId().equals(reviewee.getId()))
                 .filter(u -> {
                     Integer level = getEmployeeLevel(u);
                     return level != null && level.equals(revieweeLevel);
                 })
                 .filter(u -> !selectedProviderIds.contains(u.getId()))
                 .collect(Collectors.toList());

             Collections.shuffle(backups);

             Optional<UserEntity> backupPeer =
                 backups.isEmpty() ? Optional.empty() : Optional.of(backups.get(0));

             if (backupPeer.isPresent()) {
                 UserEntity peer = backupPeer.get();

                 revieweeProviders.add(
                     createProviderEntity(cycle, reviewee, peer, "PEER", true)
                 );

                 selectedProviderIds.add(peer.getId());
             } else {
                 break;
             }
         }

            // =====================================
            // 6. Trim Excess Providers - Keep Maximum 5
            // =====================================
            if (revieweeProviders.size() > 5) {
                List<Feedback360ProviderEntity> mandatory = revieweeProviders.stream()
                    .filter(p ->
                        "SELF".equals(p.getProviderRole()) ||
                        "MANAGER".equals(p.getProviderRole()) ||
                        "SUBORDINATE".equals(p.getProviderRole())
                    )
                    .collect(Collectors.toList());

                List<Feedback360ProviderEntity> peers = revieweeProviders.stream()
                    .filter(p -> "PEER".equals(p.getProviderRole()))
                    .collect(Collectors.toList());

                Collections.shuffle(peers);

                int remainingSlots = 5 - mandatory.size();
                if (remainingSlots < 0) {
                    remainingSlots = 0;
                }

                List<Feedback360ProviderEntity> finalProviders = new ArrayList<>(mandatory);
                finalProviders.addAll(
                    peers.stream().limit(remainingSlots).collect(Collectors.toList())
                );
                revieweeProviders = finalProviders;
            }

            // =====================================
            // Save Reviewee Providers
            // =====================================
            allProviders.addAll(revieweeProviders);
            log.info("✅ {} -> {} providers generated", reviewee.getStaffName(), revieweeProviders.size());
        }

        // =========================
        // Save All Providers
        // =========================
        providerRepository.saveAll(allProviders);

        // =========================
        // Audit Log
        // =========================
        auditLogService.logWithDetails(
            null,
            "FEEDBACK_360",
            "GENERATE_PROVIDERS",
            cycleId,
            null,
            String.format("Generated %d providers for %d reviewees", allProviders.size(), participants.size()),
            "360 providers generated"
        );

        log.info("✅ Finished generating {} providers for cycle {}", allProviders.size(), cycle.getName());
    }
    // --- Send Invitation---------
    
    public void sendInvitationToProvider(Long providerId, Long triggeredByAdminId) {
        Feedback360ProviderEntity provider = providerRepository.findById(providerId)
            .orElseThrow(() -> new RuntimeException("Provider not found: " + providerId));
        
        if ("SUBMITTED".equals(provider.getStatus())) {
            throw new RuntimeException("Feedback already submitted for this provider");
        }
        
        Feedback360CycleEntity cycle = provider.getCycle();
        UserEntity providerUser = provider.getProvider();
        UserEntity reviewee = provider.getReviewee();
        
        try {
            // Generate secure token
            String token = tokenService.generateInvitationToken(provider.getId());
            
            // 1. Send Email
            emailService.send360FeedbackInvitation(providerUser, reviewee, cycle, provider.getId(), token);
            log.info("📧 Email sent to: {}", providerUser.getEmail());
            
            // 2. Create content with IDs embedded
            String content = String.format(
                "You have been requested to provide feedback for %s in cycle '%s'. (Cycle ID: %d, Provider ID: %d)",
                reviewee.getStaffName(), 
                cycle.getName(), 
                cycle.getId(), 
                provider.getId()
            );
            
            // 3. Create metadata with all needed info
            Map<String, Object> metadata = new HashMap<>();
            metadata.put("providerId", provider.getId());
            metadata.put("cycleId", cycle.getId());
            metadata.put("revieweeId", reviewee.getId());
            metadata.put("revieweeName", reviewee.getStaffName());
            metadata.put("cycleName", cycle.getName());
            metadata.put("token", token);
            metadata.put("path", "/360-feedback/submit/" + cycle.getId() + "/" + provider.getId() + "?token=" + token);
            
            log.info("📦 Creating notification with metadata: {}", metadata);
            
            // 4. Send System Notification
            notificationService.createNotification(
                providerUser,
                "360° Feedback Request",
                content,
                "FEEDBACK_360",
                metadata,
                false
            );
            
            // 5. Update provider status
            provider.setStatus("INVITED");
            provider.setInvitationSentAt(LocalDateTime.now());
            providerRepository.save(provider);
            
            log.info("✅ Invitation sent to: {} for reviewing: {}", providerUser.getEmail(), reviewee.getStaffName());
            
        } catch (Exception e) {
            log.error("Failed to send invitation to: {}", providerUser.getEmail(), e);
            throw new RuntimeException("Failed to send invitation: " + e.getMessage());
        }
    }

 
   
    public void sendBulkInvitations(Long cycleId, Long triggeredByAdminId) {
        Feedback360CycleEntity cycle = cycleRepository.findById(cycleId)
            .orElseThrow(() -> new RuntimeException("Cycle not found: " + cycleId));
        
        List<Feedback360ProviderEntity> providers = providerRepository.findByCycleId(cycleId);
        
        if (providers.isEmpty()) {
            throw new RuntimeException("No providers found for cycle: " + cycle.getName());
        }
        
        List<Feedback360ProviderEntity> pendingProviders = providers.stream()
            .filter(p -> !"SUBMITTED".equals(p.getStatus()))
            .collect(Collectors.toList());
        
        if (pendingProviders.isEmpty()) {
            throw new RuntimeException("All providers have already submitted feedback");
        }
        
        int sentCount = 0;
        int failedCount = 0;
        
        for (Feedback360ProviderEntity provider : pendingProviders) {
            try {
                sendInvitationToProvider(provider.getId(), triggeredByAdminId);
                sentCount++;
            } catch (Exception e) {
                failedCount++;
                log.error("Failed to send invitation to provider {}: {}", provider.getId(), e.getMessage());
            }
        }
        
        log.info("📧 Sent {} invitations ({} failed) for cycle: {}", sentCount, failedCount, cycle.getName());
    }

    // ==================== SEND INVITATIONS (Legacy - for backward compatibility) ====================
    
    
    public void sendInvitations(Long cycleId) {
        // Call the new method with null admin ID (system triggered)
        sendBulkInvitations(cycleId, null);
    }
    
    // ==================== RESEND INVITATION ====================
    
    @Transactional
    public void resendInvitation(Long providerId, Long triggeredByAdminId) {
        Feedback360ProviderEntity provider = providerRepository.findById(providerId)
            .orElseThrow(() -> new RuntimeException("Provider not found: " + providerId));
        
        if ("SUBMITTED".equals(provider.getStatus())) {
            throw new RuntimeException("Cannot resend - feedback already submitted");
        }
        
        sendInvitationToProvider(providerId, triggeredByAdminId);
        
        auditLogService.logWithDetails(
            triggeredByAdminId != null ? userRepository.findById(triggeredByAdminId).orElse(null) : null,
            "FEEDBACK_360", "INVITATION_RESENT",
            providerId, null,
            String.format("Resent invitation to provider %s for reviewee %s", 
                provider.getProvider().getStaffName(), provider.getReviewee().getStaffName()),
            "Invitation resent"
        );
    }
    
    // Legacy resend method
    @Transactional
    public void resendInvitation(Long providerId) {
        resendInvitation(providerId, null);
    }

    // ==================== AUTO SEND REMINDERS (Scheduled Job) ====================
    
    @Transactional
    public int sendAutoReminders() {
        // Find all cycles that are ACTIVE
        List<Feedback360CycleEntity> activeCycles = cycleRepository.findByStatus("ACTIVE");
        
        int reminderCount = 0;
        
        for (Feedback360CycleEntity cycle : activeCycles) {
            // Find providers who are invited but haven't submitted yet
            List<Feedback360ProviderEntity> pendingProviders = providerRepository
                .findByCycleIdAndStatus(cycle.getId(), "INVITED");
            
            for (Feedback360ProviderEntity provider : pendingProviders) {
                // Check if last reminder was sent more than 3 days ago
                if (provider.getInvitationSentAt() != null && 
                    provider.getInvitationSentAt().plusDays(3).isBefore(LocalDateTime.now())) {
                    
                    try {
                        String token = tokenService.generateInvitationToken(provider.getId());
                        
                        // Send reminder email
                        emailService.send360FeedbackReminder(
                            provider.getProvider(),
                            provider.getReviewee(),
                            cycle,
                            provider.getId(),
                            token
                        );
                        
                        // Send system notification
                        Map<String, Object> metadata = new HashMap<>();
                        metadata.put("providerId", provider.getId());
                        metadata.put("cycleId", cycle.getId());
                        metadata.put("revieweeName", provider.getReviewee().getStaffName());
                        metadata.put("cycleName", cycle.getName());
                        metadata.put("type", "REMINDER");
                        
                        notificationService.createNotification(
                            provider.getProvider(),
                            "360° Feedback Reminder",
                            String.format("Reminder: Please complete feedback for %s in cycle '%s'", 
                                provider.getReviewee().getStaffName(), cycle.getName()),
                            "FEEDBACK_360_REMINDER",
                            metadata,
                            false
                        );
                        
                        // Update invitation sent time
                        provider.setInvitationSentAt(LocalDateTime.now());
                        providerRepository.save(provider);
                        reminderCount++;
                        
                        // Audit log for auto reminder
                        auditLogService.logWithDetails(
                            null, "FEEDBACK_360", "AUTO_REMINDER_SENT",
                            provider.getId(), null,
                            String.format("Auto-reminder sent to %s for reviewing %s", 
                                provider.getProvider().getStaffName(), provider.getReviewee().getStaffName()),
                            "System auto-reminder"
                        );
                        
                    } catch (Exception e) {
                        log.error("Failed to send auto-reminder to provider {}: {}", provider.getId(), e.getMessage());
                    }
                }
            }
        }
        
        log.info("📧 Sent {} auto-reminders for pending invitations", reminderCount);
        return reminderCount;
    }

    // ==================== GET PROVIDERS (RETURNS DTO) ====================
    
    @Transactional(readOnly = true)
    public List<Feedback360ProviderDTO> getProvidersByCycle(Long cycleId) {
        if (!cycleRepository.existsById(cycleId)) {
            log.warn("Cycle not found with id: {}", cycleId);
            return new ArrayList<>();
        }
        
        List<Feedback360ProviderEntity> providers = providerRepository.findByCycleId(cycleId);
        log.info("Found {} providers for cycle {}", providers.size(), cycleId);
        
        return providers.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public List<Feedback360ProviderEntity> getProvidersByRevieweeAndCycle(Long revieweeId, Long cycleId) {
        return providerRepository.findByRevieweeIdAndCycleId(revieweeId, cycleId);
    }
    
    // ==================== GET SUBMISSION STATUS ====================
    
    @Transactional(readOnly = true)
    public SubmissionStatusDTO getSubmissionStatus(Long cycleId) {
        if (!cycleRepository.existsById(cycleId)) {
            throw new RuntimeException("Cycle not found: " + cycleId);
        }
        
        List<Feedback360ProviderEntity> providers = providerRepository.findByCycleId(cycleId);
        long totalProviders = providers.size();
        long submittedCount = providers.stream().filter(p -> "SUBMITTED".equals(p.getStatus())).count();
        long invitedCount = providers.stream().filter(p -> "INVITED".equals(p.getStatus())).count();
        long generatedCount = providers.stream().filter(p -> "GENERATED".equals(p.getStatus())).count();
        
        long completionPercentage = totalProviders > 0 ? (submittedCount * 100 / totalProviders) : 0;
        
        return SubmissionStatusDTO.builder()
            .totalProviders((int) totalProviders)
            .submittedCount((int) submittedCount)
            .invitedCount((int) invitedCount)
            .generatedCount((int) generatedCount)
            .pendingCount((int) (totalProviders - submittedCount))
            .completionPercentage(completionPercentage)
            .cycleId(cycleId)
            .build();
    }
    
    // ==================== UPDATE PROVIDER STATUS ====================
    
    @Transactional
    public void markProviderAsSubmitted(Long providerId) {
        Feedback360ProviderEntity provider = providerRepository.findById(providerId)
            .orElseThrow(() -> new RuntimeException("Provider not found: " + providerId));
        
        provider.setStatus("SUBMITTED");
        provider.setSubmittedAt(LocalDateTime.now());
        providerRepository.save(provider);
        
        auditLogService.logWithDetails(
            null, "FEEDBACK_360", "SUBMIT_FEEDBACK", providerId,
            null, String.format("Provider %s submitted feedback for %s", 
                provider.getProvider().getStaffName(), provider.getReviewee().getStaffName()),
            "Feedback submitted"
        );
        
        log.info("📝 Provider {} marked as SUBMITTED", providerId);
    }
    
    // ==================== REMOVE PROVIDER ====================
    
    @Transactional
    public void removeProvider(Long providerId, String reason) {
        Feedback360ProviderEntity provider = providerRepository.findById(providerId)
            .orElseThrow(() -> new RuntimeException("Provider not found: " + providerId));
        
        String auditInfo = String.format("Provider: %s -> Reviewee: %s, Role: %s",
            provider.getProvider().getStaffName(),
            provider.getReviewee().getStaffName(),
            provider.getProviderRole());
        
        providerRepository.delete(provider);
        
        auditLogService.logWithDetails(
            null, "FEEDBACK_360", "REMOVE_PROVIDER", providerId,
            auditInfo, null, reason != null ? reason : "Provider removed"
        );
        
        log.info("🗑️ Provider {} removed: {}", providerId, reason);
    }
    
    // ==================== CONVERT TO DTO ====================
    
    private Feedback360ProviderDTO convertToDTO(Feedback360ProviderEntity entity) {
        return Feedback360ProviderDTO.builder()
            .id(entity.getId())
            .cycleId(entity.getCycle() != null ? entity.getCycle().getId() : null)
            .revieweeId(entity.getReviewee() != null ? entity.getReviewee().getId() : null)
            .revieweeName(entity.getReviewee() != null ? entity.getReviewee().getStaffName() : null)
            .revieweeStaffNo(entity.getReviewee() != null ? entity.getReviewee().getStaffNo() : null)
            .revieweeDepartment(entity.getReviewee() != null && entity.getReviewee().getDepartment() != null ? 
                entity.getReviewee().getDepartment().getName() : null)
            .providerId(entity.getProvider() != null ? entity.getProvider().getId() : null)
            .providerName(entity.getProvider() != null ? entity.getProvider().getStaffName() : null)
            .providerRole(entity.getProviderRole())
            .providerStaffNo(entity.getProvider() != null ? entity.getProvider().getStaffNo() : null)
            .providerDepartment(entity.getProvider() != null && entity.getProvider().getDepartment() != null ?
            entity.getProvider().getDepartment().getName() : null)
            .isAnonymous(entity.getIsAnonymous())
            .status(entity.getStatus())
            .invitationSentAt(entity.getInvitationSentAt())
            .submittedAt(entity.getSubmittedAt())
            .revieweeLevel(entity.getRevieweeLevel())
            .providerLevel(entity.getProviderLevel())
            .build();
    }
    
    // ==================== HELPER METHODS ====================
    
    private List<UserEntity> getAllSubordinates(UserEntity reviewee) {
//        List<ReportingLineEntity> subordinates = reportingLineRepository
//            .findActiveByManagerId(reviewee.getId());
//        return subordinates.stream()
//            .map(ReportingLineEntity::getSubordinate)
//            .collect(Collectors.toList());
    	 List<ReportingLineEntity> subordinates = reportingLineRepository
    		        .findPrimarySubordinatesByManagerId(reviewee.getId());
    		    return subordinates.stream()
    		        .map(ReportingLineEntity::getSubordinate)
    		        .collect(Collectors.toList());
    }

    private UserEntity getManager(UserEntity reviewee) {
        // ✅ Only get PRIMARY/DIRECT manager
        Optional<ReportingLineEntity> reportingLine = reportingLineRepository
            .findPrimaryManagerBySubordinateId(reviewee.getId());
        return reportingLine.map(ReportingLineEntity::getManager).orElse(null);
    }
    
    private int getEmployeeLevel(UserEntity user) {
        if (user.getPosition() != null && user.getPosition().getLevelNumber() != null) {
            return user.getPosition().getLevelNumber();
        }
        return 0;
    }

    private Feedback360ProviderEntity createProviderEntity(Feedback360CycleEntity cycle,
                                                           UserEntity reviewee,
                                                           UserEntity provider,
                                                           String role,
                                                           boolean isAnonymous) {
        Feedback360ProviderEntity entity = new Feedback360ProviderEntity();
        entity.setCycle(cycle);
        entity.setReviewee(reviewee);
        entity.setProvider(provider);
        entity.setProviderRole(role);
        entity.setIsAnonymous(isAnonymous);
        entity.setStatus("GENERATED");
        entity.setCreatedAt(LocalDateTime.now());
        entity.setRevieweeLevel(getEmployeeLevel(reviewee));
        entity.setProviderLevel(getEmployeeLevel(provider));
        return entity;
    }
}