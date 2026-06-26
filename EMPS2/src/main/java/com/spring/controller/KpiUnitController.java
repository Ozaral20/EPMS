package com.spring.controller;

import com.spring.dto.KpiUnitRequestDTO;
import com.spring.model.KpiUnitEntity;
import com.spring.service.KpiUnitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/kpi-units")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class KpiUnitController {

    private final KpiUnitService unitService;

    // ==================== GET - Allow for all authenticated users ====================
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<KpiUnitEntity>> getAllUnits() {
        return ResponseEntity.ok(unitService.getAllUnits());
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<KpiUnitEntity> getUnitById(@PathVariable Long id) {
        return ResponseEntity.ok(unitService.getUnitById(id));
    }

    // ==================== CREATE - Admin or KPI:CREATE ====================
    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE') or hasAuthority('KPI_UNIT_CREATE') or hasAuthority('KPI_UNIT:MANAGE')")
    public ResponseEntity<?> createUnit(@Valid @RequestBody KpiUnitRequestDTO request) {
        try {
            KpiUnitEntity created = unitService.createUnit(request.getName());
            return new ResponseEntity<>(created, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", e.getMessage());
            errorResponse.put("message", "Unit creation failed");
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    // ==================== UPDATE - Admin or KPI:CREATE ====================
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE') or hasAuthority('KPI_UNIT_UPDATE') or hasAuthority('KPI_UNIT:MANAGE')")
    public ResponseEntity<?> updateUnit(
            @PathVariable Long id,
            @Valid @RequestBody KpiUnitRequestDTO request) {
        try {
            KpiUnitEntity updated = unitService.updateUnit(id, request.getName());
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", e.getMessage());
            errorResponse.put("message", "Unit update failed");
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    // ==================== DELETE - Admin ONLY (KPI:CREATE cannot delete) ====================
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUnit(@PathVariable Long id) {
        try {
            if (unitService.isUnitInUse(id)) {
                Map<String, String> errorResponse = new HashMap<>();
                errorResponse.put("error", "UNIT_IN_USE");
                errorResponse.put("message", "This unit is currently used by one or more KPIs and cannot be deleted");
                return ResponseEntity.badRequest().body(errorResponse);
            }
            
            unitService.deleteUnit(id);
            
            Map<String, String> successResponse = new HashMap<>();
            successResponse.put("message", "Unit deleted successfully");
            return ResponseEntity.ok(successResponse);
        } catch (RuntimeException e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", e.getMessage());
            errorResponse.put("message", "Unit deletion failed");
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    // ==================== Check if unit name exists (for validation) ====================
    @GetMapping("/exists")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Boolean>> checkUnitExists(@RequestParam String name) {
        boolean exists = unitService.findByNameIgnoreCase(name).isPresent();
        Map<String, Boolean> response = new HashMap<>();
        response.put("exists", exists);
        return ResponseEntity.ok(response);
    }

    // ==================== Check if unit can be deleted ====================
    @GetMapping("/{id}/can-delete")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Boolean>> canDeleteUnit(@PathVariable Long id) {
        boolean canDelete = !unitService.isUnitInUse(id);
        Map<String, Boolean> response = new HashMap<>();
        response.put("canDelete", canDelete);
        return ResponseEntity.ok(response);
    }
}