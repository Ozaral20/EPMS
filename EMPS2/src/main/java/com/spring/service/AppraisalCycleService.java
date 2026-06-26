//
//package com.spring.service;
//
//import java.time.LocalDate;
//import java.time.LocalDateTime;
//import java.util.HashMap;
//import java.util.List;
//import java.util.Map;
//import java.util.stream.Collectors;
//
//import org.modelmapper.ModelMapper;
//import org.springframework.scheduling.annotation.Scheduled;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import com.spring.dto.AppraisalCycleDto;
//import com.spring.dto.CreateAppraisalCycleDto;
//import com.spring.dto.CycleOptionDTO;
//import com.spring.model.AppraisalCycleEntity;
//import com.spring.model.UserEntity;
//import com.spring.repository.AppraisalAssignmentRepository;
//import com.spring.repository.AppraisalCycleRepository;
//import com.spring.repository.UserRepository;
//
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class AppraisalCycleService {
//
//    private final AppraisalCycleRepository cycleRepository;
//    private final UserRepository userRepository;
//    private final AppraisalAssignmentRepository assignmentRepository;
//    private final ModelMapper modelMapper;
//    private final CycleNotificationService cycleNotificationService;
//
//    // ==================== CREATE ====================
//
//    @Transactional
//    public AppraisalCycleDto createAppraisalCycle(CreateAppraisalCycleDto createDto) {
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentAdmin = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("Admin not found"));
//
//        if (createDto.getStartDate().isAfter(createDto.getEndDate())) {
//            throw new RuntimeException("Start date must be before end date");
//        }
//
//        if (cycleRepository.findByName(createDto.getName()).isPresent()) {
//            throw new RuntimeException("Cycle name already exists");
//        }
//
//        AppraisalCycleEntity cycle = AppraisalCycleEntity.builder()
//                .name(createDto.getName())
//                .version(1)
//                .startDate(createDto.getStartDate())
//                .endDate(createDto.getEndDate())
//                .status("DRAFT")
//                .manuallyClosed(false)
//                .createdByAdmin(currentAdmin)
//                .createdAt(LocalDateTime.now())
//                .build();
//
//        cycle.calculatePeriodDays();
//
//        AppraisalCycleEntity savedCycle = cycleRepository.save(cycle);
//        log.info("📝 Created new appraisal cycle: {} v{} by admin: {}",
//                savedCycle.getName(), savedCycle.getVersion(), currentAdmin.getEmail());
//
//        return convertToDto(savedCycle);
//    }
//    // ==================== UPDATE (DRAFT ONLY) ====================
//
//    /**
//     * ✅ DRAFT Status မှာပဲ Edit လုပ်ခွင့်ပေးမယ်
//     * Version အသစ် မဖန်တီးတော့ဘဲ Update လုပ်မယ်
//     */
//    @Transactional
//    public AppraisalCycleDto updateCycleDates(Long id, LocalDate startDate, LocalDate endDate) {
//        AppraisalCycleEntity cycle = cycleRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));
//
//        // ✅ DRAFT status မှာပဲ Edit လုပ်ခွင့်ပေးမယ်
//        if (!"DRAFT".equals(cycle.getStatus())) {
//            throw new RuntimeException("Only DRAFT cycles can be edited. Current status: " + cycle.getStatus());
//        }
//
//        if (startDate.isAfter(endDate)) {
//            throw new RuntimeException("Start date must be before end date");
//        }
//
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentAdmin = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("Admin not found"));
//
//        // Version အသစ် မဖန်တီးတော့ဘဲ အဲဒီ Record ကိုပဲ Update လုပ်မယ်
//        cycle.setStartDate(startDate);
//        cycle.setEndDate(endDate);
//        cycle.calculatePeriodDays();
//
//        AppraisalCycleEntity savedCycle = cycleRepository.save(cycle);
//
//        log.info("📝 Updated cycle: {} (id: {}) by admin: {}",
//                savedCycle.getName(), savedCycle.getId(), currentAdmin.getEmail());
//
//        return convertToDto(savedCycle);
//    }
//
//    // ==================== ACTIVATE (DRAFT → ACTIVE) ====================
//
//    /**
//     * ✅ DRAFT → ACTIVE (Early Start / Manual Activate)
//     * startDate မရောက်သေးရင်လည်း Permission ရှိသူက ACTIVATE လုပ်လို့ရမယ်
//     */
//    @Transactional
//    public AppraisalCycleDto activateCycle(Long id) {
//        AppraisalCycleEntity cycle = cycleRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));
//
//        // Only DRAFT can be activated
//        if (!"DRAFT".equals(cycle.getStatus())) {
//            throw new RuntimeException("Only DRAFT cycles can be activated. Current status: " + cycle.getStatus());
//        }
//
//        // Check if any other ACTIVE cycle exists
//        List<AppraisalCycleEntity> activeCycles = cycleRepository.findActiveCycles();
//        boolean hasOtherActiveCycle = activeCycles.stream()
//                .anyMatch(c -> !c.getId().equals(id));
//
//        if (hasOtherActiveCycle) {
//            throw new RuntimeException("Another cycle is already active. Please close it first.");
//        }
//
//        cycle.setStatus("ACTIVE");
//        cycle.setManuallyClosed(false);
//
//        AppraisalCycleEntity updatedCycle = cycleRepository.save(cycle);
//
//        log.info("🚀 Activated appraisal cycle: {} v{}", updatedCycle.getName(), updatedCycle.getVersion());
//
//        // ✅ Send Notifications
//        try {
//            cycleNotificationService.notifyCycleStarted(updatedCycle);
//        } catch (Exception e) {
//            log.warn("Failed to send notifications: {}", e.getMessage());
//        }
//
//        return convertToDto(updatedCycle);
//    }
//
//    // ==================== CLOSE (Normal Close) ====================
//
//    @Transactional
//    public AppraisalCycleDto closeCycle(Long id) {
//        AppraisalCycleEntity cycle = cycleRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));
//
//        cycle.setStatus("CLOSED");
//        cycle.setClosedAt(LocalDateTime.now());
//
//        AppraisalCycleEntity updatedCycle = cycleRepository.save(cycle);
//
//        log.info("🔒 Closed appraisal cycle: {} v{}", updatedCycle.getName(), updatedCycle.getVersion());
//
//        // ✅ Send Notifications
//        try {
//            cycleNotificationService.notifyCycleClosed(updatedCycle);
//        } catch (Exception e) {
//            log.warn("Failed to send notifications: {}", e.getMessage());
//        }
//
//        return convertToDto(updatedCycle);
//    }
//
//    // ==================== MANUAL CLOSE ====================
//
//    /**
//     * ✅ Manual Close (ACTIVE → CLOSED)
//     * Permission ရှိသူက endDate မတိုင်ခင် Close လုပ်ခွင့်ရှိမယ်
//     */
//    @Transactional
//    public AppraisalCycleDto manuallyCloseCycle(Long id, String reason) {
//        AppraisalCycleEntity cycle = cycleRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));
//
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentAdmin = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("Admin not found"));
//
//        if ("CLOSED".equals(cycle.getStatus())) {
//            throw new RuntimeException("Cycle is already closed");
//        }
//
//        cycle.setStatus("CLOSED");
//        cycle.setManuallyClosed(true);
//        cycle.setClosedAt(LocalDateTime.now());
//        cycle.setClosedByAdmin(currentAdmin);
//        cycle.setCloseReason(reason);
//
//        AppraisalCycleEntity updatedCycle = cycleRepository.save(cycle);
//
//        log.info("🔒 Cycle manually closed: {} v{} by Admin: {}, Reason: {}",
//                cycle.getName(), cycle.getVersion(), currentAdmin.getEmail(), reason);
//
//        // ✅ Send Notifications
//        try {
//            cycleNotificationService.notifyCycleClosed(updatedCycle);
//        } catch (Exception e) {
//            log.warn("Failed to send notifications: {}", e.getMessage());
//        }
//
//        return convertToDto(updatedCycle);
//    }
//
//    // ==================== REOPEN (CLOSED → DRAFT) ====================
//
//    /**
//     * ✅ Reopen (CLOSED → DRAFT)
//     * Manual Close လုပ်ထားတာကိုလည်း ပြန်သုံးခွင့်ပေးမယ်
//     * Reopen လုပ်ရင် DRAFT ပြန်ဖြစ်မယ်၊ Edit Dates ပြန်လုပ်လို့ရမယ်၊
//     * ပြီးမှ ACTIVATE ပြန်လုပ်ရမယ်
//     */
//    @Transactional
//    public AppraisalCycleDto reopenCycle(Long id) {
//        AppraisalCycleEntity cycle = cycleRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));
//
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentAdmin = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("Admin not found"));
//
//        // Only CLOSED cycles can be reopened
//        if (!"CLOSED".equals(cycle.getStatus())) {
//            throw new RuntimeException("Only CLOSED cycles can be reopened. Current status: " + cycle.getStatus());
//        }
//
//        // ✅ Reopen → DRAFT (Not ACTIVE)
//        cycle.setStatus("DRAFT");
//        cycle.setManuallyClosed(false);
//        cycle.setReopenedAt(LocalDateTime.now());
//        cycle.setReopenedByAdmin(currentAdmin);
//
//        // ✅ Clear close-related fields so it can be reused
//        cycle.setCloseReason(null);
//        cycle.setClosedByAdmin(null);
//        cycle.setClosedAt(null);
//
//        AppraisalCycleEntity updatedCycle = cycleRepository.save(cycle);
//
//        log.info("🔓 Cycle reopened as DRAFT: {} v{} by Admin: {}",
//                cycle.getName(), cycle.getVersion(), currentAdmin.getEmail());
//
//        return convertToDto(updatedCycle);
//    }
//
//    // ==================== AUTO START (Scheduler) ====================
//    /**
//     * 🤖 Auto Start - နေ့စဉ် မနက် ၆:၀၀ နာရီတိုင်း run မယ်
//     * startDate ရောက်တဲ့ DRAFT cycle တွေကို ACTIVE လုပ်ပေးမယ်
//     */
//    @Transactional
//    @Scheduled(cron = "0 0 6 * * *")
//    public void autoStartCycles() {
//        LocalDate today = LocalDate.now();
//
//        List<AppraisalCycleEntity> readyToStart = cycleRepository
//                .findByStatusAndStartDateLessThanEqual("DRAFT", today);
//
//        int startedCount = 0;
//        for (AppraisalCycleEntity cycle : readyToStart) {
//            List<AppraisalCycleEntity> activeCycles = cycleRepository.findActiveCycles();
//            boolean hasActive = activeCycles.stream()
//                    .anyMatch(c -> !c.getId().equals(cycle.getId()));
//
//            if (hasActive) {
//                log.warn("⚠️ Cannot auto-start cycle '{}' v{} - another cycle is already ACTIVE",
//                        cycle.getName(), cycle.getVersion());
//                continue;
//            }
//
//            cycle.setStatus("ACTIVE");
//            cycle.setManuallyClosed(false);
//            cycleRepository.save(cycle);
//            startedCount++;
//
//            log.info("🤖 Auto-started cycle: '{}' v{} (startDate: {})",
//                    cycle.getName(), cycle.getVersion(), cycle.getStartDate());
//
//            // ✅ Send Notifications
//            try {
//                cycleNotificationService.notifyCycleStarted(cycle);
//            } catch (Exception e) {
//                log.warn("Failed to send notifications: {}", e.getMessage());
//            }
//        }
//
//        if (startedCount > 0) {
//            log.info("🤖 Auto-started {} cycle(s)", startedCount);
//        }
//    }
//
//    // ==================== AUTO CLOSE (Scheduler) ====================
//
//    /**
//     * 🤖 Auto Close - နေ့စဉ် ည ၁၂:၀၀ နာရီတိုင်း run မယ်
//     * endDate ကျော်သွားတဲ့ ACTIVE cycle တွေကို CLOSED လုပ်ပေးမယ်
//     */
//    @Transactional
//    @Scheduled(cron = "0 0 0 * * *")
//    public void autoCloseExpiredCycles() {
//        LocalDate today = LocalDate.now();
//        List<AppraisalCycleEntity> expiredCycles = cycleRepository.findActiveCyclesWithEndDateBefore(today);
//
//        int closedCount = 0;
//        for (AppraisalCycleEntity cycle : expiredCycles) {
//            cycle.setStatus("CLOSED");
//            cycle.setManuallyClosed(false);
//            cycle.setClosedAt(LocalDateTime.now());
//            cycleRepository.save(cycle);
//            closedCount++;
//
//            log.info("🤖 Cycle auto-closed (expired): {} v{} (end date: {})",
//                    cycle.getName(), cycle.getVersion(), cycle.getEndDate());
//
//            // ✅ Send Notifications
//            try {
//                cycleNotificationService.notifyCycleClosed(cycle);
//            } catch (Exception e) {
//                log.warn("Failed to send notifications: {}", e.getMessage());
//            }
//        }
//
//        if (closedCount > 0) {
//            log.info("🤖 Auto-closed {} expired cycles", closedCount);
//        }
//    }
//
//    // ==================== READ METHODS ====================
//
//    public List<AppraisalCycleDto> getAllCycles() {
//        // ✅ Active + Trash အားလုံး ယူမယ် (isActive = true နဲ့ false အားလုံး)
//        List<AppraisalCycleEntity> cycles = cycleRepository.findAll();
//
//        // ✅ Unique Position Count
//        List<Long> cycleIds = cycles.stream()
//                .map(AppraisalCycleEntity::getId)
//                .collect(Collectors.toList());
//
//        Map<Long, Long> positionCountMap = new HashMap<>();
//        if (!cycleIds.isEmpty()) {
//            List<Object[]> counts = assignmentRepository.countDistinctPositionsByCycleIds(cycleIds);
//            for (Object[] row : counts) {
//                Long cycleId = (Long) row[0];
//                Long count = (Long) row[1];
//                positionCountMap.put(cycleId, count);
//            }
//        }
//
//        return cycles.stream()
//                .sorted((a, b) -> b.getStartDate().compareTo(a.getStartDate()))
//                .map(cycle -> {
//                    AppraisalCycleDto dto = convertToDto(cycle);
//                    dto.setAssignmentCount(positionCountMap.getOrDefault(cycle.getId(), 0L).intValue());
//                    return dto;
//                })
//                .collect(Collectors.toList());
//    }
//
//    public List<AppraisalCycleDto> getActiveCycles() {
//        List<AppraisalCycleEntity> cycles = cycleRepository.findActiveCycles();
//
//        List<Long> cycleIds = cycles.stream()
//                .map(AppraisalCycleEntity::getId)
//                .collect(Collectors.toList());
//
//        Map<Long, Long> positionCountMap = new HashMap<>();
//        if (!cycleIds.isEmpty()) {
//            List<Object[]> counts = assignmentRepository.countDistinctPositionsByCycleIds(cycleIds);
//            for (Object[] row : counts) {
//                positionCountMap.put((Long) row[0], (Long) row[1]);
//            }
//        }
//
//        return cycles.stream()
//                .map(cycle -> {
//                    AppraisalCycleDto dto = convertToDto(cycle);
//                    dto.setAssignmentCount(positionCountMap.getOrDefault(cycle.getId(), 0L).intValue());
//                    return dto;
//                })
//                .collect(Collectors.toList());
//    }
//
//    @Transactional(readOnly = true)
//    public List<AppraisalCycleDto> getCyclesByType(String periodType) {
//        List<AppraisalCycleEntity> cycles;
//
//        switch (periodType.toUpperCase()) {
//            case "ANNUAL":
//                cycles = cycleRepository.findByPeriodDaysBetween(350, 366);
//                break;
//            case "SEMI_ANNUAL":
//                cycles = cycleRepository.findByPeriodDaysBetween(175, 184);
//                break;
//            case "QUARTER":
//                cycles = cycleRepository.findByPeriodDaysBetween(85, 92);
//                break;
//            case "CUSTOM":
//                cycles = cycleRepository.findByIsCustomTrue();
//                break;
//            default:
//                cycles = cycleRepository.findAll();
//                break;
//        }
//
//        List<Long> cycleIds = cycles.stream()
//                .map(AppraisalCycleEntity::getId)
//                .collect(Collectors.toList());
//
//        Map<Long, Long> positionCountMap = new HashMap<>();
//        if (!cycleIds.isEmpty()) {
//            List<Object[]> counts = assignmentRepository.countDistinctPositionsByCycleIds(cycleIds);
//            for (Object[] row : counts) {
//                positionCountMap.put((Long) row[0], (Long) row[1]);
//            }
//        }
//
//        return cycles.stream()
//                .sorted((a, b) -> b.getStartDate().compareTo(a.getStartDate()))
//                .map(cycle -> {
//                    AppraisalCycleDto dto = convertToDto(cycle);
//                    dto.setAssignmentCount(positionCountMap.getOrDefault(cycle.getId(), 0L).intValue());
//                    return dto;
//                })
//                .collect(Collectors.toList());
//    }
//
//    public AppraisalCycleDto getCycleById(Long id) {
//        AppraisalCycleEntity cycle = cycleRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));
//
//        AppraisalCycleDto dto = convertToDto(cycle);
//
//        // ✅ Unique Position Count
//        long count = assignmentRepository.countDistinctPositionsByCycleId(id);
//        dto.setAssignmentCount((int) count);
//
//        return dto;
//    }
//
//    public List<AppraisalCycleDto> getCycleVersions(Long cycleId) {
//        AppraisalCycleEntity cycle = cycleRepository.findById(cycleId)
//                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));
//
//        return cycleRepository.findAllVersionsByName(cycle.getName())
//                .stream()
//                .map(this::convertToDto)
//                .collect(Collectors.toList());
//    }
//
//    @Transactional
//    public AppraisalCycleDto softDeleteCycle(Long id) {
//        AppraisalCycleEntity cycle = cycleRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));
//        
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentAdmin = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("Admin not found"));
//        
//        // ✅ DRAFT မှာပဲ Delete လုပ်ခွင့်ပေး
//        if (!"DRAFT".equals(cycle.getStatus())) {
//            throw new RuntimeException("Only DRAFT cycles can be deleted. Current status: " + cycle.getStatus());
//        }
//        
//        // ✅ Soft Delete - isActive = false
//        cycle.setIsActive(false);
//        cycle.setDeletedAt(LocalDateTime.now());
//        cycle.setDeletedByAdmin(currentAdmin);
//        
//        AppraisalCycleEntity savedCycle = cycleRepository.save(cycle);
//        
//        log.info("🗑️ Soft deleted cycle: {} (id: {}) by Admin: {}", 
//                savedCycle.getName(), savedCycle.getId(), currentAdmin.getEmail());
//        
//        return convertToDto(savedCycle);
//    }
//
//    // ==================== RESTORE ====================
//
//    /**
//     * ♻️ Restore - Trash ထဲက Cycle ကို ပြန်ယူမယ်
//     * DRAFT status နဲ့ ပြန်သွားမယ်
//     */
//    @Transactional
//    public AppraisalCycleDto restoreCycle(Long id) {
//        AppraisalCycleEntity cycle = cycleRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));
//        
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentAdmin = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("Admin not found"));
//        
//        // ✅ Trash ထဲမှာပဲ Restore လုပ်ခွင့်ပေး
//        if (cycle.getIsActive() != null && cycle.getIsActive()) {
//            throw new RuntimeException("Cycle is not in trash. Cannot restore.");
//        }
//        
//        // ✅ Restore → DRAFT Status
//        cycle.setIsActive(true);
//        cycle.setStatus("DRAFT");
//        cycle.setManuallyClosed(false);
//        cycle.setCloseReason(null);
//        cycle.setClosedByAdmin(null);
//        cycle.setClosedAt(null);
//        cycle.setDeletedAt(null);
//        cycle.setDeletedByAdmin(null);
//        cycle.setRestoredAt(LocalDateTime.now());
//        cycle.setRestoredByAdmin(currentAdmin);
//        
//        AppraisalCycleEntity savedCycle = cycleRepository.save(cycle);
//        
//        log.info("♻️ Restored cycle: {} (id: {}) by Admin: {}", 
//                savedCycle.getName(), savedCycle.getId(), currentAdmin.getEmail());
//        
//        return convertToDto(savedCycle);
//    }
//    // ==================== DTO CONVERTER ====================
//
//    public AppraisalCycleDto convertToDto(AppraisalCycleEntity entity) {
//        AppraisalCycleDto dto = modelMapper.map(entity, AppraisalCycleDto.class);
//
//        // ==================== PERIOD TYPE ====================
//        if (entity.getPeriodDays() != null) {
//            int days = entity.getPeriodDays();
//            if (days >= 350 && days <= 366) {
//                dto.setPeriodType("ANNUAL");
//            } else if (days >= 175 && days <= 184) {
//                dto.setPeriodType("SEMI_ANNUAL");
//            } else if (days >= 85 && days <= 92) {
//                dto.setPeriodType("QUARTER");
//            } else {
//                dto.setPeriodType("CUSTOM");
//            }
//        } else {
//            dto.setPeriodType("CUSTOM");
//        }
//
//        // ==================== CREATED BY ADMIN ====================
//        if (entity.getCreatedByAdmin() != null) {
//            dto.setCreatedByAdminId(entity.getCreatedByAdmin().getId());
//            dto.setCreatedByAdminName(entity.getCreatedByAdmin().getStaffName());
//        }
//
//        // ==================== MANUAL CLOSE FIELDS ====================
//        dto.setManuallyClosed(entity.getManuallyClosed());
//        dto.setClosedAt(entity.getClosedAt());
//        dto.setCloseReason(entity.getCloseReason());
//
//        if (entity.getClosedByAdmin() != null) {
//            dto.setClosedByAdminName(entity.getClosedByAdmin().getStaffName());
//        }
//
//        // ==================== SOFT DELETE FIELDS ====================
//        // ✅ isActive Field - ModelMapper က အလိုလျောက် map လုပ်ပေးပေမယ့် 
//        // Explicit ထည့်တာက ပိုစိတ်ချရပါတယ်
//        if (entity.getIsActive() != null) {
//            dto.setIsActive(entity.getIsActive());
//        } else {
//            // Null ဆိုရင် true လို့ သတ်မှတ် (Existing Records အတွက်)
//            dto.setIsActive(true);
//        }
//
//        // ==================== VERSION ====================
//        // ModelMapper က လုပ်ပေးပေမယ့် Explicit ထည့်တာက ပိုကောင်းပါတယ်
//        dto.setVersion(entity.getVersion());
//
//        return dto;
//    }
//    //THH
//    public List<CycleOptionDTO> getAllCycleOptions() {
//        return cycleRepository.findAllCycleOptions();
//}
//}

