package com.spring.controller;

import com.spring.dto.*;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalCycleRepository;
import com.spring.model.AppraisalCycleEntity;
import com.spring.model.EmployeePermissionEntity;
import com.spring.service.PromotionRecommendationService;
import com.spring.service.UserService;
import com.spring.service.AuditLogService;
import com.spring.utils.PromotionRecommendationExcelUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/v1/reports/promotion-recommendation")
@CrossOrigin(origins = "*")
public class PromotionRecommendationController {

    private static final DateTimeFormatter FILE_DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss");

    @Autowired
    private PromotionRecommendationService recommendationService;

    @Autowired
    private UserService userService;

    @Autowired
    private AuditLogService auditLogService;

    @Autowired
    private PromotionRecommendationExcelUtil excelUtil;
    
    @Autowired
    private AppraisalCycleRepository appraisalCycleRepository;

    // ==================== HELPER METHODS ====================
    
    /**
     * ✅ Check if user has CREATE_ALL permission (full access)
     */
    private boolean hasCreateAllPermission(UserEntity user) {
        if (user == null) return false;
        
        if (user.getRole() != null && "ADMIN".equalsIgnoreCase(user.getRole().getName())) {
            return true;
        }
        
        if (user.getEmployeePermissions() != null) {
            for (EmployeePermissionEntity perm : user.getEmployeePermissions()) {
                if (perm.getPermission() != null && perm.getAction() != null && "GRANT".equals(perm.getAction())) {
                    if ("Reporting".equals(perm.getPermission().getModule()) && 
                        "CREATE_ALL".equals(perm.getPermission().getAction())) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    /**
     * ✅ Check if user has READ_ALL permission (view only)
     */
    private boolean hasReadAllPermission(UserEntity user) {
        if (user == null) return false;
        
        if (user.getRole() != null && "ADMIN".equalsIgnoreCase(user.getRole().getName())) {
            return true;
        }
        
        if (user.getEmployeePermissions() != null) {
            for (EmployeePermissionEntity perm : user.getEmployeePermissions()) {
                if (perm.getPermission() != null && perm.getAction() != null && "GRANT".equals(perm.getAction())) {
                    if ("Reporting".equals(perm.getPermission().getModule()) && 
                        "READ_ALL".equals(perm.getPermission().getAction())) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    /**
     * ✅ Check if user has any access (READ_ALL or CREATE_ALL)
     */
    private boolean hasAnyAccess(UserEntity user) {
        return hasReadAllPermission(user) || hasCreateAllPermission(user);
    }

    // ==================== GENERATE RECOMMENDATIONS ====================
    
    /**
     * Generate recommendations for a cycle - CREATE_ALL only
     */
    @PostMapping("/generate/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL')")
    public ResponseEntity<List<PromotionRecommendationDTO>> generateRecommendations(
            @PathVariable Long cycleId,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {
        
        log.info("=== Generate Promotion Recommendations for Cycle: {} ===", cycleId);
        
        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());
        
        if (!hasCreateAllPermission(currentUser)) {
            throw new RuntimeException("Access denied: You don't have permission to generate recommendations");
        }
        
        List<PromotionRecommendationDTO> recommendations = 
            recommendationService.generateRecommendationsForCycle(cycleId, currentUser.getId());
        
        if (currentUser != null) {
            auditLogService.logWithDetailsAndRequest(
                    currentUser,
                    "PROMOTION_REPORT",
                    "GENERATE",
                    null,
                    null,
                    String.format("{\"cycleId\":%d}", cycleId),
                    "User generated promotion recommendations",
                    request
            );
        }
        
        return ResponseEntity.ok(recommendations);
    }
    
    // ==================== GET RECOMMENDATIONS ====================
    
    /**
     * ✅ Get recommendations for a cycle - READ_ALL or CREATE_ALL
     */
    @PostMapping("/list")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:READ_ALL') or hasAuthority('Reporting:CREATE_ALL')")
    public ResponseEntity<List<PromotionRecommendationDTO>> getRecommendations(
            @Valid @RequestBody PromotionRecommendationFilterRequestDTO filter,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {
        
        log.info("=== Get Promotion Recommendations ===");
        log.info("Filter: cycleId={}, departmentId={}, recommendationFilter={}",
                filter.getCycleId(), filter.getDepartmentId(), filter.getRecommendationFilter());
        
        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());
        
        if (!hasAnyAccess(currentUser)) {
            throw new RuntimeException("Access denied: You don't have permission to view this report");
        }
        
        List<PromotionRecommendationDTO> recommendations = 
            recommendationService.getRecommendationsByCycle(filter);
        
        if (currentUser != null) {
            auditLogService.logWithDetailsAndRequest(
                    currentUser,
                    "PROMOTION_REPORT",
                    "VIEW",
                    null,
                    null,
                    String.format("{\"cycleId\":%d,\"departmentId\":%d}",
                            filter.getCycleId(), filter.getDepartmentId()),
                    "User viewed promotion recommendations",
                    request
            );
        }
        
        return ResponseEntity.ok(recommendations);
    }
    
    // ==================== UPDATE OPERATIONS (CREATE_ALL Only) ====================
    
    @PutMapping("/{id}/notes")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL')")
    public ResponseEntity<PromotionRecommendationDTO> updateHrNotes(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {
        
        log.info("=== Update HR Notes for Recommendation: {} ===", id);
        
        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());
        
        if (!hasCreateAllPermission(currentUser)) {
            throw new RuntimeException("Access denied: You don't have permission to update HR notes");
        }
        
        String notes = body.get("notes");
        
        PromotionRecommendationDTO updated = recommendationService.updateHrNotes(id, notes, currentUser.getId());
        
        if (currentUser != null) {
            auditLogService.logWithDetailsAndRequest(
                    currentUser,
                    "PROMOTION_REPORT",
                    "UPDATE_NOTES",
                    id,
                    null,
                    String.format("{\"recommendationId\":%d}", id),
                    "User updated HR notes",
                    request
            );
        }
        
        return ResponseEntity.ok(updated);
    }
    
    @PutMapping("/{id}/override")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL')")
    public ResponseEntity<PromotionRecommendationDTO> overrideRecommendation(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {
        
        log.info("=== Override Recommendation: {} ===", id);
        
        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());
        
        if (!hasCreateAllPermission(currentUser)) {
            throw new RuntimeException("Access denied: You don't have permission to override recommendations");
        }
        
        String finalRecommendation = body.get("finalRecommendation");
        String reason = body.get("reason");
        
        PromotionRecommendationDTO updated = recommendationService.overrideRecommendation(
                id, finalRecommendation, reason, currentUser.getId());
        
        if (currentUser != null) {
            auditLogService.logWithDetailsAndRequest(
                    currentUser,
                    "PROMOTION_REPORT",
                    "OVERRIDE",
                    id,
                    null,
                    String.format("{\"recommendationId\":%d,\"newRecommendation\":\"%s\"}", 
                            id, finalRecommendation),
                    "User overrode recommendation",
                    request
            );
        }
        
        return ResponseEntity.ok(updated);
    }
    
    @PutMapping("/{id}/level")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL')")
    public ResponseEntity<PromotionRecommendationDTO> updateRecommendedLevel(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {
        
        log.info("=== Update Recommended Level for Recommendation: {} ===", id);
        
        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());
        
        if (!hasCreateAllPermission(currentUser)) {
            throw new RuntimeException("Access denied: You don't have permission to update level");
        }
        
        String level = body.get("recommendedLevel");
        
        PromotionRecommendationDTO updated = recommendationService.updateRecommendedLevel(
                id, level, currentUser.getId());
        
        return ResponseEntity.ok(updated);
    }
    
    @PutMapping("/batch-notes")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL')")
    public ResponseEntity<List<PromotionRecommendationDTO>> batchUpdateNotes(
            @RequestBody Map<Long, String> notesMap,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {
        
        log.info("=== Batch Update HR Notes for {} recommendations ===", notesMap.size());
        
        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());
        
        if (!hasCreateAllPermission(currentUser)) {
            throw new RuntimeException("Access denied: You don't have permission to batch update notes");
        }
        
        List<PromotionRecommendationDTO> updated = recommendationService.batchUpdateNotes(
                notesMap, currentUser.getId());
        
        if (currentUser != null) {
            auditLogService.logWithDetailsAndRequest(
                    currentUser,
                    "PROMOTION_REPORT",
                    "BATCH_UPDATE_NOTES",
                    null,
                    null,
                    String.format("{\"updatedCount\":%d}", updated.size()),
                    "User batch updated HR notes",
                    request
            );
        }
        
        return ResponseEntity.ok(updated);
    }
    
    // ==================== EXPORT (CREATE_ALL Only) ====================
    
    @PostMapping("/export/excel")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:CREATE_ALL')")
    public ResponseEntity<ByteArrayResource> exportToExcel(
            @Valid @RequestBody PromotionRecommendationFilterRequestDTO filter,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {
        
        log.info("=== Export Promotion Recommendations to Excel ===");
        
        UserEntity currentUser = userService.getUserByEmail(userDetails.getUsername());
        
        if (!hasCreateAllPermission(currentUser)) {
            throw new RuntimeException("Access denied: You don't have permission to export this report");
        }
        
        List<PromotionRecommendationDTO> recommendations = 
            recommendationService.getRecommendationsByCycle(filter);
        
        String cycleName = "";
        if (filter.getCycleId() != null) {
            AppraisalCycleEntity cycle = appraisalCycleRepository.findById(filter.getCycleId()).orElse(null);
            if (cycle != null) {
                cycleName = cycle.getName();
            }
        }
        
        byte[] excelData = excelUtil.generatePromotionRecommendationExcel(
            recommendations, 
            filter.getCycleId(), 
            cycleName
        );
        
        if (currentUser != null) {
            auditLogService.logWithDetailsAndRequest(
                    currentUser,
                    "PROMOTION_REPORT",
                    "EXPORT_EXCEL",
                    null,
                    null,
                    String.format("{\"cycleId\":%d,\"recordCount\":%d}", 
                            filter.getCycleId(), recommendations.size()),
                    "User exported promotion recommendations to Excel",
                    request
            );
        }
        
        String filename = String.format("Promotion_Recommendation_Report_Cycle_%d_%s.xlsx", 
                filter.getCycleId(), LocalDateTime.now().format(FILE_DATE_FORMATTER));
        
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(new ByteArrayResource(excelData));
    }
    
    // ==================== CYCLES ====================
    
    /**
     * ✅ Get available cycles - READ_ALL or CREATE_ALL
     */
    @GetMapping("/cycles")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:READ_ALL') or hasAuthority('Reporting:CREATE_ALL')")
    public ResponseEntity<List<CycleOptionDTO>> getAvailableCycles() {
        log.info("=== Get Available Cycles ===");
        
        List<AppraisalCycleEntity> cycles = appraisalCycleRepository.findAll();
        
        List<CycleOptionDTO> result = cycles.stream()
                .map(cycle -> CycleOptionDTO.builder()
                        .id(cycle.getId())
                        .name(cycle.getName())
                        .status(cycle.getStatus())
                        .startDate(cycle.getStartDate())
                        .endDate(cycle.getEndDate())
                        .build())
                .collect(Collectors.toList());
        
        log.info("Returning {} cycles", result.size());
        return ResponseEntity.ok(result);
    }
    
    // ==================== SUMMARY STATS ====================
    
    /**
     * ✅ Get summary statistics - READ_ALL or CREATE_ALL
     */
    @GetMapping("/summary/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Reporting:READ_ALL') or hasAuthority('Reporting:CREATE_ALL')")
    public ResponseEntity<Map<String, Object>> getSummaryStats(@PathVariable Long cycleId) {
        
        log.info("=== Get Summary Stats for Cycle: {} ===", cycleId);
        
        List<PromotionRecommendationDTO> recommendations = 
            recommendationService.getRecommendationsByCycle(
                PromotionRecommendationFilterRequestDTO.builder()
                    .cycleId(cycleId)
                    .build());
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalEmployees", recommendations.size());
        stats.put("stronglyRecommended", countByRecommendation(recommendations, "Strongly Recommended"));
        stats.put("eligible", countByRecommendation(recommendations, "Eligible"));
        stats.put("possible", countByRecommendation(recommendations, "Possible"));
        stats.put("notEligible", countByRecommendation(recommendations, "Not Eligible"));
        stats.put("withNotes", recommendations.stream().filter(r -> r.isHasNotes()).count());
        stats.put("overridden", recommendations.stream().filter(r -> r.isOverridden()).count());
        
        return ResponseEntity.ok(stats);
    }
    
    private long countByRecommendation(List<PromotionRecommendationDTO> list, String recommendation) {
        return list.stream()
                .filter(r -> recommendation.equals(r.getDisplayRecommendationValue()))
                .count();
    }
}