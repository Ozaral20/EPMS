//package com.spring.controller;
//
//import com.spring.dto.AuditLogDTO;
//import com.spring.model.AuditLogEntity;
//import com.spring.repository.AuditLogRepository;
//
//import lombok.RequiredArgsConstructor;
//
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.access.prepost.PreAuthorize;
//import org.springframework.web.bind.annotation.*;
//
//import java.util.List;
//import java.util.stream.Collectors;
//
//@RestController
//@RequestMapping("/api/audit")
//@RequiredArgsConstructor
//public class AuditLogController {
//
//    private final AuditLogRepository auditLogRepository;
//
//    @GetMapping("/my-profile")
//    public ResponseEntity<List<AuditLogDTO>> getMyAuditLogs(@RequestParam(required = false) Long userId) {
//        if (userId == null) {
//            userId = 1L;
//        }
//
//        List<AuditLogEntity> logs = auditLogRepository.findByUserIdOrderByTimestampDesc(userId);
//
//        List<AuditLogDTO> dtos = logs.stream()
//                .map(log -> AuditLogDTO.builder()
//                        .id(log.getId())
//                        .userId(log.getUser() != null ? log.getUser().getId() : null)
//                        .action(log.getAction())
//                        .module(log.getModule())
//                        .recordId(log.getRecordId())
//                        .oldValue(log.getOldValue())
//                        .newValue(log.getNewValue())
//                        .reason(log.getReason())
//                        .userAgent(log.getUserAgent())
//                        .timestamp(log.getTimestamp())
//                        .build())
//                .collect(Collectors.toList());
//
//        return ResponseEntity.ok(dtos);
//    }
//    
//    @GetMapping("/permission-changes")
//    @PreAuthorize("hasRole('ADMIN')")
//    public ResponseEntity<List<AuditLogDTO>> getPermissionChangeLogs() {
//        List<AuditLogEntity> logs = auditLogRepository.findByActionOrderByTimestampDesc("UPDATE");
//        
//        List<AuditLogDTO> dtos = logs.stream()
//                .filter(log -> "POSITION_PERMISSION".equals(log.getModule()) || "EMPLOYEE_PERMISSION".equals(log.getModule()))
//                .map(log -> AuditLogDTO.builder()
//                        .id(log.getId())
//                        .userId(log.getUser() != null ? log.getUser().getId() : null)
//                        .action(log.getAction())
//                        .module(log.getModule())
//                        .recordId(log.getRecordId())
//                        .oldValue(log.getOldValue())
//                        .newValue(log.getNewValue())
//                        .reason(log.getReason())
//                        .userAgent(log.getUserAgent())
//                        .timestamp(log.getTimestamp())
//                        .build())
//                .collect(Collectors.toList());
//        
//        return ResponseEntity.ok(dtos);
//    }
//    
//    @GetMapping("/position-permission-changes")
//    @PreAuthorize("hasRole('ADMIN')")
//    public ResponseEntity<List<AuditLogDTO>> getPositionPermissionChangeLogs() {
//        List<AuditLogEntity> logs = auditLogRepository.findByModuleOrderByTimestampDesc("POSITION_PERMISSION");
//        
//        List<AuditLogDTO> dtos = logs.stream()
//                .map(log -> AuditLogDTO.builder()
//                        .id(log.getId())
//                        .userId(log.getUser() != null ? log.getUser().getId() : null)
//                        .action(log.getAction())
//                        .module(log.getModule())
//                        .recordId(log.getRecordId())
//                        .oldValue(log.getOldValue())
//                        .newValue(log.getNewValue())
//                        .reason(log.getReason())
//                        .userAgent(log.getUserAgent())
//                        .timestamp(log.getTimestamp())
//                        .build())
//                .collect(Collectors.toList());
//        
//        return ResponseEntity.ok(dtos);
//    }
//    
//    @GetMapping("/employee-permission-changes")
//    @PreAuthorize("hasRole('ADMIN')")
//    public ResponseEntity<List<AuditLogDTO>> getEmployeePermissionChangeLogs() {
//        List<AuditLogEntity> logs = auditLogRepository.findByModuleOrderByTimestampDesc("EMPLOYEE_PERMISSION");
//        
//        List<AuditLogDTO> dtos = logs.stream()
//                .map(log -> AuditLogDTO.builder()
//                        .id(log.getId())
//                        .userId(log.getUser() != null ? log.getUser().getId() : null)
//                        .action(log.getAction())
//                        .module(log.getModule())
//                        .recordId(log.getRecordId())
//                        .oldValue(log.getOldValue())
//                        .newValue(log.getNewValue())
//                        .reason(log.getReason())
//                        .userAgent(log.getUserAgent())
//                        .timestamp(log.getTimestamp())
//                        .build())
//                .collect(Collectors.toList());
//        
//        return ResponseEntity.ok(dtos);
//    }
//    
//    @GetMapping("/all")
//    @PreAuthorize("hasRole('ADMIN')")
//    public ResponseEntity<List<AuditLogDTO>> getAllAuditLogs() {
//        List<AuditLogEntity> logs = auditLogRepository.findAllByOrderByTimestampDesc();
//        
//        List<AuditLogDTO> dtos = logs.stream()
//                .map(log -> AuditLogDTO.builder()
//                        .id(log.getId())
//                        .userId(log.getUser() != null ? log.getUser().getId() : null)
//                        .action(log.getAction())
//                        .module(log.getModule())
//                        .recordId(log.getRecordId())
//                        .oldValue(log.getOldValue())
//                        .newValue(log.getNewValue())
//                        .reason(log.getReason())
//                        .userAgent(log.getUserAgent())
//                        .timestamp(log.getTimestamp())
//                        .build())
//                .collect(Collectors.toList());
//        
//        return ResponseEntity.ok(dtos);
//    }
//    
//    
//}

