package com.spring.controller;

import com.spring.dto.*;
import com.spring.model.PipMeetingEntity;
import com.spring.model.UserEntity;
import com.spring.repository.PipMeetingRepository;
import com.spring.repository.UserRepository;
import com.spring.service.PipService;
import com.spring.service.PermissionService;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.stream.Collectors;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.ArrayList;

@RestController
@RequestMapping("/api/v1/pip")
@RequiredArgsConstructor
public class PipController {

    private final PipService pipService;
    private final UserRepository userRepository;
    private final PipMeetingRepository pipMeetingRepository;
    private final PermissionService permissionService;

    @PostMapping("/create")
    @PreAuthorize("hasAuthority('PIP:CREATE_PIP') or hasRole('ADMIN')")
    public ResponseEntity<PIPResponseDTO> createPip(
            @RequestBody PipCreateRequestDTO request,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        PIPResponseDTO response = pipService.createPip(request, currentUser);
        return ResponseEntity.ok(response);
    }

//    @GetMapping("/employees/performance")
//    @PreAuthorize("hasAuthority('PIP:READ_ALL') or hasAuthority('PIP:READ_TEAM')  or hasAuthority('PIP:READ_OWN') or hasAuthority('PIP:CREATE_DEPARTMENT_PIP)  or hasRole('ADMIN')")
//    public ResponseEntity<List<EmployeePerformanceSummaryDTO>> getEmployeesForPip() {
//        return ResponseEntity.ok(pipService.getEmployeesWithPerformance());
//    }
    @GetMapping("/employees/performance")
    @PreAuthorize("hasAnyAuthority('PIP:READ_ALL','PIP:READ_DEPARTMENT','PIP:READ_TEAM') or hasRole('ADMIN')")
    public ResponseEntity<List<EmployeePerformanceSummaryDTO>> getEmployeesForPip(
            @AuthenticationPrincipal UserDetails userDetails) {
        
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        return ResponseEntity.ok(pipService.getEmployeesWithPerformance(currentUser));
    }
    
    @GetMapping("/employee/{employeeId}/performance-details")
    @PreAuthorize("hasAnyAuthority('PIP:CREATE_PIP','PIP:READ_OWN','PIP:READ_TEAM','PIP:READ_DEPARTMENT','PIP:READ_ALL') or hasRole('ADMIN')")
    public ResponseEntity<EmployeePerformanceSummaryDTO> getEmployeePerformanceDetails(@PathVariable Long employeeId) {
        return ResponseEntity.ok(pipService.getEmployeePerformanceDetails(employeeId));
    }
    
    @GetMapping("/all")
    @PreAuthorize("hasAnyAuthority('PIP:READ_ALL','PIP:READ_DEPARTMENT','PIP:READ_TEAM') or hasRole('ADMIN')")
    public ResponseEntity<List<PIPResponseDTO>> getAllPips() {
        return ResponseEntity.ok(pipService.getAllPips());
    }
    
