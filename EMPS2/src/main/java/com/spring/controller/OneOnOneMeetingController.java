

package com.spring.controller;

import com.spring.dto.*;
import com.spring.dto.EmployeeDto.DepartmentSummaryDto;
import com.spring.dto.EmployeeDto.PositionSummaryDto;
import com.spring.model.UserEntity;
import com.spring.repository.UserRepository;
import com.spring.service.OneOnOneMeetingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/one-on-one-meetings")
@RequiredArgsConstructor
public class OneOnOneMeetingController {

    private final OneOnOneMeetingService meetingService;
    private final UserRepository userRepository;

    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new RuntimeException("Not authenticated");
        }
        Object principal = auth.getPrincipal();
        String username = (principal instanceof UserDetails) 
            ? ((UserDetails) principal).getUsername() 
            : principal.toString();
        UserEntity user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getId();
    }

    // ✅ FIXED: Check by permission instead of role
    private boolean isCurrentUserManager() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        
        // Check by role (existing)
        if (auth.getAuthorities().stream()
                .anyMatch(g -> g.getAuthority().equals("ROLE_MANAGER") || 
                              g.getAuthority().equals("ROLE_ADMIN"))) {
            return true;
        }
        
        // ✅ NEW: Check by permission
        return auth.getAuthorities().stream()
                .anyMatch(g -> g.getAuthority().equals("ContinuousFeedback:CREATE") ||
                              g.getAuthority().equals("ContinuousFeedback:CREATE:TEAM") ||
                              g.getAuthority().equals("ContinuousFeedback:CREATE:ALL"));
    }
    
    // ✅ NEW: Check if user can view all meetings
    private boolean canViewAllMeetings() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth.getAuthorities().stream()
                .anyMatch(g -> g.getAuthority().equals("ROLE_ADMIN") ||
                              g.getAuthority().equals("ContinuousFeedback:READ:ALL"));
    }
    
    // ✅ NEW: Check if user can view team meetings
    private boolean canViewTeamMeetings() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth.getAuthorities().stream()
                .anyMatch(g -> g.getAuthority().equals("ROLE_MANAGER") ||
                              g.getAuthority().equals("ContinuousFeedback:READ:TEAM") ||
                              g.getAuthority().equals("ContinuousFeedback:CREATE"));
    }

    // ==================== CREATE MEETING ====================
    @PostMapping
    public ResponseEntity<OneOnOneMeetingResponseDTO> createMeeting(
            @Valid @RequestBody OneOnOneMeetingRequestDTO request) {
        Long managerId = getCurrentUserId();
        OneOnOneMeetingResponseDTO response = meetingService.createMeeting(managerId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // ==================== UPDATE POST-MEETING DETAILS ====================
    @PutMapping("/{id}/post-meeting")
    public ResponseEntity<OneOnOneMeetingResponseDTO> updatePostMeeting(
            @PathVariable Long id,
            @Valid @RequestBody MeetingUpdateDTO dto) {
        dto.setMeetingId(id);
        Long managerId = getCurrentUserId();
        OneOnOneMeetingResponseDTO updated = meetingService.updatePostMeetingDetails(id, managerId, dto);
        return ResponseEntity.ok(updated);
    }

    // ==================== CANCEL MEETING ====================
    @PostMapping("/{id}/cancel")
    public ResponseEntity<OneOnOneMeetingResponseDTO> cancelMeeting(
            @PathVariable Long id,
            @Valid @RequestBody CancelMeetingRequestDTO request) {
        Long managerId = getCurrentUserId();
        OneOnOneMeetingResponseDTO cancelled = meetingService.cancelMeeting(id, managerId, request.getReason());
        return ResponseEntity.ok(cancelled);
    }

    // ==================== RESCHEDULE MEETING ====================
    @PatchMapping("/{id}/reschedule")
    public ResponseEntity<OneOnOneMeetingResponseDTO> rescheduleMeeting(
            @PathVariable Long id,
            @RequestBody Map<String, Object> payload) {
        Long managerId = getCurrentUserId();
        LocalDateTime newDateTime = LocalDateTime.parse((String) payload.get("meetingDateTime"));
        String reason = (String) payload.get("rescheduleReason");
        OneOnOneMeetingResponseDTO updated = meetingService.rescheduleMeeting(id, managerId, newDateTime, reason);
        return ResponseEntity.ok(updated);
    }

    // ==================== DELETE MEETING WITH REASON ====================
    @DeleteMapping("/{id}/with-reason")
    public ResponseEntity<Void> deleteMeetingWithReason(
            @PathVariable Long id,
            @RequestParam String reason) {
        Long managerId = getCurrentUserId();
        meetingService.deleteMeetingNoteWithReason(id, managerId, reason);
        return ResponseEntity.noContent().build();
    }

    // ==================== UPDATE ATTENDANCE STATUS ====================
    @PatchMapping("/{id}/attendance")
    public ResponseEntity<OneOnOneMeetingResponseDTO> updateAttendance(
            @PathVariable Long id,
            @Valid @RequestBody AttendanceUpdateDTO request) {
        Long managerId = getCurrentUserId();
        OneOnOneMeetingResponseDTO updated = meetingService.updateAttendanceStatus(
            id, managerId, request.getStatus(), request.getNote()
        );
        return ResponseEntity.ok(updated);
    }

    // ==================== EMPLOYEE ACKNOWLEDGE ====================
    @PostMapping("/{id}/acknowledge")
    public ResponseEntity<Void> acknowledgeMeeting(@PathVariable Long id) {
        Long employeeId = getCurrentUserId();
        meetingService.acknowledgeMeeting(id, employeeId);
        return ResponseEntity.ok().build();
    }

    // ==================== GET MANAGER'S OWN MEETINGS ====================
    // ✅ FIXED: Now returns meetings for users with CREATE permission
//    @GetMapping("/my-meetings")
//    public ResponseEntity<Page<OneOnOneMeetingResponseDTO>> getMyMeetings(
//            @RequestParam(defaultValue = "0") int page,
//            @RequestParam(defaultValue = "15") int size) {
//        Long userId = getCurrentUserId();
//        
//        // If user has CREATE permission, return meetings they created
//        if (isCurrentUserManager()) {
//            Page<OneOnOneMeetingResponseDTO> meetings = meetingService.getMyMeetingNotes(userId, page, size);
//            return ResponseEntity.ok(meetings);
//        }
//        
//        // Otherwise, return shared meetings
//        Page<OneOnOneMeetingResponseDTO> meetings = meetingService.getSharedMeetingNotesForEmployee(userId, page, size);
//        return ResponseEntity.ok(meetings);
//    }
 // ==================== GET MANAGER'S OWN MEETINGS ====================
    @GetMapping("/my-meetings")
    public ResponseEntity<Map<String, Object>> getMyMeetings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        Long userId = getCurrentUserId();
        
        Page<OneOnOneMeetingResponseDTO> meetingsPage;
        
        // If user has CREATE permission, return meetings they created
        if (isCurrentUserManager()) {
            meetingsPage = meetingService.getMyMeetingNotes(userId, page, size);
        } else {
            // Otherwise, return shared meetings
            meetingsPage = meetingService.getSharedMeetingNotesForEmployee(userId, page, size);
        }
        
        // ✅ Calculate statistics from the page content
        List<OneOnOneMeetingResponseDTO> meetings = meetingsPage.getContent();
        long totalScheduled = meetings.stream().filter(m -> "SCHEDULED".equals(m.getStatus())).count();
        long totalCompleted = meetings.stream().filter(m -> "COMPLETED".equals(m.getStatus())).count();
        long totalCancelled = meetings.stream().filter(m -> "CANCELLED".equals(m.getStatus())).count();
        long totalShared = meetings.stream().filter(m -> m.getIsShared() != null && m.getIsShared()).count();
        
        // ✅ Build response with stats
        Map<String, Object> response = new HashMap<>();
        response.put("content", meetings);
        response.put("totalPages", meetingsPage.getTotalPages());
        response.put("totalElements", meetingsPage.getTotalElements());
        response.put("totalScheduled", totalScheduled);
        response.put("totalCompleted", totalCompleted);
        response.put("totalCancelled", totalCancelled);
        response.put("totalShared", totalShared);
        
        return ResponseEntity.ok(response);
    }
    // ==================== GET MEETINGS SHARED WITH EMPLOYEE ====================
//    @GetMapping("/shared-with-me")
//    public ResponseEntity<Page<OneOnOneMeetingResponseDTO>> getSharedWithMe(
//            @RequestParam(defaultValue = "0") int page,
//            @RequestParam(defaultValue = "15") int size) {
//        Long employeeId = getCurrentUserId();
//        Page<OneOnOneMeetingResponseDTO> meetings = meetingService.getSharedMeetingNotesForEmployee(employeeId, page, size);
//        return ResponseEntity.ok(meetings);
//    }
 // ==================== GET MEETINGS SHARED WITH EMPLOYEE ====================
    @GetMapping("/shared-with-me")
    public ResponseEntity<Map<String, Object>> getSharedWithMe(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        Long employeeId = getCurrentUserId();
        Page<OneOnOneMeetingResponseDTO> meetingsPage = meetingService.getSharedMeetingNotesForEmployee(employeeId, page, size);
        
        // ✅ Calculate statistics
        List<OneOnOneMeetingResponseDTO> meetings = meetingsPage.getContent();
        long totalScheduled = meetings.stream().filter(m -> "SCHEDULED".equals(m.getStatus())).count();
        long totalCompleted = meetings.stream().filter(m -> "COMPLETED".equals(m.getStatus())).count();
        long totalCancelled = meetings.stream().filter(m -> "CANCELLED".equals(m.getStatus())).count();
        long totalShared = meetings.stream().filter(m -> m.getIsShared() != null && m.getIsShared()).count();
        
        // ✅ Build response with stats
        Map<String, Object> response = new HashMap<>();
        response.put("content", meetings);
        response.put("totalPages", meetingsPage.getTotalPages());
        response.put("totalElements", meetingsPage.getTotalElements());
        response.put("totalScheduled", totalScheduled);
        response.put("totalCompleted", totalCompleted);
        response.put("totalCancelled", totalCancelled);
        response.put("totalShared", totalShared);
        
        return ResponseEntity.ok(response);
    }
    
    

    // ==================== GET ALL MEETINGS FOR ADMIN ====================
//    @GetMapping("/admin/all")
//    public ResponseEntity<Page<OneOnOneMeetingResponseDTO>> getAllMeetingsForAdmin(
//            @RequestParam(defaultValue = "0") int page,
//            @RequestParam(defaultValue = "15") int size,
//            @RequestParam(required = false) String search,
//            @RequestParam(required = false) String status,
//            @RequestParam(required = false) String startDate,
//            @RequestParam(required = false) String endDate) {
//        
//        if (!canViewAllMeetings()) {
//            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
//        }
//        
//        Page<OneOnOneMeetingResponseDTO> meetings = meetingService.getAllMeetings(page, size, search, status, startDate, endDate);
//        return ResponseEntity.ok(meetings);
//    }
 // ==================== GET ALL MEETINGS FOR ADMIN ====================
    @GetMapping("/admin/all")
    public ResponseEntity<Map<String, Object>> getAllMeetingsForAdmin(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        
        if (!canViewAllMeetings()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        
        Page<OneOnOneMeetingResponseDTO> meetingsPage = meetingService.getAllMeetings(page, size, search, status, startDate, endDate);
        
        // ✅ Calculate statistics
        List<OneOnOneMeetingResponseDTO> meetings = meetingsPage.getContent();
        long totalScheduled = meetings.stream().filter(m -> "SCHEDULED".equals(m.getStatus())).count();
        long totalCompleted = meetings.stream().filter(m -> "COMPLETED".equals(m.getStatus())).count();
        long totalCancelled = meetings.stream().filter(m -> "CANCELLED".equals(m.getStatus())).count();
        long totalShared = meetings.stream().filter(m -> m.getIsShared() != null && m.getIsShared()).count();
        
        // ✅ Build response with stats
        Map<String, Object> response = new HashMap<>();
        response.put("content", meetings);
        response.put("totalPages", meetingsPage.getTotalPages());
        response.put("totalElements", meetingsPage.getTotalElements());
        response.put("totalScheduled", totalScheduled);
        response.put("totalCompleted", totalCompleted);
        response.put("totalCancelled", totalCancelled);
        response.put("totalShared", totalShared);
        
        return ResponseEntity.ok(response);
    }
    // ==================== GET SINGLE MEETING BY ID ====================
//    @GetMapping("/{id}")
//    public ResponseEntity<OneOnOneMeetingResponseDTO> getMeetingById(@PathVariable Long id) {
//        Long userId = getCurrentUserId();
//        boolean canViewAll = canViewAllMeetings();
//        boolean canViewTeam = canViewTeamMeetings();
//        OneOnOneMeetingResponseDTO meeting = meetingService.getMeetingNoteById(id, userId, canViewAll || canViewTeam);
//        return ResponseEntity.ok(meeting);
//    }
    
    @GetMapping("/{id}")
    public ResponseEntity<OneOnOneMeetingResponseDTO> getMeetingById(@PathVariable Long id) {
        Long userId = getCurrentUserId();
        
        // Don't pass any permission flags - just check if user is manager or employee
        OneOnOneMeetingResponseDTO meeting = meetingService.getMeetingNoteById(id, userId);
        return ResponseEntity.ok(meeting);
    }

    // ==================== SOFT DELETE MEETING (Legacy) ====================
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMeeting(@PathVariable Long id) {
        Long managerId = getCurrentUserId();
        meetingService.deleteMeetingNote(id, managerId);
        return ResponseEntity.noContent().build();
    }
//    / ==================== GET ELIGIBLE EMPLOYEES FOR MEETING ====================
    		@GetMapping("/eligible-employees")
    		public ResponseEntity<List<EmployeeDto>> getEligibleEmployeesForMeeting() {
    		    Long managerId = getCurrentUserId();
    		    List<UserEntity> employees = meetingService.getEligibleEmployeesForMeeting(managerId);
    		    
    		    List<EmployeeDto> employeeDtos = employees.stream()
    		        .map(emp -> {
    		            EmployeeDto.EmployeeDtoBuilder builder = EmployeeDto.builder()
    		                .id(emp.getId())
    		                .staffNo(emp.getStaffNo())
    		                .staffName(emp.getStaffName())
    		                .email(emp.getEmail());
    		            
    		            if (emp.getPosition() != null) {
    		                builder.position(PositionSummaryDto.builder()
    		                    .id(emp.getPosition().getId())
    		                    .name(emp.getPosition().getName())
    		                    .build());
    		            }
    		            
    		            if (emp.getDepartment() != null) {
    		                builder.department(DepartmentSummaryDto.builder()
    		                    .id(emp.getDepartment().getId())
    		                    .name(emp.getDepartment().getName())
    		                    .build());
    		            }
    		            
    		            return builder.build();
    		        })
    		        .collect(Collectors.toList());
    		    
    		    return ResponseEntity.ok(employeeDtos);
}
    		@GetMapping("/subordinates-for-filter")
    		public ResponseEntity<List<EmployeeDto>> getSubordinatesForFilter() {
    		    Long managerId = getCurrentUserId();
    		    List<UserEntity> subordinates = meetingService.getSubordinatesForFilter(managerId);
    		    
    		    List<EmployeeDto> employeeDtos = subordinates.stream()
    		        .map(emp -> {
    		            EmployeeDto.EmployeeDtoBuilder builder = EmployeeDto.builder()
    		                .id(emp.getId())
    		                .staffNo(emp.getStaffNo())
    		                .staffName(emp.getStaffName())
    		                .email(emp.getEmail());
    		            
    		            if (emp.getPosition() != null) {
    		                builder.position(PositionSummaryDto.builder()
    		                    .id(emp.getPosition().getId())
    		                    .name(emp.getPosition().getName())
    		                    .build());
    		            }
    		            
    		            if (emp.getDepartment() != null) {
    		                builder.department(DepartmentSummaryDto.builder()
    		                    .id(emp.getDepartment().getId())
    		                    .name(emp.getDepartment().getName())
    		                    .build());
    		            }
    		            
    		            return builder.build();
    		        })
    		        .collect(Collectors.toList());
    		    
    		    return ResponseEntity.ok(employeeDtos);
    		}
}