package com.spring.controller;

import com.spring.dto.AuditLogDTO;
import com.spring.model.UserEntity;
import com.spring.repository.AuditLogRepository;
import com.spring.repository.UserRepository;
import com.spring.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/v1/audit-logs")
@RequiredArgsConstructor
public class AuditLogController {

    private final AuditLogService auditLogService;
    private final AuditLogRepository auditLogRepository;  // ← ထည့်ပေးလိုက်ပါ
    private final UserRepository userRepository;
    
    // ==================== MY PROFILE ENDPOINTS ====================
    
    @GetMapping("/my-profile")
    public ResponseEntity<List<AuditLogDTO>> getMyAuditLogs(@RequestParam(required = false) Long userId) {
        if (userId == null) {
            userId = 1L;
        }

        List<com.spring.model.AuditLogEntity> logs = auditLogRepository.findByUserIdOrderByTimestampDesc(userId);

        List<AuditLogDTO> dtos = logs.stream()
                .map(log -> AuditLogDTO.builder()
                        .id(log.getId())
                        .userId(log.getUser() != null ? log.getUser().getId() : null)
                        .action(log.getAction())
                        .module(log.getModule())
                        .recordId(log.getRecordId())
                        .oldValue(log.getOldValue())
                        .newValue(log.getNewValue())
                        .reason(log.getReason())
                        .userAgent(log.getUserAgent())
                        .timestamp(log.getTimestamp())
                        .userName(log.getUser() != null ? log.getUser().getStaffName() : "System")
                        .userEmail(log.getUser() != null ? log.getUser().getEmail() : "system@epms.com")
                        .userStaffNo(log.getUser() != null ? log.getUser().getStaffNo() : "SYSTEM")
                        .build())
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }
    