 // Fix the /all-paginated endpoint to support READ_DEPARTMENT and READ_TEAM
    @GetMapping("/all-paginated")
    @PreAuthorize("hasAnyAuthority('PIP:READ_ALL', 'PIP:READ_DEPARTMENT', 'PIP:READ_TEAM') or hasRole('ADMIN')")
    public ResponseEntity<PaginatedResponse<PIPResponseDTO>> getAllPipsPaginated(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String search,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        PaginationParams params = new PaginationParams();
        params.setPage(page);
        params.setPageSize(pageSize);
        params.setSearch(search == null ? "" : search);
        
        // Check user permissions
        boolean hasReadAll = false;
        boolean hasReadDepartment = false;
        boolean hasReadTeam = false;
        boolean hasReadOwn = false;
        
        try {
            List<PermissionDto> permissions = permissionService.getEffectivePermissionsForEmployee(currentUser.getId());
            for (PermissionDto perm : permissions) {
                String permStr = perm.getModule() + ":" + perm.getAction();
                if ("PIP:READ_ALL".equals(permStr)) {
                    hasReadAll = true;
                }
                if ("PIP:READ_DEPARTMENT".equals(permStr)) {
                    hasReadDepartment = true;
                }
                if ("PIP:READ_TEAM".equals(permStr)) {
                    hasReadTeam = true;
                }
                if ("PIP:READ_OWN".equals(permStr)) {
                    hasReadOwn = true;
                }
            }
        } catch (Exception e) {
            // Ignore
        }
        
        boolean isAdmin = currentUser.getRole() != null && "ADMIN".equals(currentUser.getRole().getName());
        
        // Determine which data to return based on permission
        if (isAdmin || hasReadAll) {
            // ADMIN or READ_ALL - return all PIPs
            return ResponseEntity.ok(pipService.getAllPipsPaginated(params));
        } else if (hasReadDepartment) {
            // READ_DEPARTMENT - return PIPs of employees in same department
            return ResponseEntity.ok(pipService.getPipsByDepartment(currentUser.getDepartment().getId(), params));
        } else if (hasReadTeam) {
            // READ_TEAM - return team PIPs
            return ResponseEntity.ok(pipService.getPipsByTeamMembers(currentUser.getId(), params));
        } else if (hasReadOwn) {
            // READ_OWN - return only user's own PIPs
            return ResponseEntity.ok(pipService.getPipsByEmployeeId(currentUser.getId(), params));
        } else {
            // Default - return empty
            PaginatedResponse<PIPResponseDTO> emptyResponse = PaginatedResponse.<PIPResponseDTO>builder()
                    .items(new ArrayList<>())
                    .pagination(PaginatedResponse.PaginationMetadata.builder()
                            .currentPage(params.getPage())
                            .pageSize(params.getPageSize())
                            .totalItems(0L)
                            .totalPages(0)
                            .build())
                    .build();
            return ResponseEntity.ok(emptyResponse);
        }
    }
    @GetMapping("/{pipId}")
    @PreAuthorize("hasAnyAuthority('PIP:READ_ALL','PIP:READ_DEPARTMENT','PIP:READ_TEAM') or hasRole('ADMIN')")
     public ResponseEntity<PIPResponseDTO> getPipById(
            @PathVariable Long pipId,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        PIPResponseDTO pip = pipService.getPipById(pipId);
        
        boolean hasReadAll = false;
        boolean hasReadDepartment = false;
        boolean hasReadTeam = false;
        boolean hasReadOwn = false;
       
        try {
            List<PermissionDto> permissions = permissionService.getEffectivePermissionsForEmployee(currentUser.getId());
            for (PermissionDto perm : permissions) {
                String permStr = perm.getModule() + ":" + perm.getAction();
                if ("PIP:READ_ALL".equals(permStr)) {
                    hasReadAll = true;
                }
                if ("PIP:READ_DEPARTMENT".equals(permStr)) {
                    hasReadDepartment = true;
                }
                if ("PIP:READ_TEAM".equals(permStr)) {
                    hasReadTeam = true;
                }
                if ("PIP:READ_OWN".equals(permStr)) {
                    hasReadOwn = true;
                }
            }
        } catch (Exception e) {
            // Ignore
        }
        
        boolean isAdmin = currentUser.getRole() != null && "ADMIN".equals(currentUser.getRole().getName());
        
        // ADMIN or READ_ALL - can view any PIP
        if (isAdmin || hasReadAll) {
            return ResponseEntity.ok(pip);
        }
        
        if (hasReadDepartment) {
        	UserEntity pipEmployee = userRepository.findById(pip.getEmployeeId()).orElse(null);
            
            // Check if current user and PIP employee are in the same department
            if (currentUser.getDepartment() != null && 
                pipEmployee != null && 
                pipEmployee.getDepartment() != null &&
                currentUser.getDepartment().getId().equals(pipEmployee.getDepartment().getId())) {
                return ResponseEntity.ok(pip);
            }
            return ResponseEntity.status(403).build();
        }
        
        // READ_TEAM - can view PIPs where user is manager OR employee
        if (hasReadTeam) {
            if (currentUser.getId().equals(pip.getManagerId()) || 
                currentUser.getId().equals(pip.getEmployeeId())) {
                return ResponseEntity.ok(pip);
            }
            return ResponseEntity.status(403).build();
        }
        
        // READ_OWN - can view PIPs where user is employee
        if (hasReadOwn) {
            if (currentUser.getId().equals(pip.getEmployeeId())) {
                return ResponseEntity.ok(pip);
            }
            return ResponseEntity.status(403).build();
        }
        
        return ResponseEntity.status(403).build();
    }
    // ========== NEW ENDPOINTS ==========
    
