
package com.spring.controller;

import com.spring.dto.*;
import com.spring.model.AssignmentType;
import com.spring.model.KpiCategoryEntity;
import com.spring.model.KpiTemplateDetailEntity;
import com.spring.model.KpiTemplateEntity;
import com.spring.model.KpiUnitEntity;
import com.spring.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/kpis")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class KpiController {

    // ==================== SERVICES ====================
    private final KpiManagementService kpiManagementService;
    private final KpiImportService kpiImportService;
    private final KpiTemplateService kpiTemplateService;
    private final KpiAssignmentService kpiAssignmentService;
    private final AppraisalCycleService appraisalCycleService;

    // ==================== CREATE / WRITE OPERATIONS ====================
    // ✅ Allow both 'CREATE' and 'KPI:CREATE'
    
    @PostMapping("/templates")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE')")
    public ResponseEntity<KpiResponseDTO> createKpiTemplate(@RequestBody KpiTemplateRequestDTO request) {
        return new ResponseEntity<>(kpiManagementService.createKpiTemplate(request), HttpStatus.CREATED);
    }

    @PutMapping("/templates/{templateId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE')")
    public ResponseEntity<KpiResponseDTO> updateKpiTemplate(
            @PathVariable Long templateId,
            @RequestBody KpiTemplateRequestDTO request) {
        return ResponseEntity.ok(kpiManagementService.updateKpiTemplate(templateId, request));
    }

    @PostMapping("/assign")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:CREATE','KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<KpiAssignmentResponseDTO> assignTemplate(@RequestBody KpiAssignmentRequestDTO request) {
        return new ResponseEntity<>(kpiManagementService.assignTemplate(request), HttpStatus.CREATED);
    }

    @PutMapping("/actual-values")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:CREATE','KPI:UPDATE_KPI_ACTUAL')")
    public ResponseEntity<KpiActualUpdateResponseDTO> updateActualValues(@RequestBody KpiActualUpdateRequestDTO request) {
        return ResponseEntity.ok(kpiManagementService.updateActualValues(request));
    }

    @PostMapping("/import")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE')")
    public ResponseEntity<KpiImportResultDTO> importKpiFromExcel(
            @RequestParam("file") MultipartFile file,
            @RequestParam("adminId") Long adminId,
            @RequestParam("templateName") String templateName) {
        
        KpiImportResultDTO result = kpiImportService.importKpiFromExcel(file, adminId, templateName);
        return result.isSuccess() ? ResponseEntity.ok(result) : ResponseEntity.badRequest().body(result);
    }

    @GetMapping("/templates/{templateId}/export")
    @PreAuthorize("hasRole('ADMIN') hasAuthority('KPI:CREATE')")
    public ResponseEntity<List<KpiTemplateDetailEntity>> exportKpiTemplate(@PathVariable Long templateId) {
        return ResponseEntity.ok(kpiManagementService.exportKpiTemplate(templateId));
    }

    @DeleteMapping("/assignments/{assignmentId}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:CREATE','KPI:ASSIGN_TEAM_KPI','KPI:DELETE')")
    public ResponseEntity<Map<String, Object>> unassignTemplate(@PathVariable Long assignmentId) {
        Map<String, Object> result = kpiManagementService.unassignTemplate(assignmentId);
        return ResponseEntity.ok(result);
    }

    @PutMapping("/templates/{templateId}/current")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:CREATE','KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<KpiResponseDTO> updateCurrentVersion(
            @PathVariable Long templateId,
            @RequestBody KpiTemplateRequestDTO request) {
        return ResponseEntity.ok(kpiManagementService.updateCurrentVersion(templateId, request));
    }

    @PostMapping("/templates/{templateId}/clone")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE')")
    public ResponseEntity<KpiResponseDTO> cloneToNewVersion(
            @PathVariable Long templateId,
            @RequestParam(required = false) String newName) {
        return ResponseEntity.ok(kpiManagementService.cloneToNewVersion(templateId, newName));
    }

    @PatchMapping("/templates/{templateId}/activate")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:CREATE','KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<Void> activateTemplate(@PathVariable Long templateId) {
        kpiManagementService.activateTemplate(templateId);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/templates/{templateId}/deactivate")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE')")
    public ResponseEntity<Void> deactivateTemplate(@PathVariable Long templateId) {
        kpiManagementService.deactivateTemplate(templateId);
        return ResponseEntity.ok().build();
    }
    
    //AMMA
 // KpiController.java - Add this endpoint

    @PatchMapping("/templates/{templateId}/restore")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:CREATE','KPI:DELETE')")
    public ResponseEntity<Map<String, Object>> restoreTemplate(@PathVariable Long templateId) {
         kpiManagementService.restoreTemplate(templateId);
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Template restored successfully",
            "templateId", templateId
        ));
    }

    @PutMapping("/assignments/{assignmentId}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:CREATE','KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<KpiAssignmentEditResponseDTO> editAssignment(
            @PathVariable Long assignmentId,
            @RequestBody KpiAssignmentEditRequestDTO request) {
        request.setAssignmentId(assignmentId);
        return ResponseEntity.ok(kpiAssignmentService.editAssignment(request, null));
    }

    @PatchMapping("/assignments/{assignmentId}/activate")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:CREATE','KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<Map<String, Object>> activateAssignment(@PathVariable Long assignmentId) {
        kpiAssignmentService.activateAssignment(assignmentId, null);
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Assignment activated successfully",
            "assignmentId", assignmentId
        ));
    }

    @PatchMapping("/assignments/{assignmentId}/deactivate")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:CREATE','KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<Map<String, Object>> deactivateAssignment(
            @PathVariable Long assignmentId,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null ? body.getOrDefault("reason", "No reason provided") : "No reason provided";
        kpiAssignmentService.deactivateAssignment(assignmentId, reason, null);
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Assignment deactivated successfully",
            "assignmentId", assignmentId,
            "reason", reason
        ));
    }

    // ==================== CATEGORIES & UNITS ====================
    
    @PostMapping("/categories")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE')")
    public ResponseEntity<KpiCategoryEntity> createCategory(@RequestBody Map<String, String> body) {
        // This should call category service - implement as needed
        return ResponseEntity.ok().build();
    }

    @PutMapping("/categories/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE')")
    public ResponseEntity<KpiCategoryEntity> updateCategory(@PathVariable Long id, @RequestBody Map<String, String> body) {
        // This should call category service - implement as needed
        return ResponseEntity.ok().build();
    }

    @PostMapping("/units")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE')")
    public ResponseEntity<KpiUnitEntity> createUnit(@RequestBody Map<String, String> body) {
        // This should call unit service - implement as needed
        return ResponseEntity.ok().build();
    }

    @PutMapping("/units/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE')")
    public ResponseEntity<KpiUnitEntity> updateUnit(@PathVariable Long id, @RequestBody Map<String, String> body) {
        // This should call unit service - implement as needed
        return ResponseEntity.ok().build();
    }

    // ==================== READ OPERATIONS ====================
    // ✅ Allow 'KPI:READ' and 'CREATE' and 'KPI:CREATE'
    
    @GetMapping("/templates")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE') or hasAuthority('KPI:READ')")
    public ResponseEntity<List<KpiResponseDTO>> getAllTemplates() {
        return ResponseEntity.ok(kpiManagementService.getAllTemplates());
    }
    
    //AMMA
    @GetMapping("/templates/paginated")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE') or hasAuthority('KPI:READ')")
    public ResponseEntity<Map<String, Object>> getTemplatesPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search) {
        
        Map<String, Object> result = kpiManagementService.getTemplatesPaginated(page, size, status, search);
        return ResponseEntity.ok(result);
    }
    
    @GetMapping("/templates/active")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:CREATE','KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<List<KpiResponseDTO>> getActiveTemplates() {
        return ResponseEntity.ok(kpiManagementService.getActiveTemplates());
    }

    @GetMapping("/templates/inactive")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:CREATE','KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<List<KpiResponseDTO>> getInactiveTemplates() {
        return ResponseEntity.ok(kpiManagementService.getInactiveTemplates());
    }

    @GetMapping("/templates/{templateId}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:CREATE','KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<KpiResponseDTO> getTemplateById(@PathVariable Long templateId) {
        return ResponseEntity.ok(kpiManagementService.getTemplateById(templateId));
    }

    @GetMapping("/templates/{templateId}/versions")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE')")
    public ResponseEntity<List<KpiResponseDTO>> getVersionHistory(@PathVariable Long templateId) {
        return ResponseEntity.ok(kpiManagementService.getVersionHistory(templateId));
    }

    @GetMapping("/templates/{templateId}/history")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE')")
    public ResponseEntity<List<KpiTemplateEntity>> getKpiHistory(@PathVariable Long templateId) {
        return ResponseEntity.ok(kpiManagementService.getKpiHistory(templateId));
    }

    @GetMapping("/templates/library")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('CREATE') or hasAuthority('KPI:CREATE') or hasAuthority('READ') or hasAuthority('KPI:READ')")
    public ResponseEntity<List<KpiResponseDTO>> getTemplateLibrary() {
        return ResponseEntity.ok(kpiManagementService.getTemplateLibrary());
    }

    @GetMapping("/assignments")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('CREATE') or hasAuthority('KPI:CREATE','KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<List<KpiAssignmentResponseDTO>> getAllAssignments() {
        return ResponseEntity.ok(kpiManagementService.getAllAssignments());
    }

    @GetMapping("/assignments/type/{assignmentType}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('CREATE') or hasAuthority('KPI:CREATE') or hasAuthority('READ') or hasAuthority('KPI:READ')")
    public ResponseEntity<List<KpiAssignmentResponseDTO>> getAssignmentsByType(
            @PathVariable AssignmentType assignmentType) {
        return ResponseEntity.ok(kpiManagementService.getAssignmentsByType(assignmentType));
    }

    @GetMapping("/assignments/search")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('CREATE') or hasAuthority('KPI:CREATE') or hasAuthority('READ') or hasAuthority('KPI:READ')")
    public ResponseEntity<List<KpiAssignmentResponseDTO>> searchAssignments(@RequestParam String keyword) {
        return ResponseEntity.ok(kpiManagementService.searchAssignments(keyword));
    }

    @GetMapping("/assignments/employee/{employeeId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('CREATE') or hasAuthority('KPI:CREATE') or hasAuthority('READ') or hasAuthority('KPI:READ')")
    public ResponseEntity<List<KpiAssignmentResponseDTO>> getAssignmentsByEmployee(@PathVariable Long employeeId) {
        return ResponseEntity.ok(kpiManagementService.getAssignmentsByEmployee(employeeId));
    }

    @GetMapping("/assignments/position/{positionId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('CREATE') or hasAuthority('KPI:CREATE') or hasAuthority('READ') or hasAuthority('KPI:READ')")
    public ResponseEntity<KpiAssignmentResponseDTO> getAssignmentByPosition(@PathVariable Long positionId) {
        KpiAssignmentResponseDTO result = kpiManagementService.getAssignmentByPosition(positionId);
        return result != null ? ResponseEntity.ok(result) : ResponseEntity.notFound().build();
    }

    @GetMapping("/assignments/department/{departmentId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('CREATE') or hasAuthority('KPI:CREATE') or hasAuthority('READ') or hasAuthority('KPI:READ')")
    public ResponseEntity<KpiAssignmentResponseDTO> getAssignmentByDepartment(@PathVariable Long departmentId) {
        KpiAssignmentResponseDTO result = kpiManagementService.getAssignmentByDepartment(departmentId);
        return result != null ? ResponseEntity.ok(result) : ResponseEntity.notFound().build();
    }

    @GetMapping("/assignments/filtered")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:CREATE','KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<AssignmentFilterResponseDTO> getFilteredAssignments(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long cycleId,
            @RequestParam(required = false) String searchKeyword,
            @RequestParam(required = false) Long specificItemId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        AssignmentFilterRequestDTO request = new AssignmentFilterRequestDTO();
        request.setType(type);
        request.setStatus(status);
        request.setCycleId(cycleId);
        request.setSearchKeyword(searchKeyword);
        request.setSpecificItemId(specificItemId);
        request.setPage(page);
        request.setPageSize(size);
        
        return ResponseEntity.ok(kpiAssignmentService.getFilteredAssignments(request));
    }

    @GetMapping("/assignments/filter-summary")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:CREATE','KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<FilterSummaryDTO> getFilterSummary() {
        return ResponseEntity.ok(kpiAssignmentService.getFilterSummary());
    }

    @GetMapping("/assignments/specific-items")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:CREATE','KPI:READ','KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<List<SpecificItemDTO>> getSpecificItemsByType(@RequestParam String type) {
        return ResponseEntity.ok(kpiAssignmentService.getSpecificItemsByType(type));
    }

    @GetMapping("/assignments/{assignmentId}/edit")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('CREATE') or hasAuthority('KPI:CREATE') or hasAuthority('READ') or hasAuthority('KPI:READ')")
    public ResponseEntity<KpiAssignmentEditRequestDTO> getAssignmentForEdit(@PathVariable Long assignmentId) {
        return ResponseEntity.ok(kpiAssignmentService.getAssignmentForEdit(assignmentId));
    }

    @GetMapping("/categories")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('CREATE') or hasAuthority('KPI:CREATE') or hasAuthority('READ') or hasAuthority('KPI:READ')")
    public ResponseEntity<List<KpiCategoryEntity>> getAllCategories() {
        return ResponseEntity.ok(kpiManagementService.getAllCategories());
    }

    @GetMapping("/units")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('CREATE') or hasAuthority('KPI:CREATE') ")
    public ResponseEntity<List<KpiUnitEntity>> getAllUnits() {
        return ResponseEntity.ok(kpiManagementService.getAllUnits());
    }

    @GetMapping("/suggested-weight")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE')")
    public ResponseEntity<String> getSuggestedWeightRange(@RequestParam String priorityLevel) {
        return ResponseEntity.ok(kpiManagementService.getSuggestedWeightRange(priorityLevel));
    }

    @GetMapping("/summary/employee/{employeeId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE')")
    public ResponseEntity<KpiSummaryDashboardDTO> getEmployeeKpiSummary(
            @PathVariable Long employeeId,
            @RequestParam Long cycleId) {
        return ResponseEntity.ok(kpiManagementService.getEmployeeKpiSummary(employeeId, cycleId));
    }

    @GetMapping("/templates/{templateId}/validate-weight")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('CREATE') or hasAuthority('KPI:CREATE') or hasAuthority('READ') or hasAuthority('KPI:READ')")
    public ResponseEntity<Void> validateKpiWeight(@PathVariable Long templateId) {
        kpiManagementService.validateKpiWeight(templateId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/comparison/department")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('CREATE') or hasAuthority('KPI:CREATE') or hasAuthority('READ') or hasAuthority('KPI:READ')")
    public ResponseEntity<List<DepartmentKpiComparisonDTO>> getDepartmentKpiComparison(
            @RequestParam Long cycleId) {
        return ResponseEntity.ok(kpiManagementService.getDepartmentKpiComparison(cycleId));
    }

    @GetMapping("/cycles/options")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('CREATE','KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<List<CycleOptionDTO>> getAllCycleOptions() {
        return ResponseEntity.ok(appraisalCycleService.getAllCycleOptions());
    }

    @GetMapping("/templates/{templateId}/is-locked")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('CREATE') or hasAuthority('KPI:CREATE') or hasAuthority('READ') or hasAuthority('KPI:READ')")
    public ResponseEntity<Map<String, Object>> isTemplateLocked(@PathVariable Long templateId) {
        boolean isLocked = kpiManagementService.isTemplateLocked(templateId);
        return ResponseEntity.ok(Map.of("templateId", templateId, "isLocked", isLocked));
    }

    // ==================== DELETE (ADMIN ONLY) ====================
    @DeleteMapping("/templates/{templateId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:DELETE')")
    public ResponseEntity<Void> deleteTemplate(@PathVariable Long templateId) {
        kpiManagementService.deleteTemplate(templateId);
        return ResponseEntity.noContent().build();
    }

    // ==================== LOCK/UNLOCK TEMPLATE (ADMIN ONLY) ====================
    @PostMapping("/templates/{templateId}/lock")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> lockTemplate(
            @PathVariable Long templateId,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null ? body.getOrDefault("reason", "No reason provided") : "No reason provided";
        kpiManagementService.lockTemplate(templateId, reason);
        return ResponseEntity.ok(Map.of("success", true, "message", "Template locked successfully", "templateId", templateId));
    }

    @PostMapping("/templates/{templateId}/unlock")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> unlockTemplate(
            @PathVariable Long templateId,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null ? body.getOrDefault("reason", "No reason provided") : "No reason provided";
        kpiManagementService.unlockTemplate(templateId, reason);
        return ResponseEntity.ok(Map.of("success", true, "message", "Template unlocked successfully", "templateId", templateId));
    }

    @GetMapping("/template/download")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('CREATE') or hasAuthority('KPI:CREATE') or hasAuthority('READ') or hasAuthority('KPI:READ')")
    public ResponseEntity<byte[]> downloadExcelTemplate() {
        // TODO: Implement
        return ResponseEntity.ok().build();
    }
 
}


