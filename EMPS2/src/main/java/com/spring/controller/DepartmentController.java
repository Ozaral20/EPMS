

package com.spring.controller;

import com.spring.dto.DepartmentDto;
import com.spring.dto.DepartmentRequestDTO;
import com.spring.dto.DeleteValidationResponseDTO;
import com.spring.model.UserEntity;
import com.spring.repository.UserRepository;
import com.spring.service.DepartmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/departments")
public class DepartmentController {
    
    @Autowired
    private DepartmentService departmentService;
    
    @Autowired
    private UserRepository userRepository;
    
    // Helper method to get current user ID
    private Long getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            String email = authentication.getName();
            UserEntity user = userRepository.findByEmail(email).orElse(null);
            if (user != null) {
                return user.getId();
            }
        }
        return null;
    }
    
    // Get all active departments (for main list)
    @GetMapping
    public ResponseEntity<List<DepartmentDto>> getAllDepartments() {
        List<DepartmentDto> departments = departmentService.getAllDepartments();
        return ResponseEntity.ok(departments);
    }
    
    // ✅ Get all departments including deleted (for trash tab)
    @GetMapping("/all-including-deleted")
    public ResponseEntity<List<DepartmentDto>> getAllDepartmentsIncludingDeleted() {
        List<DepartmentDto> departments = departmentService.getAllDepartmentsIncludingDeleted();
        return ResponseEntity.ok(departments);
    }
    
    // ✅ Get only deleted departments
    @GetMapping("/deleted")
    public ResponseEntity<List<DepartmentDto>> getDeletedDepartments() {
        List<DepartmentDto> departments = departmentService.getDeletedDepartments();
        return ResponseEntity.ok(departments);
    }
    
    // Get department by ID
    @GetMapping("/{id}")
    public ResponseEntity<DepartmentDto> getDepartmentById(@PathVariable Long id) {
        DepartmentDto department = departmentService.getDepartmentById(id);
        return ResponseEntity.ok(department);
    }
    
    // Check if department can be deleted
    @GetMapping("/{id}/can-delete")
    public ResponseEntity<DeleteValidationResponseDTO> checkCanDelete(@PathVariable Long id) {
        DeleteValidationResponseDTO result = departmentService.checkCanDelete(id);
        return ResponseEntity.ok(result);
    }
    
    // Create department
    @PostMapping
    public ResponseEntity<?> createDepartment(@RequestBody DepartmentRequestDTO request) {
        try {
            Long currentUserId = getCurrentUserId();
            DepartmentDto department = departmentService.createDepartment(request, currentUserId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Department created successfully");
            response.put("data", department);
            
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
    
    // Update department
    @PutMapping("/{id}")
    public ResponseEntity<?> updateDepartment(
            @PathVariable Long id,
            @RequestBody DepartmentRequestDTO request) {
        try {
            Long currentUserId = getCurrentUserId();
            DepartmentDto department = departmentService.updateDepartment(id, request, currentUserId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Department updated successfully");
            response.put("data", department);
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
    
    // ✅ Soft delete (move to trash)
    @DeleteMapping("/{id}")
    public ResponseEntity<?> softDeleteDepartment(@PathVariable Long id) {
        try {
            Long currentUserId = getCurrentUserId();
            departmentService.softDeleteDepartment(id, currentUserId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Department moved to trash successfully");
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
    
    // ✅ Restore department from trash
    @PutMapping("/{id}/restore")
    public ResponseEntity<?> restoreDepartment(@PathVariable Long id) {
        try {
            Long currentUserId = getCurrentUserId();
            departmentService.restoreDepartment(id, currentUserId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Department restored successfully");
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
}