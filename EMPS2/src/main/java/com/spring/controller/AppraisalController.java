
package com.spring.controller;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.AppraisalCycleDto;
import com.spring.dto.AppraisalFormTemplateDto;
import com.spring.dto.CreateAppraisalCycleDto;
import com.spring.dto.CreateAppraisalFormDto;
import com.spring.dto.CreateCycleWithAssignmentsRequestDto;
import com.spring.dto.CycleWithAssignmentsResponseDto;
import com.spring.dto.FormulaConfigDTO;
import com.spring.dto.RatingScaleDTO;
import com.spring.model.FormulaConfigEntity;
import com.spring.service.AppraisalCycleService;
import com.spring.service.AppraisalFormService;
import com.spring.service.AppraisalFormVersionService;
import com.spring.service.CycleWithAssignmentsService;
import com.spring.service.FormulaService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/appraisal")
@RequiredArgsConstructor
@Tag(name = "Appraisal Management", description = "APIs for managing appraisal forms and cycles")
public class AppraisalController {
 
    private final AppraisalFormService formService;
    private final AppraisalCycleService cycleService;
    private final FormulaService formulaService;
    private final CycleWithAssignmentsService cycleWithAssignmentsService;
    private final AppraisalFormVersionService versionService;  // ✅ ADD THIS LINE

    // ==================== READ AUTHORITIES ====================
    // ✅ CREATE, UPDATE, DELETE အားလုံးက READ access ရှိသည်
    private static final String READ_AUTHORITIES = 
        "hasRole('ADMIN') or hasAnyAuthority(" +
        "'Appraisal:READ', " +
        "'Appraisal:READ_OWN', " +
        "'Appraisal:READ_TEAM', " +
        "'Appraisal:READ_ALL', " +
        "'Appraisal:CREATE', " +
        "'Appraisal:UPDATE', " +
        "'Appraisal:DELETE')";
    
    // ==================== CREATE PERMISSION ====================
    // Appraisal:CREATE (id: 8)
    
    @PostMapping("/forms")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:CREATE')")
    @Operation(summary = "Create a new appraisal form template")
    public ResponseEntity<AppraisalFormTemplateDto> createAppraisalForm(
            @Valid @RequestBody CreateAppraisalFormDto createDto) {
        return ResponseEntity.ok(formService.createAppraisalForm(createDto));
    }
    
    @PostMapping("/cycles")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:CREATE')")
    @Operation(summary = "Create a new appraisal cycle")
    public ResponseEntity<AppraisalCycleDto> createAppraisalCycle(
            @Valid @RequestBody CreateAppraisalCycleDto createDto) {
        return ResponseEntity.ok(cycleService.createAppraisalCycle(createDto));
    }
    
    // ==================== UPDATE PERMISSION ====================
    // Appraisal:UPDATE (id: 12)
    
    @PutMapping("/forms/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('Appraisal:UPDATE','Appraisal:CREATE')")
    @Operation(summary = "Update an existing appraisal form (creates new version)")
    public ResponseEntity<AppraisalFormTemplateDto> updateAppraisalForm(
            @PathVariable Long id,
            @Valid @RequestBody CreateAppraisalFormDto updateDto) {
        return ResponseEntity.ok(formService.updateAppraisalForm(id, updateDto));
    }
    
    @PutMapping("/forms/{id}/reactivate")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('Appraisal:UPDATE', 'Appraisal:DELETE')")
    @Operation(summary = "Reactivate an inactive appraisal form")
    public ResponseEntity<AppraisalFormTemplateDto> reactivateAppraisalForm(@PathVariable Long id) {
        return ResponseEntity.ok(formService.reactivateAppraisalForm(id));
    }
    
    @PutMapping("/cycles/{id}/activate")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('Appraisal:UPDATE', 'Appraisal:DELETE')")
    @Operation(summary = "Activate an appraisal cycle")
    public ResponseEntity<AppraisalCycleDto> activateCycle(@PathVariable Long id) {
        return ResponseEntity.ok(cycleService.activateCycle(id));
    }

    @PutMapping("/cycles/{id}/close")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('Appraisal:UPDATE', 'Appraisal:DELETE')")
    @Operation(summary = "Close an appraisal cycle (normal close)")
    public ResponseEntity<AppraisalCycleDto> closeCycle(@PathVariable Long id) {
        return ResponseEntity.ok(cycleService.closeCycle(id));
    }

    @PutMapping("/cycles/{id}/manual-close")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('Appraisal:UPDATE', 'Appraisal:DELETE')")
    @Operation(summary = "Manually close a cycle before end date")
    public ResponseEntity<AppraisalCycleDto> manuallyCloseCycle(
            @PathVariable Long id,
            @RequestParam String reason) {
        return ResponseEntity.ok(cycleService.manuallyCloseCycle(id, reason));
    }
    
