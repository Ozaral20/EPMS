//
//package com.spring.service;
//
//import java.time.LocalDate;
//import java.time.LocalDateTime;
//import java.time.ZoneId;
//import java.util.List;
//import java.util.Map;
//import java.util.Optional;
//import java.util.concurrent.ConcurrentHashMap;
//import java.util.stream.Collectors;
//
//import org.modelmapper.ModelMapper;
//import org.springframework.data.domain.Page;
//import org.springframework.data.domain.Pageable;
//import org.springframework.scheduling.annotation.Scheduled;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import com.spring.dto.CreateFeedback360CycleDTO;
//import com.spring.dto.Feedback360CycleDTO;
//import com.spring.model.Feedback360CycleEntity;
//import com.spring.model.Feedback360FormEntity;
//import com.spring.model.Feedback360ProviderEntity;
//import com.spring.model.UserEntity;
//import com.spring.repository.Feedback360CycleRepository;
//import com.spring.repository.Feedback360FormRepository;
//import com.spring.repository.Feedback360ProviderRepository;
//import com.spring.repository.UserRepository;
//
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class Feedback360CycleService {
//
//    private final Feedback360CycleRepository cycleRepository;
//    private final Feedback360FormRepository formRepository;
//    private final Feedback360ProviderRepository providerRepository;
//    private final UserRepository userRepository;
//    private final Feedback360ProviderService providerService;
//    private final ScheduledNotificationService scheduledNotificationService;
//    private final AuditLogService auditLogService;
//    private final ModelMapper modelMapper;
//
//    private final Map<Long, Boolean> cancelledActivations = new ConcurrentHashMap<>();
//
//    // ==================== CREATE ====================
//    
//    @Transactional
//    public Feedback360CycleDTO createCycle(CreateFeedback360CycleDTO createDTO) {
//        UserEntity currentUser = getCurrentUser();
//        
//        if (cycleRepository.existsByName(createDTO.getName())) {
//            throw new RuntimeException("Cycle name already exists: " + createDTO.getName());
//        }
//        
//        if (createDTO.getStartDate().isAfter(createDTO.getEndDate())) {
//            throw new RuntimeException("Start date cannot be after end date");
//        }
//        
//        Feedback360FormEntity formTemplate = formRepository.findById(createDTO.getFormTemplateId())
//            .orElseThrow(() -> new RuntimeException("Form template not found"));
//        
//        Feedback360CycleEntity entity = modelMapper.map(createDTO, Feedback360CycleEntity.class);
//        entity.setStatus("DRAFT");
//        entity.setFormTemplate(formTemplate);
//        entity.setCreatedByAdmin(currentUser);
//        
//        // Defaults
//        if (entity.getParticipantLevelFrom() == null) entity.setParticipantLevelFrom(1);
//        if (entity.getParticipantLevelTo() == null) entity.setParticipantLevelTo(9);
//        if (entity.getNumberOfPeers() == null) entity.setNumberOfPeers(3);
//        if (entity.getNumberOfSubordinates() == null) entity.setNumberOfSubordinates(2);
//        if (entity.getPeerSameDepartmentOnly() == null) entity.setPeerSameDepartmentOnly(true);
//        if (entity.getRequireManager() == null) entity.setRequireManager(true);
//        if (entity.getRequireSelf() == null) entity.setRequireSelf(true);
//        if (entity.getMinPeersRequired() == null) entity.setMinPeersRequired(2);
//        if (entity.getMinSubordinatesRequired() == null) entity.setMinSubordinatesRequired(0);
//        
//        // ✅ Explicitly set reminder fields (ModelMapper may skip them)
//        entity.setReminderEnabled(createDTO.getReminderEnabled() != null ? createDTO.getReminderEnabled() : true);
//        entity.setReminderDate(createDTO.getReminderDate());
//        entity.setReminderDeliveryMethod(createDTO.getReminderDeliveryMethod() != null ? createDTO.getReminderDeliveryMethod() : "BOTH");
//        entity.setReminderSent(false);
//        
//        Feedback360CycleEntity saved = cycleRepository.save(entity);
//        
//        auditLogService.logWithDetails(
//            currentUser, "FEEDBACK_360_CYCLE", "CREATE",
//            saved.getId(), null, formatEntityForAudit(saved),
//            "Created 360 feedback cycle: " + saved.getName()
//        );
//        
//        return convertToDTO(saved);
//    }
//    
//    // ==================== READ ====================
//    
//    @Transactional(readOnly = true)
//    public Page<Feedback360CycleDTO> getAllCycles(Pageable pageable, String search, String status) {
//        Page<Feedback360CycleEntity> entityPage = cycleRepository.searchCycles(search, status, pageable);
//        return entityPage.map(this::convertToDTO);
//    }
//    
//    @Transactional(readOnly = true)
//    public Feedback360CycleDTO getCycleById(Long id) {
//        Feedback360CycleEntity entity = cycleRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Cycle not found with id: " + id));
//        return convertToDTO(entity);
//    }
//    
//    @Transactional(readOnly = true)
//    public List<Feedback360CycleDTO> getCyclesByStatus(String status) {
//        return cycleRepository.findByStatus(status).stream()
//            .map(this::convertToDTO)
//            .collect(Collectors.toList());
//    }
//    
//    @Transactional(readOnly = true)
//    public boolean hasActiveCycle() {
//        return cycleRepository.countActiveCycles() > 0;
//    }
//    
//    @Transactional(readOnly = true)
//    public Feedback360CycleDTO getActiveCycle() {
//        return cycleRepository.findActiveCycle()
//            .map(this::convertToDTO)
//            .orElse(null);
//    }
//    
//    // ==================== UPDATE ====================
//    
//    @Transactional
//    public Feedback360CycleDTO updateCycle(Long id, CreateFeedback360CycleDTO updateDTO) {
//        UserEntity currentUser = getCurrentUser();
//        
//        Feedback360CycleEntity entity = cycleRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Cycle not found with id: " + id));
//        
//        if (!"DRAFT".equals(entity.getStatus())) {
//            throw new RuntimeException("Only draft cycles can be edited. Current status: " + entity.getStatus());
//        }
//        
//        if (updateDTO.getName() != null && !entity.getName().equals(updateDTO.getName()) &&
//            cycleRepository.existsByNameAndIdNot(updateDTO.getName(), id)) {
//            throw new RuntimeException("Cycle name already exists: " + updateDTO.getName());
//        }
//        
//        if (updateDTO.getStartDate() != null && updateDTO.getEndDate() != null &&
//            updateDTO.getStartDate().isAfter(updateDTO.getEndDate())) {
//            throw new RuntimeException("Start date cannot be after end date");
//        }
//        
//        String oldConfig = formatProviderConfig(entity);
//        boolean hadProviders = providerRepository.existsByCycleId(id);
//        int oldProviderCount = hadProviders ? providerRepository.findByCycleId(id).size() : 0;
//        
//        if (updateDTO.getFormTemplateId() != null && !updateDTO.getFormTemplateId().equals(entity.getFormTemplate().getId())) {
//            Feedback360FormEntity formTemplate = formRepository.findById(updateDTO.getFormTemplateId())
//                .orElseThrow(() -> new RuntimeException("Form template not found"));
//            entity.setFormTemplate(formTemplate);
//        }
//        
//        modelMapper.map(updateDTO, entity);
//        
//        // ✅ Explicitly set reminder fields
//        if (updateDTO.getReminderEnabled() != null) {
//            entity.setReminderEnabled(updateDTO.getReminderEnabled());
//        }
//        if (updateDTO.getReminderDate() != null) {
//            entity.setReminderDate(updateDTO.getReminderDate());
//        }
//        if (updateDTO.getReminderDeliveryMethod() != null) {
//            entity.setReminderDeliveryMethod(updateDTO.getReminderDeliveryMethod());
//        }
//        
//        Feedback360CycleEntity saved = cycleRepository.save(entity);
//        
//        if ("DRAFT".equals(saved.getStatus())) {
//            log.info("🔄 Cycle is DRAFT, regenerating providers...");
//            providerService.generateProviders(id);
//            int newProviderCount = providerRepository.findByCycleId(id).size();
//            
//            // ✅ Schedule reminder
//            if (!Boolean.FALSE.equals(saved.getReminderEnabled())) {
//                scheduledNotificationService.cancelCycleReminders(id);
//                
//                LocalDate reminderDate;
//                if (saved.getReminderDate() != null) {
//                    reminderDate = saved.getReminderDate();
//                } else {
//                    reminderDate = saved.getEndDate().minusDays(1);
//                }
//                
//                if (!reminderDate.isBefore(LocalDate.now())) {
//                    // ✅ CHANGED: 9:00 AM → 2:15 PM (14:15)
//                    LocalDateTime reminderDateTime = reminderDate.atTime(15, 07);
//                    String deliveryMethod = saved.getReminderDeliveryMethod() != null ? 
//                        saved.getReminderDeliveryMethod() : "BOTH";
//                    
//                    List<Feedback360ProviderEntity> allProviders = providerRepository.findByCycleId(id);
//                    List<Feedback360ProviderEntity> unsubmitted = allProviders.stream()
//                        .filter(p -> !"SUBMITTED".equals(p.getStatus()))
//                        .collect(Collectors.toList());
//                    
//                    if (!unsubmitted.isEmpty()) {
//                        scheduledNotificationService.scheduleFeedbackDeadlineReminders(
//                            saved, unsubmitted, reminderDateTime, deliveryMethod, currentUser
//                        );
//                        log.info("📅 Scheduled {} reminders for '{}' at {} via {}", 
//                            unsubmitted.size(), saved.getName(), reminderDateTime, deliveryMethod);
//                    }
//                }
//            } else {
//                scheduledNotificationService.cancelCycleReminders(id);
//            }
//            
//            auditLogService.logWithDetails(
//                currentUser, "FEEDBACK_360_CYCLE", "UPDATE_WITH_REGENERATION",
//                saved.getId(), oldConfig, formatProviderConfig(saved),
//                String.format("Updated. Deleted %d old, generated %d new providers.", oldProviderCount, newProviderCount)
//            );
//        } else {
//            auditLogService.logWithDetails(
//                currentUser, "FEEDBACK_360_CYCLE", "UPDATE",
//                saved.getId(), formatEntityForAudit(entity), formatEntityForAudit(saved),
//                "Updated cycle: " + saved.getName()
//            );
//        }
//        
//        return convertToDTO(saved);
//    }
//    
//    // ==================== CANCEL ACTIVATION ====================
//    
//    public void cancelActivation(Long cycleId) {
//        cancelledActivations.put(cycleId, true);
//        log.info("🛑 Cancellation requested for cycle: {}", cycleId);
//    }
//    
//    private boolean isCancelled(Long cycleId) {
//        return Boolean.TRUE.equals(cancelledActivations.get(cycleId));
//    }
//    
//    private void clearCancelled(Long cycleId) {
//        cancelledActivations.remove(cycleId);
//    }
//    
//    // ==================== STATUS MANAGEMENT ====================
//    
//    @Transactional(rollbackFor = Exception.class)
//    public void activateCycle(Long id, boolean forceEarlyStart) {
//        UserEntity currentUser = getCurrentUser();
//        clearCancelled(id);
//        
//        if (cycleRepository.countActiveCycles() > 0) {
//            Feedback360CycleEntity activeCycle = cycleRepository.findActiveCycle().orElse(null);
//            throw new RuntimeException("Cannot activate cycle. Another cycle '" + 
//                (activeCycle != null ? activeCycle.getName() : "Unknown") + "' is already active.");
//        }
//        
//        Feedback360CycleEntity entity = cycleRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Cycle not found with id: " + id));
//        
//        if (!"DRAFT".equals(entity.getStatus())) {
//            throw new RuntimeException("Only draft cycles can be activated");
//        }
//        
//        LocalDate today = LocalDate.now();
//        boolean isEarlyActivation = false;
//        
//        if (entity.getStartDate().isAfter(today)) {
//            if (!forceEarlyStart) {
//                throw new RuntimeException(String.format(
//                    "Cycle start date is %s (in the future). Set forceEarlyStart=true to activate early.",
//                    entity.getStartDate().toString()));
//            }
//            entity.setStartDate(today);
//            isEarlyActivation = true;
//        }
//        
//        if (entity.getEndDate().isBefore(today)) {
//            throw new RuntimeException("Cannot activate a cycle whose end date has already passed.");
//        }
//        
//        // PHASE 1: Generate Providers
//        boolean hadProvidersBefore = providerRepository.existsByCycleId(id);
//        int providerCountBefore = hadProvidersBefore ? providerRepository.findByCycleId(id).size() : 0;
//        
//        if (isCancelled(id)) { clearCancelled(id); throw new RuntimeException("ACTIVATION_CANCELLED"); }
//        
//        if (!hadProvidersBefore) {
//            providerService.generateProviders(id);
//        }
//        
//        if (isCancelled(id)) {
//            clearCancelled(id);
//            providerRepository.deleteByCycleId(id);
//            throw new RuntimeException("ACTIVATION_CANCELLED: Providers deleted.");
//        }
//        
//        int providerCountAfter = providerRepository.findByCycleId(id).size();
//        
//        // PHASE 2: Send Invitations
//        if (isCancelled(id)) {
//            clearCancelled(id);
//            providerRepository.deleteByCycleId(id);
//            throw new RuntimeException("ACTIVATION_CANCELLED: Providers deleted.");
//        }
//        
//        try {
//            providerService.sendInvitations(id);
//        } catch (Exception e) {
//            entity.setStatus("DRAFT");
//            cycleRepository.save(entity);
//            clearCancelled(id);
//            throw new RuntimeException("INVITATIONS_FAILED: " + e.getMessage());
//        }
//        
//        // PHASE 3: Activate
//        entity.setStatus("ACTIVE");
//        cycleRepository.save(entity);
//        
//        // PHASE 4: Schedule Deadline Reminder
//        if (!Boolean.FALSE.equals(entity.getReminderEnabled())) {
//            LocalDate reminderDate = entity.getReminderDate() != null ? 
//                entity.getReminderDate() : entity.getEndDate().minusDays(1);
//            
//            if (!reminderDate.isBefore(LocalDate.now())) {
//                // ✅ CHANGED: 9:00 AM → 2:15 PM (14:15)
//                LocalDateTime reminderDateTime = reminderDate.atTime(15, 07);
//                String deliveryMethod = entity.getReminderDeliveryMethod() != null ? 
//                    entity.getReminderDeliveryMethod() : "BOTH";
//                
//                List<Feedback360ProviderEntity> allProviders = providerRepository.findByCycleId(id);
//                List<Feedback360ProviderEntity> unsubmitted = allProviders.stream()
//                    .filter(p -> !"SUBMITTED".equals(p.getStatus()))
//                    .collect(Collectors.toList());
//                
//                if (!unsubmitted.isEmpty()) {
//                    scheduledNotificationService.scheduleFeedbackDeadlineReminders(
//                        entity, unsubmitted, reminderDateTime, deliveryMethod, currentUser);
//                    log.info("📅 Scheduled {} reminders at {} via {}", 
//                        unsubmitted.size(), reminderDateTime, deliveryMethod);
//                }
//            }
//        }
//        
//        clearCancelled(id);
//        
//        auditLogService.logWithDetails(currentUser, "FEEDBACK_360_CYCLE", "ACTIVATE",
//            entity.getId(), null, formatEntityForAudit(entity),
//            String.format("Activated: %s (providers: %d)%s", 
//                entity.getName(), providerCountAfter, isEarlyActivation ? " [EARLY]" : ""));
//        
//        log.info("✅ Cycle activated: {} with {} providers", entity.getName(), providerCountAfter);
//    }
//    
//    @Transactional
//    public void activateCycle(Long id) { activateCycle(id, false); }
//    
//    @Transactional
//    public void sendInvitations(Long cycleId) { providerService.sendInvitations(cycleId); }
//    
//    @Transactional
//    public void completeCycle(Long id) {
//        UserEntity currentUser = getCurrentUser();
//        Feedback360CycleEntity entity = cycleRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Cycle not found with id: " + id));
//        if (!"ACTIVE".equals(entity.getStatus())) throw new RuntimeException("Only active cycles can be completed");
//        scheduledNotificationService.cancelCycleReminders(id);
//        entity.setStatus("COMPLETED");
//        cycleRepository.save(entity);
//        auditLogService.logWithDetails(currentUser, "FEEDBACK_360_CYCLE", "COMPLETE",
//            entity.getId(), null, formatEntityForAudit(entity), "Completed: " + entity.getName());
//    }
//    
//    @Transactional
//    public void archiveCycle(Long id) {
//        UserEntity currentUser = getCurrentUser();
//        Feedback360CycleEntity entity = cycleRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Cycle not found with id: " + id));
//        if ("ACTIVE".equals(entity.getStatus())) throw new RuntimeException("Cannot archive active cycle.");
//        entity.setStatus("ARCHIVED");
//        cycleRepository.save(entity);
//        auditLogService.logWithDetails(currentUser, "FEEDBACK_360_CYCLE", "ARCHIVE",
//            entity.getId(), null, formatEntityForAudit(entity), "Archived: " + entity.getName());
//    }
//    
//    @Transactional
//    public void deleteCycle(Long id, String reason) {
//        UserEntity currentUser = getCurrentUser();
//        Feedback360CycleEntity entity = cycleRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Cycle not found with id: " + id));
//        if (!"DRAFT".equals(entity.getStatus())) throw new RuntimeException("Only draft cycles can be deleted");
//        String auditInfo = formatEntityForAudit(entity);
//        cycleRepository.delete(entity);
//        auditLogService.logWithDetails(currentUser, "FEEDBACK_360_CYCLE", "DELETE",
//            id, auditInfo, null, reason != null ? reason : "Deleted: " + entity.getName());
//    }
//    
//    // ==================== SCHEDULED JOBS ====================
//    
//    @Scheduled(cron = "0 */5 * * * *")
//    @Transactional
//    public void autoActivateScheduledCycles() {
//        LocalDate today = LocalDate.now(ZoneId.of("Asia/Yangon"));
//        log.info("🔍 Running auto-activation check at: {}", LocalDateTime.now(ZoneId.of("Asia/Yangon")));
//        
//        List<Feedback360CycleEntity> expired = cycleRepository.findActiveCyclesPastEndDate(today);
//        for (Feedback360CycleEntity c : expired) {
//            log.info("⛔ Closing expired cycle: {} (end date: {})", c.getName(), c.getEndDate());
//            scheduledNotificationService.cancelCycleReminders(c.getId());
//            c.setStatus("COMPLETED");
//            cycleRepository.save(c);
//        }
//        
//        Optional<Feedback360CycleEntity> activeCycle = cycleRepository.findActiveCycle();
//        if (activeCycle.isPresent()) {
//            log.info("⚠️ Active cycle exists: {} - Will check again in 5 minutes", activeCycle.get().getName());
//            return;
//        }
//        
//        List<Feedback360CycleEntity> readyCycles = cycleRepository.findDraftCyclesReadyToActivate(today);
//        
//        if (readyCycles.isEmpty()) {
//            log.debug("📋 No draft cycles ready for activation");
//            return;
//        }
//        
//        log.info("🔄 Found {} draft cycle(s) ready for activation", readyCycles.size());
//        
//        Feedback360CycleEntity cycle = readyCycles.get(0);
//        
//        try {
//            log.info("🚀 Auto-activating cycle: {} (start date: {})", cycle.getName(), cycle.getStartDate());
//            
//            if (!providerRepository.existsByCycleId(cycle.getId())) {
//                log.info("📦 Generating providers for cycle: {}", cycle.getName());
//                providerService.generateProviders(cycle.getId());
//            }
//            
//            log.info("📧 Sending invitations for cycle: {}", cycle.getName());
//            providerService.sendInvitations(cycle.getId());
//            
//            cycle.setStatus("ACTIVE");
//            cycleRepository.save(cycle);
//            
//            // ✅ ADDED: Schedule reminders for auto-activated cycles
//            if (!Boolean.FALSE.equals(cycle.getReminderEnabled())) {
//                LocalDate reminderDate = cycle.getReminderDate() != null ? 
//                    cycle.getReminderDate() : cycle.getEndDate().minusDays(1);
//                
//                if (!reminderDate.isBefore(today)) {
//                    // ✅ CHANGED: 9:00 AM → 2:15 PM (14:15)
//                    LocalDateTime reminderDateTime = reminderDate.atTime(15, 07);
//                    String deliveryMethod = cycle.getReminderDeliveryMethod() != null ? 
//                        cycle.getReminderDeliveryMethod() : "BOTH";
//                    
//                    List<Feedback360ProviderEntity> allProviders = providerRepository.findByCycleId(cycle.getId());
//                    List<Feedback360ProviderEntity> unsubmitted = allProviders.stream()
//                        .filter(p -> !"SUBMITTED".equals(p.getStatus()))
//                        .collect(Collectors.toList());
//                    
//                    if (!unsubmitted.isEmpty()) {
//                        scheduledNotificationService.scheduleFeedbackDeadlineReminders(
//                            cycle, unsubmitted, reminderDateTime, deliveryMethod, null);
//                        log.info("📅 Scheduled {} reminders for '{}' at {}", 
//                            unsubmitted.size(), cycle.getName(), reminderDateTime);
//                    }
//                }
//            }
//            
//            auditLogService.logWithDetails(
//                null,
//                "FEEDBACK_360_CYCLE",
//                "AUTO_ACTIVATE",
//                cycle.getId(),
//                null,
//                formatEntityForAudit(cycle),
//                "Auto-activated: " + cycle.getName()
//            );
//            
//            log.info("✅ Successfully auto-activated cycle: {} (ID: {})", cycle.getName(), cycle.getId());
//            
//        } catch (Exception e) {
//            log.error("❌ Failed to auto-activate cycle {}: {}", cycle.getId(), e.getMessage(), e);
//        }
//    }
//
//    @Scheduled(cron = "0 */5 * * * *")
//    @Transactional
//    public void autoCompleteExpiredCycles() {
//        LocalDate today = LocalDate.now(ZoneId.of("Asia/Yangon"));
//        
//        List<Feedback360CycleEntity> expiredCycles = cycleRepository.findActiveCyclesPastEndDate(today);
//        
//        if (expiredCycles.isEmpty()) {
//            return;
//        }
//        
//        log.info("🔄 Found {} expired cycles to auto-complete", expiredCycles.size());
//        
//        for (Feedback360CycleEntity cycle : expiredCycles) {
//            try {
//                log.info("⏰ Auto-completing expired cycle: {}", cycle.getName());
//                
//                scheduledNotificationService.cancelCycleReminders(cycle.getId());
//                log.info("📅 Cancelled all reminders for cycle: {}", cycle.getName());
//                
//                LocalDateTime expiryDateTime = cycle.getEndDate().atTime(23, 59, 59);
//                providerRepository.expireOldInvitations(cycle.getId(), expiryDateTime);
//                
//                cycle.setStatus("COMPLETED");
//                cycleRepository.save(cycle);
//                
//                log.info("✅ Auto-completed cycle: {} (reminders cancelled)", cycle.getName());
//                
//            } catch (Exception e) {
//                log.error("❌ Failed to auto-complete cycle {}: {}", cycle.getId(), e.getMessage());
//            }
//        }
//    }
//
//    @Scheduled(cron = "0 0 * * * *")
//    @Transactional
//    public void autoCompleteExpiredCyclesHourly() {
//        LocalDate today = LocalDate.now();
//        
//        List<Feedback360CycleEntity> expiredCycles = cycleRepository.findActiveCyclesPastEndDate(today);
//        
//        if (expiredCycles.isEmpty()) {
//            return;
//        }
//        
//        log.info("🔄 Hourly check: Found {} expired cycles to auto-complete", expiredCycles.size());
//        
//        for (Feedback360CycleEntity cycle : expiredCycles) {
//            try {
//                if (!"COMPLETED".equals(cycle.getStatus()) && !"ARCHIVED".equals(cycle.getStatus())) {
//                    log.info("⏰ Hourly auto-completing cycle: {}", cycle.getName());
//                    
//                    scheduledNotificationService.cancelCycleReminders(cycle.getId());
//                    cycle.setStatus("COMPLETED");
//                    cycleRepository.save(cycle);
//                    
//                    auditLogService.logWithDetails(null, "FEEDBACK_360_CYCLE", "AUTO_COMPLETE_HOURLY",
//                        cycle.getId(), null, formatEntityForAudit(cycle),
//                        "Hourly auto-completed: " + cycle.getName());
//                    
//                    log.info("✅ Hourly auto-completed cycle: {}", cycle.getName());
//                }
//            } catch (Exception e) {
//                log.error("❌ Failed hourly auto-complete for cycle {}: {}", cycle.getId(), e.getMessage());
//            }
//        }
//    }
//    
//    @Scheduled(cron = "0 */30 * * * *")
//    @Transactional
//    public void autoCompleteIfAllSubmitted() {
//
//        List<Feedback360CycleEntity> activeCycles =
//                cycleRepository.findByStatus("ACTIVE");
//
//        if (activeCycles.isEmpty()) {
//            return;
//        }
//
//        for (Feedback360CycleEntity cycle : activeCycles) {
//
//            long pendingProviders =
//                    providerRepository.countPendingProviders(cycle.getId());
//
//            if (pendingProviders == 0) {
//
//                log.info("🎯 All responses submitted for cycle: {}", cycle.getName());
//
//                try {
//
//                    scheduledNotificationService.cancelCycleReminders(cycle.getId());
//
//                    cycle.setStatus("COMPLETED");
//                    cycleRepository.save(cycle);
//
//                    auditLogService.logWithDetails(
//                            null,
//                            "FEEDBACK_360_CYCLE",
//                            "AUTO_COMPLETE_ALL_SUBMITTED",
//                            cycle.getId(),
//                            null,
//                            formatEntityForAudit(cycle),
//                            "Auto completed because all feedback submitted"
//                    );
//
//                    log.info("✅ Cycle completed early: {}", cycle.getName());
//
//                } catch (Exception e) {
//                    log.error("❌ Failed to auto-complete cycle {}", cycle.getId(), e);
//                }
//            }
//        }
//    }
//    
//    // ==================== HELPER METHODS ====================
//    
//    private UserEntity getCurrentUser() {
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Current user not found"));
//    }
//    
//    private String formatEntityForAudit(Feedback360CycleEntity entity) {
//        return String.format("ID: %d | Name: %s | Status: %s | Period: %s to %s",
//            entity.getId(), entity.getName(), entity.getStatus(), entity.getStartDate(), entity.getEndDate());
//    }
//    
//    private String formatProviderConfig(Feedback360CycleEntity entity) {
//        return String.format("Levels:%d-%d|Peers:%d|Subs:%d|SameDept:%s",
//            entity.getParticipantLevelFrom(), entity.getParticipantLevelTo(),
//            entity.getNumberOfPeers(), entity.getNumberOfSubordinates(), entity.getPeerSameDepartmentOnly());
//    }
//    
//    private Feedback360CycleDTO convertToDTO(Feedback360CycleEntity entity) {
//        Feedback360CycleDTO dto = modelMapper.map(entity, Feedback360CycleDTO.class);
//        if (entity.getFormTemplate() != null) {
//            dto.setFormTemplateId(entity.getFormTemplate().getId());
//            dto.setFormTemplateName(entity.getFormTemplate().getName());
//        }
//        if (entity.getCreatedByAdmin() != null) {
//            dto.setCreatedByAdminId(entity.getCreatedByAdmin().getId());
//            dto.setCreatedByAdminName(entity.getCreatedByAdmin().getStaffName());
//        }
//        dto.setProviderCount(providerRepository.findByCycleId(entity.getId()).size());
//        return dto;
//    }
//}


package com.spring.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.dto.CreateFeedback360CycleDTO;
import com.spring.dto.Feedback360CycleDTO;
import com.spring.model.Feedback360CycleEntity;
import com.spring.model.Feedback360FormEntity;
import com.spring.model.Feedback360ProviderEntity;
import com.spring.model.ScheduledNotificationEntity;
import com.spring.model.UserEntity;
import com.spring.repository.Feedback360CycleRepository;
import com.spring.repository.Feedback360FormRepository;
import com.spring.repository.Feedback360ProviderRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class Feedback360CycleService {

    private final Feedback360CycleRepository cycleRepository;
    private final Feedback360FormRepository formRepository;
    private final Feedback360ProviderRepository providerRepository;
    private final UserRepository userRepository;
    private final Feedback360ProviderService providerService;
    private final ScheduledNotificationService scheduledNotificationService;
    private final AuditLogService auditLogService;
    private final ModelMapper modelMapper;

    private final Map<Long, Boolean> cancelledActivations = new ConcurrentHashMap<>();

    // ==================== CREATE ====================
    
    @Transactional
    public Feedback360CycleDTO createCycle(CreateFeedback360CycleDTO createDTO) {
        UserEntity currentUser = getCurrentUser();
        
        if (cycleRepository.existsByName(createDTO.getName())) {
            throw new RuntimeException("Cycle name already exists: " + createDTO.getName());
        }
        
        if (createDTO.getStartDate().isAfter(createDTO.getEndDate())) {
            throw new RuntimeException("Start date cannot be after end date");
        }
        
        Feedback360FormEntity formTemplate = formRepository.findById(createDTO.getFormTemplateId())
            .orElseThrow(() -> new RuntimeException("Form template not found"));
        
        Feedback360CycleEntity entity = modelMapper.map(createDTO, Feedback360CycleEntity.class);
        entity.setStatus("DRAFT");
        entity.setFormTemplate(formTemplate);
        entity.setCreatedByAdmin(currentUser);
        
        if (entity.getParticipantLevelFrom() == null) entity.setParticipantLevelFrom(1);
        if (entity.getParticipantLevelTo() == null) entity.setParticipantLevelTo(9);
        if (entity.getNumberOfPeers() == null) entity.setNumberOfPeers(3);
        if (entity.getNumberOfSubordinates() == null) entity.setNumberOfSubordinates(2);
        if (entity.getPeerSameDepartmentOnly() == null) entity.setPeerSameDepartmentOnly(true);
        if (entity.getRequireManager() == null) entity.setRequireManager(true);
        if (entity.getRequireSelf() == null) entity.setRequireSelf(true);
        if (entity.getMinPeersRequired() == null) entity.setMinPeersRequired(2);
        if (entity.getMinSubordinatesRequired() == null) entity.setMinSubordinatesRequired(0);
        
        entity.setReminderEnabled(createDTO.getReminderEnabled() != null ? createDTO.getReminderEnabled() : true);
        entity.setReminderDate(createDTO.getReminderDate());
        entity.setReminderDeliveryMethod(createDTO.getReminderDeliveryMethod() != null ? createDTO.getReminderDeliveryMethod() : "BOTH");
        entity.setReminderSent(false);
        entity.setReminderDaysBefore(createDTO.getReminderDaysBefore());  // NEW
        
        Feedback360CycleEntity saved = cycleRepository.save(entity);
        
        auditLogService.logWithDetails(
            currentUser, "FEEDBACK_360_CYCLE", "CREATE",
            saved.getId(), null, formatEntityForAudit(saved),
            "Created 360 feedback cycle: " + saved.getName()
        );
        
        return convertToDTO(saved);
    }
    
    // ==================== READ ====================
    
    @Transactional(readOnly = true)
    public Page<Feedback360CycleDTO> getAllCycles(Pageable pageable, String search, String status) {
        Page<Feedback360CycleEntity> entityPage = cycleRepository.searchCycles(search, status, pageable);
        return entityPage.map(this::convertToDTO);
    }
    
    @Transactional(readOnly = true)
    public Feedback360CycleDTO getCycleById(Long id) {
        Feedback360CycleEntity entity = cycleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cycle not found with id: " + id));
        return convertToDTO(entity);
    }
    
    @Transactional(readOnly = true)
    public Feedback360CycleEntity getCycleByIdEntity(Long id) {
        return cycleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cycle not found with id: " + id));
    }
    
    @Transactional(readOnly = true)
    public List<Feedback360CycleDTO> getCyclesByStatus(String status) {
        return cycleRepository.findByStatus(status).stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public boolean hasActiveCycle() {
        return cycleRepository.countActiveCycles() > 0;
    }
    
    @Transactional(readOnly = true)
    public Feedback360CycleDTO getActiveCycle() {
        return cycleRepository.findActiveCycle()
            .map(this::convertToDTO)
            .orElse(null);
    }
    
    // ==================== UPDATE ====================
    
    @Transactional
    public Feedback360CycleDTO updateCycle(Long id, CreateFeedback360CycleDTO updateDTO) {
        UserEntity currentUser = getCurrentUser();
        
        Feedback360CycleEntity entity = cycleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cycle not found with id: " + id));
        
        if (!"DRAFT".equals(entity.getStatus())) {
            throw new RuntimeException("Only draft cycles can be edited. Current status: " + entity.getStatus());
        }
        
        if (updateDTO.getName() != null && !entity.getName().equals(updateDTO.getName()) &&
            cycleRepository.existsByNameAndIdNot(updateDTO.getName(), id)) {
            throw new RuntimeException("Cycle name already exists: " + updateDTO.getName());
        }
        
        if (updateDTO.getStartDate() != null && updateDTO.getEndDate() != null &&
            updateDTO.getStartDate().isAfter(updateDTO.getEndDate())) {
            throw new RuntimeException("Start date cannot be after end date");
        }
        
        String oldConfig = formatProviderConfig(entity);
        boolean hadProviders = providerRepository.existsByCycleId(id);
        int oldProviderCount = hadProviders ? providerRepository.findByCycleId(id).size() : 0;
        
        if (updateDTO.getFormTemplateId() != null && !updateDTO.getFormTemplateId().equals(entity.getFormTemplate().getId())) {
            Feedback360FormEntity formTemplate = formRepository.findById(updateDTO.getFormTemplateId())
                .orElseThrow(() -> new RuntimeException("Form template not found"));
            entity.setFormTemplate(formTemplate);
        }
        
        modelMapper.map(updateDTO, entity);
        
        if (updateDTO.getReminderEnabled() != null) {
            entity.setReminderEnabled(updateDTO.getReminderEnabled());
        }
        if (updateDTO.getReminderDate() != null) {
            entity.setReminderDate(updateDTO.getReminderDate());
        }
        if (updateDTO.getReminderDeliveryMethod() != null) {
            entity.setReminderDeliveryMethod(updateDTO.getReminderDeliveryMethod());
        }
        if (updateDTO.getReminderDaysBefore() != null) {
            entity.setReminderDaysBefore(updateDTO.getReminderDaysBefore());
        }
        
        Feedback360CycleEntity saved = cycleRepository.save(entity);
        
        if ("DRAFT".equals(saved.getStatus())) {
            log.info("🔄 Cycle is DRAFT, regenerating providers...");
            providerService.generateProviders(id);
            int newProviderCount = providerRepository.findByCycleId(id).size();
            
            if (!Boolean.FALSE.equals(saved.getReminderEnabled())) {
                scheduledNotificationService.cancelCycleReminders(id);
                scheduleRemindersForCycle(saved, currentUser);
            } else {
                scheduledNotificationService.cancelCycleReminders(id);
            }
            
            auditLogService.logWithDetails(
                currentUser, "FEEDBACK_360_CYCLE", "UPDATE_WITH_REGENERATION",
                saved.getId(), oldConfig, formatProviderConfig(saved),
                String.format("Updated. Deleted %d old, generated %d new providers.", oldProviderCount, newProviderCount)
            );
        } else {
            auditLogService.logWithDetails(
                currentUser, "FEEDBACK_360_CYCLE", "UPDATE",
                saved.getId(), formatEntityForAudit(entity), formatEntityForAudit(saved),
                "Updated cycle: " + saved.getName()
            );
        }
        
        return convertToDTO(saved);
    }
    
    // ==================== REMINDER SCHEDULING HELPER ====================
    
//    private void scheduleRemindersForCycle(Feedback360CycleEntity cycle, UserEntity createdBy) {
//        ScheduledNotificationEntity globalTemplate = scheduledNotificationService.getTemplate("FEEDBACK_360");
//        
//        int daysBefore;
//        LocalTime sendTime;
//        
//        // Priority 1: Cycle-specific override
//        if (cycle.getReminderDaysBefore() != null) {
//            daysBefore = cycle.getReminderDaysBefore();
//            sendTime = LocalTime.parse("09:00");
//            log.info("📅 Using cycle override: {} day(s) before end date", daysBefore);
//        }
//        // Priority 2: Global template
//        else if (globalTemplate != null && globalTemplate.getDaysBefore() != null) {
//            daysBefore = globalTemplate.getDaysBefore();
//            String triggerTime = globalTemplate.getTriggerTime() != null ? globalTemplate.getTriggerTime() : "09:00";
//            sendTime = LocalTime.parse(triggerTime);
//            log.info("📅 Using global template: {} day(s) before end date at {}", daysBefore, sendTime);
//        }
//        // Priority 3: Fallback
//        else {
//            daysBefore = 1;
//            sendTime = LocalTime.parse("09:00");
//            log.info("📅 Using fallback: 1 day(s) before end date");
//        }
//        
//        LocalDate reminderDate = cycle.getEndDate().minusDays(daysBefore);
//        LocalDate today = LocalDate.now(ZoneId.of("Asia/Yangon"));
//        
//        // Case 1: daysBefore == 0 (latest day) - send ONLY ONE reminder on end date
//        if (daysBefore == 0) {
//            if (!cycle.getEndDate().isBefore(today)) {
//                LocalDateTime reminderDateTime = cycle.getEndDate().atTime(sendTime);
//                List<Feedback360ProviderEntity> unsubmitted = getUnsubmittedProviders(cycle.getId());
//                if (!unsubmitted.isEmpty()) {
//                    scheduledNotificationService.scheduleFeedbackDeadlineReminders(
//                        cycle, unsubmitted, reminderDateTime, cycle.getReminderDeliveryMethod(), createdBy);
//                    log.info("📅 Scheduled ONE reminder on end date (latest day) for cycle: {}", cycle.getName());
//                }
//            }
//        }
//        // Case 2: daysBefore > 0 - send TWO reminders (template date + end date)
//        else {
//            // Reminder 1: Based on template/override (e.g., 2 days before)
//            if (!reminderDate.isBefore(today)) {
//                LocalDateTime reminderDateTime1 = reminderDate.atTime(sendTime);
//                List<Feedback360ProviderEntity> unsubmitted1 = getUnsubmittedProviders(cycle.getId());
//                if (!unsubmitted1.isEmpty()) {
//                    scheduledNotificationService.scheduleFeedbackDeadlineReminders(
//                        cycle, unsubmitted1, reminderDateTime1, cycle.getReminderDeliveryMethod(), createdBy);
//                    log.info("📅 Scheduled reminder {} day(s) before end date for cycle: {}", daysBefore, cycle.getName());
//                }
//            }
//            
//            // Reminder 2: System auto reminder on end date (latest day)
//            if (!cycle.getEndDate().isBefore(today)) {
//                LocalDateTime reminderDateTime2 = cycle.getEndDate().atTime(sendTime);
//                List<Feedback360ProviderEntity> unsubmitted2 = getUnsubmittedProviders(cycle.getId());
//                if (!unsubmitted2.isEmpty()) {
//                    scheduledNotificationService.scheduleFeedbackDeadlineReminders(
//                        cycle, unsubmitted2, reminderDateTime2, cycle.getReminderDeliveryMethod(), createdBy);
//                    log.info("📅 Scheduled system auto reminder on end date for cycle: {}", cycle.getName());
//                }
//            }
//        }
//    }
    
    private void scheduleRemindersForCycle(Feedback360CycleEntity cycle, UserEntity createdBy) {
        log.info("=== SCHEDULING REMINDERS FOR CYCLE: {} ===", cycle.getName());
        log.info("=== SCHEDULING REMINDERS FOR CYCLE: {} ===", cycle.getName());
        log.info("🔍 Cycle ID: {}", cycle.getId());
        log.info("🔍 reminderEnabled: {}", cycle.getReminderEnabled());
        log.info("🔍 reminderDaysBefore: {}", cycle.getReminderDaysBefore());
        log.info("🔍 reminderDate: {}", cycle.getReminderDate());
        log.info("🔍 endDate: {}", cycle.getEndDate());
        if (!Boolean.TRUE.equals(cycle.getReminderEnabled())) {
            log.info("Reminders disabled for cycle: {}", cycle.getName());
            return;
        }
        
        ScheduledNotificationEntity globalTemplate = scheduledNotificationService.getTemplate("FEEDBACK_360");
        
        // Initialize with default values
        int daysBefore = 1;
        LocalTime sendTime = LocalTime.parse("09:00");
        boolean useSpecificDate = false;
        LocalDate reminderDate = null;
        
        // ✅ PRIORITY 1: Cycle reminderDaysBefore (from cycle table only)
        if (cycle.getReminderDaysBefore() != null) {
            daysBefore = cycle.getReminderDaysBefore();
            useSpecificDate = false;
            // Get time from global template or default (time only, not days)
            if (globalTemplate != null && globalTemplate.getTriggerTime() != null && !globalTemplate.getTriggerTime().isEmpty()) {
                sendTime = LocalTime.parse(globalTemplate.getTriggerTime());
            } else {
                sendTime = LocalTime.parse("09:00");
            }
            log.info("📅 [PRIORITY 1] Using cycle.reminderDaysBefore: {} day(s) before end date at {}", daysBefore, sendTime);
        }
        // ✅ PRIORITY 2: Cycle reminderDate (from cycle table only)
        else if (cycle.getReminderDate() != null) {
            useSpecificDate = true;
            reminderDate = cycle.getReminderDate();
            if (globalTemplate != null && globalTemplate.getTriggerTime() != null && !globalTemplate.getTriggerTime().isEmpty()) {
                sendTime = LocalTime.parse(globalTemplate.getTriggerTime());
            } else {
                sendTime = LocalTime.parse("17:03");
            }
            log.info("📅 [PRIORITY 2] Using cycle.reminderDate: {} at {}", reminderDate, sendTime);
        }
        // ✅ PRIORITY 3: Global template (only if cycle has no settings)
        else if (globalTemplate != null && globalTemplate.getDaysBefore() != null) {
            daysBefore = globalTemplate.getDaysBefore();
            useSpecificDate = false;
            if (globalTemplate.getTriggerTime() != null && !globalTemplate.getTriggerTime().isEmpty()) {
                sendTime = LocalTime.parse(globalTemplate.getTriggerTime());
            } else {
                sendTime = LocalTime.parse("09:00");
            }
            log.info("📅 [PRIORITY 3] Using global template: {} day(s) before end date at {}", daysBefore, sendTime);
        }
        // ✅ PRIORITY 4: System default fallback
        else {
            daysBefore = 1;
            useSpecificDate = false;
            sendTime = LocalTime.parse("09:00");
            log.info("📅 [PRIORITY 4] Using system default: 1 day(s) before end date at 9:00 AM");
        }
        
        // Get unsubmitted providers
        List<Feedback360ProviderEntity> unsubmitted = getUnsubmittedProviders(cycle.getId());
        if (unsubmitted.isEmpty()) {
            log.info("No unsubmitted providers for cycle: {}", cycle.getName());
            return;
        }
        
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Yangon"));
        
        // Schedule reminders
        if (useSpecificDate && reminderDate != null) {
            // Single reminder on specific date
            if (!reminderDate.isBefore(today)) {
                LocalDateTime reminderDateTime = reminderDate.atTime(sendTime);
                scheduledNotificationService.scheduleFeedbackDeadlineReminders(
                    cycle, unsubmitted, reminderDateTime, cycle.getReminderDeliveryMethod(), createdBy);
                log.info("📅 Scheduled single reminder on specific date: {} at {}", reminderDate, sendTime);
            } else {
                log.warn("⚠️ Specific reminder date {} is in the past, not scheduling", reminderDate);
            }
        } 
        else {
            // Days-based reminders
            if (daysBefore > 0) {
                // Reminder 1: X days before end date
                LocalDate reminderDate1 = cycle.getEndDate().minusDays(daysBefore);
                if (!reminderDate1.isBefore(today)) {
                    LocalDateTime reminderDateTime1 = reminderDate1.atTime(sendTime);
                    scheduledNotificationService.scheduleFeedbackDeadlineReminders(
                        cycle, unsubmitted, reminderDateTime1, cycle.getReminderDeliveryMethod(), createdBy);
                    log.info("📅 Scheduled reminder {} day(s) before end date: {}", daysBefore, reminderDate1);
                }
            }
            
            // Reminder 2: On end date
            LocalDate endDate = cycle.getEndDate();
            if (!endDate.isBefore(today)) {
                LocalDateTime reminderDateTime2 = endDate.atTime(sendTime);
                scheduledNotificationService.scheduleFeedbackDeadlineReminders(
                    cycle, unsubmitted, reminderDateTime2, cycle.getReminderDeliveryMethod(), createdBy);
                log.info("📅 Scheduled reminder on end date: {}", endDate);
            }
        }
        
        log.info("=== REMINDERS SCHEDULED FOR CYCLE: {} ===", cycle.getName());
    }
    
    
    
//    private List<Feedback360ProviderEntity> getUnsubmittedProviders(Long cycleId) {
//        List<Feedback360ProviderEntity> allProviders = providerRepository.findByCycleId(cycleId);
//        return allProviders.stream()
//            .filter(p -> !"SUBMITTED".equals(p.getStatus()))
//            .collect(Collectors.toList());
//    }
    private List<Feedback360ProviderEntity> getUnsubmittedProviders(Long cycleId) {
        List<Feedback360ProviderEntity> allProviders = providerRepository.findByCycleId(cycleId);
        log.info("🔍 Total providers for cycle {}: {}", cycleId, allProviders.size());
        
        List<Feedback360ProviderEntity> unsubmitted = allProviders.stream()
            .filter(p -> !"SUBMITTED".equals(p.getStatus()))
            .collect(Collectors.toList());
        
        log.info("🔍 Unsubmitted providers: {}", unsubmitted.size());
        
        // Log each provider status for debugging
        for (Feedback360ProviderEntity p : allProviders) {
            log.info("   Provider ID: {}, Status: {}, Role: {}", p.getId(), p.getStatus(), p.getProviderRole());
        }
        
        return unsubmitted;
    }
    
    // ==================== CANCEL ACTIVATION ====================
    
    public void cancelActivation(Long cycleId) {
        cancelledActivations.put(cycleId, true);
        log.info("🛑 Cancellation requested for cycle: {}", cycleId);
    }
    
    private boolean isCancelled(Long cycleId) {
        return Boolean.TRUE.equals(cancelledActivations.get(cycleId));
    }
    
    private void clearCancelled(Long cycleId) {
        cancelledActivations.remove(cycleId);
    }
    
    // ==================== STATUS MANAGEMENT ====================
    
    @Transactional(rollbackFor = Exception.class)
    public void activateCycle(Long id, boolean forceEarlyStart) {
        UserEntity currentUser = getCurrentUser();
        clearCancelled(id);
        
        if (cycleRepository.countActiveCycles() > 0) {
            Feedback360CycleEntity activeCycle = cycleRepository.findActiveCycle().orElse(null);
            throw new RuntimeException("Cannot activate cycle. Another cycle '" + 
                (activeCycle != null ? activeCycle.getName() : "Unknown") + "' is already active.");
        }
        
        Feedback360CycleEntity entity = cycleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cycle not found with id: " + id));
        
        if (!"DRAFT".equals(entity.getStatus())) {
            throw new RuntimeException("Only draft cycles can be activated");
        }
        
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Yangon"));
        boolean isEarlyActivation = false;
        
        if (entity.getStartDate().isAfter(today)) {
            if (!forceEarlyStart) {
                throw new RuntimeException(String.format(
                    "Cycle start date is %s (in the future). Set forceEarlyStart=true to activate early.",
                    entity.getStartDate().toString()));
            }
            entity.setStartDate(today);
            isEarlyActivation = true;
        }
        
        if (entity.getEndDate().isBefore(today)) {
            throw new RuntimeException("Cannot activate a cycle whose end date has already passed.");
        }
        
        // PHASE 1: Generate Providers
        boolean hadProvidersBefore = providerRepository.existsByCycleId(id);
        
        if (isCancelled(id)) { clearCancelled(id); throw new RuntimeException("ACTIVATION_CANCELLED"); }
        
        if (!hadProvidersBefore) {
            providerService.generateProviders(id);
        }
        
        if (isCancelled(id)) {
            clearCancelled(id);
            providerRepository.deleteByCycleId(id);
            throw new RuntimeException("ACTIVATION_CANCELLED: Providers deleted.");
        }
        
        int providerCountAfter = providerRepository.findByCycleId(id).size();
        
        // PHASE 2: Send Invitations
        if (isCancelled(id)) {
            clearCancelled(id);
            providerRepository.deleteByCycleId(id);
            throw new RuntimeException("ACTIVATION_CANCELLED: Providers deleted.");
        }
        
        try {
            providerService.sendInvitations(id);
        } catch (Exception e) {
            entity.setStatus("DRAFT");
            cycleRepository.save(entity);
            clearCancelled(id);
            throw new RuntimeException("INVITATIONS_FAILED: " + e.getMessage());
        }
        
        // PHASE 3: Activate
        entity.setStatus("ACTIVE");
        cycleRepository.save(entity);
        
        // PHASE 4: Schedule Reminders
        scheduleRemindersForCycle(entity, currentUser);
        
        clearCancelled(id);
        
        auditLogService.logWithDetails(currentUser, "FEEDBACK_360_CYCLE", "ACTIVATE",
            entity.getId(), null, formatEntityForAudit(entity),
            String.format("Activated: %s (providers: %d)%s", 
                entity.getName(), providerCountAfter, isEarlyActivation ? " [EARLY]" : ""));
        
        log.info("✅ Cycle activated: {} with {} providers", entity.getName(), providerCountAfter);
    }
    
    @Transactional
    public void activateCycle(Long id) { activateCycle(id, false); }
    
    @Transactional
    public void sendInvitations(Long cycleId) { providerService.sendInvitations(cycleId); }
    
    @Transactional
    public void completeCycle(Long id) {
        UserEntity currentUser = getCurrentUser();
        Feedback360CycleEntity entity = cycleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cycle not found with id: " + id));
        if (!"ACTIVE".equals(entity.getStatus())) throw new RuntimeException("Only active cycles can be completed");
        scheduledNotificationService.cancelCycleReminders(id);
        entity.setStatus("COMPLETED");
        cycleRepository.save(entity);
        auditLogService.logWithDetails(currentUser, "FEEDBACK_360_CYCLE", "COMPLETE",
            entity.getId(), null, formatEntityForAudit(entity), "Completed: " + entity.getName());
    }
    
    @Transactional
    public void archiveCycle(Long id) {
        UserEntity currentUser = getCurrentUser();
        Feedback360CycleEntity entity = cycleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cycle not found with id: " + id));
        if ("ACTIVE".equals(entity.getStatus())) throw new RuntimeException("Cannot archive active cycle.");
        entity.setStatus("ARCHIVED");
        cycleRepository.save(entity);
        auditLogService.logWithDetails(currentUser, "FEEDBACK_360_CYCLE", "ARCHIVE",
            entity.getId(), null, formatEntityForAudit(entity), "Archived: " + entity.getName());
    }
    
    @Transactional
    public void deleteCycle(Long id, String reason) {
        UserEntity currentUser = getCurrentUser();
        Feedback360CycleEntity entity = cycleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cycle not found with id: " + id));
        if (!"DRAFT".equals(entity.getStatus())) throw new RuntimeException("Only draft cycles can be deleted");
        String auditInfo = formatEntityForAudit(entity);
        cycleRepository.delete(entity);
        auditLogService.logWithDetails(currentUser, "FEEDBACK_360_CYCLE", "DELETE",
            id, auditInfo, null, reason != null ? reason : "Deleted: " + entity.getName());
    }
    
    // ==================== SCHEDULED JOBS ====================
    
    @Scheduled(cron = "0 */5 * * * *")
    @Transactional
    public void autoActivateScheduledCycles() {
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Yangon"));
        log.info("🔍 Running auto-activation check at: {}", LocalDateTime.now(ZoneId.of("Asia/Yangon")));
        
        List<Feedback360CycleEntity> expired = cycleRepository.findActiveCyclesPastEndDate(today);
        for (Feedback360CycleEntity c : expired) {
            log.info("⛔ Closing expired cycle: {} (end date: {})", c.getName(), c.getEndDate());
            scheduledNotificationService.cancelCycleReminders(c.getId());
            c.setStatus("COMPLETED");
            cycleRepository.save(c);
        }
        
        Optional<Feedback360CycleEntity> activeCycle = cycleRepository.findActiveCycle();
        if (activeCycle.isPresent()) {
            log.info("⚠️ Active cycle exists: {} - Will check again in 5 minutes", activeCycle.get().getName());
            return;
        }
        
        List<Feedback360CycleEntity> readyCycles = cycleRepository.findDraftCyclesReadyToActivate(today);
        
        if (readyCycles.isEmpty()) {
            log.debug("📋 No draft cycles ready for activation");
            return;
        }
        
        log.info("🔄 Found {} draft cycle(s) ready for activation", readyCycles.size());
        
        Feedback360CycleEntity cycle = readyCycles.get(0);
        
        try {
            log.info("🚀 Auto-activating cycle: {} (start date: {})", cycle.getName(), cycle.getStartDate());
            
            if (!providerRepository.existsByCycleId(cycle.getId())) {
                log.info("📦 Generating providers for cycle: {}", cycle.getName());
                providerService.generateProviders(cycle.getId());
            }
            
            log.info("📧 Sending invitations for cycle: {}", cycle.getName());
            providerService.sendInvitations(cycle.getId());
            
            cycle.setStatus("ACTIVE");
            cycleRepository.save(cycle);
            
            // Schedule reminders for auto-activated cycle
            scheduleRemindersForCycle(cycle, null);
            
            auditLogService.logWithDetails(
                null,
                "FEEDBACK_360_CYCLE",
                "AUTO_ACTIVATE",
                cycle.getId(),
                null,
                formatEntityForAudit(cycle),
                "Auto-activated: " + cycle.getName()
            );
            
            log.info("✅ Successfully auto-activated cycle: {} (ID: {})", cycle.getName(), cycle.getId());
            
        } catch (Exception e) {
            log.error("❌ Failed to auto-activate cycle {}: {}", cycle.getId(), e.getMessage(), e);
        }
    }

    @Scheduled(cron = "0 */5 * * * *")
    @Transactional
    public void autoCompleteExpiredCycles() {
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Yangon"));
        
        List<Feedback360CycleEntity> expiredCycles = cycleRepository.findActiveCyclesPastEndDate(today);
        
        if (expiredCycles.isEmpty()) {
            return;
        }
        
        log.info("🔄 Found {} expired cycles to auto-complete", expiredCycles.size());
        
        for (Feedback360CycleEntity cycle : expiredCycles) {
            try {
                log.info("⏰ Auto-completing expired cycle: {}", cycle.getName());
                
                scheduledNotificationService.cancelCycleReminders(cycle.getId());
                log.info("📅 Cancelled all reminders for cycle: {}", cycle.getName());
                
                LocalDateTime expiryDateTime = cycle.getEndDate().atTime(23, 59, 59);
                providerRepository.expireOldInvitations(cycle.getId(), expiryDateTime);
                
                cycle.setStatus("COMPLETED");
                cycleRepository.save(cycle);
                
                log.info("✅ Auto-completed cycle: {} (reminders cancelled)", cycle.getName());
                
            } catch (Exception e) {
                log.error("❌ Failed to auto-complete cycle {}: {}", cycle.getId(), e.getMessage());
            }
        }
    }

    @Scheduled(cron = "0 0 * * * *")
    @Transactional
    public void autoCompleteExpiredCyclesHourly() {
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Yangon"));
        
        List<Feedback360CycleEntity> expiredCycles = cycleRepository.findActiveCyclesPastEndDate(today);
        
        if (expiredCycles.isEmpty()) {
            return;
        }
        
        log.info("🔄 Hourly check: Found {} expired cycles to auto-complete", expiredCycles.size());
        
        for (Feedback360CycleEntity cycle : expiredCycles) {
            try {
                if (!"COMPLETED".equals(cycle.getStatus()) && !"ARCHIVED".equals(cycle.getStatus())) {
                    log.info("⏰ Hourly auto-completing cycle: {}", cycle.getName());
                    
                    scheduledNotificationService.cancelCycleReminders(cycle.getId());
                    cycle.setStatus("COMPLETED");
                    cycleRepository.save(cycle);
                    
                    auditLogService.logWithDetails(null, "FEEDBACK_360_CYCLE", "AUTO_COMPLETE_HOURLY",
                        cycle.getId(), null, formatEntityForAudit(cycle),
                        "Hourly auto-completed: " + cycle.getName());
                    
                    log.info("✅ Hourly auto-completed cycle: {}", cycle.getName());
                }
            } catch (Exception e) {
                log.error("❌ Failed hourly auto-complete for cycle {}: {}", cycle.getId(), e.getMessage());
            }
        }
    }
    
    @Scheduled(cron = "0 */30 * * * *")
    @Transactional
    public void autoCompleteIfAllSubmitted() {

        List<Feedback360CycleEntity> activeCycles = cycleRepository.findByStatus("ACTIVE");

        if (activeCycles.isEmpty()) {
            return;
        }

        for (Feedback360CycleEntity cycle : activeCycles) {

            long pendingProviders = providerRepository.countPendingProviders(cycle.getId());

            if (pendingProviders == 0) {

                log.info("🎯 All responses submitted for cycle: {}", cycle.getName());

                try {

                    scheduledNotificationService.cancelCycleReminders(cycle.getId());

                    cycle.setStatus("COMPLETED");
                    cycleRepository.save(cycle);

                    auditLogService.logWithDetails(
                            null,
                            "FEEDBACK_360_CYCLE",
                            "AUTO_COMPLETE_ALL_SUBMITTED",
                            cycle.getId(),
                            null,
                            formatEntityForAudit(cycle),
                            "Auto completed because all feedback submitted"
                    );

                    log.info("✅ Cycle completed early: {}", cycle.getName());

                } catch (Exception e) {
                    log.error("❌ Failed to auto-complete cycle {}", cycle.getId(), e);
                }
            }
        }
    }
    
 // In Feedback360CycleService.java - modify the refreshRemindersForActiveCycles method
    @Scheduled(cron = "0 */5 * * * *")
    @Transactional
    public void refreshRemindersForActiveCycles() {
        log.info("🔄 Running reminder refresh for ACTIVE cycles...");
        
        List<Feedback360CycleEntity> activeCycles = cycleRepository.findByStatus("ACTIVE");
        
        if (activeCycles.isEmpty()) {
            log.info("No active cycles found");
            return;
        }
        
        for (Feedback360CycleEntity cycle : activeCycles) {
            if (!Boolean.TRUE.equals(cycle.getReminderEnabled())) {
                log.info("Reminders disabled for cycle: {}", cycle.getName());
                continue;
            }
            
            // Skip the check for now - always schedule
            log.info("Scheduling reminders for cycle: {}", cycle.getName());
            scheduleRemindersForCycle(cycle, null);
        }
    }
    
    // ==================== HELPER METHODS ====================
    
    private UserEntity getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Current user not found"));
    }
    
    private String formatEntityForAudit(Feedback360CycleEntity entity) {
        return String.format("ID: %d | Name: %s | Status: %s | Period: %s to %s",
            entity.getId(), entity.getName(), entity.getStatus(), entity.getStartDate(), entity.getEndDate());
    }
    
    private String formatProviderConfig(Feedback360CycleEntity entity) {
        return String.format("Levels:%d-%d|Peers:%d|Subs:%d|SameDept:%s",
            entity.getParticipantLevelFrom(), entity.getParticipantLevelTo(),
            entity.getNumberOfPeers(), entity.getNumberOfSubordinates(), entity.getPeerSameDepartmentOnly());
    }
    
    private Feedback360CycleDTO convertToDTO(Feedback360CycleEntity entity) {
        Feedback360CycleDTO dto = modelMapper.map(entity, Feedback360CycleDTO.class);
        if (entity.getFormTemplate() != null) {
            dto.setFormTemplateId(entity.getFormTemplate().getId());
            dto.setFormTemplateName(entity.getFormTemplate().getName());
        }
        if (entity.getCreatedByAdmin() != null) {
            dto.setCreatedByAdminId(entity.getCreatedByAdmin().getId());
            dto.setCreatedByAdminName(entity.getCreatedByAdmin().getStaffName());
        }
        dto.setProviderCount(providerRepository.findByCycleId(entity.getId()).size());
        dto.setReminderDaysBefore(entity.getReminderDaysBefore());
        return dto;
    }
}