    @PutMapping("/{pipId}/status")
    @PreAuthorize("hasAuthority('PIP:UPDATE') or hasRole('ADMIN')")
    public ResponseEntity<PIPResponseDTO> updatePipStatus(
            @PathVariable Long pipId,
            @RequestBody PIPStatusUpdateRequestDTO request,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(pipService.updatePipStatus(pipId, request, currentUser));
    }
    
    @PostMapping("/objectives/{objectiveId}/tasks")
    @PreAuthorize("hasAuthority('PIP:CREATE_PIP') or hasRole('ADMIN')")
    public ResponseEntity<PIPTaskResponseDTO> addTaskToObjective(
            @PathVariable Long objectiveId,
            @RequestBody AddTaskRequestDTO request,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(pipService.addTaskToObjective(objectiveId, request, currentUser));
    }
    
    @PutMapping("/tasks/{taskId}/progress")
    @PreAuthorize("hasAuthority('PIP:UPDATE') or hasRole('ADMIN')")
    public ResponseEntity<PIPTaskResponseDTO> updateTaskProgress(
            @PathVariable Long taskId,
            @RequestBody UpdateProgressRequestDTO request,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(pipService.updateTaskProgress(taskId, request, currentUser));
    }
    
    @PostMapping("/{pipId}/meetings")
    @PreAuthorize("hasAuthority('PIP:CREATE_PIP') or hasRole('ADMIN')")
    public ResponseEntity<PIPMeetingResponseDTO> scheduleMeeting(
            @PathVariable Long pipId,
            @RequestBody ScheduleMeetingRequestDTO request,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(pipService.scheduleMeeting(pipId, request, currentUser));
    }
    
    @GetMapping("/{pipId}/meetings")
    @PreAuthorize("hasAuthority('PIP:READ') or hasRole('ADMIN')")
    public ResponseEntity<List<PIPMeetingResponseDTO>> getMeetingsByPip(@PathVariable Long pipId) {
        return ResponseEntity.ok(pipService.getMeetingsByPip(pipId));
    }
    
    @PutMapping("/{pipId}/revert-status")
    @PreAuthorize("hasAuthority('PIP:UPDATE') or hasRole('ADMIN')")
    public ResponseEntity<PIPResponseDTO> revertPipStatus(
            @PathVariable Long pipId,
            @RequestBody RevertStatusRequestDTO request,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(pipService.revertPipStatus(pipId, request, currentUser));
    }
    
    @PostMapping("/{pipId}/objectives")
    @PreAuthorize("hasAuthority('PIP:CREATE_PIP') or hasRole('ADMIN')")
    public ResponseEntity<PIPObjectiveResponseDTO> addObjectiveToPip(
            @PathVariable Long pipId,
            @RequestBody AddObjectiveRequestDTO request,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(pipService.addObjectiveToPip(pipId, request, currentUser));
    }
    
