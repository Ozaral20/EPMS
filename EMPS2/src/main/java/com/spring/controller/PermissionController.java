
package com.spring.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.EmployeeDto;
import com.spring.dto.EmployeePermissionDto;
import com.spring.dto.PaginatedResponse;
import com.spring.dto.PaginationParams;
import com.spring.dto.PermissionDto;
import com.spring.dto.PositionDto;
import com.spring.model.UserEntity;
import com.spring.service.PermissionService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/permissions")
@RequiredArgsConstructor
public class PermissionController {

    private final PermissionService permissionService;

    @GetMapping
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PermissionDto>> getAllPermissions() {
        return ResponseEntity.ok(permissionService.getAllPermissions());
    }

    @GetMapping("/module/{module}")
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PermissionDto>> getPermissionsByModule(@PathVariable String module) {
        return ResponseEntity.ok(permissionService.getPermissionsByModule(module));
    }

    @GetMapping("/position/{positionId}")
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PositionDto> getPositionPermissions(@PathVariable Long positionId) {
        return ResponseEntity.ok(permissionService.getPositionWithPermissions(positionId));
    }

    @PutMapping("/position/{positionId}")
   // @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> updatePositionPermissions(
            @PathVariable Long positionId,
            @RequestBody Map<String, List<Long>> request) {
        List<Long> permissionIds = request.get("permissionIds");
        Long adminId = getCurrentUserId();
        permissionService.updatePositionPermissions(positionId, permissionIds, adminId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/position/{positionId}/defaults")
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Long>> getDefaultPermissionIds(@PathVariable Long positionId) {
        return ResponseEntity.ok(permissionService.getDefaultPermissionIdsForPosition(positionId));
    }

    // ==================== EMPLOYEE PERMISSION ENDPOINTS ====================

    @GetMapping("/employees")
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserEntity>> getAllEmployees() {
        return ResponseEntity.ok(permissionService.getAllEmployees());
    }
    
 // controller/PermissionController.java
    @GetMapping("/employees/paginated")
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PaginatedResponse<EmployeeDto>> getEmployeesPaginated(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(defaultValue = "") String search) {
        
        PaginationParams params = new PaginationParams();
        params.setPage(page);
        params.setPageSize(pageSize);
        params.setSearch(search);
        
        return ResponseEntity.ok(permissionService.getEmployeesWithPagination(params));
    }
    @GetMapping("/employee/{employeeId}")
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EmployeePermissionDto> getEmployeePermissions(@PathVariable Long employeeId) {
        return ResponseEntity.ok(permissionService.getEmployeeWithPermissions(employeeId));
    }

    @PutMapping("/employee/{employeeId}")
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> updateEmployeePermissions(
            @PathVariable Long employeeId,
            @RequestBody Map<String, List<Long>> request) {
        List<Long> grantedPermissionIds = request.getOrDefault("grantedPermissionIds", List.of());
        List<Long> deniedPermissionIds = request.getOrDefault("deniedPermissionIds", List.of());
        Long adminId = getCurrentUserId();
        permissionService.updateEmployeePermissions(employeeId, grantedPermissionIds, deniedPermissionIds, adminId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/employee/{employeeId}/effective")
    //@PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<List<PermissionDto>> getEffectivePermissions(@PathVariable Long employeeId) {
        return ResponseEntity.ok(permissionService.getEffectivePermissionsForEmployee(employeeId));
    }

    private Long getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication != null && authentication.getPrincipal() != null) {
            Object principal = authentication.getPrincipal();
            try {
                java.lang.reflect.Method method = principal.getClass().getMethod("getId");
                return (Long) method.invoke(principal);
            } catch (Exception e) {
                log.warn("Could not extract userId from principal: {}", e.getMessage());
            }
        }
        
        throw new RuntimeException("Unable to get current user ID from security context");
    }
}