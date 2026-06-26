
package com.spring.controller;

import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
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
import org.springframework.web.multipart.MultipartFile;

import com.spring.dto.CreateFeedback360FormDTO;
import com.spring.dto.Feedback360FormDTO;
import com.spring.dto.Feedback360FormVersionDTO;
import com.spring.dto.UpdateFeedback360FormDTO;
import com.spring.service.Feedback360FormService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/feedback-360/forms")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class Feedback360FormController {

    private final Feedback360FormService formService;

    // ==================== CREATE ====================

    @PostMapping
    @PreAuthorize("hasAuthority('360Feedback:CREATE') or hasRole('ADMIN')")
    @Operation(summary = "Create new 360 feedback form")
    public ResponseEntity<Feedback360FormDTO> createForm(@Valid @RequestBody CreateFeedback360FormDTO createDTO) {
        return ResponseEntity.status(HttpStatus.CREATED).body(formService.createForm(createDTO));
    }

    // ==================== READ ====================

    /**
     * ✅ View forms - READ, CREATE, or UPDATE permission
     */
    @GetMapping
    @PreAuthorize("hasAnyAuthority('360Feedback:READ', '360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Get all 360 feedback forms (paginated)")
    public ResponseEntity<Page<Feedback360FormDTO>> getAllForms(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Boolean includeDeleted,
            @RequestParam(required = false) String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(formService.getAllForms(pageable, includeDeleted, search));
    }

    /**
     * ✅ View active forms - READ, CREATE, or UPDATE permission
     */
    @GetMapping("/active")
    @PreAuthorize("hasAnyAuthority('360Feedback:READ', '360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Get all active 360 feedback forms")
    public ResponseEntity<List<Feedback360FormDTO>> getAllActiveForms() {
        return ResponseEntity.ok(formService.getAllActiveForms());
    }

    /**
     * ✅ View deleted forms - ADMIN only
     */
    @GetMapping("/deleted")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get all soft-deleted forms")
    public ResponseEntity<List<Feedback360FormDTO>> getDeletedForms() {
        return ResponseEntity.ok(formService.getDeletedForms());
    }

    /**
     * ✅ View form by ID - READ, CREATE, or UPDATE permission
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('360Feedback:READ', '360Feedback:CREATE', '360Feedback:UPDATE', '360Feedback:VIEW_OWN_SUMMARY', '360Feedback:VIEW_TEAM_SUMMARY', '360Feedback:VIEW_ALL_SUMMARY') or hasRole('ADMIN')")
    @Operation(summary = "Get form by ID")
    public ResponseEntity<Feedback360FormDTO> getFormById(@PathVariable Long id) {
        return ResponseEntity.ok(formService.getFormById(id));
    }

    // ==================== UPDATE ====================

    /**
     * ✅ Update form - CREATE or UPDATE permission
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Update existing form")
    public ResponseEntity<Feedback360FormDTO> updateForm(
            @PathVariable Long id,
            @Valid @RequestBody UpdateFeedback360FormDTO updateDTO) {
        updateDTO.setId(id);
        return ResponseEntity.ok(formService.updateForm(updateDTO));
    }

    // ==================== SOFT DELETE & RESTORE ====================

    /**
     * ✅ Soft delete form - DELETE permission
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('360Feedback:DELETE') or hasRole('ADMIN')")
    @Operation(summary = "Soft delete form")
    public ResponseEntity<Void> softDeleteForm(
            @PathVariable Long id,
            @RequestParam(required = false) String reason) {
        formService.softDeleteForm(id, reason);
        return ResponseEntity.noContent().build();
    }

    /**
     * ✅ Restore form - CREATE or UPDATE permission
     */
    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAnyAuthority('360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Restore soft-deleted form")
    public ResponseEntity<Feedback360FormDTO> restoreForm(@PathVariable Long id) {
        formService.restoreForm(id);
        return ResponseEntity.ok(formService.getFormById(id));
    }

    /**
     * ✅ Permanent delete - ADMIN only
     */
    @DeleteMapping("/{id}/permanent")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Permanently delete form")
    public ResponseEntity<Void> permanentDeleteForm(
            @PathVariable Long id,
            @RequestParam(required = false) String reason) {
        formService.permanentDeleteForm(id, reason);
        return ResponseEntity.noContent().build();
    }

    // ==================== VERSION MANAGEMENT ====================

    /**
     * ✅ View versions - READ, CREATE, or UPDATE permission
     */
    @GetMapping("/{id}/versions")
    @PreAuthorize("hasAnyAuthority('360Feedback:READ', '360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Get all versions of a form")
    public ResponseEntity<List<Feedback360FormVersionDTO>> getFormVersions(@PathVariable Long id) {
        return ResponseEntity.ok(formService.getFormVersions(id));
    }

    /**
     * ✅ View specific version - READ, CREATE, or UPDATE permission
     */
    @GetMapping("/{id}/versions/{version}")
    @PreAuthorize("hasAnyAuthority('360Feedback:READ', '360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Get specific version of a form")
    public ResponseEntity<Feedback360FormVersionDTO> getFormVersion(
            @PathVariable Long id,
            @PathVariable Integer version) {
        return ResponseEntity.ok(formService.getFormVersion(id, version));
    }

    /**
     * ✅ Restore version - CREATE or UPDATE permission
     */
    @PostMapping("/{id}/versions/{version}/restore")
    @PreAuthorize("hasAnyAuthority('360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Restore a specific version")
    public ResponseEntity<Feedback360FormDTO> restoreVersion(
            @PathVariable Long id,
            @PathVariable Integer version,
            @RequestParam(required = false) String reason) {
        return ResponseEntity.ok(formService.restoreVersion(id, version, reason));
    }

    /**
     * ✅ Compare versions - READ, CREATE, or UPDATE permission
     */
    @GetMapping("/{id}/versions/compare")
    @PreAuthorize("hasAnyAuthority('360Feedback:READ', '360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Compare two versions")
    public ResponseEntity<Map<String, Object>> compareVersions(
            @PathVariable Long id,
            @RequestParam Integer v1,
            @RequestParam Integer v2) {
        return ResponseEntity.ok(formService.compareVersions(id, v1, v2));
    }

    /**
     * ✅ Version history - READ, CREATE, or UPDATE permission
     */
    @GetMapping("/{id}/versions/history")
    @PreAuthorize("hasAnyAuthority('360Feedback:READ', '360Feedback:CREATE', '360Feedback:UPDATE') or hasRole('ADMIN')")
    @Operation(summary = "Get version history with summary")
    public ResponseEntity<Map<String, Object>> getVersionHistory(@PathVariable Long id) {
        return ResponseEntity.ok(formService.getVersionHistoryWithSummary(id));
    }

    // ==================== IMPORT/EXPORT ====================

    /**
     * ✅ Import from Excel - ADMIN only
     */
    @PostMapping("/import/excel")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Import form from Excel file")
    public ResponseEntity<Feedback360FormDTO> importFormFromExcel(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.status(HttpStatus.CREATED).body(formService.importFormFromExcel(file));
    }

    /**
     * ✅ Export form - READ, CREATE, UPDATE, or EXPORT permission
     */
    @GetMapping("/{id}/export")
    @PreAuthorize("hasAnyAuthority('360Feedback:READ', '360Feedback:CREATE', '360Feedback:UPDATE', '360Feedback:EXPORT') or hasRole('ADMIN')")
    @Operation(summary = "Export form as JSON")
    public ResponseEntity<String> exportForm(@PathVariable Long id) {
        String json = formService.exportFormToJson(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=360-form-" + id + ".json")
                .contentType(MediaType.APPLICATION_JSON)
                .body(json);
    }
}