    @GetMapping("/user/{userId}/meetings")
    @PreAuthorize("hasAnyAuthority('PIP:READ_ALL','PIP:READ_DEPARTMENT','PIP:READ_TEAM') or hasRole('ADMIN')")
     public ResponseEntity<List<PIPMeetingResponseDTO>> getUserMeetings(@PathVariable Long userId) {
        List<PipMeetingEntity> meetings = pipMeetingRepository.findByUserId(userId);
        return ResponseEntity.ok(meetings.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList()));
    }

    @GetMapping("/meetings/upcoming")
    @PreAuthorize("hasAnyAuthority('PIP:READ_ALL','PIP:READ_DEPARTMENT','PIP:READ_TEAM') or hasRole('ADMIN')")
     public ResponseEntity<List<PIPMeetingResponseDTO>> getUpcomingMeetings(
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        List<PipMeetingEntity> meetings = pipMeetingRepository.findUpcomingByUserId(currentUser.getId());
        return ResponseEntity.ok(meetings.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList()));
    }
    
    private PIPMeetingResponseDTO convertToDTO(PipMeetingEntity meeting) {
        return PIPMeetingResponseDTO.builder()
                .id(meeting.getId())
                .meetingDate(meeting.getMeetingDate())
                .location(meeting.getLocation())
                .agenda(meeting.getAgenda())
                .status(meeting.getStatus())
                .reminderSentAt(meeting.getReminderSentAt())
                .pipId(meeting.getPip().getId())
                .createdById(meeting.getCreatedBy() != null ? meeting.getCreatedBy().getId() : null)
                .createdByName(meeting.getCreatedBy() != null ? meeting.getCreatedBy().getStaffName() : null)
                .createdByStaffNo(meeting.getCreatedBy() != null ? meeting.getCreatedBy().getStaffNo() : null)
                .build();
    }
    
    @GetMapping("/user/{userId}/all-meetings")
    @PreAuthorize("hasAnyAuthority('PIP:READ_ALL','PIP:READ_DEPARTMENT','PIP:READ_TEAM') or hasRole('ADMIN')")
     public ResponseEntity<List<PIPMeetingResponseDTO>> getAllUserMeetings(@PathVariable Long userId) {
        List<PipMeetingEntity> meetings = pipMeetingRepository.findAllByUserId(userId);
        return ResponseEntity.ok(meetings.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList()));
    }
    
    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasAnyAuthority('PIP:READ_ALL','PIP:READ_DEPARTMENT','PIP:READ_TEAM') or hasRole('ADMIN')")
      public ResponseEntity<PaginatedResponse<PIPResponseDTO>> getPipsByEmployeeId(
            @PathVariable Long employeeId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        PaginationParams params = new PaginationParams();
        params.setPage(page);
        params.setPageSize(pageSize);
        return ResponseEntity.ok(pipService.getPipsByEmployeeId(employeeId, params));
    }
    
    @PostMapping("/meetings/{meetingId}/notes")
    @PreAuthorize("hasAnyAuthority('PIP:READ_ALL','PIP:READ_DEPARTMENT','PIP:READ_TEAM') or hasRole('ADMIN')")
      public ResponseEntity<MeetingNoteResponseDTO> addMeetingNote(
            @PathVariable Long meetingId,
            @RequestBody AddMeetingNoteRequestDTO request,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(pipService.addMeetingNote(meetingId, request, currentUser));
    }

    @GetMapping("/meetings/{meetingId}/notes")
    @PreAuthorize("hasAnyAuthority('PIP:READ_ALL','PIP:READ_DEPARTMENT','PIP:READ_TEAM') or hasRole('ADMIN')")
     public ResponseEntity<List<MeetingNoteResponseDTO>> getMeetingNotes(@PathVariable Long meetingId) {
        return ResponseEntity.ok(pipService.getMeetingNotes(meetingId));
    }

    @PutMapping("/meetings/{meetingId}/status")
    @PreAuthorize("hasAuthority('PIP:UPDATE') or hasRole('ADMIN')")
    public ResponseEntity<PIPMeetingResponseDTO> updateMeetingStatus(
            @PathVariable Long meetingId,
            @RequestBody Map<String, String> request,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(pipService.updateMeetingStatus(meetingId, request.get("status"), currentUser));
    }
    
    @DeleteMapping("/{pipId}")
    @PreAuthorize("hasAuthority('PIP:DELETE') or hasRole('ADMIN')")
    public ResponseEntity<Void> deletePip(
            @PathVariable Long pipId,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        pipService.deletePip(pipId, currentUser);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/objectives/{objectiveId}")
    @PreAuthorize("hasAuthority('PIP:DELETE') or hasRole('ADMIN')")
    public ResponseEntity<Void> deleteObjective(
            @PathVariable Long objectiveId,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        pipService.deleteObjective(objectiveId, currentUser);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/tasks/{taskId}")
    @PreAuthorize("hasAuthority('PIP:DELETE') or hasRole('ADMIN')")
    public ResponseEntity<Void> deleteTask(
            @PathVariable Long taskId,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        pipService.deleteTask(taskId, currentUser);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/meetings/{meetingId}")
    @PreAuthorize("hasAuthority('PIP:DELETE') or hasRole('ADMIN')")
    public ResponseEntity<Void> deleteMeeting(
            @PathVariable Long meetingId,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        pipService.deleteMeeting(meetingId, currentUser);
        return ResponseEntity.noContent().build();
    }
    
    @PutMapping("/{pipId}/extend")
    @PreAuthorize("hasAuthority('PIP:UPDATE') or hasRole('ADMIN')")
    public ResponseEntity<PIPResponseDTO> extendPip(
            @PathVariable Long pipId,
            @RequestBody ExtendPIPRequestDTO request,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(pipService.extendPip(pipId, request, currentUser));
    }

    @PutMapping("/{pipId}/terminate")
    @PreAuthorize("hasAuthority('PIP:UPDATE') or hasRole('ADMIN')")
    public ResponseEntity<PIPResponseDTO> terminatePip(
            @PathVariable Long pipId,
            @RequestBody TerminatePIPRequestDTO request,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(pipService.terminatePip(pipId, request, currentUser));
    }
    
    @PutMapping("/{pipId}")
    @PreAuthorize("hasAuthority('PIP:UPDATE') or hasRole('ADMIN')")
    public ResponseEntity<PIPResponseDTO> updatePip(
            @PathVariable Long pipId,
            @RequestBody PipCreateRequestDTO request,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(pipService.updatePip(pipId, request, currentUser));
    }

    @GetMapping("/attention")
    @PreAuthorize("hasAuthority('PIP:READ_ALL') or hasRole('ADMIN')")
    public ResponseEntity<List<PIPResponseDTO>> getPipsNeedingAttention() {
        return ResponseEntity.ok(pipService.getPipsNeedingAttention());
    }

    @PutMapping("/objectives/{objectiveId}/extend")
    @PreAuthorize("hasAuthority('PIP:UPDATE') or hasRole('ADMIN')")
    public ResponseEntity<PIPObjectiveResponseDTO> extendObjective(
            @PathVariable Long objectiveId,
            @RequestBody ExtendObjectiveRequestDTO request,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(pipService.extendObjective(objectiveId, request, currentUser));
    }

    @PutMapping("/tasks/{taskId}/extend")
    @PreAuthorize("hasAuthority('PIP:UPDATE') or hasRole('ADMIN')")
    public ResponseEntity<PIPTaskResponseDTO> extendTask(
            @PathVariable Long taskId,
            @RequestBody ExtendTaskRequestDTO request,
            @AuthenticationPrincipal UserDetails userDetails) {
        UserEntity currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(pipService.extendTask(taskId, request, currentUser));
    }
    
    @GetMapping("/team/{managerId}/pips")
    @PreAuthorize("hasAuthority('PIP:READ_TEAM') or hasRole('ADMIN')")
    public ResponseEntity<PaginatedResponse<PIPResponseDTO>> getPipsByTeamMembers(
            @PathVariable Long managerId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String search) {
        PaginationParams params = new PaginationParams();
        params.setPage(page);
        params.setPageSize(pageSize);
        params.setSearch(search == null ? "" : search);
        return ResponseEntity.ok(pipService.getPipsByTeamMembers(managerId, params));
    }
}