package com.spring.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.dto.AppraisalCycleDto;
import com.spring.dto.CreateAppraisalCycleDto;
import com.spring.dto.CycleOptionDTO;
import com.spring.model.AppraisalCycleEntity;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalAssignmentRepository;
import com.spring.repository.AppraisalCycleRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class AppraisalCycleService {

    private final AppraisalCycleRepository cycleRepository;
    private final UserRepository userRepository;
    private final AppraisalAssignmentRepository assignmentRepository;
    private final ModelMapper modelMapper;
    private final CycleNotificationService cycleNotificationService;
    private final AuditLogService auditLogService;  // ✅ Added for audit logging

    // ==================== CREATE ====================

    @Transactional
    public AppraisalCycleDto createAppraisalCycle(CreateAppraisalCycleDto createDto) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        if (createDto.getStartDate().isAfter(createDto.getEndDate())) {
            throw new RuntimeException("Start date must be before end date");
        }

        if (cycleRepository.findByName(createDto.getName()).isPresent()) {
            throw new RuntimeException("Cycle name already exists");
        }

        AppraisalCycleEntity cycle = AppraisalCycleEntity.builder()
                .name(createDto.getName())
                .version(1)
                .startDate(createDto.getStartDate())
                .endDate(createDto.getEndDate())
                .status("DRAFT")
                .manuallyClosed(false)
                .createdByAdmin(currentAdmin)
                .createdAt(LocalDateTime.now())
                .build();

        cycle.calculatePeriodDays();

        AppraisalCycleEntity savedCycle = cycleRepository.save(cycle);
        log.info("📝 Created new appraisal cycle: {} v{} by admin: {}",
                savedCycle.getName(), savedCycle.getVersion(), currentAdmin.getEmail());

        // ✅ Audit Log: CREATE
        auditLogService.logWithDetails(
            currentAdmin,
            "APPRAISAL_CYCLE",
            "CREATE",
            savedCycle.getId(),
            null,
            String.format("Name: %s, Start Date: %s, End Date: %s, Version: %d", 
                savedCycle.getName(), savedCycle.getStartDate(), savedCycle.getEndDate(), savedCycle.getVersion()),
            "Created new appraisal cycle"
        );

        return convertToDto(savedCycle);
    }

    // ==================== UPDATE (DRAFT ONLY) ====================

    /**
     * ✅ DRAFT Status မှာပဲ Edit လုပ်ခွင့်ပေးမယ်
     * Version အသစ် မဖန်တီးတော့ဘဲ Update လုပ်မယ်
     */
    @Transactional
    public AppraisalCycleDto updateCycleDates(Long id, LocalDate startDate, LocalDate endDate) {
        AppraisalCycleEntity cycle = cycleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));

        // ✅ DRAFT status မှာပဲ Edit လုပ်ခွင့်ပေးမယ်
        if (!"DRAFT".equals(cycle.getStatus())) {
            throw new RuntimeException("Only DRAFT cycles can be edited. Current status: " + cycle.getStatus());
        }

        if (startDate.isAfter(endDate)) {
            throw new RuntimeException("Start date must be before end date");
        }

        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        // Capture old values for audit
        String oldValues = String.format("Start Date: %s, End Date: %s, Period Days: %d", 
            cycle.getStartDate(), cycle.getEndDate(), cycle.getPeriodDays());

        // Version အသစ် မဖန်တီးတော့ဘဲ အဲဒီ Record ကိုပဲ Update လုပ်မယ်
        cycle.setStartDate(startDate);
        cycle.setEndDate(endDate);
        cycle.calculatePeriodDays();

        AppraisalCycleEntity savedCycle = cycleRepository.save(cycle);

        log.info("📝 Updated cycle: {} (id: {}) by admin: {}",
                savedCycle.getName(), savedCycle.getId(), currentAdmin.getEmail());

        // ✅ Audit Log: UPDATE
        auditLogService.logWithDetails(
            currentAdmin,
            "APPRAISAL_CYCLE",
            "UPDATE",
            savedCycle.getId(),
            oldValues,
            String.format("Start Date: %s, End Date: %s, Period Days: %d", 
                savedCycle.getStartDate(), savedCycle.getEndDate(), savedCycle.getPeriodDays()),
            "Updated cycle dates"
        );

        return convertToDto(savedCycle);
    }

    // ==================== ACTIVATE (DRAFT → ACTIVE) ====================

    /**
     * ✅ DRAFT → ACTIVE (Early Start / Manual Activate)
     * startDate မရောက်သေးရင်လည်း Permission ရှိသူက ACTIVATE လုပ်လို့ရမယ်
     */
    @Transactional
    public AppraisalCycleDto activateCycle(Long id) {
        AppraisalCycleEntity cycle = cycleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));

        // Only DRAFT can be activated
        if (!"DRAFT".equals(cycle.getStatus())) {
            throw new RuntimeException("Only DRAFT cycles can be activated. Current status: " + cycle.getStatus());
        }

        // Check if any other ACTIVE cycle exists
        List<AppraisalCycleEntity> activeCycles = cycleRepository.findActiveCycles();
        boolean hasOtherActiveCycle = activeCycles.stream()
                .anyMatch(c -> !c.getId().equals(id));

        if (hasOtherActiveCycle) {
            throw new RuntimeException("Another cycle is already active. Please close it first.");
        }

        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        String oldStatus = cycle.getStatus();
        String oldValues = String.format("Status: %s, Start Date: %s, End Date: %s", 
            cycle.getStatus(), cycle.getStartDate(), cycle.getEndDate());

        cycle.setStatus("ACTIVE");
        cycle.setManuallyClosed(false);

        AppraisalCycleEntity updatedCycle = cycleRepository.save(cycle);

        log.info("🚀 Activated appraisal cycle: {} v{}", updatedCycle.getName(), updatedCycle.getVersion());

        // ✅ Audit Log: ACTIVATE
        auditLogService.logWithDetails(
            currentAdmin,
            "APPRAISAL_CYCLE",
            "ACTIVATE",
            updatedCycle.getId(),
            oldValues,
            String.format("Status: ACTIVE, Start Date: %s, End Date: %s", 
                updatedCycle.getStartDate(), updatedCycle.getEndDate()),
            "Activated appraisal cycle"
        );

        // ✅ Send Notifications
        try {
            cycleNotificationService.notifyCycleStarted(updatedCycle);
        } catch (Exception e) {
            log.warn("Failed to send notifications: {}", e.getMessage());
        }

        return convertToDto(updatedCycle);
    }

    // ==================== CLOSE (Normal Close) ====================

    @Transactional
    public AppraisalCycleDto closeCycle(Long id) {
        AppraisalCycleEntity cycle = cycleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));

        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        String oldStatus = cycle.getStatus();
        String oldValues = String.format("Status: %s", cycle.getStatus());

        cycle.setStatus("CLOSED");
        cycle.setClosedAt(LocalDateTime.now());

        AppraisalCycleEntity updatedCycle = cycleRepository.save(cycle);

        log.info("🔒 Closed appraisal cycle: {} v{}", updatedCycle.getName(), updatedCycle.getVersion());

        // ✅ Audit Log: CLOSE
        auditLogService.logWithDetails(
            currentAdmin,
            "APPRAISAL_CYCLE",
            "CLOSE",
            updatedCycle.getId(),
            oldValues,
            "Status: CLOSED",
            "Closed appraisal cycle (normal close)"
        );

        // ✅ Send Notifications
        try {
            cycleNotificationService.notifyCycleClosed(updatedCycle);
        } catch (Exception e) {
            log.warn("Failed to send notifications: {}", e.getMessage());
        }

        return convertToDto(updatedCycle);
    }

    // ==================== MANUAL CLOSE ====================

    /**
     * ✅ Manual Close (ACTIVE → CLOSED)
     * Permission ရှိသူက endDate မတိုင်ခင် Close လုပ်ခွင့်ရှိမယ်
     */
    @Transactional
    public AppraisalCycleDto manuallyCloseCycle(Long id, String reason) {
        AppraisalCycleEntity cycle = cycleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));

        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        if ("CLOSED".equals(cycle.getStatus())) {
            throw new RuntimeException("Cycle is already closed");
        }

        String oldStatus = cycle.getStatus();
        String oldValues = String.format("Status: %s, Start Date: %s, End Date: %s", 
            cycle.getStatus(), cycle.getStartDate(), cycle.getEndDate());

        cycle.setStatus("CLOSED");
        cycle.setManuallyClosed(true);
        cycle.setClosedAt(LocalDateTime.now());
        cycle.setClosedByAdmin(currentAdmin);
        cycle.setCloseReason(reason);

        AppraisalCycleEntity updatedCycle = cycleRepository.save(cycle);

        log.info("🔒 Cycle manually closed: {} v{} by Admin: {}, Reason: {}",
                cycle.getName(), cycle.getVersion(), currentAdmin.getEmail(), reason);

        // ✅ Audit Log: MANUAL_CLOSE
        auditLogService.logWithDetails(
            currentAdmin,
            "APPRAISAL_CYCLE",
            "MANUAL_CLOSE",
            updatedCycle.getId(),
            oldValues,
            String.format("Status: CLOSED, Close Reason: %s, Closed By: %s", 
                reason, currentAdmin.getStaffName()),
            "Manually closed appraisal cycle: " + reason
        );

        // ✅ Send Notifications
        try {
            cycleNotificationService.notifyCycleClosed(updatedCycle);
        } catch (Exception e) {
            log.warn("Failed to send notifications: {}", e.getMessage());
        }

        return convertToDto(updatedCycle);
    }

    // ==================== REOPEN (CLOSED → DRAFT) ====================

    /**
     * ✅ Reopen (CLOSED → DRAFT)
     * Manual Close လုပ်ထားတာကိုလည်း ပြန်သုံးခွင့်ပေးမယ်
     * Reopen လုပ်ရင် DRAFT ပြန်ဖြစ်မယ်၊ Edit Dates ပြန်လုပ်လို့ရမယ်၊
     * ပြီးမှ ACTIVATE ပြန်လုပ်ရမယ်
     */
    @Transactional
    public AppraisalCycleDto reopenCycle(Long id) {
        AppraisalCycleEntity cycle = cycleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));

        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        // Only CLOSED cycles can be reopened
        if (!"CLOSED".equals(cycle.getStatus())) {
            throw new RuntimeException("Only CLOSED cycles can be reopened. Current status: " + cycle.getStatus());
        }

        String oldStatus = cycle.getStatus();
        String oldValues = String.format("Status: %s, Closed At: %s, Closed By: %s, Close Reason: %s", 
            cycle.getStatus(), 
            cycle.getClosedAt(), 
            cycle.getClosedByAdmin() != null ? cycle.getClosedByAdmin().getStaffName() : "N/A",
            cycle.getCloseReason());

        // ✅ Reopen → DRAFT (Not ACTIVE)
        cycle.setStatus("DRAFT");
        cycle.setManuallyClosed(false);
        cycle.setReopenedAt(LocalDateTime.now());
        cycle.setReopenedByAdmin(currentAdmin);

        // ✅ Clear close-related fields so it can be reused
        cycle.setCloseReason(null);
        cycle.setClosedByAdmin(null);
        cycle.setClosedAt(null);

        AppraisalCycleEntity updatedCycle = cycleRepository.save(cycle);

        log.info("🔓 Cycle reopened as DRAFT: {} v{} by Admin: {}",
                cycle.getName(), cycle.getVersion(), currentAdmin.getEmail());

        // ✅ Audit Log: REOPEN
        auditLogService.logWithDetails(
            currentAdmin,
            "APPRAISAL_CYCLE",
            "REOPEN",
            updatedCycle.getId(),
            oldValues,
            String.format("Status: DRAFT, Reopened At: %s, Reopened By: %s", 
                LocalDateTime.now(), currentAdmin.getStaffName()),
            "Reopened closed cycle"
        );

        return convertToDto(updatedCycle);
    }

    // ==================== AUTO START (Scheduler) ====================
    /**
     * 🤖 Auto Start - နေ့စဉ် မနက် ၆:၀၀ နာရီတိုင်း run မယ်
     * startDate ရောက်တဲ့ DRAFT cycle တွေကို ACTIVE လုပ်ပေးမယ်
     */
    @Transactional
    @Scheduled(cron = "0 0 6 * * *")
    public void autoStartCycles() {
        LocalDate today = LocalDate.now();

        List<AppraisalCycleEntity> readyToStart = cycleRepository
                .findByStatusAndStartDateLessThanEqual("DRAFT", today);

        int startedCount = 0;
        for (AppraisalCycleEntity cycle : readyToStart) {
            List<AppraisalCycleEntity> activeCycles = cycleRepository.findActiveCycles();
            boolean hasActive = activeCycles.stream()
                    .anyMatch(c -> !c.getId().equals(cycle.getId()));

            if (hasActive) {
                log.warn("⚠️ Cannot auto-start cycle '{}' v{} - another cycle is already ACTIVE",
                        cycle.getName(), cycle.getVersion());
                continue;
            }

            String oldStatus = cycle.getStatus();
            String oldValues = String.format("Status: %s, Start Date: %s", cycle.getStatus(), cycle.getStartDate());

            cycle.setStatus("ACTIVE");
            cycle.setManuallyClosed(false);
            cycleRepository.save(cycle);
            startedCount++;

            log.info("🤖 Auto-started cycle: '{}' v{} (startDate: {})",
                    cycle.getName(), cycle.getVersion(), cycle.getStartDate());

            // ✅ Audit Log: AUTO_START (using null for system user)
            auditLogService.logWithDetails(
                null,
                "APPRAISAL_CYCLE",
                "AUTO_START",
                cycle.getId(),
                oldValues,
                String.format("Status: ACTIVE, Auto-started at: %s", LocalDateTime.now()),
                "Auto-started by scheduler on start date"
            );

            // ✅ Send Notifications
            try {
                cycleNotificationService.notifyCycleStarted(cycle);
            } catch (Exception e) {
                log.warn("Failed to send notifications: {}", e.getMessage());
            }
        }

        if (startedCount > 0) {
            log.info("🤖 Auto-started {} cycle(s)", startedCount);
        }
    }

    // ==================== AUTO CLOSE (Scheduler) ====================

    /**
     * 🤖 Auto Close - နေ့စဉ် ည ၁၂:၀၀ နာရီတိုင်း run မယ်
     * endDate ကျော်သွားတဲ့ ACTIVE cycle တွေကို CLOSED လုပ်ပေးမယ်
     */
    @Transactional
    @Scheduled(cron = "0 0 0 * * *")
    public void autoCloseExpiredCycles() {
        LocalDate today = LocalDate.now();
        List<AppraisalCycleEntity> expiredCycles = cycleRepository.findActiveCyclesWithEndDateBefore(today);

        int closedCount = 0;
        for (AppraisalCycleEntity cycle : expiredCycles) {
            String oldStatus = cycle.getStatus();
            String oldValues = String.format("Status: %s, End Date: %s", cycle.getStatus(), cycle.getEndDate());

            cycle.setStatus("CLOSED");
            cycle.setManuallyClosed(false);
            cycle.setClosedAt(LocalDateTime.now());
            cycleRepository.save(cycle);
            closedCount++;

            log.info("🤖 Cycle auto-closed (expired): {} v{} (end date: {})",
                    cycle.getName(), cycle.getVersion(), cycle.getEndDate());

            // ✅ Audit Log: AUTO_CLOSE (using null for system user)
            auditLogService.logWithDetails(
                null,
                "APPRAISAL_CYCLE",
                "AUTO_CLOSE",
                cycle.getId(),
                oldValues,
                String.format("Status: CLOSED, Auto-closed at: %s", LocalDateTime.now()),
                "Auto-closed by scheduler after end date"
            );

            // ✅ Send Notifications
            try {
                cycleNotificationService.notifyCycleClosed(cycle);
            } catch (Exception e) {
                log.warn("Failed to send notifications: {}", e.getMessage());
            }
        }

        if (closedCount > 0) {
            log.info("🤖 Auto-closed {} expired cycles", closedCount);
        }
    }

    // ==================== READ METHODS ====================

