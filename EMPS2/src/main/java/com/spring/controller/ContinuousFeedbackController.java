


package com.spring.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.FeedbackRequestDTO;
import com.spring.dto.FeedbackResponseDTO;
import com.spring.dto.ReplyRequestDTO;
import com.spring.dto.ReplyResponseDTO;
import com.spring.model.DepartmentEntity;
import com.spring.model.UserEntity;
import com.spring.model.UserPrincipal;
import com.spring.repository.DepartmentRepository;
import com.spring.repository.UserRepository;
import com.spring.service.ContinuousFeedbackService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/continuous-feedback")
@RequiredArgsConstructor
public class ContinuousFeedbackController {

    private final ContinuousFeedbackService feedbackService;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;

    // Helper method to safely extract user ID from Principal
    private Long getUserIdFromPrincipal(UserDetails principal) {
        if (principal instanceof UserEntity) {
            return ((UserEntity) principal).getId();
        }
        if (principal instanceof UserPrincipal) {
            return ((UserPrincipal) principal).getId();
        }
        return userRepository.findByEmail(principal.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found with email: " + principal.getUsername()))
                .getId();
    }

    // Helper method to safely get Data Scope and avoid ClassCastException
    private String getDataScopeFromPrincipal(UserDetails currentUser, String permissionKey) {
        if (currentUser instanceof UserPrincipal) {
            Map<String, String> dataScopes = ((UserPrincipal) currentUser).getDataScopes();
            return dataScopes.getOrDefault(permissionKey, "NO_ACCESS");
        }
        // Fallback if it is a UserEntity or other UserDetails instance
        Long userId = getUserIdFromPrincipal(currentUser);
        UserEntity userEntity = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return feedbackService.getUserDataScopeForContinuousFeedback(userEntity);
    }

    // ==================== CREATE FEEDBACK ====================
    @PostMapping("/create")
    public ResponseEntity<FeedbackResponseDTO> createFeedback(
            @RequestBody FeedbackRequestDTO request,
            @AuthenticationPrincipal UserDetails currentUser) {
        Long userId = getUserIdFromPrincipal(currentUser);
        FeedbackResponseDTO response = feedbackService.createFeedback(userId, request);
        return ResponseEntity.ok(response);
    }

    // ==================== GET FEEDBACK BY ID ====================
    @GetMapping("/{id}")
    public ResponseEntity<FeedbackResponseDTO> getFeedbackById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails currentUser) {
        Long userId = getUserIdFromPrincipal(currentUser);
        FeedbackResponseDTO response = feedbackService.getFeedbackById(id, userId);
        return ResponseEntity.ok(response);
    }

    // ==================== GET FEEDBACKS BY RECEIVER ====================
    @GetMapping("/receiver/{receiverId}")
    public ResponseEntity<Page<FeedbackResponseDTO>> getFeedbacksByReceiver(
            @PathVariable Long receiverId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal UserDetails currentUser) {
        Long userId = getUserIdFromPrincipal(currentUser);
        
        if (!receiverId.equals(userId)) {
            String dataScope = getDataScopeFromPrincipal(currentUser, "ContinuousFeedback");
            boolean isAdmin = "ALL".equals(dataScope);
            boolean isManager = feedbackService.isManagerOfSubordinate(userId, receiverId);
            
            if (!isAdmin && !isManager) {
                throw new RuntimeException("You are not authorized to view these feedbacks");
            }
        }
        
        Page<FeedbackResponseDTO> response = feedbackService.getFeedbacksByReceiver(receiverId, page, size, userId);
        return ResponseEntity.ok(response);
    }

    // ==================== GET FEEDBACKS BY GIVER ====================
    @GetMapping("/giver/{giverId}")
    public ResponseEntity<Page<FeedbackResponseDTO>> getFeedbacksByGiver(
            @PathVariable Long giverId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal UserDetails currentUser) {
        Long userId = getUserIdFromPrincipal(currentUser);
        
        if (!giverId.equals(userId)) {
            String dataScope = getDataScopeFromPrincipal(currentUser, "ContinuousFeedback");
            boolean isAdmin = "ALL".equals(dataScope);
            
            if (!isAdmin) {
                throw new RuntimeException("You can only view your own feedback");
            }
        }
        
        Page<FeedbackResponseDTO> response = feedbackService.getFeedbacksByGiver(giverId, page, size);
        return ResponseEntity.ok(response);
    }

    // ==================== GET FEEDBACK FOR SUBORDINATE ====================
    @GetMapping("/subordinate/{subordinateId}")
    public ResponseEntity<List<FeedbackResponseDTO>> getFeedbackForSubordinate(
            @PathVariable Long subordinateId,
            @AuthenticationPrincipal UserDetails currentUser) {
        Long viewerId = getUserIdFromPrincipal(currentUser);
        
        String dataScope = getDataScopeFromPrincipal(currentUser, "ContinuousFeedback");
        boolean isAdmin = "ALL".equals(dataScope);
        boolean isManager = feedbackService.isManagerOfSubordinate(viewerId, subordinateId);
        boolean isSelf = viewerId.equals(subordinateId);
        
        if (!isSelf && !isManager && !isAdmin) {
            throw new RuntimeException("You are not authorized to view feedback for this employee");
        }
        
        List<FeedbackResponseDTO> response = feedbackService.getFeedbackForSubordinate(viewerId, subordinateId);
        return ResponseEntity.ok(response);
    }

