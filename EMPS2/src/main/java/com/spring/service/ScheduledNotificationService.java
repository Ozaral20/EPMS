
package com.spring.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.*;
import java.util.concurrent.*;
import java.util.stream.Collectors;

import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring.model.Feedback360CycleEntity;
import com.spring.model.Feedback360ProviderEntity;
import com.spring.model.ScheduledNotificationEntity;
import com.spring.model.UserEntity;
import com.spring.repository.Feedback360CycleRepository;
import com.spring.repository.Feedback360ProviderRepository;
import com.spring.repository.ScheduledNotificationRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class ScheduledNotificationService {

    private final ScheduledNotificationRepository scheduledRepo;
    private final Feedback360ProviderRepository providerRepository;
    private final Feedback360CycleRepository cycleRepository;
    private final NotificationService notificationService;
    private final EmailService emailService;
    private final ObjectMapper objectMapper;
    
    // Thread pool for parallel notification processing
    private final ExecutorService notificationExecutor = Executors.newFixedThreadPool(10);

    // ==================== SCHEDULE SINGLE NOTIFICATION ====================
    
    @Transactional
    public ScheduledNotificationEntity scheduleNotification(
            UserEntity user,
            String title,
            String content,
            String type,
            Map<String, Object> metadata,
            LocalDateTime scheduledAt,
            boolean isCritical,
            String deliveryMethod,
            UserEntity createdBy,
            String referenceType,
            Long referenceId) {
        
        String metadataJson = null;
        try {
            if (metadata == null) {
                metadata = new HashMap<>();
            }
            metadata.put("deliveryMethod", deliveryMethod);
            metadataJson = objectMapper.writeValueAsString(metadata);
        } catch (Exception e) {
            log.error("Failed to serialize metadata", e);
        }
        
        ScheduledNotificationEntity scheduled = ScheduledNotificationEntity.builder()
            .user(user)
            .title(title)
            .content(content)
            .type(type)
            .isCritical(isCritical)
            .metadata(metadataJson)
            .scheduledAt(scheduledAt)
            .status("PENDING")
            .deliveryMethod(deliveryMethod != null ? deliveryMethod : "BOTH")
            .referenceType(referenceType)
            .referenceId(referenceId)
            .createdBy(createdBy)
            .build();
        
        ScheduledNotificationEntity saved = scheduledRepo.save(scheduled);
        log.info("📅 Scheduled notification #{} for {} at {} via {}", 
            saved.getId(), user.getEmail(), scheduledAt, deliveryMethod);
        return saved;
    }
    
    // ==================== SCHEDULE BULK NOTIFICATIONS ====================
    
    @Transactional
    public void scheduleBulkNotifications(
            List<UserEntity> users,
            String title,
            String content,
            String type,
            Map<String, Object> metadata,
            LocalDateTime scheduledAt,
            boolean isCritical,
            String deliveryMethod,
            UserEntity createdBy,
            String referenceType,
            Long referenceId) {
        
        for (UserEntity user : users) {
            scheduleNotification(user, title, content, type, metadata, 
                scheduledAt, isCritical, deliveryMethod, createdBy, referenceType, referenceId);
        }
        log.info("📅 Scheduled {} {} notifications for {} users at {}", 
            users.size(), type, deliveryMethod, scheduledAt);
    }

    // ==================== GENERIC SCHEDULE HELPERS ====================

    @Transactional
    public ScheduledNotificationEntity schedule(
            UserEntity user,
            String title,
            String content,
            String type,
            Map<String, Object> metadata,
            LocalDateTime scheduledAt,
            boolean isCritical,
            String deliveryMethod,
            UserEntity createdBy,
            String referenceType,
            Long referenceId) {
        return scheduleNotification(user, title, content, type, metadata,
            scheduledAt, isCritical, deliveryMethod, createdBy, referenceType, referenceId);
    }

    @Transactional
    public void scheduleBulk(
            List<UserEntity> users,
            String title,
            String content,
            String type,
            Map<String, Object> metadata,
            LocalDateTime scheduledAt,
            boolean isCritical,
            String deliveryMethod,
            UserEntity createdBy,
            String referenceType,
            Long referenceId) {
        scheduleBulkNotifications(users, title, content, type, metadata,
            scheduledAt, isCritical, deliveryMethod, createdBy, referenceType, referenceId);
    }

    // ==================== RESCHEDULE ====================

    @Transactional
    public ScheduledNotificationEntity reschedule(Long id, LocalDateTime newTime) {
        ScheduledNotificationEntity scheduled = scheduledRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Scheduled notification not found: " + id));
        scheduled.setScheduledAt(newTime);
        scheduled.setStatus("PENDING");
        ScheduledNotificationEntity saved = scheduledRepo.save(scheduled);
        log.info("🔄 Rescheduled notification #{} to {}", id, newTime);
        return saved;
    }
    
    // ==================== CANCEL ====================
    
    @Transactional
    public void cancelScheduled(Long id) {
        ScheduledNotificationEntity scheduled = scheduledRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Scheduled notification not found: " + id));
        scheduled.setStatus("CANCELLED");
        scheduledRepo.save(scheduled);
        log.info("🚫 Cancelled scheduled notification #{}", id);
    }

    @Transactional
    public void cancelCycleReminders(Long cycleId) {
        cancelByReference("FEEDBACK_360_CYCLE", cycleId);
        log.info("🚫 Cancelled all pending reminders for cycle: {}", cycleId);
    }

    @Transactional
    public void cancelByReference(String referenceType, Long referenceId) {
        int updated = scheduledRepo.cancelByReference(referenceType, referenceId);
        log.info("🚫 Cancelled {} pending scheduled notifications for {}:{}", updated, referenceType, referenceId);
    }

    @Transactional
    public void cancelAllForReference(String referenceType, Long referenceId) {
        cancelByReference(referenceType, referenceId);
    }

    // ==================== QUERY METHODS ====================

    @Transactional(readOnly = true)
    public List<ScheduledNotificationEntity> getPendingForUser(Long userId) {
        return scheduledRepo.findByUserIdAndStatus(userId, "PENDING");
    }

    @Transactional(readOnly = true)
    public List<ScheduledNotificationEntity> getAllScheduled() {
        return scheduledRepo.findAll();
    }

    @Transactional(readOnly = true)
    public List<ScheduledNotificationEntity> getByType(String type) {
        return scheduledRepo.findByType(type);
    }

    @Transactional(readOnly = true)
    public List<ScheduledNotificationEntity> getAllPendingOrderByDate() {
        return scheduledRepo.findAllPendingOrderByDate();
    }
    
    // ==================== MAIN PROCESSOR (OPTIMIZED) ====================

    /**
     * 🔥 OPTIMIZED: Process due notifications with parallel execution
     * - Step 1: Quick DB transaction to fetch & mark PROCESSING
     * - Step 2: Parallel processing of all notifications
     * - Step 3: Quick DB updates for SENT/FAILED status
     */
    @Scheduled(fixedRate = 60000)
    public void processDueNotifications() {
        LocalDateTime now = LocalDateTime.now();
        
        // Step 1: Fast DB operation - fetch and mark as PROCESSING
        List<ScheduledNotificationEntity> dueNotifications = fetchAndMarkProcessing(now);
        
        if (dueNotifications.isEmpty()) {
            return;
        }
        
        log.info("📬 Processing {} due scheduled notifications at {} using parallel execution", 
            dueNotifications.size(), now);
        
        // Step 2: Process ALL notifications IN PARALLEL
        processNotificationsInParallel(dueNotifications);
    }

    /**
     * Step 1: Quick DB transaction - fetch & mark as PROCESSING
     * This releases DB locks immediately
     */
    @Transactional
    private List<ScheduledNotificationEntity> fetchAndMarkProcessing(LocalDateTime now) {
        List<ScheduledNotificationEntity> dueNotifications = 
            scheduledRepo.findPendingAndDue(now);
        
        if (dueNotifications.isEmpty()) {
            return dueNotifications;
        }
        
        // Mark all as PROCESSING immediately to prevent re-processing
        for (ScheduledNotificationEntity notification : dueNotifications) {
            if ("PENDING".equals(notification.getStatus())) {
                notification.setStatus("PROCESSING");
                scheduledRepo.save(notification);
            }
        }
        
        return dueNotifications; // Transaction commits here - QUICK!
    }

    /**
     * Step 2: Process ALL notifications IN PARALLEL using thread pool
     * No DB transactions here - all IO operations
     */
    private void processNotificationsInParallel(List<ScheduledNotificationEntity> notifications) {
        // Create a CountDownLatch to track completion
        CountDownLatch latch = new CountDownLatch(notifications.size());
        Map<Long, NotificationResult> results = new ConcurrentHashMap<>();
        
        for (ScheduledNotificationEntity notification : notifications) {
            notificationExecutor.submit(() -> {
                try {
                    NotificationResult result = processSingleNotificationAsync(notification);
                    results.put(notification.getId(), result);
                } catch (Exception e) {
                    log.error("❌ Failed to process notification #{}: {}", 
                        notification.getId(), e.getMessage(), e);
                    results.put(notification.getId(), 
                        new NotificationResult(false, false, e.getMessage()));
                } finally {
                    latch.countDown();
                }
            });
        }
        
        // Wait for all notifications to complete (with timeout)
        try {
            boolean completed = latch.await(30, TimeUnit.SECONDS);
            if (!completed) {
                log.warn("⚠️ Timeout waiting for notification processing - some may not have completed");
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("❌ Interrupted while waiting for notification processing");
        }
        
        // Step 3: Update DB with results (quick transaction)
        updateNotificationStatuses(results);
        
        log.info("✅ Parallel processing complete: {} notifications processed", results.size());
    }

    /**
     * Process single notification ASYNCHRONOUSLY
     * System notification + Email sent SIMULTANEOUSLY
     * NO database operations here!
     */
    private NotificationResult processSingleNotificationAsync(ScheduledNotificationEntity scheduled) {
        String deliveryMethod = scheduled.getDeliveryMethod() != null ? 
            scheduled.getDeliveryMethod() : "BOTH";
        
        UserEntity user = scheduled.getUser();
        if (user == null) {
            log.warn("No user found for notification #{}", scheduled.getId());
            return new NotificationResult(false, false, "No user");
        }
        
        // Parse metadata
        Map<String, Object> metadata = parseMetadata(scheduled.getMetadata());
        
        log.info("📨 Processing notification #{} - Type: {}, User: {}", 
            scheduled.getId(), scheduled.getType(), user.getEmail());
        
        // Send System Notification AND Email IN PARALLEL using CompletableFuture
        CompletableFuture<Boolean> systemFuture = CompletableFuture.supplyAsync(() -> {
            if ("SYSTEM".equals(deliveryMethod) || "BOTH".equals(deliveryMethod)) {
                try {
                    notificationService.createNotification(
                        user,
                        scheduled.getTitle(),
                        scheduled.getContent(),
                        scheduled.getType(),
                        metadata,
                        scheduled.getIsCritical()
                    );
                    log.info("📨 System notification sent to {}", user.getEmail());
                    return true;
                } catch (Exception e) {
                    log.error("❌ Failed system notification for #{}: {}", 
                        scheduled.getId(), e.getMessage());
                    return false;
                }
            }
            return false;
        });
        
        CompletableFuture<Boolean> emailFuture = CompletableFuture.supplyAsync(() -> {
            if ("EMAIL".equals(deliveryMethod) || "BOTH".equals(deliveryMethod)) {
                try {
                    emailService.sendScheduledNotificationEmail(
                        user,
                        scheduled.getTitle(),
                        scheduled.getContent(),
                        metadata
                    );
                    log.info("📧 Email sent to {}", user.getEmail());
                    return true;
                } catch (Exception e) {
                    log.error("❌ Failed email for #{}: {}", 
                        scheduled.getId(), e.getMessage());
                    return false;
                }
            }
            return false;
        });
        
        // Wait for both to complete
        try {
            CompletableFuture.allOf(systemFuture, emailFuture).get(20, TimeUnit.SECONDS);
            boolean systemSent = systemFuture.get();
            boolean emailSent = emailFuture.get();
            
            return new NotificationResult(systemSent, emailSent, null);
            
        } catch (Exception e) {
            log.error("❌ Timeout/Error processing notification #{}: {}", 
                scheduled.getId(), e.getMessage());
            return new NotificationResult(false, false, e.getMessage());
        }
    }

    /**
     * Step 3: Quick DB transaction to update notification statuses
     */
    @Transactional
    private void updateNotificationStatuses(Map<Long, NotificationResult> results) {
        LocalDateTime now = LocalDateTime.now();
        Set<Long> updatedCycles = new HashSet<>();
        
        for (Map.Entry<Long, NotificationResult> entry : results.entrySet()) {
            Long notificationId = entry.getKey();
            NotificationResult result = entry.getValue();
            
            ScheduledNotificationEntity notification = scheduledRepo.findById(notificationId)
                .orElse(null);
            
            if (notification == null) {
                log.warn("Notification #{} not found for status update", notificationId);
                continue;
            }
            
            if (result.isSuccess()) {
                notification.setStatus("SENT");
                notification.setSentAt(now);
                scheduledRepo.save(notification);
                log.info("✅ Notification #{} marked as SENT", notificationId);
                
                // Update cycle's reminder_sent if needed
                if ("FEEDBACK_360_DEADLINE".equals(notification.getType()) && 
                    notification.getReferenceId() != null) {
                    
                    if (!updatedCycles.contains(notification.getReferenceId())) {
                        try {
                            Feedback360CycleEntity cycle = cycleRepository
                                .findById(notification.getReferenceId()).orElse(null);
                            if (cycle != null && !Boolean.TRUE.equals(cycle.getReminderSent())) {
                                cycle.setReminderSent(true);
                                cycleRepository.save(cycle);
                                updatedCycles.add(notification.getReferenceId());
                                log.info("📅 Updated cycle '{}' reminder_sent to true", cycle.getName());
                            }
                        } catch (Exception e) {
                            log.error("Failed to update cycle reminder_sent for cycleId: {}", 
                                notification.getReferenceId(), e);
                        }
                    }
                }
            } else {
                notification.setStatus("FAILED");
                scheduledRepo.save(notification);
                log.error("❌ Notification #{} marked as FAILED: {}", notificationId, result.getError());
            }
        }
        
        if (!updatedCycles.isEmpty()) {
            log.info("📅 Updated {} cycles with reminder_sent flag", updatedCycles.size());
        }
    }

    /**
     * Parse metadata from JSON string
     */
    private Map<String, Object> parseMetadata(String metadataJson) {
        if (metadataJson == null) {
            return new HashMap<>();
        }
        try {
            return objectMapper.readValue(metadataJson, Map.class);
        } catch (Exception e) {
            log.warn("Failed to parse metadata: {}", e.getMessage());
            return new HashMap<>();
        }
    }

    // ==================== FORCE PROCESS (OPTIMIZED) ====================
    
    @Transactional
    public int forceProcessPendingNotifications() {
        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Yangon"));
        
        // Quick DB transaction to get pending notifications
        List<ScheduledNotificationEntity> pendingNotifications = 
            scheduledRepo.findByStatus("PENDING");
        
        List<ScheduledNotificationEntity> dueNow = pendingNotifications.stream()
            .filter(n -> !n.getScheduledAt().isAfter(now))
            .collect(Collectors.toList());
        
        if (dueNow.isEmpty()) {
            return 0;
        }
        
        // Mark all as PROCESSING
        for (ScheduledNotificationEntity notification : dueNow) {
            notification.setStatus("PROCESSING");
            scheduledRepo.save(notification);
        }
        
        log.info("🔥 Force processing {} notifications in parallel", dueNow.size());
        
        // Process in parallel
        processNotificationsInParallel(dueNow);
        
        return dueNow.size();
    }

    // ==================== 360 FEEDBACK REMINDER HELPERS ====================
    
    @Transactional
    public void scheduleFeedbackDeadlineReminders(
            Feedback360CycleEntity cycle,
            List<Feedback360ProviderEntity> unsubmittedProviders,
            LocalDateTime reminderDate,
            String deliveryMethod,
            UserEntity createdBy) {
        
        for (Feedback360ProviderEntity provider : unsubmittedProviders) {
            Map<String, Object> metadata = new HashMap<>();
            metadata.put("cycleId", cycle.getId());
            metadata.put("providerId", provider.getId());
            metadata.put("cycleName", cycle.getName());
            metadata.put("revieweeName", provider.getReviewee().getStaffName());
            metadata.put("type", "DEADLINE_REMINDER");
            
            String title = "⏰ 360° Feedback Deadline Reminder";
            String content = String.format(
                "The feedback cycle '%s' ends on %s. Please submit your feedback for %s before the deadline.",
                cycle.getName(),
                cycle.getEndDate().toString(),
                provider.getReviewee().getStaffName()
            );
            
            scheduleNotification(
                provider.getProvider(),
                title,
                content,
                "FEEDBACK_360_DEADLINE",
                metadata,
                reminderDate,
                true,
                deliveryMethod,
                createdBy,
                "FEEDBACK_360_CYCLE",
                cycle.getId()
            );
        }
        
        log.info("📅 Scheduled {} deadline reminders for cycle '{}' at {} via {}", 
            unsubmittedProviders.size(), cycle.getName(), reminderDate, deliveryMethod);
    }
    
    public boolean hasPendingReminders(Long cycleId) {
        return scheduledRepo.existsByReferenceIdAndReferenceTypeAndStatus(
            cycleId, "FEEDBACK_360_CYCLE", "PENDING"
        );
    }
    
    // ==================== TEMPLATE METHODS ====================

    @Transactional(readOnly = true)
    public List<ScheduledNotificationEntity> getAllTemplates() {
        return scheduledRepo.findAllTemplates();
    }

    @Transactional(readOnly = true)
    public ScheduledNotificationEntity getTemplate(String templateKey) {
        return scheduledRepo.findByTemplateKeyAndIsTemplateTrue(templateKey).orElse(null);
    }

//    @Transactional
//    public ScheduledNotificationEntity saveTemplate(ScheduledNotificationEntity template) {
//        log.info("💾 Saving template with key: {}", template.getTemplateKey());
//        
//        ScheduledNotificationEntity existing = scheduledRepo
//            .findByTemplateKeyAndIsTemplateTrue(template.getTemplateKey()).orElse(null);
//        
//        if (existing != null) {
//            existing.setTitle(template.getTitle());
//            existing.setContent(template.getContent());
//            existing.setType(template.getType());
//            existing.setDeliveryMethod(template.getDeliveryMethod());
//            existing.setDaysBefore(template.getDaysBefore());
//            existing.setTriggerTime(template.getTriggerTime());
//            existing.setReferenceType(template.getReferenceType());
//            
//            if (template.getScheduledAt() != null) {
//                existing.setScheduledAt(template.getScheduledAt());
//                log.info("📅 Setting exact scheduledAt: {}", template.getScheduledAt());
//            } else {
//                existing.setScheduledAt(null);
//                log.info("📅 Setting scheduledAt to null (relative mode)");
//            }
//            
//            existing.setStatus("ACTIVE");
//            
//            ScheduledNotificationEntity saved = scheduledRepo.save(existing);
//            log.info("✅ Template updated with ID: {}", saved.getId());
//            return saved;
//        }
//        
//        template.setIsTemplate(true);
//        template.setStatus("ACTIVE");
//        
//        if (template.getScheduledAt() == null) {
//            template.setScheduledAt(LocalDateTime.now().plusYears(100));
//            log.info("📅 Set dummy date for relative template");
//        }
//        
//        template.setIsCritical(false);
//        
//        ScheduledNotificationEntity saved = scheduledRepo.save(template);
//        log.info("✅ New template created with ID: {}", saved.getId());
//        return saved;
//    }
    @Transactional
    public ScheduledNotificationEntity saveTemplate(ScheduledNotificationEntity template) {
        log.info("💾 Saving template with key: {}", template.getTemplateKey());
        log.info("📅 ScheduledAt from request: {}", template.getScheduledAt());
        
        ScheduledNotificationEntity existing = scheduledRepo
            .findByTemplateKeyAndIsTemplateTrue(template.getTemplateKey()).orElse(null);
        
        if (existing != null) {
            // Update existing template
            existing.setTitle(template.getTitle());
            existing.setContent(template.getContent());
            existing.setType(template.getType());
            existing.setDeliveryMethod(template.getDeliveryMethod());
            existing.setDaysBefore(template.getDaysBefore());
            existing.setTriggerTime(template.getTriggerTime());
            existing.setReferenceType(template.getReferenceType());
            
            // ✅ CRITICAL: Save the exact date if provided, otherwise keep as null
            if (template.getScheduledAt() != null) {
                existing.setScheduledAt(template.getScheduledAt());
                log.info("📅 Setting exact scheduledAt: {}", template.getScheduledAt());
            } else {
                existing.setScheduledAt(null);
                log.info("📅 Setting scheduledAt to null (relative mode)");
            }
            
            existing.setStatus("ACTIVE");
            
            ScheduledNotificationEntity saved = scheduledRepo.save(existing);
            log.info("✅ Template updated with ID: {}", saved.getId());
            return saved;
        }
        
        // Create new template
        template.setIsTemplate(true);
        template.setStatus("ACTIVE");
        
        // ✅ ONLY set dummy date if scheduledAt is null AND this is a relative template
        if (template.getScheduledAt() == null && template.getDaysBefore() != null) {
            // This is a relative template, set a far future date as placeholder
            template.setScheduledAt(LocalDateTime.now().plusYears(100));
            log.info("📅 Set dummy date for relative template (daysBefore mode)");
        } else if (template.getScheduledAt() != null) {
            // This is an exact date template, keep the exact date
            log.info("📅 Keeping exact scheduledAt: {}", template.getScheduledAt());
        }
        
        template.setIsCritical(false);
        
        ScheduledNotificationEntity saved = scheduledRepo.save(template);
        log.info("✅ New template created with ID: {}", saved.getId());
        return saved;
    }

    @Transactional
    public void deleteTemplate(String templateKey) {
        scheduledRepo.findByTemplateKeyAndIsTemplateTrue(templateKey)
            .ifPresent(scheduledRepo::delete);
    }

    @Transactional
    public void applyTemplateToAll(String templateKey, UserEntity createdBy) {
        ScheduledNotificationEntity template = getTemplate(templateKey);
        if (template == null) throw new RuntimeException("Template not found: " + templateKey);
        
        log.info("📋 Applying template: {} (daysBefore: {}, scheduledAt: {})", 
            templateKey, template.getDaysBefore(), template.getScheduledAt());
        
        switch (templateKey) {
            case "FEEDBACK_360":
                applyToAllActiveFeedbackCycles(template, createdBy);
                break;
            case "APPRAISAL":
                break;
            case "KPI":
                break;
        }
        log.info("📅 Applied template '{}' to all.", templateKey);
    }

    private void applyToAllActiveFeedbackCycles(ScheduledNotificationEntity template, UserEntity createdBy) {
        LocalDate today = LocalDate.now();
        
        List<Feedback360CycleEntity> draftCycles = cycleRepository.findByStatus("DRAFT");
        List<Feedback360CycleEntity> activeCycles = cycleRepository.findByStatus("ACTIVE");
        List<Feedback360CycleEntity> cycles = new ArrayList<>();
        cycles.addAll(draftCycles);
        cycles.addAll(activeCycles);
        
        int totalScheduled = 0;
        
        boolean isExactDateTemplate = template.getScheduledAt() != null && 
                                       template.getScheduledAt().getYear() < 2100;
        
        for (Feedback360CycleEntity cycle : cycles) {
            LocalDateTime reminderDateTime;
            
            if (isExactDateTemplate) {
                reminderDateTime = template.getScheduledAt();
                log.info("📅 Using exact date from template: {} for cycle: {}", 
                    reminderDateTime, cycle.getName());
            } else {
                String triggerTimeStr = template.getTriggerTime() != null ? 
                    template.getTriggerTime() : "09:00";
                LocalTime triggerTime = LocalTime.parse(triggerTimeStr);
                LocalDate reminderDate = cycle.getEndDate().minusDays(template.getDaysBefore());
                
                if (reminderDate.isBefore(today)) {
                    log.info("⏭️ Skipping cycle '{}' - reminder date {} is in the past", 
                        cycle.getName(), reminderDate);
                    continue;
                }
                
                reminderDateTime = reminderDate.atTime(triggerTime);
                log.info("📅 Calculated date: {} days before {} at {} for cycle: {}", 
                    template.getDaysBefore(), cycle.getEndDate(), triggerTime, cycle.getName());
            }
            
            cancelByReference("FEEDBACK_360_CYCLE", cycle.getId());
            
            List<Feedback360ProviderEntity> providers = providerRepository.findByCycleId(cycle.getId());
            
            Map<Long, List<Feedback360ProviderEntity>> groupedByProvider = providers.stream()
                .filter(p -> !"SUBMITTED".equals(p.getStatus()))
                .collect(Collectors.groupingBy(p -> p.getProvider().getId()));
            
            for (Map.Entry<Long, List<Feedback360ProviderEntity>> entry : groupedByProvider.entrySet()) {
                List<Feedback360ProviderEntity> providerList = entry.getValue();
                if (providerList.isEmpty()) continue;
                
                Feedback360ProviderEntity firstProvider = providerList.get(0);
                UserEntity providerUser = firstProvider.getProvider();
                
                StringBuilder contentBuilder = new StringBuilder();
                contentBuilder.append(template.getContent());
                contentBuilder.append("\n\nPending feedbacks:\n");
                
                for (int i = 0; i < providerList.size(); i++) {
                    Feedback360ProviderEntity p = providerList.get(i);
                    contentBuilder.append(String.format("%d. %s (%s)\n", 
                        i + 1, p.getReviewee().getStaffName(), p.getProviderRole()));
                }
                
                Map<String, Object> metadata = new HashMap<>();
                metadata.put("cycleId", cycle.getId());
                metadata.put("cycleName", cycle.getName());
                metadata.put("cycleEndDate", cycle.getEndDate().toString());
                metadata.put("providerCount", providerList.size());
                
                List<Long> providerIds = providerList.stream()
                    .map(Feedback360ProviderEntity::getId)
                    .collect(Collectors.toList());
                metadata.put("providerIds", providerIds);
                
                schedule(
                    providerUser,
                    template.getTitle(),
                    contentBuilder.toString(),
                    template.getType(),
                    metadata,
                    reminderDateTime,
                    true,
                    template.getDeliveryMethod(),
                    createdBy,
                    template.getReferenceType(),
                    cycle.getId()
                );
                totalScheduled++;
            }
        }
        
        log.info("📅 Total scheduled: {} notifications across {} cycles", totalScheduled, cycles.size());
    }

    // ==================== PERSONAL SCHEDULE METHODS ====================

    @Transactional
    public ScheduledNotificationEntity schedulePersonal(
            UserEntity user,
            String title,
            String content,
            String type,
            Map<String, Object> metadata,
            LocalDateTime scheduledAt,
            String deliveryMethod,
            String referenceType,
            Long referenceId) {
        
        ScheduledNotificationEntity scheduled = ScheduledNotificationEntity.builder()
            .user(user)
            .title(title)
            .content(content)
            .type(type)
            .metadata(metadata != null ? objectMapper.valueToTree(metadata).toString() : null)
            .scheduledAt(scheduledAt)
            .status("PENDING")
            .deliveryMethod(deliveryMethod != null ? deliveryMethod : "BOTH")
            .referenceType(referenceType)
            .referenceId(referenceId)
            .isPersonal(true)
            .isCritical(false)
            .build();
        
        ScheduledNotificationEntity saved = scheduledRepo.save(scheduled);
        log.info("📅 Personal notification #{} scheduled for {} at {}", saved.getId(), user.getEmail(), scheduledAt);
        return saved;
    }

    @Transactional(readOnly = true)
    public List<ScheduledNotificationEntity> getPersonalSchedules(Long userId) {
        return scheduledRepo.findByUserIdAndIsPersonalTrue(userId);
    }

    @Transactional(readOnly = true)
    public List<ScheduledNotificationEntity> getPersonalPending(Long userId) {
        return scheduledRepo.findPersonalPendingByUser(userId);
    }

    @Transactional
    public void cancelPersonalSchedule(Long id, Long userId) {
        ScheduledNotificationEntity scheduled = scheduledRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Schedule not found: " + id));
        if (!scheduled.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        scheduled.setStatus("CANCELLED");
        scheduledRepo.save(scheduled);
        log.info("🚫 Cancelled personal schedule #{}", id);
    }

    @Transactional
    public void cancelPersonalByReference(Long userId, String referenceType, Long referenceId) {
        scheduledRepo.cancelPersonalByReference(userId, referenceType, referenceId);
    }
    
    // ==================== INNER CLASS FOR RESULT ====================
    
    /**
     * Holds the result of a notification processing attempt
     */
    private static class NotificationResult {
        private final boolean systemSent;
        private final boolean emailSent;
        private final String error;
        
        public NotificationResult(boolean systemSent, boolean emailSent, String error) {
            this.systemSent = systemSent;
            this.emailSent = emailSent;
            this.error = error;
        }
        
        public boolean isSuccess() {
            return systemSent || emailSent;
        }
        
        public String getError() {
            return error;
        }
    }
}