//    public List<AppraisalCycleDto> getAllCycles() {
//        // ✅ Active + Trash အားလုံး ယူမယ် (isActive = true နဲ့ false အားလုံး)
//        List<AppraisalCycleEntity> cycles = cycleRepository.findAll();
//
//        // ✅ Unique Position Count
//        List<Long> cycleIds = cycles.stream()
//                .map(AppraisalCycleEntity::getId)
//                .collect(Collectors.toList());
//
//        Map<Long, Long> positionCountMap = new HashMap<>();
//        if (!cycleIds.isEmpty()) {
//            List<Object[]> counts = assignmentRepository.countDistinctPositionsByCycleIds(cycleIds);
//            for (Object[] row : counts) {
//                Long cycleId = (Long) row[0];
//                Long count = (Long) row[1];
//                positionCountMap.put(cycleId, count);
//            }
//        }
//
//        return cycles.stream()
//                .sorted((a, b) -> b.getStartDate().compareTo(a.getStartDate()))
//                .map(cycle -> {
//                    AppraisalCycleDto dto = convertToDto(cycle);
//                    dto.setAssignmentCount(positionCountMap.getOrDefault(cycle.getId(), 0L).intValue());
//                    return dto;
//                })
//                .collect(Collectors.toList());
//    }
    public List<AppraisalCycleDto> getAllCycles() {
        List<AppraisalCycleEntity> cycles = cycleRepository.findAll();

        List<Long> cycleIds = cycles.stream()
                .map(AppraisalCycleEntity::getId)
                .collect(Collectors.toList());

        Map<Long, Long> positionCountMap = new HashMap<>();
        if (!cycleIds.isEmpty()) {
            List<Object[]> counts = assignmentRepository.countDistinctPositionsByCycleIds(cycleIds);
            for (Object[] row : counts) {
                Long cycleId = (Long) row[0];
                Long count = (Long) row[1];
                positionCountMap.put(cycleId, count);
            }
        }

        return cycles.stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))  // ← Changed to createdAt
                .map(cycle -> {
                    AppraisalCycleDto dto = convertToDto(cycle);
                    dto.setAssignmentCount(positionCountMap.getOrDefault(cycle.getId(), 0L).intValue());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    public List<AppraisalCycleDto> getActiveCycles() {
        List<AppraisalCycleEntity> cycles = cycleRepository.findActiveCycles();

        List<Long> cycleIds = cycles.stream()
                .map(AppraisalCycleEntity::getId)
                .collect(Collectors.toList());

        Map<Long, Long> positionCountMap = new HashMap<>();
        if (!cycleIds.isEmpty()) {
            List<Object[]> counts = assignmentRepository.countDistinctPositionsByCycleIds(cycleIds);
            for (Object[] row : counts) {
                positionCountMap.put((Long) row[0], (Long) row[1]);
            }
        }

        return cycles.stream()
                .map(cycle -> {
                    AppraisalCycleDto dto = convertToDto(cycle);
                    dto.setAssignmentCount(positionCountMap.getOrDefault(cycle.getId(), 0L).intValue());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AppraisalCycleDto> getCyclesByType(String periodType) {
        List<AppraisalCycleEntity> cycles;

        switch (periodType.toUpperCase()) {
            case "ANNUAL":
                cycles = cycleRepository.findByPeriodDaysBetween(350, 366);
                break;
            case "SEMI_ANNUAL":
                cycles = cycleRepository.findByPeriodDaysBetween(175, 184);
                break;
            case "QUARTER":
                cycles = cycleRepository.findByPeriodDaysBetween(85, 92);
                break;
            case "CUSTOM":
                cycles = cycleRepository.findByIsCustomTrue();
                break;
            default:
                cycles = cycleRepository.findAll();
                break;
        }

        List<Long> cycleIds = cycles.stream()
                .map(AppraisalCycleEntity::getId)
                .collect(Collectors.toList());

        Map<Long, Long> positionCountMap = new HashMap<>();
        if (!cycleIds.isEmpty()) {
            List<Object[]> counts = assignmentRepository.countDistinctPositionsByCycleIds(cycleIds);
            for (Object[] row : counts) {
                positionCountMap.put((Long) row[0], (Long) row[1]);
            }
        }

        return cycles.stream()
                .sorted((a, b) -> b.getStartDate().compareTo(a.getStartDate()))
                .map(cycle -> {
                    AppraisalCycleDto dto = convertToDto(cycle);
                    dto.setAssignmentCount(positionCountMap.getOrDefault(cycle.getId(), 0L).intValue());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    public AppraisalCycleDto getCycleById(Long id) {
        AppraisalCycleEntity cycle = cycleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));

        AppraisalCycleDto dto = convertToDto(cycle);

        // ✅ Unique Position Count
        long count = assignmentRepository.countDistinctPositionsByCycleId(id);
        dto.setAssignmentCount((int) count);

        return dto;
    }

    public List<AppraisalCycleDto> getCycleVersions(Long cycleId) {
        AppraisalCycleEntity cycle = cycleRepository.findById(cycleId)
                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));

        return cycleRepository.findAllVersionsByName(cycle.getName())
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public AppraisalCycleDto softDeleteCycle(Long id) {
        AppraisalCycleEntity cycle = cycleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));
        
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        
        // ✅ DRAFT မှာပဲ Delete လုပ်ခွင့်ပေး
        if (!"DRAFT".equals(cycle.getStatus())) {
            throw new RuntimeException("Only DRAFT cycles can be deleted. Current status: " + cycle.getStatus());
        }
        
        String oldValues = String.format("Name: %s, Status: %s, Start Date: %s, End Date: %s, isActive: %s", 
            cycle.getName(), cycle.getStatus(), cycle.getStartDate(), cycle.getEndDate(), cycle.getIsActive());
        
        // ✅ Soft Delete - isActive = false
        cycle.setIsActive(false);
        cycle.setDeletedAt(LocalDateTime.now());
        cycle.setDeletedByAdmin(currentAdmin);
        
        AppraisalCycleEntity savedCycle = cycleRepository.save(cycle);
        
        log.info("🗑️ Soft deleted cycle: {} (id: {}) by Admin: {}", 
                savedCycle.getName(), savedCycle.getId(), currentAdmin.getEmail());
        
        // ✅ Audit Log: SOFT_DELETE
        auditLogService.logWithDetails(
            currentAdmin,
            "APPRAISAL_CYCLE",
            "SOFT_DELETE",
            savedCycle.getId(),
            oldValues,
            String.format("isActive: false, Deleted At: %s, Deleted By: %s", 
                LocalDateTime.now(), currentAdmin.getStaffName()),
            "Soft deleted cycle (moved to trash)"
        );
        
        return convertToDto(savedCycle);
    }

    // ==================== RESTORE ====================

    /**
     * ♻️ Restore - Trash ထဲက Cycle ကို ပြန်ယူမယ်
     * DRAFT status နဲ့ ပြန်သွားမယ်
     */
    @Transactional
    public AppraisalCycleDto restoreCycle(Long id) {
        AppraisalCycleEntity cycle = cycleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));
        
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        
        // ✅ Trash ထဲမှာပဲ Restore လုပ်ခွင့်ပေး
        if (cycle.getIsActive() != null && cycle.getIsActive()) {
            throw new RuntimeException("Cycle is not in trash. Cannot restore.");
        }
        
        String oldValues = String.format("isActive: %s, Status: %s, Deleted At: %s", 
            cycle.getIsActive(), cycle.getStatus(), cycle.getDeletedAt());
        
        // ✅ Restore → DRAFT Status
        cycle.setIsActive(true);
        cycle.setStatus("DRAFT");
        cycle.setManuallyClosed(false);
        cycle.setCloseReason(null);
        cycle.setClosedByAdmin(null);
        cycle.setClosedAt(null);
        cycle.setDeletedAt(null);
        cycle.setDeletedByAdmin(null);
        cycle.setRestoredAt(LocalDateTime.now());
        cycle.setRestoredByAdmin(currentAdmin);
        
        AppraisalCycleEntity savedCycle = cycleRepository.save(cycle);
        
        log.info("♻️ Restored cycle: {} (id: {}) by Admin: {}", 
                savedCycle.getName(), savedCycle.getId(), currentAdmin.getEmail());
        
        // ✅ Audit Log: RESTORE
        auditLogService.logWithDetails(
            currentAdmin,
            "APPRAISAL_CYCLE",
            "RESTORE",
            savedCycle.getId(),
            oldValues,
            String.format("isActive: true, Status: DRAFT, Restored At: %s, Restored By: %s", 
                LocalDateTime.now(), currentAdmin.getStaffName()),
            "Restored cycle from trash"
        );
        
        return convertToDto(savedCycle);
    }

    // ==================== DTO CONVERTER ====================

    public AppraisalCycleDto convertToDto(AppraisalCycleEntity entity) {
        AppraisalCycleDto dto = modelMapper.map(entity, AppraisalCycleDto.class);

        // ==================== PERIOD TYPE ====================
        if (entity.getPeriodDays() != null) {
            int days = entity.getPeriodDays();
            if (days >= 350 && days <= 366) {
                dto.setPeriodType("ANNUAL");
            } else if (days >= 175 && days <= 184) {
                dto.setPeriodType("SEMI_ANNUAL");
            } else if (days >= 85 && days <= 92) {
                dto.setPeriodType("QUARTER");
            } else {
                dto.setPeriodType("CUSTOM");
            }
        } else {
            dto.setPeriodType("CUSTOM");
        }

        // ==================== CREATED BY ADMIN ====================
        if (entity.getCreatedByAdmin() != null) {
            dto.setCreatedByAdminId(entity.getCreatedByAdmin().getId());
            dto.setCreatedByAdminName(entity.getCreatedByAdmin().getStaffName());
        }

        // ==================== MANUAL CLOSE FIELDS ====================
        dto.setManuallyClosed(entity.getManuallyClosed());
        dto.setClosedAt(entity.getClosedAt());
        dto.setCloseReason(entity.getCloseReason());

        if (entity.getClosedByAdmin() != null) {
            dto.setClosedByAdminName(entity.getClosedByAdmin().getStaffName());
        }

        // ==================== SOFT DELETE FIELDS ====================
        // ✅ isActive Field - ModelMapper က အလိုလျောက် map လုပ်ပေးပေမယ့် 
        // Explicit ထည့်တာက ပိုစိတ်ချရပါတယ်
        if (entity.getIsActive() != null) {
            dto.setIsActive(entity.getIsActive());
        } else {
            // Null ဆိုရင် true လို့ သတ်မှတ် (Existing Records အတွက်)
            dto.setIsActive(true);
        }

        // ==================== VERSION ====================
        // ModelMapper က လုပ်ပေးပေမယ့် Explicit ထည့်တာက ပိုကောင်းပါတယ်
        dto.setVersion(entity.getVersion());

        return dto;
    }
    
    //THH
    public List<CycleOptionDTO> getAllCycleOptions() {
        return cycleRepository.findAllCycleOptions();
    }
}