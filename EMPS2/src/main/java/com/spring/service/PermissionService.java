
package com.spring.service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.dto.EmployeeDto;
import com.spring.dto.EmployeePermissionDto;
import com.spring.dto.PaginatedResponse;
import com.spring.dto.PaginationParams;
import com.spring.dto.PermissionDto;
import com.spring.dto.PositionDto;
import com.spring.model.EmployeePermissionEntity;
import com.spring.model.PermissionEntity;
import com.spring.model.PositionEntity;
import com.spring.model.RolePermissionEntity;
import com.spring.model.UserEntity;
import com.spring.model.UserPrincipal;
import com.spring.repository.EmployeePermissionRepository;
import com.spring.repository.PermissionRepository;
import com.spring.repository.PositionRepository;
import com.spring.repository.RolePermissionRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class PermissionService {

    private final PermissionRepository permissionRepository;
    private final PositionRepository positionRepository;
    private final RolePermissionRepository rolePermissionRepository;
    private final UserRepository userRepository;  // ✅ MUST HAVE THIS
    private final EmployeePermissionRepository employeePermissionRepository;
    private final ModelMapper modelMapper;
    private final AuditLogService auditLogService;

    // Get all available permissions
    public List<PermissionDto> getAllPermissions() {
        return permissionRepository.findAllByOrderByModuleAscActionAsc()
            .stream()
            .map(permission -> modelMapper.map(permission, PermissionDto.class))
            .collect(Collectors.toList());
    }

    // Get permissions by module
    public List<PermissionDto> getPermissionsByModule(String module) {
        return permissionRepository.findByModule(module)
            .stream()
            .map(permission -> modelMapper.map(permission, PermissionDto.class))
            .collect(Collectors.toList());
    }

    // Get position with its permissions
    public PositionDto getPositionWithPermissions(Long positionId) {
        PositionEntity position = positionRepository.findById(positionId)
            .orElseThrow(() -> new RuntimeException("Position not found with id: " + positionId));
        
        PositionDto positionDto = modelMapper.map(position, PositionDto.class);
        
        List<RolePermissionEntity> rolePermissions = rolePermissionRepository.findByPositionId(positionId);
        
        List<PositionDto.PermissionAssignmentInfoDto> permissionInfos = rolePermissions.stream()
            .map(rp -> PositionDto.PermissionAssignmentInfoDto.builder()
                .permissionId(rp.getPermission().getId())
                .module(rp.getPermission().getModule())
                .action(rp.getPermission().getAction())
                .dataScope(rp.getPermission().getDataScope().toString())
                .isGranted(rp.getIsGranted())
                .build())
            .collect(Collectors.toList());
        
        positionDto.setPermissions(permissionInfos);
        return positionDto;
    }

    // Create or update position permissions with AUDIT LOG
    @Transactional
    public void updatePositionPermissions(Long positionId, List<Long> grantedPermissionIds, Long adminId) {
        PositionEntity position = positionRepository.findById(positionId)
            .orElseThrow(() -> new RuntimeException("Position not found with id: " + positionId));
        
        UserEntity admin = userRepository.findById(adminId)
            .orElseThrow(() -> new RuntimeException("Admin not found with id: " + adminId));
        
        // Get old permissions for audit
        List<RolePermissionEntity> oldPermissions = rolePermissionRepository.findByPositionId(positionId);
        String oldPermissionsStr = oldPermissions.isEmpty() ? "[]" : 
            oldPermissions.stream()
                .map(rp -> rp.getPermission().getModule() + ":" + rp.getPermission().getAction())
                .collect(Collectors.joining(", "));
        
        // Delete existing permissions
        rolePermissionRepository.deleteByPositionId(positionId);
        
        // Add new permissions
        for (Long permissionId : grantedPermissionIds) {
            PermissionEntity permission = permissionRepository.findById(permissionId)
                .orElseThrow(() -> new RuntimeException("Permission not found with id: " + permissionId));
            
            RolePermissionEntity rolePermission = RolePermissionEntity.builder()
                .position(position)
                .permission(permission)
                .isGranted(true)
                .grantedByAdmin(admin)
                .build();
            
            rolePermissionRepository.save(rolePermission);
        }
        
        // Get new permissions for audit
        List<RolePermissionEntity> newPermissions = rolePermissionRepository.findByPositionId(positionId);
        String newPermissionsStr = newPermissions.isEmpty() ? "[]" :
            newPermissions.stream()
                .map(rp -> rp.getPermission().getModule() + ":" + rp.getPermission().getAction())
                .collect(Collectors.joining(", "));
        
        // Save audit log
        auditLogService.logWithDetails(
            admin,
            "POSITION_PERMISSION",
            "UPDATE",
            positionId,
            oldPermissionsStr,
            newPermissionsStr,
            "Updated permissions for position: " + position.getName()
        );
        
        log.info("Updated permissions for position: {} with {} permissions", position.getName(), grantedPermissionIds.size());
    }

    // Get default permissions for a position
    public List<Long> getDefaultPermissionIdsForPosition(Long positionId) {
        return rolePermissionRepository.findByPositionId(positionId)
            .stream()
            .filter(RolePermissionEntity::getIsGranted)
            .map(rp -> rp.getPermission().getId())
            .collect(Collectors.toList());
    }

    // ==================== EMPLOYEE PERMISSION METHODS ====================

    // ✅ GET ALL EMPLOYEES - THIS IS THE METHOD THAT RETURNS THE COUNT
    public List<UserEntity> getAllEmployees() {
        return userRepository.findAllEmployeesWithDetails();
    }
    
    // Get Employee with permissions
    public EmployeePermissionDto getEmployeeWithPermissions(Long employeeId) {
        UserEntity employee = userRepository.findById(employeeId)
            .orElseThrow(() -> new RuntimeException("Employee not found with id: " + employeeId));
        
        EmployeePermissionDto employeeDto = modelMapper.map(employee, EmployeePermissionDto.class);
        employeeDto.setPositionName(employee.getPosition() != null ? employee.getPosition().getName() : null);
        employeeDto.setDepartmentName(employee.getDepartment() != null ? employee.getDepartment().getName() : null);
        
        // Get position permissions
        Set<Long> positionPermissionIds = new HashSet<>();
        if (employee.getPosition() != null) {
            List<RolePermissionEntity> positionPermissions = rolePermissionRepository.findByPositionId(employee.getPosition().getId());
            positionPermissionIds = positionPermissions.stream()
                .filter(RolePermissionEntity::getIsGranted)
                .map(rp -> rp.getPermission().getId())
                .collect(Collectors.toSet());
        }
        
        // Get employee overrides (exceptions)
        List<EmployeePermissionEntity> employeeOverrides = employeePermissionRepository.findByUserId(employeeId);
        Map<Long, String> overrideMap = employeeOverrides.stream()
            .collect(Collectors.toMap(
                ep -> ep.getPermission().getId(),
                EmployeePermissionEntity::getAction
            ));
        
        // Get all permissions
        List<PermissionEntity> allPermissions = permissionRepository.findAll();
        List<EmployeePermissionDto.PermissionAssignmentInfoDto> permissionInfos = new ArrayList<>();
        
        for (PermissionEntity permission : allPermissions) {
            boolean isGranted;
            
            if (overrideMap.containsKey(permission.getId())) {
                String action = overrideMap.get(permission.getId());
                isGranted = "GRANT".equals(action);
            } else {
                isGranted = positionPermissionIds.contains(permission.getId());
            }
            
            permissionInfos.add(EmployeePermissionDto.PermissionAssignmentInfoDto.builder()
                .permissionId(permission.getId())
                .module(permission.getModule())
                .action(permission.getAction())
                .dataScope(permission.getDataScope().toString())
                .description(permission.getDescription())
                .isGranted(isGranted)
                .build());
        }
        
        employeeDto.setPermissions(permissionInfos);
        return employeeDto;
    }
    
    // Update Employee Permissions with AUDIT LOG
    @Transactional
    public void updateEmployeePermissions(Long employeeId, List<Long> grantedPermissionIds, List<Long> deniedPermissionIds, Long adminId) {
        UserEntity employee = userRepository.findById(employeeId)
            .orElseThrow(() -> new RuntimeException("Employee not found with id: " + employeeId));
        
        UserEntity admin = userRepository.findById(adminId)
            .orElseThrow(() -> new RuntimeException("Admin not found with id: " + adminId));
        
        // Get old permissions for audit
        List<EmployeePermissionEntity> oldOverrides = employeePermissionRepository.findByUserId(employeeId);
        String oldOverridesStr = oldOverrides.isEmpty() ? "[]" :
            oldOverrides.stream()
                .map(ep -> ep.getPermission().getModule() + ":" + ep.getPermission().getAction() + ":" + ep.getAction())
                .collect(Collectors.joining(", "));
        
        // Get position permissions for this employee
        Set<Long> positionPermissionIds = new HashSet<>();
        if (employee.getPosition() != null) {
            List<RolePermissionEntity> positionPermissions = rolePermissionRepository.findByPositionId(employee.getPosition().getId());
            positionPermissionIds = positionPermissions.stream()
                .filter(RolePermissionEntity::getIsGranted)
                .map(rp -> rp.getPermission().getId())
                .collect(Collectors.toSet());
        }
        
        // Delete existing employee permission overrides
        employeePermissionRepository.deleteByUserId(employeeId);
        
        // Track what we've saved
        Set<Long> processedPermissionIds = new HashSet<>();
        
        // 1. Handle GRANT overrides
        for (Long permissionId : grantedPermissionIds) {
            processedPermissionIds.add(permissionId);
            
            if (!positionPermissionIds.contains(permissionId)) {
                PermissionEntity permission = permissionRepository.findById(permissionId)
                    .orElseThrow(() -> new RuntimeException("Permission not found with id: " + permissionId));
                
                EmployeePermissionEntity employeePermission = EmployeePermissionEntity.builder()
                    .user(employee)
                    .permission(permission)
                    .action("GRANT")
                    .build();
                
                employeePermissionRepository.save(employeePermission);
            }
        }
        
        // 2. Handle DENY overrides
        for (Long permissionId : deniedPermissionIds) {
            processedPermissionIds.add(permissionId);
            
            if (positionPermissionIds.contains(permissionId)) {
                PermissionEntity permission = permissionRepository.findById(permissionId)
                    .orElseThrow(() -> new RuntimeException("Permission not found with id: " + permissionId));
                
                EmployeePermissionEntity employeePermission = EmployeePermissionEntity.builder()
                    .user(employee)
                    .permission(permission)
                    .action("DENY")
                    .build();
                
                employeePermissionRepository.save(employeePermission);
            }
        }
        
        // 3. Handle implicit denies
        for (Long positionPermId : positionPermissionIds) {
            if (!processedPermissionIds.contains(positionPermId) && !grantedPermissionIds.contains(positionPermId)) {
                PermissionEntity permission = permissionRepository.findById(positionPermId)
                    .orElseThrow(() -> new RuntimeException("Permission not found with id: " + positionPermId));
                
                EmployeePermissionEntity employeePermission = EmployeePermissionEntity.builder()
                    .user(employee)
                    .permission(permission)
                    .action("DENY")
                    .build();
                
                employeePermissionRepository.save(employeePermission);
            }
        }
        
        // Get new permissions for audit
        List<EmployeePermissionEntity> newOverrides = employeePermissionRepository.findByUserId(employeeId);
        String newOverridesStr = newOverrides.isEmpty() ? "[]" :
            newOverrides.stream()
                .map(ep -> ep.getPermission().getModule() + ":" + ep.getPermission().getAction() + ":" + ep.getAction())
                .collect(Collectors.joining(", "));
        
        // Save audit log
        auditLogService.logWithDetails(
            admin,
            "EMPLOYEE_PERMISSION",
            "UPDATE",
            employeeId,
            oldOverridesStr,
            newOverridesStr,
            "Updated permissions for employee: " + employee.getStaffName() + " (" + employee.getStaffNo() + ")"
        );
        
        log.info("Updated employee permissions for: {} (ID: {}) - Granted: {}, Denied: {}", 
                 employee.getStaffName(), employeeId, grantedPermissionIds.size(), deniedPermissionIds.size());
    }

    // Get effective permissions for an employee
    public List<PermissionDto> getEffectivePermissionsForEmployee(Long employeeId) {
        UserEntity employee = userRepository.findById(employeeId)
            .orElseThrow(() -> new RuntimeException("Employee not found with id: " + employeeId));
        
        List<RolePermissionEntity> positionPermissions = new ArrayList<>();
        if (employee.getPosition() != null) {
            positionPermissions = rolePermissionRepository.findByPositionId(employee.getPosition().getId());
        }
        
        List<EmployeePermissionEntity> employeeOverrides = employeePermissionRepository.findByUserId(employeeId);
        
        java.util.Map<Long, String> effectivePermissions = new java.util.HashMap<>();
        
        for (RolePermissionEntity rp : positionPermissions) {
            if (rp.getIsGranted()) {
                effectivePermissions.put(rp.getPermission().getId(), "GRANT");
            }
        }
        
        for (EmployeePermissionEntity ep : employeeOverrides) {
            effectivePermissions.put(ep.getPermission().getId(), ep.getAction());
        }
        
        return effectivePermissions.entrySet().stream()
            .filter(entry -> "GRANT".equals(entry.getValue()))
            .map(entry -> {
                PermissionEntity permission = permissionRepository.findById(entry.getKey()).orElse(null);
                if (permission != null) {
                    return modelMapper.map(permission, PermissionDto.class);
                }
                return null;
            })
            .filter(p -> p != null)
            .collect(Collectors.toList());
    }
    
// ==================== PAGINATED EMPLOYEE METHODS ====================
    
    /**
     * Get paginated employees with search functionality
     */
    public PaginatedResponse<EmployeeDto> getEmployeesWithPagination(PaginationParams params) {
        Page<UserEntity> employeePage;  // Change from List to Page
        
        if (params.getSearch() != null && !params.getSearch().trim().isEmpty()) {
            employeePage = userRepository.findEmployeesBySearchWithPagination(
                params.getSearch(), 
                PageRequest.of(params.getPage() - 1, params.getPageSize())
            );
        } else {
            employeePage = userRepository.findEmployeesWithPagination(
                PageRequest.of(params.getPage() - 1, params.getPageSize())
            );
        }
        
        // Get content from Page
        List<EmployeeDto> employeeDtos = employeePage.getContent().stream()
            .map(employee -> modelMapper.map(employee, EmployeeDto.class))
            .collect(Collectors.toList());
        
        // Use Page metadata instead of separate count query
        int totalPages = employeePage.getTotalPages();
        long totalItems = employeePage.getTotalElements();
        
        return PaginatedResponse.<EmployeeDto>builder()
            .items(employeeDtos)
            .pagination(PaginatedResponse.PaginationMetadata.builder()
                .currentPage(params.getPage())
                .pageSize(params.getPageSize())
                .totalItems(totalItems)
                .totalPages(totalPages)
                .hasNext(employeePage.hasNext())
                .hasPrevious(employeePage.hasPrevious())
                .build())
            .build();
    }
    
    //MT
    public boolean canAccessAppraisalData(Long userId, Long targetEmployeeId, boolean isDirectSubordinate) {
        String dataScope = getAppraisalDataScope(userId);
        
        switch (dataScope) {
            case "ALL":
                return true;
            case "TEAM":
                return isDirectSubordinate || userId.equals(targetEmployeeId);
            case "OWN":
                return userId.equals(targetEmployeeId);
            default:
                return userId.equals(targetEmployeeId);
        }
    }
    //MT
    public String getAppraisalDataScope(Long userId) {
        UserEntity user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        Long positionId = user.getPosition() != null ? user.getPosition().getId() : null;
        if (positionId == null) {
            return "OWN";
        }
        
        String dataScope = permissionRepository.getUserDataScopeForModule(userId, positionId, "Appraisal");
        if (dataScope == null || dataScope.isEmpty()) {
            return "OWN";
        }
        return dataScope;
    }
    public boolean hasDataScope(String requiredScope) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getPrincipal() == null) return false;
        
        Object principal = auth.getPrincipal();
        if (principal instanceof UserPrincipal) {
            UserPrincipal userPrincipal = (UserPrincipal) principal;
            
            // Admin has all scopes
            boolean isAdmin = userPrincipal.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
            
            if (isAdmin) return true;
            
            // ✅ Check if user has Appraisal:VIEW_RESULT authority
            boolean hasViewResult = userPrincipal.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("Appraisal:VIEW_RESULT"));
            
            if (!hasViewResult) return false;
            
            // Get user's data scope from database
            String userScope = getUserDataScopeFromDatabase(userPrincipal.getId());
            
            log.debug("User {} data scope: {}, required: {}", 
                     userPrincipal.getStaffName(), userScope, requiredScope);
            
            if (userScope == null) return false;
            
            if ("ALL".equals(userScope)) {
                return true;
            }
            if ("TEAM".equals(userScope)) {
                return "TEAM".equals(requiredScope) || "OWN".equals(requiredScope);
            }
            if ("OWN".equals(userScope)) {
                return "OWN".equals(requiredScope);
            }
            return false;
        }
        return false;
    }
    public String getUserDataScopeFromDatabase(Long userId) {
        try {
            // First check employee_permissions (override)
            String employeeScope = permissionRepository.getEmployeeDataScopeForModule(userId, "Appraisal");
            if (employeeScope != null && !employeeScope.isEmpty()) {
                log.debug("Found employee override scope: {}", employeeScope);
                return employeeScope;
            }
            
            // Then check position-based (role_permissions)
            Long positionId = userRepository.findPositionIdByUserId(userId);
            if (positionId != null) {
                String positionScope = permissionRepository.getPositionDataScopeForModule(positionId, "Appraisal");
                if (positionScope != null && !positionScope.isEmpty()) {
                    log.debug("Found position scope: {}", positionScope);
                    return positionScope;
                }
            }
            
            // Default to OWN
            return "OWN";
        } catch (Exception e) {
            log.error("Error getting data scope for user {}: {}", userId, e.getMessage());
            return "OWN";
        }
    }
    
    //KKM

    // ==================== HIGH-LEVEL PERMISSION CHECKS ====================

    public boolean canCreateFeedbackTemplate(UserEntity user) {
        return hasPermission(user, "ContinuousFeedback", "CREATE") &&
               "ALL".equals(getDataScope(user, "ContinuousFeedback", "CREATE"));
    }

    public boolean canGiveFeedback(UserEntity user) {
        return hasPermission(user, "ContinuousFeedback", "CREATE");
    }

    public boolean canViewFeedback(UserEntity user) {
        return hasPermission(user, "ContinuousFeedback", "READ");
    }
    
    // Meeting permission helpers (by kyi moe)
    public boolean canViewMeetings(UserEntity user) {
        return hasPermission(user, "ContinuousFeedback", "MEETING_VIEW");
    }
    
    public boolean canCreateMeeting(UserEntity user) {
        return hasPermission(user, "ContinuousFeedback", "MEETING_CREATE");
    }
    
    public boolean canManageMeeting(UserEntity user) {
        return hasPermission(user, "ContinuousFeedback", "MEETING_MANAGE");
    }

    public List<UserEntity> getEmployeesForFeedback(UserEntity currentUser) {
        if (currentUser == null) return new ArrayList<>();

        log.info("🔍 getEmployeesForFeedback - User ID: {}, Role: {}",
                 currentUser.getId(),
                 currentUser.getRole() != null ? currentUser.getRole().getName() : "null");

        if (currentUser.getRole() != null && "ADMIN".equals(currentUser.getRole().getName())) {
            log.info("✅ Admin user - showing ALL employees");
            return userRepository.findAllEmployeesWithDetails();
        }

        if (canGiveFeedback(currentUser)) {
            List<UserEntity> subordinates = userRepository.findSubordinatesByManagerIdFromReportingLine(currentUser.getId());
            if (!subordinates.isEmpty()) {
                log.info("✅ Manager ID: {} - showing {} subordinate(s)", currentUser.getId(), subordinates.size());
                return subordinates;
            }
        }

        log.info("❌ Regular user ID: {} - returning empty list", currentUser.getId());
        return new ArrayList<>();
    }
    
    public boolean hasPermission(UserEntity user, String module, String action) {
        if (user == null) return false;
        
        String originalAction = action;
        
        // ✅ FIXED: Create final variables for lambda
        final String finalMappedModule;
        if (action.startsWith("MEETING_")) {
            finalMappedModule = "ContinuousFeedback";
        } else {
            finalMappedModule = module;
        }
        
       

        log.debug("🔍 hasPermission: user={}, role={}, action={} -> finalMappedModule={}, finalMappedAction={}", 
                 user.getStaffName(), 
                 user.getRole() != null ? user.getRole().getName() : "null",
                 originalAction, finalMappedModule);

        // Admin role has full permissions
        if (user.getRole() != null && "ADMIN".equals(user.getRole().getName())) {
            log.debug("✅ ADMIN user {} – granting {}.{}", user.getStaffName(), module, originalAction);
            return true;
        }

        // 1. Position-based permissions
        boolean positionGranted = false;
        if (user.getPosition() != null) {
            List<RolePermissionEntity> rolePerms = rolePermissionRepository.findByPositionId(user.getPosition().getId());
            positionGranted = rolePerms.stream().anyMatch(rp ->
                rp.getIsGranted() &&
                finalMappedModule.equals(rp.getPermission().getModule())
                
            );
        }

        // 2. Employee-specific overrides
        List<EmployeePermissionEntity> overrides = employeePermissionRepository.findByUserId(user.getId());
        boolean overrideExists = false;
        boolean overrideGrant = false;
        for (EmployeePermissionEntity ep : overrides) {
            if (ep.getPermission() != null &&
                finalMappedModule.equals(ep.getPermission().getModule()) ) {
                overrideExists = true;
                overrideGrant = "GRANT".equals(ep.getAction());
                break;
            }
        }

        boolean result = overrideExists ? overrideGrant : positionGranted;
        log.debug("hasPermission(user={}, action={}) = {}", user.getStaffName(), originalAction, result);
        return result;
    }
    
    public String getDataScope(UserEntity user, String module, String action) {
        if (user == null) return null;
        

        // Admin has ALL scope
        if (user.getRole() != null && "ADMIN".equals(user.getRole().getName())) {
            return "ALL";
        }

        // ✅ Priority variables
        String allScope = null;
        String departmentScope = null;
        String teamScope = null;
        String ownScope = null;

        // 1. Check position-based permissions (collect ALL first)
        if (user.getPosition() != null) {
            List<RolePermissionEntity> rolePerms = rolePermissionRepository.findByPositionId(user.getPosition().getId());
            for (RolePermissionEntity rp : rolePerms) {
                if (rp.getIsGranted()  ) {
                    
                    String scope = rp.getPermission().getDataScope().toString();
                    if ("ALL".equals(scope)) {
                        allScope = scope;
                    } 
                    else if ("DEPARTMENT".equals(scope)) {
                    	departmentScope = scope;
                    }
                    else if ("TEAM".equals(scope)) {
                        teamScope = scope;
                    } else if ("OWN".equals(scope)) {
                        ownScope = scope;
                    }
                }
            }
        }
        if (allScope != null) {
            return "ALL";
        }
        if (departmentScope != null) {
        	return "DEPARTMENT";
        }
        if (teamScope != null) {
            return "TEAM";
        }
        if (ownScope != null) {
            return "OWN";
        }

        return null;
    }
    
    
}