    @GetMapping("/permission-changes")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AuditLogDTO>> getPermissionChangeLogs() {
        List<com.spring.model.AuditLogEntity> logs = auditLogRepository.findByActionOrderByTimestampDesc("UPDATE");
        
        List<AuditLogDTO> dtos = logs.stream()
                .filter(log -> "POSITION_PERMISSION".equals(log.getModule()) || "EMPLOYEE_PERMISSION".equals(log.getModule()))
                .map(log -> AuditLogDTO.builder()
                        .id(log.getId())
                        .userId(log.getUser() != null ? log.getUser().getId() : null)
                        .action(log.getAction())
                        .module(log.getModule())
                        .recordId(log.getRecordId())
                        .oldValue(log.getOldValue())
                        .newValue(log.getNewValue())
                        .reason(log.getReason())
                        .userAgent(log.getUserAgent())
                        .timestamp(log.getTimestamp())
                        .userName(log.getUser() != null ? log.getUser().getStaffName() : "System")
                        .userEmail(log.getUser() != null ? log.getUser().getEmail() : "system@epms.com")
                        .userStaffNo(log.getUser() != null ? log.getUser().getStaffNo() : "SYSTEM")
                        .build())
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(dtos);
    }
    
    @GetMapping("/position-permission-changes")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AuditLogDTO>> getPositionPermissionChangeLogs() {
        List<com.spring.model.AuditLogEntity> logs = auditLogRepository.findByModuleOrderByTimestampDesc("POSITION_PERMISSION");
        
        List<AuditLogDTO> dtos = logs.stream()
                .map(log -> AuditLogDTO.builder()
                        .id(log.getId())
                        .userId(log.getUser() != null ? log.getUser().getId() : null)
                        .action(log.getAction())
                        .module(log.getModule())
                        .recordId(log.getRecordId())
                        .oldValue(log.getOldValue())
                        .newValue(log.getNewValue())
                        .reason(log.getReason())
                        .userAgent(log.getUserAgent())
                        .timestamp(log.getTimestamp())
                        .userName(log.getUser() != null ? log.getUser().getStaffName() : "System")
                        .userEmail(log.getUser() != null ? log.getUser().getEmail() : "system@epms.com")
                        .userStaffNo(log.getUser() != null ? log.getUser().getStaffNo() : "SYSTEM")
                        .build())
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(dtos);
    }
    
    @GetMapping("/employee-permission-changes")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AuditLogDTO>> getEmployeePermissionChangeLogs() {
        List<com.spring.model.AuditLogEntity> logs = auditLogRepository.findByModuleOrderByTimestampDesc("EMPLOYEE_PERMISSION");
        
        List<AuditLogDTO> dtos = logs.stream()
                .map(log -> AuditLogDTO.builder()
                        .id(log.getId())
                        .userId(log.getUser() != null ? log.getUser().getId() : null)
                        .action(log.getAction())
                        .module(log.getModule())
                        .recordId(log.getRecordId())
                        .oldValue(log.getOldValue())
                        .newValue(log.getNewValue())
                        .reason(log.getReason())
                        .userAgent(log.getUserAgent())
                        .timestamp(log.getTimestamp())
                        .userName(log.getUser() != null ? log.getUser().getStaffName() : "System")
                        .userEmail(log.getUser() != null ? log.getUser().getEmail() : "system@epms.com")
                        .userStaffNo(log.getUser() != null ? log.getUser().getStaffNo() : "SYSTEM")
                        .build())
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(dtos);
    }
    
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AuditLogDTO>> getAllAuditLogs() {
        List<com.spring.model.AuditLogEntity> logs = auditLogRepository.findAllByOrderByTimestampDesc();
        
        List<AuditLogDTO> dtos = logs.stream()
                .map(log -> AuditLogDTO.builder()
                        .id(log.getId())
                        .userId(log.getUser() != null ? log.getUser().getId() : null)
                        .action(log.getAction())
                        .module(log.getModule())
                        .recordId(log.getRecordId())
                        .oldValue(log.getOldValue())
                        .newValue(log.getNewValue())
                        .reason(log.getReason())
                        .userAgent(log.getUserAgent())
                        .timestamp(log.getTimestamp())
                        .userName(log.getUser() != null ? log.getUser().getStaffName() : "System")
                        .userEmail(log.getUser() != null ? log.getUser().getEmail() : "system@epms.com")
                        .userStaffNo(log.getUser() != null ? log.getUser().getStaffNo() : "SYSTEM")
                        .build())
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(dtos);
    }

