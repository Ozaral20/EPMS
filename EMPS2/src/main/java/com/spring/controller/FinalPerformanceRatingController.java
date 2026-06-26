package com.spring.controller;

import com.spring.dto.AppraisalResultSummaryDTO;
import com.spring.dto.FinalPerformanceRatingDTO;
import com.spring.service.FinalPerformanceRatingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/v1/appraisal/results")
@RequiredArgsConstructor
public class FinalPerformanceRatingController {

    private final FinalPerformanceRatingService finalRatingService;

    /**
     * ✅ Calculate & save final rating (called after appraisal lock)
     */
    @PostMapping("/calculate/{employeeId}/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('Appraisal:UPDATE', 'Appraisal:CREATE')")
    public ResponseEntity<FinalPerformanceRatingDTO> calculateFinalRating(
            @PathVariable Long employeeId,
            @PathVariable Long cycleId) {
        log.info("📊 Calculating final rating for employee: {}, cycle: {}", employeeId, cycleId);
        return ResponseEntity.ok(finalRatingService.calculateAndSaveFinalRating(employeeId, cycleId));
    }

    /**
     * ✅ Get final rating by employee and cycle
     */
    @GetMapping("/{employeeId}/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('Appraisal:READ', 'Appraisal:READ_OWN', 'Appraisal:READ_TEAM', 'Appraisal:READ_ALL')")
    public ResponseEntity<FinalPerformanceRatingDTO> getFinalRating(
            @PathVariable Long employeeId,
            @PathVariable Long cycleId) {
        FinalPerformanceRatingDTO result = finalRatingService.getFinalRating(employeeId, cycleId);
        return result != null ? ResponseEntity.ok(result) : ResponseEntity.noContent().build();
    }

    /**
     * ✅ Get result summary for locked form display
     */
    @GetMapping("/summary/{employeeId}/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('Appraisal:READ', 'Appraisal:READ_OWN', 'Appraisal:READ_TEAM', 'Appraisal:READ_ALL')")
    public ResponseEntity<AppraisalResultSummaryDTO> getResultSummary(
            @PathVariable Long employeeId,
            @PathVariable Long cycleId) {
        AppraisalResultSummaryDTO summary = finalRatingService.getResultSummary(employeeId, cycleId);
        return summary != null ? ResponseEntity.ok(summary) : ResponseEntity.noContent().build();
    }
}