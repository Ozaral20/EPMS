package com.spring.controller;

import com.spring.dto.LockRequestDTO;
import com.spring.dto.LockResponseDTO;
import com.spring.dto.LockStatusDTO;
import com.spring.service.KpiManagementService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/v1/kpi/lock")
@RequiredArgsConstructor
public class KpiLockController {

    private final KpiManagementService kpiManagementService;

    // ==================== Get lock status - Any authenticated user ====================
    @GetMapping("/status/{resultId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<LockStatusDTO> getLockStatus(@PathVariable Long resultId) {
        LockStatusDTO status = kpiManagementService.getResultLockStatus(resultId);
        return ResponseEntity.ok(status);
    }

    // ==================== Admin manual lock ====================
    @PostMapping("/{resultId}/lock")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LockResponseDTO> manualLock(
            @PathVariable Long resultId,
            @RequestBody LockRequestDTO request) {
        log.info("Manual lock request for resultId: {}", resultId);
        LockResponseDTO response = kpiManagementService.adminLockResult(resultId, request.getReason());
        return ResponseEntity.ok(response);
    }

    // ==================== Admin manual unlock ====================
    @PostMapping("/{resultId}/unlock")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LockResponseDTO> manualUnlock(
            @PathVariable Long resultId,
            @RequestBody LockRequestDTO request) {
        log.info("Manual unlock request for resultId: {}", resultId);
        LockResponseDTO response = kpiManagementService.adminUnlockResult(resultId, request.getReason());
        return ResponseEntity.ok(response);
    }

    // ==================== Admin bulk unlock by cycle ====================
    @PostMapping("/cycle/{cycleId}/bulk-unlock")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> bulkUnlockByCycle(
            @PathVariable Long cycleId,
            @RequestBody LockRequestDTO request) {
        log.info("Bulk unlock request for cycleId: {}", cycleId);
        int unlockedCount = kpiManagementService.adminBulkUnlockByCycle(cycleId, request.getReason());
        return ResponseEntity.ok(Map.of(
            "success", true,
            "unlockedCount", unlockedCount,
            "message", String.format("Unlocked %d results", unlockedCount)
        ));
    }
}