    // ==================== MAIN ENDPOINTS ====================

    @GetMapping
    public ResponseEntity<Page<AuditLogDTO>> getAuditLogs(
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String module,
            @RequestParam(required = false) String action,
            @RequestParam(required = false) Integer day,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) String dateRangeType,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        Page<AuditLogDTO> logs = auditLogService.getAuditLogs(
                userId, module, action, day, month, year, dateRangeType, 
                startDate, endDate, search, page, size);
        
        return ResponseEntity.ok(logs);
    }
    
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<AuditLogDTO>> getAuditLogsByUserId(@PathVariable Long userId) {
        List<AuditLogDTO> logs = auditLogService.getAuditLogsByUserId(userId);
        return ResponseEntity.ok(logs);
    }
    
    @GetMapping("/modules")
    public ResponseEntity<List<String>> getModules() {
        return ResponseEntity.ok(auditLogService.getAllModules());
    }
    
    @GetMapping("/actions")
    public ResponseEntity<List<String>> getActions() {
        return ResponseEntity.ok(auditLogService.getAllActions());
    }
    
    @GetMapping("/users")
    public ResponseEntity<List<UserEntity>> getUsers() {
        return ResponseEntity.ok(auditLogService.getAllUsers());
    }

    // ==================== MODULE MANAGEMENT ====================

    @GetMapping("/modules-with-info")
    public ResponseEntity<List<Map<String, Object>>> getModulesWithInfo() {
        return ResponseEntity.ok(auditLogService.getModulesWithInfo());
    }

    @PostMapping("/test-log")
    public ResponseEntity<Map<String, String>> addTestLog(@RequestBody Map<String, String> request) {
        UserEntity user = userRepository.findById(1L)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        String moduleName = request.get("moduleName");
        String action = request.getOrDefault("action", "CREATE");
        String reason = request.get("reason");
        
        if (moduleName == null || moduleName.trim().isEmpty()) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Module name is required");
            return ResponseEntity.badRequest().body(errorResponse);
        }
        
        auditLogService.addTestLog(user, moduleName, action, reason);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Test log added successfully for module: " + moduleName);
        response.put("moduleName", moduleName);
        return ResponseEntity.ok(response);
    }

    // ==================== ACTION MANAGEMENT ====================

    @GetMapping("/modules/{module}/actions")
    public ResponseEntity<List<String>> getActionsByModule(@PathVariable String module) {
        List<String> actions = auditLogService.getActionsByModule(module);
        return ResponseEntity.ok(actions);
    }

    @GetMapping("/actions-by-module")
    public ResponseEntity<Map<String, List<String>>> getAllActionsGroupedByModule() {
        return ResponseEntity.ok(auditLogService.getAllActionsGroupedByModule());
    }

    @PostMapping("/modules/{module}/actions")
    public ResponseEntity<Map<String, String>> addActionToModule(
            @PathVariable String module,
            @RequestBody Map<String, String> request) {
        
        UserEntity user = userRepository.findById(1L)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        String action = request.get("action");
        String reason = request.get("reason");
        
        if (action == null || action.trim().isEmpty()) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Action name is required");
            return ResponseEntity.badRequest().body(errorResponse);
        }
        
        auditLogService.addActionToModule(user, module, action, reason);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Action '" + action + "' added to module '" + module + "' successfully");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/modules/{module}/actions/stats")
    public ResponseEntity<Map<String, Long>> getActionStatistics(@PathVariable String module) {
        return ResponseEntity.ok(auditLogService.getActionStatistics(module));
    }

    @GetMapping("/modules/{module}/actions/{action}/exists")
    public ResponseEntity<Map<String, Boolean>> actionExists(
            @PathVariable String module,
            @PathVariable String action) {
        Map<String, Boolean> response = new HashMap<>();
        response.put("exists", auditLogService.actionExists(module, action));
        return ResponseEntity.ok(response);
    }
}