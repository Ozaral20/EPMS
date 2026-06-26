// controller/FormulaController.java
package com.spring.controller;

import com.spring.dto.FormulaConfigDTO;
import com.spring.dto.FormulaTestDTO;
import com.spring.service.FormulaService;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/v1/formulas")
@RequiredArgsConstructor
public class FormulaController {

    private final FormulaService formulaService;

    private Long getCurrentUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return 1L; // Replace with actual user lookup
    }

    // ==================== GET ENDPOINTS ====================
    
    @GetMapping("/module/{moduleType}/active")
    @Operation(summary = "Get active formula for module")
    public ResponseEntity<FormulaConfigDTO> getActiveFormula(@PathVariable String moduleType) {
        return ResponseEntity.ok(formulaService.getActiveFormula(moduleType));
    }
    
    @GetMapping("/module/{moduleType}/default")
    @Operation(summary = "Get default formula for module")
    public ResponseEntity<FormulaConfigDTO> getDefaultFormula(@PathVariable String moduleType) {
        return ResponseEntity.ok(formulaService.getDefaultFormula(moduleType));
    }
    
    @GetMapping("/module/{moduleType}")
    @Operation(summary = "Get all formulas for module")
    public ResponseEntity<List<FormulaConfigDTO>> getFormulasByModule(@PathVariable String moduleType) {
        return ResponseEntity.ok(formulaService.getFormulasByModule(moduleType));
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Get formula by ID")
    public ResponseEntity<FormulaConfigDTO> getFormulaById(@PathVariable Long id) {
        return ResponseEntity.ok(formulaService.getFormulaById(id));
    }
    
    // ==================== ADMIN ENDPOINTS ====================
    
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create new formula")
    public ResponseEntity<FormulaConfigDTO> createFormula(@RequestBody FormulaConfigDTO dto) {
        Long currentUserId = getCurrentUserId();
        return ResponseEntity.ok(formulaService.createFormula(dto, currentUserId));
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update formula")
    public ResponseEntity<FormulaConfigDTO> updateFormula(@PathVariable Long id, @RequestBody FormulaConfigDTO dto) {
        Long currentUserId = getCurrentUserId();
        return ResponseEntity.ok(formulaService.updateFormula(id, dto, currentUserId));
    }
    
    @PutMapping("/{id}/activate")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Set formula as active")
    public ResponseEntity<Void> setActiveFormula(@PathVariable Long id) {
        Long currentUserId = getCurrentUserId();
        formulaService.setActiveFormula(id, currentUserId);
        return ResponseEntity.ok().build();
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete formula")
    public ResponseEntity<Void> deleteFormula(@PathVariable Long id) {
        Long currentUserId = getCurrentUserId();
        formulaService.deleteFormula(id, currentUserId);
        return ResponseEntity.noContent().build();
    }
    
    // ==================== CALCULATION ENDPOINTS ====================
    
    @PostMapping("/calculate/{formulaId}")
    @Operation(summary = "Calculate using stored formula by ID")
    public ResponseEntity<Double> calculateById(@PathVariable Long formulaId, @RequestBody Map<String, Object> variables) {
        double result = formulaService.calculateById(formulaId, variables);
        return ResponseEntity.ok(result);
    }
    
    @PostMapping("/module/{moduleType}/calculate")
    @Operation(summary = "Calculate using active formula for module")
    public ResponseEntity<Double> calculateByModule(@PathVariable String moduleType, @RequestBody Map<String, Object> variables) {
        double result = formulaService.calculateByModule(moduleType, variables);
        return ResponseEntity.ok(result);
    }
    
    // ✅ FIXED: Use FormulaTestDTO as parameter
    @PostMapping("/test")
    @Operation(summary = "Test formula calculation")
    public ResponseEntity<Double> testFormula(@RequestBody FormulaTestDTO testDTO) {
        double result = formulaService.testFormula(testDTO.getFormula(), testDTO.getVariables());
        return ResponseEntity.ok(result);
    }
}