package com.spring.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.AppraisalResponseDTO;
import com.spring.dto.HRReviewRequestDTO;
import com.spring.dto.SaveAppraisalRequestDTO;
import com.spring.service.AppraisalResponseService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/appraisal/responses")
@RequiredArgsConstructor
@Tag(name = "Appraisal Response Management", description = "APIs for managing appraisal responses")
public class AppraisalResponseController {

    private final AppraisalResponseService responseService;

    // ==================== CREATE / UPDATE ====================

    @PostMapping("/draft")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:CREATE') or hasAuthority('Appraisal:UPDATE')")
    @Operation(summary = "Save appraisal as draft")
    public ResponseEntity<AppraisalResponseDTO> saveDraft(@Valid @RequestBody SaveAppraisalRequestDTO request) {
        log.info("📝 Saving appraisal draft for employee ID: {}", request.getEmployeeId());
        AppraisalResponseDTO response = responseService.saveDraft(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/submit")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:CREATE') or hasAuthority('Appraisal:UPDATE')")
    @Operation(summary = "Submit appraisal")
    public ResponseEntity<AppraisalResponseDTO> submit(@Valid @RequestBody SaveAppraisalRequestDTO request) {
        log.info("📤 Submitting appraisal for employee ID: {}", request.getEmployeeId());
        AppraisalResponseDTO response = responseService.submit(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // ==================== READ ====================

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('Appraisal:READ', 'Appraisal:READ_TEAM', 'Appraisal:READ_ALL')")
    @Operation(summary = "Get appraisal response by ID")
    public ResponseEntity<AppraisalResponseDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(responseService.getResponseById(id));
    }

    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('Appraisal:READ', 'Appraisal:READ_TEAM', 'Appraisal:READ_ALL')")
    @Operation(summary = "Get appraisal responses by employee")
    public ResponseEntity<List<AppraisalResponseDTO>> getByEmployee(@PathVariable Long employeeId) {
        return ResponseEntity.ok(responseService.getResponsesByEmployee(employeeId));
    }

    @GetMapping("/cycle/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('Appraisal:READ', 'Appraisal:READ_TEAM', 'Appraisal:READ_ALL')")
    @Operation(summary = "Get appraisal responses by cycle")
    public ResponseEntity<List<AppraisalResponseDTO>> getByCycle(@PathVariable Long cycleId) {
        return ResponseEntity.ok(responseService.getResponsesByCycle(cycleId));
    }

    @GetMapping("/employee/{employeeId}/cycle/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('Appraisal:READ', 'Appraisal:READ_OWN', 'Appraisal:READ_TEAM', 'Appraisal:READ_ALL')")
    @Operation(summary = "Get appraisal response by employee and cycle")
    public ResponseEntity<AppraisalResponseDTO> getByEmployeeAndCycle(
            @PathVariable Long employeeId,
            @PathVariable Long cycleId) {
        AppraisalResponseDTO response = responseService.getResponseByEmployeeAndCycle(employeeId, cycleId);
        if (response == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(response);
    }
 // ==================== HR REVIEW ====================

    @PostMapping("/{id}/hr-review")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:READ_ALL') or hasAuthority('Appraisal:UPDATE')")
    @Operation(summary = "Submit HR review for an appraisal")
    public ResponseEntity<AppraisalResponseDTO> submitHRReview(
            @PathVariable Long id,
            @Valid @RequestBody HRReviewRequestDTO request) {
        log.info("📝 Submitting HR review for response: {}", id);
        AppraisalResponseDTO response = responseService.submitHRReview(id, request);
        return ResponseEntity.ok(response);
    }
 // ==================== LOCK / UNLOCK ====================

    @PutMapping("/{id}/lock")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:UPDATE')")
    @Operation(summary = "Lock an appraisal response")
    public ResponseEntity<AppraisalResponseDTO> lockResponse(
            @PathVariable Long id,
            @RequestParam(required = false, defaultValue = "Manual lock") String reason) {
        log.info("🔒 Locking appraisal response: {}", id);
        AppraisalResponseDTO response = responseService.lockResponse(id, reason);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/unlock")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:UPDATE')")
    @Operation(summary = "Unlock an appraisal response (Admin/HR only)")
    public ResponseEntity<AppraisalResponseDTO> unlockResponse(
            @PathVariable Long id,
            @RequestParam(required = false, defaultValue = "Admin unlock") String reason) {
        log.info("🔓 Unlocking appraisal response: {}", id);
        AppraisalResponseDTO response = responseService.unlockResponse(id, reason);
        return ResponseEntity.ok(response);
    }
}