    @PutMapping("/cycles/{id}/reopen")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('Appraisal:UPDATE', 'Appraisal:DELETE')")
    @Operation(summary = "Reopen a closed cycle")
    public ResponseEntity<AppraisalCycleDto> reopenCycle(@PathVariable Long id) {
        return ResponseEntity.ok(cycleService.reopenCycle(id));
    }
    
    @PutMapping("/cycles/{id}/dates")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:UPDATE')")
    @Operation(summary = "Update cycle dates")
    public ResponseEntity<AppraisalCycleDto> updateCycleDates(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(cycleService.updateCycleDates(id, startDate, endDate));
    }
    
    // ==================== READ PERMISSION ====================
    // CREATE, UPDATE, DELETE အားလုံး READ access ရှိသည်
    
    @GetMapping("/forms/all")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Get all forms including inactive")
    public ResponseEntity<List<AppraisalFormTemplateDto>> getAllAppraisalFormsIncludingInactive() {
        return ResponseEntity.ok(formService.getAllAppraisalFormsIncludingInactive());
    }
    
    @GetMapping("/forms")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Get all active appraisal forms")
    public ResponseEntity<List<AppraisalFormTemplateDto>> getAllAppraisalForms() {
        return ResponseEntity.ok(formService.getAllAppraisalForms());
    }
    
    @GetMapping("/forms/{id}/versions")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Get all versions of an appraisal form")
    public ResponseEntity<List<AppraisalFormTemplateDto>> getFormVersions(@PathVariable Long id) {
        return ResponseEntity.ok(formService.getFormVersions(id));
    }
    
    @GetMapping("/forms/{id}")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Get appraisal form by ID")
    public ResponseEntity<AppraisalFormTemplateDto> getAppraisalFormById(@PathVariable Long id) {
        return ResponseEntity.ok(formService.getAppraisalFormById(id));
    }
    
    @GetMapping("/cycles")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Get all appraisal cycles")
    public ResponseEntity<List<AppraisalCycleDto>> getAllCycles() {
        return ResponseEntity.ok(cycleService.getAllCycles());
    }
    
    @GetMapping("/cycles/active")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Get active appraisal cycles")
    public ResponseEntity<List<AppraisalCycleDto>> getActiveCycles() {
        return ResponseEntity.ok(cycleService.getActiveCycles());
    }
    
    @GetMapping("/cycles/type/{type}")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Get cycles by type")
    public ResponseEntity<List<AppraisalCycleDto>> getCyclesByType(@PathVariable String type) {
        return ResponseEntity.ok(cycleService.getCyclesByType(type));
    }
    
    @GetMapping("/cycles/{id}")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Get appraisal cycle by ID")
    public ResponseEntity<AppraisalCycleDto> getCycleById(@PathVariable Long id) {
        return ResponseEntity.ok(cycleService.getCycleById(id));
    }
    
    @GetMapping("/cycles/{id}/versions")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Get all versions of an appraisal cycle")
    public ResponseEntity<List<AppraisalCycleDto>> getCycleVersions(@PathVariable Long id) {
        return ResponseEntity.ok(cycleService.getCycleVersions(id));
    }
    
    @GetMapping("/forms/{id}/formula")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Get formula configuration for a form")
    public ResponseEntity<FormulaConfigDTO> getFormFormula(@PathVariable Long id) {
        FormulaConfigEntity formula = formService.getFormFormula(id);
        if (formula == null) {
            return ResponseEntity.noContent().build();
        }
        
        FormulaConfigDTO dto = FormulaConfigDTO.builder()
            .id(formula.getId())
            .name(formula.getName())
            .formula(formula.getFormula())
            .moduleType(formula.getModuleType())
            .description(formula.getDescription())
            .isActive(formula.getIsActive())
            .isDefault(formula.getIsDefault())
            .maxRating(formula.getMaxRating())
            .minScore(formula.getMinScore())
            .maxScore(formula.getMaxScore())
            .clampMin(formula.getClampMin())
            .clampMax(formula.getClampMax())
            .decimalPlaces(formula.getDecimalPlaces())
            .build();
        
        return ResponseEntity.ok(dto);
    }
    
    @GetMapping("/forms/available-formulas")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Get all available formulas for form selection")
    public ResponseEntity<List<FormulaConfigDTO>> getAvailableFormulas() {
        List<FormulaConfigDTO> formulas = formulaService.getFormulasByModule("APPRAISAL");
        return ResponseEntity.ok(formulas);
    }
    
    //add
    /**
     * ✅ PUT /api/v1/appraisal/forms/{id}/activate-version
     * Switch to this version (activate it, deactivate others)
     */
    @PutMapping("/forms/{id}/activate-version")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('Appraisal:UPDATE', 'Appraisal:CREATE')")
    @Operation(summary = "Switch active version of a form")
    public ResponseEntity<AppraisalFormTemplateDto> switchActiveVersion(@PathVariable Long id) {
        log.info("🔄 Activating version ID: {}", id);
        return ResponseEntity.ok(versionService.switchActiveVersion(id));
    }

