package com.spring.controller;

import com.spring.dto.RatingScaleDTO;
import com.spring.service.RatingScaleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/rating-scales")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class RatingScaleController {

    private final RatingScaleService ratingScaleService;

    @GetMapping
    @PreAuthorize("hasAuthority('Rating:READ') or hasRole('ADMIN')")
    @Operation(summary = "Get all rating scales")
    public ResponseEntity<List<RatingScaleDTO>> getAllRatingScales() {
        return ResponseEntity.ok(ratingScaleService.getAllRatingScales());
    }

    // ⚠️ IMPORTANT: Put /type/{type}/all BEFORE /type/{type}
    @GetMapping("/type/{type}/all")
    @PreAuthorize("hasAuthority('Rating:READ') or hasRole('ADMIN')")
    @Operation(summary = "Get ALL rating scales by type (multiple versions)")
    public ResponseEntity<List<RatingScaleDTO>> getAllRatingScalesByType(@PathVariable String type) {
        return ResponseEntity.ok(ratingScaleService.getAllRatingScalesByType(type));
    }

    @GetMapping("/type/{type}")
    @PreAuthorize("hasAuthority('Rating:READ') or hasRole('ADMIN')")
    @Operation(summary = "Get default rating scale by type")
    public ResponseEntity<RatingScaleDTO> getRatingScaleByType(@PathVariable String type) {
        return ResponseEntity.ok(ratingScaleService.getRatingScaleByType(type));
    }

    @GetMapping("/default")
    @PreAuthorize("hasAuthority('Rating:READ') or hasRole('ADMIN')")
    @Operation(summary = "Get default rating scale (first found)")
    public ResponseEntity<RatingScaleDTO> getDefaultRatingScale() {
        return ResponseEntity.ok(ratingScaleService.getDefaultRatingScale());
    }

    @GetMapping("/default/{type}")
    @PreAuthorize("hasAuthority('Rating:READ') or hasRole('ADMIN')")
    @Operation(summary = "Get default rating scale by type")
    public ResponseEntity<RatingScaleDTO> getDefaultRatingScaleByType(@PathVariable String type) {
        RatingScaleDTO scale = ratingScaleService.getDefaultRatingScaleByType(type);
        if (scale == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(scale);
    }

    @GetMapping("/grouped")
    @PreAuthorize("hasAuthority('Rating:READ') or hasRole('ADMIN')")
    @Operation(summary = "Get all rating scales grouped by type")
    public ResponseEntity<Map<String, List<RatingScaleDTO>>> getAllRatingScalesGroupedByType() {
        return ResponseEntity.ok(ratingScaleService.getAllRatingScalesGroupedByType());
    }

    // ❌ REMOVED: /score-interpretation endpoint
    // Use /type/FEEDBACK_360 or /ranges/FEEDBACK_360 instead

    @GetMapping("/ranges/{type}")
    @PreAuthorize("hasAuthority('Rating:READ') or hasRole('ADMIN')")
    @Operation(summary = "Get parsed ranges for scale type (KPI, APPRAISAL, FEEDBACK_360, FINAL_REPORT)")
    public ResponseEntity<List<Map<String, Object>>> getRangesByType(@PathVariable String type) {
        return ResponseEntity.ok(ratingScaleService.getRangesByType(type));
    }

    @GetMapping("/rating")
    @PreAuthorize("hasAuthority('Rating:READ') or hasRole('ADMIN')")
    @Operation(summary = "Get rating label by score and optional scale type (defaults to FEEDBACK_360)")
    public ResponseEntity<String> getRatingByScore(
            @RequestParam double score,
            @RequestParam(required = false) String type) {
        if (type != null && !type.isEmpty()) {
            return ResponseEntity.ok(ratingScaleService.getRatingByScoreAndType(score, type));
        }
        return ResponseEntity.ok(ratingScaleService.getRatingByScore(score));
    }

    @GetMapping("/promotion")
    @PreAuthorize("hasAuthority('Rating:READ') or hasRole('ADMIN')")
    @Operation(summary = "Get promotion recommendation by rating (from FINAL_REPORT scale)")
    public ResponseEntity<String> getPromotionRecommendation(@RequestParam double rating) {
        return ResponseEntity.ok(ratingScaleService.getPromotionRecommendation(rating));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create rating scale (Admin only)")
    public ResponseEntity<RatingScaleDTO> createRatingScale(
            @RequestBody RatingScaleDTO dto,
            HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ratingScaleService.createRatingScale(dto, request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update rating scale (Admin only)")
    public ResponseEntity<RatingScaleDTO> updateRatingScale(
            @PathVariable Long id,
            @RequestBody RatingScaleDTO dto,
            HttpServletRequest request) {
        return ResponseEntity.ok(ratingScaleService.updateRatingScale(id, dto, request));
    }

    @GetMapping("/{id}/delete-status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Check if rating scale can be deleted (checks dependencies)")
    public ResponseEntity<Map<String, Object>> checkDeleteStatus(@PathVariable Long id) {
        return ResponseEntity.ok(ratingScaleService.checkDeleteStatus(id));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete rating scale (only if not used in other tables)")
    public ResponseEntity<?> deleteRatingScale(
            @PathVariable Long id,
            HttpServletRequest request) {
        try {
            ratingScaleService.deleteRatingScale(id, request);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of(
                    "error", e.getMessage(),
                    "status", 409,
                    "suggestion", "Use GET /{id}/delete-status to check dependencies, or use force delete"
                ));
        }
    }

    @DeleteMapping("/{id}/force")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Force delete rating scale (Admin only, use with caution)")
    public ResponseEntity<?> forceDeleteRatingScale(
            @PathVariable Long id,
            HttpServletRequest request) {
        try {
            ratingScaleService.forceDeleteRatingScale(id, request);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("error", e.getMessage(), "status", 409));
        }
    }
    
    @GetMapping("/self-assessment")
    @PreAuthorize("hasAuthority('Rating:READ') or hasRole('ADMIN')")
    @Operation(summary = "Get self-assessment rating label by score")
    public ResponseEntity<String> getSelfAssessmentRating(@RequestParam double score) {
        return ResponseEntity.ok(ratingScaleService.getRatingByScoreAndType(score, "Self Assessment"));
    }
}