    // ==================== GET ELIGIBLE EMPLOYEES ====================
    @GetMapping("/eligible-employees")
    public ResponseEntity<List<UserEntity>> getEligibleEmployeesForFeedback(
            @AuthenticationPrincipal UserDetails currentUser) {
        Long userId = getUserIdFromPrincipal(currentUser);
        UserEntity currentUserEntity = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        List<UserEntity> response = feedbackService.getEmployeesForFeedback(currentUserEntity);
        return ResponseEntity.ok(response);
    }

    // ==================== MARK AS READ ====================
    @PatchMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails currentUser) {
        Long userId = getUserIdFromPrincipal(currentUser);
        feedbackService.markAsRead(id, userId);
        return ResponseEntity.ok().build();
    }

    // ==================== SOFT DELETE ====================
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> softDeleteFeedback(
            @PathVariable Long id,
            @RequestParam(required = false, defaultValue = "No reason provided") String reason,
            @AuthenticationPrincipal UserDetails currentUser) {
        Long userId = getUserIdFromPrincipal(currentUser);
        feedbackService.softDeleteFeedback(id, userId, reason);
        return ResponseEntity.noContent().build();
    }

    // ==================== GET FEEDBACK COUNT ====================
    @GetMapping("/receiver/{receiverId}/count")
    public ResponseEntity<Long> getFeedbackCountByReceiver(
            @PathVariable Long receiverId,
            @AuthenticationPrincipal UserDetails currentUser) {
        Long userId = getUserIdFromPrincipal(currentUser);
        
        if (!receiverId.equals(userId)) {
            boolean isManager = feedbackService.isManagerOfSubordinate(userId, receiverId);
            String dataScope = getDataScopeFromPrincipal(currentUser, "ContinuousFeedback");
            
            if (!isManager && !"ALL".equals(dataScope)) {
                throw new RuntimeException("You are not authorized to view this user's feedback count");
            }
        }
        
        long count = feedbackService.getFeedbackCountByReceiver(receiverId);
        return ResponseEntity.ok(count);
    }


    @GetMapping("/all")
    public ResponseEntity<Page<FeedbackResponseDTO>> getAllFeedbacks(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal UserDetails currentUser) {
        
        Long userId = getUserIdFromPrincipal(currentUser);
        UserEntity userEntity = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ADMIN"));
        boolean hasDepartmentView = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ContinuousFeedback:VIEW_DEPARTMENT_FEEDBACK"));
        
        if (isAdmin) {
            return ResponseEntity.ok(feedbackService.getAllFeedbacks(page, size));
        }
        
        if (hasDepartmentView) {
            Long departmentId = userEntity.getDepartment() != null ? userEntity.getDepartment().getId() : null;
            if (departmentId == null) {
                // no department -> empty page, not error
                return ResponseEntity.ok(Page.empty());
            }
            return ResponseEntity.ok(feedbackService.getFeedbacksByDepartment(departmentId, page, size));
        }
        
        // ✅ ဒီနေရာ – permission မရှိရင် empty page ပြန်ပေး (500 မထုတ်တော့)
        return ResponseEntity.ok(Page.empty());
    }
    // ==================== GET FEEDBACKS BY TYPE (ADMIN ONLY) ====================
    @GetMapping("/type/{type}")
    public ResponseEntity<Page<FeedbackResponseDTO>> getFeedbacksByType(
            @PathVariable String type,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal UserDetails currentUser) {
        
        String dataScope = getDataScopeFromPrincipal(currentUser, "ContinuousFeedback");
        if (!"ALL".equals(dataScope)) {
            throw new RuntimeException("Only administrators can filter feedbacks by type");
        }
        
        Page<FeedbackResponseDTO> response = feedbackService.getFeedbacksByType(type, page, size);
        return ResponseEntity.ok(response);
    }

    // ==================== REPLY ENDPOINTS ====================
    @PostMapping("/replies")
    public ResponseEntity<ReplyResponseDTO> addReply(
            @RequestBody ReplyRequestDTO request,
            @AuthenticationPrincipal UserDetails currentUser) {
        Long userId = getUserIdFromPrincipal(currentUser);
        ReplyResponseDTO response = feedbackService.addReply(userId, request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/replies/{feedbackId}")
    public ResponseEntity<List<ReplyResponseDTO>> getReplies(
            @PathVariable Long feedbackId,
            @AuthenticationPrincipal UserDetails currentUser) {
        Long userId = getUserIdFromPrincipal(currentUser);
        List<ReplyResponseDTO> response = feedbackService.getReplies(feedbackId, userId);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/replies/{replyId}")
    public ResponseEntity<ReplyResponseDTO> editReply(
            @PathVariable Long replyId,
            @RequestBody Map<String, String> request,
            @AuthenticationPrincipal UserDetails currentUser) {
        Long userId = getUserIdFromPrincipal(currentUser);
        String content = request.get("content");
        ReplyResponseDTO response = feedbackService.editReply(replyId, userId, content);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/replies/{replyId}")
    public ResponseEntity<Void> deleteReply(
            @PathVariable Long replyId,
            @AuthenticationPrincipal UserDetails currentUser) {
        Long userId = getUserIdFromPrincipal(currentUser);
        feedbackService.deleteReply(replyId, userId);
        return ResponseEntity.noContent().build();
    }

    // ==================== UPDATE FEEDBACK SHARING STATUS ====================
    @PatchMapping("/{id}/share-status")
    public ResponseEntity<FeedbackResponseDTO> updateSharingStatus(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> request,
            @AuthenticationPrincipal UserDetails currentUser) {
        Long userId = getUserIdFromPrincipal(currentUser);
        Boolean isShared = request.get("isShared");
        FeedbackResponseDTO response = feedbackService.updateSharingStatus(id, userId, isShared);
        return ResponseEntity.ok(response);
    }

    // ==================== FILTER DROPDOWN ENDPOINTS ====================

    // ✅ 1. Get all active departments for filter dropdown
    @GetMapping("/departments")
    public ResponseEntity<List<Map<String, Object>>> getDepartments() {
        List<DepartmentEntity> departments = departmentRepository.findAllActive();
        List<Map<String, Object>> result = departments.stream().map(dept -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", dept.getId());
            map.put("name", dept.getName());
            map.put("code", dept.getCode());
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    // ✅ ၂။ Frontend မှ တောင်းဆိုသော DEPARTMENT Scope အတွက် ဝန်ထမ်းစာရင်း ထုတ်ပေးသည့် API အသစ်
    @GetMapping("/department-employees")
    public ResponseEntity<List<Map<String, Object>>> getDepartmentEmployees(
            @RequestParam Long departmentId) {
        
        List<UserEntity> allEmployees = userRepository.findAll(); 
        
        List<Map<String, Object>> result = allEmployees.stream()
                .filter(user -> user.getDepartment() != null && user.getDepartment().getId().equals(departmentId))
                .map(user -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", user.getId());
                    map.put("staffNo", user.getStaffNo());
                    map.put("staffName", user.getStaffName()); // Frontend dropdown က မျှော်လင့်ထားတဲ့ key
                    map.put("email", user.getEmail());
                    return map;
                }).collect(Collectors.toList());
                
        log.info("Found {} employees for departmentId: {}", result.size(), departmentId);
        return ResponseEntity.ok(result);
    }

    // ✅ ၃. Get managers by department (or all managers)
    @GetMapping("/managers")
    public ResponseEntity<List<Map<String, Object>>> getManagers(
            @RequestParam(required = false) Long departmentId) {
        
        List<UserEntity> managers;
        if (departmentId != null) {
            managers = userRepository.findManagersByDepartmentId(departmentId);
        } else {
            managers = userRepository.findAllManagers();
        }
        
        List<Map<String, Object>> result = managers.stream().map(user -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", user.getId());
            map.put("staffNo", user.getStaffNo());
            map.put("staffName", user.getStaffName());
            map.put("email", user.getEmail());
            map.put("positionName", user.getPosition() != null ? user.getPosition().getName() : null);
            map.put("departmentId", user.getDepartment() != null ? user.getDepartment().getId() : null);
            map.put("departmentName", user.getDepartment() != null ? user.getDepartment().getName() : null);
            return map;
        }).collect(Collectors.toList());
        
        log.info("Found {} managers for departmentId: {}", result.size(), departmentId);
        return ResponseEntity.ok(result);
    }

    // ✅ ၄. Get subordinates (employees) by manager
    @GetMapping("/subordinates")
    public ResponseEntity<List<Map<String, Object>>> getSubordinates(
            @RequestParam Long managerId) {
        
        List<UserEntity> subordinates = userRepository.findSubordinatesByManagerId(managerId);
        
        List<Map<String, Object>> result = subordinates.stream().map(user -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", user.getId());
            map.put("staffNo", user.getStaffNo());
            map.put("staffName", user.getStaffName());
            map.put("email", user.getEmail());
            return map;
        }).collect(Collectors.toList());
        
        return ResponseEntity.ok(result);
    }

    // ==================== GET ALL EMPLOYEES (for admin filter) ====================
    @GetMapping("/employees")
    public ResponseEntity<List<Map<String, Object>>> getAllEmployees() {
        List<Object[]> results = userRepository.findAllActiveEmployeesNative();
        
        List<Map<String, Object>> result = results.stream().map(row -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", row[0]);
            map.put("staffNo", row[1]);
            map.put("staffName", row[2]);
            map.put("email", row[3]);
            map.put("departmentId", row[4]);
            map.put("departmentName", row[5]);
            map.put("positionName", row[6]);
            return map;
        }).collect(Collectors.toList());
        
        log.info("Found {} employees", result.size());
        return ResponseEntity.ok(result);
    }
}