    /**
     * ✅ GET /api/v1/appraisal/forms/compare
     * Compare two versions
     */
    @GetMapping("/forms/compare")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Compare two versions of a form")
    public ResponseEntity<Map<String, Object>> compareVersions(
            @RequestParam Long versionId1,
            @RequestParam Long versionId2) {
        log.info("🔍 Comparing versions {} vs {}", versionId1, versionId2);
        return ResponseEntity.ok(versionService.compareVersions(versionId1, versionId2));
    }

    /**
     * ✅ GET /api/v1/appraisal/forms/{id}/version-chain
     * Get parent-child version chain
     */
    @GetMapping("/forms/{id}/version-chain")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Get version chain of a form")
    public ResponseEntity<Map<String, Object>> getVersionChain(@PathVariable Long id) {
        log.info("🔍 Getting version chain for ID: {}", id);
        return ResponseEntity.ok(versionService.getVersionChain(id));
    }//add ed
    
    // ==================== DELETE PERMISSION ====================
    // Appraisal:DELETE (id: 13)
    
    @DeleteMapping("/forms/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:DELETE')")
    @Operation(summary = "Soft delete an appraisal form")
    public ResponseEntity<Map<String, String>> deleteAppraisalForm(@PathVariable Long id) {
        formService.deleteAppraisalForm(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Appraisal form deleted successfully");
        return ResponseEntity.ok(response);
    }
    
    // ==================== FORMULA ENDPOINTS ====================
    
    @PostMapping("/forms/{id}/calculate")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Calculate score for an appraisal form")
    public ResponseEntity<Map<String, Object>> calculateFormScore(
            @PathVariable Long id,
            @RequestBody Map<Long, Integer> ratings) {
        Map<String, Object> result = formService.calculateAppraisalScore(id, ratings);
        return ResponseEntity.ok(result);
    }
    
    @PostMapping("/forms/{id}/preview")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Preview score calculation with sample data")
    public ResponseEntity<Map<String, Object>> previewFormScore(
            @PathVariable Long id,
            @RequestBody Map<String, Object> sampleRatings) {
        Map<String, Object> result = formService.previewScore(id, sampleRatings);
        return ResponseEntity.ok(result);
    }
    
    // ==================== RATING SCALE ENDPOINTS ====================
    
    @GetMapping("/forms/{id}/rating-scale-info")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('RatingScale:READ')")
    @Operation(summary = "Get rating scale info for a form")
    public ResponseEntity<Map<String, Object>> getFormRatingScaleInfo(@PathVariable Long id) {
        Map<String, Object> result = formService.getFormRatingScaleInfo(id);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/available-rating-scales")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('RatingScale:READ')")
    @Operation(summary = "Get all available rating scales")
    public ResponseEntity<List<RatingScaleDTO>> getAvailableRatingScales(
            @RequestParam(defaultValue = "APPRAISAL") String type) {
        List<RatingScaleDTO> dtos = formService.getAvailableRatingScales(type);
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/rating-scales/default")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('RatingScale:READ')")
    @Operation(summary = "Get default rating scale by type")
    public ResponseEntity<RatingScaleDTO> getDefaultRatingScale(
            @RequestParam(defaultValue = "APPRAISAL") String type) {
        RatingScaleDTO dto = formService.getDefaultRatingScale(type);
        return ResponseEntity.ok(dto);
    }

    @GetMapping("/rating-scales/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('RatingScale:READ')")
    @Operation(summary = "Get rating scale by ID")
    public ResponseEntity<RatingScaleDTO> getRatingScaleById(@PathVariable Long id) {
        RatingScaleDTO dto = formService.getRatingScaleById(id);
        return ResponseEntity.ok(dto);
    }
    @PostMapping("/cycles-with-assignments")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:CREATE')")
    @Operation(summary = "Create a new appraisal cycle with form assignments in one request")
    public ResponseEntity<CycleWithAssignmentsResponseDto> createCycleWithAssignments(
            @Valid @RequestBody CreateCycleWithAssignmentsRequestDto requestDto) {
        
        log.info("📋 Creating cycle '{}' with {} assignments", 
                requestDto.getCycle() != null ? requestDto.getCycle().getName() : "null",
                requestDto.getAssignments() != null ? requestDto.getAssignments().size() : 0);
        
        CycleWithAssignmentsResponseDto response = cycleWithAssignmentsService
                .createCycleWithAssignments(requestDto);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
 // ✅ Soft Delete Cycle
    @PutMapping("/cycles/{id}/soft-delete")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:DELETE')")
    @Operation(summary = "Soft delete a draft cycle (move to trash)")
    public ResponseEntity<AppraisalCycleDto> softDeleteCycle(@PathVariable Long id) {
        return ResponseEntity.ok(cycleService.softDeleteCycle(id));
    }

    // ✅ Restore Cycle
    @PutMapping("/cycles/{id}/restore")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:DELETE')")
    @Operation(summary = "Restore a cycle from trash")
    public ResponseEntity<AppraisalCycleDto> restoreCycle(@PathVariable Long id) {
        return ResponseEntity.ok(cycleService.restoreCycle(id));
    }
}