package com.spring.controller;

import com.spring.dto.KpiCategoryRequestDTO;
import com.spring.model.KpiCategoryEntity;
import com.spring.service.KpiCategoryService;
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
@RequestMapping("/api/v1/kpi-categories")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class KpiCategoryController {

    private final KpiCategoryService categoryService;

    // ==================== GET - Allow for all authenticated users ====================
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<KpiCategoryEntity>> getAllCategories() {
        return ResponseEntity.ok(categoryService.getAllCategories());
    }

    @GetMapping("/with-count")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<Object[]>> getCategoriesWithKpiCount() {
        return ResponseEntity.ok(categoryService.getCategoriesWithKpiCount());
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<KpiCategoryEntity> getCategoryById(@PathVariable Long id) {
        return ResponseEntity.ok(categoryService.getCategoryById(id));
    }

    // ==================== CREATE - Admin or KPI:CREATE ====================
    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE') or hasAuthority('KPI_CATEGORY_CREATE') or hasAuthority('KPI_CATEGORY:MANAGE')")
    public ResponseEntity<?> createCategory(@Valid @RequestBody KpiCategoryRequestDTO request) {
        try {
            KpiCategoryEntity created = categoryService.createCategory(
                    request.getName(), 
                    request.getDescription()
            );
            return new ResponseEntity<>(created, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", e.getMessage());
            errorResponse.put("message", "Category creation failed");
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    // ==================== UPDATE - Admin or KPI:CREATE ====================
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:CREATE') or hasAuthority('KPI_CATEGORY_UPDATE') or hasAuthority('KPI_CATEGORY:MANAGE')")
    public ResponseEntity<?> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody KpiCategoryRequestDTO request) {
        try {
            KpiCategoryEntity updated = categoryService.updateCategory(
                    id, 
                    request.getName(), 
                    request.getDescription()
            );
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", e.getMessage());
            errorResponse.put("message", "Category update failed");
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    // ==================== DELETE - Admin ONLY (KPI:CREATE cannot delete) ====================
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteCategory(@PathVariable Long id) {
        try {
            if (categoryService.isCategoryInUse(id)) {
                Map<String, String> errorResponse = new HashMap<>();
                errorResponse.put("error", "CATEGORY_IN_USE");
                errorResponse.put("message", "This category is currently used by one or more KPIs and cannot be deleted");
                return ResponseEntity.badRequest().body(errorResponse);
            }
            
            categoryService.deleteCategory(id);
            
            Map<String, String> successResponse = new HashMap<>();
            successResponse.put("message", "Category deleted successfully");
            return ResponseEntity.ok(successResponse);
        } catch (RuntimeException e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", e.getMessage());
            errorResponse.put("message", "Category deletion failed");
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    // ==================== Check if category name exists (for validation) ====================
    @GetMapping("/exists")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Boolean>> checkCategoryExists(@RequestParam String name) {
        boolean exists = categoryService.findByNameIgnoreCase(name).isPresent();
        Map<String, Boolean> response = new HashMap<>();
        response.put("exists", exists);
        return ResponseEntity.ok(response);
    }

    // ==================== Check if category can be deleted ====================
    @GetMapping("/{id}/can-delete")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Boolean>> canDeleteCategory(@PathVariable Long id) {
        boolean canDelete = !categoryService.isCategoryInUse(id);
        Map<String, Boolean> response = new HashMap<>();
        response.put("canDelete", canDelete);
        return ResponseEntity.ok(response);
    }
}