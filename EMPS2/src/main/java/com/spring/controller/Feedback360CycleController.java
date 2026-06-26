
package com.spring.controller;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.CreateFeedback360CycleDTO;
import com.spring.dto.Feedback360CycleDTO;
import com.spring.dto.Feedback360ProviderDTO;
import com.spring.dto.SubmissionStatusDTO;
import com.spring.model.Feedback360CycleEntity;
import com.spring.model.Feedback360ProviderEntity;
import com.spring.model.ScheduledNotificationEntity;
import com.spring.model.UserEntity;
import com.spring.repository.Feedback360CycleRepository;
import com.spring.repository.Feedback360ProviderRepository;
import com.spring.repository.ScheduledNotificationRepository;
import com.spring.repository.UserRepository;
import com.spring.service.Feedback360CycleService;
import com.spring.service.Feedback360ProviderService;
import com.spring.service.ScheduledNotificationService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
@Slf4j
@RestController
@RequestMapping("/api/v1/feedback-360/cycles")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class Feedback360CycleController {

    private final Feedback360CycleService cycleService;
    private final Feedback360ProviderService providerService;
    private final UserRepository userRepository;
    private final ScheduledNotificationRepository scheduledNotificationRepository;
    private final Feedback360CycleRepository cycleRepository;
    private final ScheduledNotificationService scheduledNotificationService;
    private final Feedback360ProviderRepository providerRepository;

    // ==================== CREATE ====================s

    @PostMapping
    @PreAuthorize("hasAuthority('360Feedback:CREATE') or hasRole('ADMIN')")
    @Operation(summary = "Create new 360 feedback cycle")
    public ResponseEntity<Feedback360CycleDTO> createCycle(@Valid @RequestBody CreateFeedback360CycleDTO createDTO) {
        return ResponseEntity.status(HttpStatus.CREATED).body(cycleService.createCycle(createDTO));
    }

    // ==================== READ ====================

    /**
     * ✅ View all cycles - READ, CREATE, or UPDATE permission
     */
    @GetMapping
    @PreAuthorize("hasAnyAuthority('360Feedback:READ', '360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Get all cycles (paginated)")
    public ResponseEntity<Page<Feedback360CycleDTO>> getAllCycles(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(cycleService.getAllCycles(pageable, search, status));
    }

    /**
     * ✅ View cycle by ID - READ, CREATE, or UPDATE permission
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('360Feedback:READ', '360Feedback:CREATE', '360Feedback:UPDATE', '360Feedback:VIEW_OWN_SUMMARY', '360Feedback:VIEW_TEAM_SUMMARY', '360Feedback:VIEW_ALL_SUMMARY') or hasRole('ADMIN')")
    @Operation(summary = "Get cycle by ID")
    public ResponseEntity<Feedback360CycleDTO> getCycleById(@PathVariable Long id) {
        return ResponseEntity.ok(cycleService.getCycleById(id));
    }

    /**
     * ✅ View cycles by status - READ, CREATE, or UPDATE permission
     */
    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyAuthority('360Feedback:READ', '360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Get cycles by status")
    public ResponseEntity<List<Feedback360CycleDTO>> getCyclesByStatus(@PathVariable String status) {
        return ResponseEntity.ok(cycleService.getCyclesByStatus(status));
    }

    // ==================== UPDATE ====================

    /**
     * ✅ Update cycle - CREATE or UPDATE permission
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Update cycle")
    public ResponseEntity<Feedback360CycleDTO> updateCycle(
            @PathVariable Long id,
            @Valid @RequestBody CreateFeedback360CycleDTO updateDTO) {
    	 log.info("=== UPDATE CYCLE REMINDER VALUES ===");
    	    log.info("reminderDaysBefore from DTO: {}", updateDTO.getReminderDaysBefore());
    	    log.info("reminderEnabled from DTO: {}", updateDTO.getReminderEnabled());
    	    log.info("reminderDeliveryMethod from DTO: {}", updateDTO.getReminderDeliveryMethod());
        return ResponseEntity.ok(cycleService.updateCycle(id, updateDTO));
    }

    // ==================== STATUS MANAGEMENT ====================
    /**
     * ✅ Complete cycle - ADMIN only
     */
    @PostMapping("/{id}/complete")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Complete cycle")
    public ResponseEntity<Void> completeCycle(@PathVariable Long id) {
        cycleService.completeCycle(id);
        return ResponseEntity.ok().build();
    }

    /**
     * ✅ Archive cycle - ADMIN only
     */
    @PostMapping("/{id}/archive")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Archive cycle")
    public ResponseEntity<Void> archiveCycle(@PathVariable Long id) {
        cycleService.archiveCycle(id);
        return ResponseEntity.ok().build();
    }

    /**
     * ✅ Delete cycle - DELETE permission
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('360Feedback:DELETE') or hasRole('ADMIN')")
    @Operation(summary = "Delete draft cycle")
    public ResponseEntity<Void> deleteCycle(
            @PathVariable Long id,
            @RequestParam(required = false) String reason) {
        cycleService.deleteCycle(id, reason);
        return ResponseEntity.noContent().build();
    }
    
 // UPDATE the existing activate endpoint to accept forceEarlyStart parameter:
    @PostMapping("/{id}/activate")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Activate cycle and auto-generate providers")
    public ResponseEntity<Map<String, Object>> activateCycle(
            @PathVariable Long id,
            @RequestParam(defaultValue = "false") boolean forceEarlyStart) {
        cycleService.activateCycle(id, forceEarlyStart);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Cycle activated successfully");
        response.put("cycleId", id);
        return ResponseEntity.ok(response);
    }

    // ADD this new endpoint to check active cycle:
    @GetMapping("/active")
    @PreAuthorize("hasAnyAuthority('360Feedback:READ', '360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> checkActiveCycle() {
        boolean hasActive = cycleService.hasActiveCycle();
        Feedback360CycleDTO activeCycle = cycleService.getActiveCycle();
        
        Map<String, Object> response = new HashMap<>();
        response.put("hasActiveCycle", hasActive);
        if (activeCycle != null) {
            response.put("activeCycleName", activeCycle.getName());
            response.put("activeCycleId", activeCycle.getId());
            response.put("endDate", activeCycle.getEndDate().toString());  // ✅ ADD THIS LINE
        }
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/{id}/activate/cancel")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Cancel ongoing activation")
    public ResponseEntity<Map<String, Object>> cancelActivation(@PathVariable Long id) {
        cycleService.cancelActivation(id);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Activation cancelled. Any changes will be rolled back.");
        response.put("cycleId", id);
        return ResponseEntity.ok(response);
    }
    // ==================== PROVIDER MANAGEMENT ====================

    /**
     * ✅ Generate providers - CREATE or UPDATE permission
     */
    @PostMapping("/{id}/generate-providers")
    @PreAuthorize("hasAnyAuthority('360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Manually generate providers for cycle")
    public ResponseEntity<Map<String, Object>> generateProviders(@PathVariable Long id) {
        providerService.generateProviders(id);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Providers generated successfully");
        response.put("cycleId", id);
        return ResponseEntity.ok(response);
    }

    /**
     * ✅ View submission status - READ, CREATE, or UPDATE permission
     */
    @GetMapping("/{cycleId}/providers/count")
    @PreAuthorize("hasAnyAuthority('360Feedback:READ', '360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    public ResponseEntity<SubmissionStatusDTO> getSubmissionStatus(@PathVariable Long cycleId) {
        SubmissionStatusDTO status = providerService.getSubmissionStatus(cycleId);
        return ResponseEntity.ok(status);
    }

    /**
     * ✅ View providers - READ, CREATE, or UPDATE permission
     */
    @GetMapping("/{cycleId}/providers")
    @PreAuthorize("hasAnyAuthority('360Feedback:READ', '360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    public ResponseEntity<List<Feedback360ProviderDTO>> getProviders(@PathVariable Long cycleId) {
        List<Feedback360ProviderDTO> providers = providerService.getProvidersByCycle(cycleId);
        return ResponseEntity.ok(providers);
    }

    /**
     * ✅ Send invitations - CREATE or UPDATE permission
     */
    @PostMapping("/{id}/send-invitations")
    @PreAuthorize("hasAnyAuthority('360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Send invitations to all providers")
    public ResponseEntity<Map<String, Object>> sendInvitations(@PathVariable Long id) {
        Long currentAdminId = getCurrentUserId();
        providerService.sendBulkInvitations(id, currentAdminId);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Invitations sent successfully");
        response.put("cycleId", id);
        return ResponseEntity.ok(response);
    }

    /**
     * ✅ Resend invitation - CREATE or UPDATE permission
     */
    @PostMapping("/{cycleId}/providers/{providerId}/resend")
    @PreAuthorize("hasAnyAuthority('360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Resend invitation to specific provider")
    public ResponseEntity<Map<String, Object>> resendInvitation(
            @PathVariable Long cycleId,
            @PathVariable Long providerId) {
        Long currentAdminId = getCurrentUserId();
        providerService.resendInvitation(providerId, currentAdminId);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Invitation resent successfully");
        response.put("cycleId", cycleId);
        response.put("providerId", providerId);
        return ResponseEntity.ok(response);
    }

    /**
     * ✅ Send reminders - CREATE or UPDATE permission
     */
    @PostMapping("/{id}/send-reminders")
    @PreAuthorize("hasAnyAuthority('360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Manually send reminders to pending providers")
    public ResponseEntity<Map<String, Object>> sendReminders(@PathVariable Long id) {
        int reminderCount = providerService.sendAutoReminders();
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Reminders sent successfully");
        response.put("reminderCount", reminderCount);
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/fix-missing-reminders")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> fixMissingReminders() {
        List<Feedback360CycleEntity> activeCycles = cycleRepository.findByStatus("ACTIVE");
        int totalScheduled = 0;
        List<String> results = new ArrayList<>();
        
        for (Feedback360CycleEntity cycle : activeCycles) {
            // Check if reminders already exist
            List<ScheduledNotificationEntity> existing = scheduledNotificationRepository
                .findByReferenceTypeAndReferenceIdAndStatus("FEEDBACK_360_CYCLE", cycle.getId(), "PENDING");
            
            if (!existing.isEmpty()) {
                results.add("Cycle " + cycle.getId() + " (" + cycle.getName() + ") - Already has " + existing.size() + " reminders");
                continue;
            }
            
            LocalDate reminderDate = cycle.getReminderDate() != null ? 
                cycle.getReminderDate() : cycle.getEndDate().minusDays(1);
            
            if (reminderDate.isBefore(LocalDate.now())) {
                results.add("Cycle " + cycle.getId() + " (" + cycle.getName() + ") - Reminder date passed: " + reminderDate);
                continue;
            }
            
            LocalDateTime reminderDateTime = reminderDate.atTime(14, 15); // 2:15 PM
            String deliveryMethod = cycle.getReminderDeliveryMethod() != null ? 
                cycle.getReminderDeliveryMethod() : "BOTH";
            
            List<Feedback360ProviderEntity> allProviders = providerRepository.findByCycleId(cycle.getId());
            List<Feedback360ProviderEntity> unsubmitted = allProviders.stream()
                .filter(p -> !"SUBMITTED".equals(p.getStatus()))
                .collect(Collectors.toList());
            
            if (!unsubmitted.isEmpty()) {
                scheduledNotificationService.scheduleFeedbackDeadlineReminders(
                    cycle, unsubmitted, reminderDateTime, deliveryMethod, null);
                totalScheduled += unsubmitted.size();
                results.add("Cycle " + cycle.getId() + " (" + cycle.getName() + ") - Scheduled " + unsubmitted.size() + " reminders");
            } else {
                results.add("Cycle " + cycle.getId() + " (" + cycle.getName() + ") - No unsubmitted providers");
            }
        }
        
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Fix completed");
        response.put("totalCyclesProcessed", activeCycles.size());
        response.put("totalRemindersScheduled", totalScheduled);
        response.put("details", results);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/default-reminder-settings")
    @PreAuthorize("hasAnyAuthority('360Feedback:READ', '360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Get default reminder settings from global template")
    public ResponseEntity<Map<String, Object>> getDefaultReminderSettings() {
        ScheduledNotificationEntity template = scheduledNotificationService.getTemplate("FEEDBACK_360");
        
        Map<String, Object> settings = new HashMap<>();
        if (template != null) {
            settings.put("reminderEnabled", true);
            settings.put("reminderDeliveryMethod", template.getDeliveryMethod());
            settings.put("daysBefore", template.getDaysBefore());
            settings.put("triggerTime", template.getTriggerTime());
            settings.put("hasTemplate", true);
        } else {
            settings.put("reminderEnabled", true);
            settings.put("reminderDeliveryMethod", "BOTH");
            settings.put("daysBefore", 1);
            settings.put("triggerTime", "09:00");
            settings.put("hasTemplate", false);
        }
        
        return ResponseEntity.ok(settings);
    }

    // ==================== HELPER ====================

    private Long getCurrentUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .map(UserEntity::getId)
                .orElse(null);
    }
}