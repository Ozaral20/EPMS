package com.spring.service;

import com.spring.dto.PipCreateRequestDTO;
import com.spring.dto.PIPResponseDTO;
import com.spring.model.*;
import com.spring.repository.*;
import com.spring.dto.PIPObjectiveResponseDTO;
import com.spring.dto.PIPTaskResponseDTO;
import com.spring.dto.PIPMeetingResponseDTO;
import com.spring.dto.PIPHistoryResponseDTO;
import com.spring.dto.*;
import java.util.Optional;

import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import java.time.format.DateTimeParseException;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.scheduling.annotation.Scheduled;
import com.spring.service.NotificationService;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class PipService {

    private final PerformanceImprovementPlanRepository pipRepository;
    private final PipObjectiveRepository pipObjectiveRepository;
    private final PipTaskRepository pipTaskRepository;
    private final PipHistoryRepository pipHistoryRepository;
    private final UserRepository userRepository;
    private final KpiResultRepository kpiResultRepository;
    private final AppraisalResponseRepository appraisalResponseRepository;
    private final ContinuousFeedbackRepository continuousFeedbackRepository;
    private final AuditLogService auditLogService;
    private final PipMeetingRepository pipMeetingRepository;
    private final MeetingNoteRepository meetingNoteRepository;  
    private final PermissionService permissionService;
    private final ReportingLineRepository reportingLineRepository;
    private final NotificationService notificationService;
    
    @Transactional
    public PIPResponseDTO createPip(PipCreateRequestDTO request, UserEntity createdBy) {
        // Get employee
        UserEntity employee = userRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        // Get manager (current user)
        UserEntity manager = createdBy;

        LocalDate startDate = request.getStartDate();
        LocalDate endDate = request.getEndDate();

        // Create PIP
        PerformanceImprovementPlanEntity pip = PerformanceImprovementPlanEntity.builder()
                .employee(employee)
                .manager(manager)
                .title(request.getTitle())
                .reason(request.getReason())
                .startDate(startDate)
                .endDate(endDate)
                .status("DRAFT")
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        PerformanceImprovementPlanEntity savedPip = pipRepository.save(pip);

        // Save objectives and tasks
        if (request.getObjectives() != null) {
            int orderIndex = 0;
            for (PipCreateRequestDTO.PipObjectiveDTO objDto : request.getObjectives()) {
                LocalDate targetDate = objDto.getTargetCompletionDate();
                
                PipObjectiveEntity objective = PipObjectiveEntity.builder()
                        .pip(savedPip)
                        .description(objDto.getDescription())
                        .targetCompletionDate(targetDate)
                        .status("NOT_STARTED")
                        .progressPercentage(BigDecimal.ZERO)
                        .orderIndex(orderIndex++)
                        .build();
                
                PipObjectiveEntity savedObjective = pipObjectiveRepository.save(objective);
                
                // Save tasks
                if (objDto.getTasks() != null) {
                    for (PipCreateRequestDTO.PipTaskDTO taskDto : objDto.getTasks()) {
                        LocalDate taskDueDate = taskDto.getDueDate();
                        
                        PipTaskEntity task = PipTaskEntity.builder()
                                .objective(savedObjective)
                                .actionItem(taskDto.getActionItem())
                                .dueDate(taskDueDate)
                                .status("NOT_STARTED")
                                .build();
                        pipTaskRepository.save(task);
                    }
                }
            }
        }
        
        // Save history
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(savedPip)
                .action("CREATED")
                .details("PIP created with title: " + request.getTitle() + " for employee: " + employee.getStaffName())
                .performedBy(createdBy)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);

        // ✅ AUDIT LOG - CREATE PIP
        auditLogService.logWithDetails(
                createdBy,
                "PIP",
                "CREATE",
                savedPip.getId(),
                null,
                String.format("{\"pipId\":%d,\"employeeId\":%d,\"employeeName\":\"%s\",\"title\":\"%s\",\"reason\":\"%s\",\"startDate\":\"%s\",\"endDate\":\"%s\",\"objectivesCount\":%d}",
                    savedPip.getId(),
                    employee.getId(),
                    employee.getStaffName(),
                    request.getTitle(),
                    request.getReason(),
                    request.getStartDate(),
                    request.getEndDate(),
                    request.getObjectives() != null ? request.getObjectives().size() : 0),
                "PIP created for employee: " + employee.getStaffName()
        );

        log.info("PIP created successfully with ID: {}", savedPip.getId());
        
        return convertToResponse(savedPip);
    }

    @Transactional(readOnly = true)
    public List<EmployeePerformanceSummaryDTO> getEmployeesWithPerformance(UserEntity currentUser) {
        List<UserEntity> employees = new ArrayList<>();
        
        // Get user permissions
        List<String> permissions = getPermissionsForUser(currentUser);
        boolean isAdmin = currentUser.getRole() != null && "ADMIN".equals(currentUser.getRole().getName());
        
        // Permission checks
        boolean hasReadAll = permissions.contains("PIP:READ_ALL");
        boolean hasCreateDepartmentPip = permissions.contains("PIP:READ_DEPARTMENT");
        boolean hasReadTeam = permissions.contains("PIP:READ_TEAM");
        boolean hasReadOwn = permissions.contains("PIP:READ_OWN");
        
        if (isAdmin || hasReadAll) {
            // ADMIN or READ_ALL - get all employees
            employees = userRepository.findAllEmployeesWithPositionAndDepartment();
            
        } else if (hasCreateDepartmentPip) {
            // CREATE_DEPARTMENT_PIP - get employees from same department only
            Long departmentId = currentUser.getDepartment() != null ? currentUser.getDepartment().getId() : null;
            if (departmentId != null) {
                employees = userRepository.findByDepartmentIdAndIsActiveTrue(departmentId);
            } else {
                employees = new ArrayList<>();
            }
            
        } else if (hasReadTeam) {
            // READ_TEAM - get team members (employees managed by current user)
            List<ReportingLineEntity> activeReports = reportingLineRepository
                    .findActiveByManagerId(currentUser.getId());
                
                employees = activeReports.stream()
                    .map(ReportingLineEntity::getSubordinate)
                    .filter(emp -> emp.getIsActive())  // Also check employee is active
                    .collect(Collectors.toList());
            
        } else if (hasReadOwn) {
            // READ_OWN - get only current user
            employees = List.of(currentUser);
            
        } else {
            // No permission - return empty
            return new ArrayList<>();
        }
        
        // Filter only USER/EMPLOYEE roles and convert to DTO
        List<EmployeePerformanceSummaryDTO> result = new ArrayList<>();
        for (UserEntity emp : employees) {
            if (emp.getRole() != null && 
                ("USER".equals(emp.getRole().getName()) || "EMPLOYEE".equals(emp.getRole().getName()))) {
                EmployeePerformanceSummaryDTO dto = getEmployeePerformanceDetails(emp.getId());
                result.add(dto);
            }
        }
        
        return result;
    }

    // Helper method to get permissions
    private List<String> getPermissionsForUser(UserEntity user) {
        List<String> permissions = new ArrayList<>();
        try {
            List<PermissionDto> perms = permissionService.getEffectivePermissionsForEmployee(user.getId());
            for (PermissionDto perm : perms) {
                permissions.add(perm.getModule() + ":" + perm.getAction());
            }
        } catch (Exception e) {
            log.error("Error getting permissions for user: {}", user.getId(), e);
        }
        return permissions;
    }
    
    @Transactional(readOnly = true)
    public EmployeePerformanceSummaryDTO getEmployeePerformanceDetails(Long employeeId) {
        UserEntity emp = userRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        
        BigDecimal kpiScore = null;
        String kpiLevel = null;
        String kpiCycle = null;
        
        List<KpiResultEntity> kpiResults = kpiResultRepository.findByEmployeeIdOrderByCreatedAtDesc(employeeId);
        if (kpiResults != null && !kpiResults.isEmpty()) {
            KpiResultEntity latestKpi = kpiResults.get(0);
            kpiScore = latestKpi.getTotalScore();
            if (kpiScore != null) {
                kpiLevel = getPerformanceLevel(kpiScore.doubleValue());
            }
            if (latestKpi.getAppraisalCycle() != null) {
                kpiCycle = latestKpi.getAppraisalCycle().getName();
            }
        }
        
        BigDecimal appraisalScore = null;
        String appraisalLevel = null;
        String appraisalCycle = null;
        
        List<AppraisalResponseEntity> appraisals = appraisalResponseRepository.findByEmployeeIdOrderByCreatedAtDesc(employeeId);
        if (appraisals != null && !appraisals.isEmpty()) {
            AppraisalResponseEntity latestAppraisal = appraisals.get(0);
            appraisalScore = latestAppraisal.getScorePercentage();
            if (appraisalScore != null) {
                appraisalLevel = getPerformanceLevel(appraisalScore.doubleValue());
            }
            if (latestAppraisal.getAppraisalCycle() != null) {
                appraisalCycle = latestAppraisal.getAppraisalCycle().getName();
            }
        }
        
        Integer feedbackCount = (int) continuousFeedbackRepository.countByReceiverId(employeeId);
        
        return EmployeePerformanceSummaryDTO.builder()
                .employeeId(emp.getId())
                .employeeName(emp.getStaffName())
                .employeeStaffNo(emp.getStaffNo())
                .position(emp.getPosition() != null ? emp.getPosition().getName() : null)
                .department(emp.getDepartment() != null ? emp.getDepartment().getName() : null)
                .latestKpiScore(kpiScore)
                .kpiPerformanceLevel(kpiLevel)
                .kpiCycleName(kpiCycle)
                .latestAppraisalScore(appraisalScore)
                .appraisalPerformanceLevel(appraisalLevel)
                .appraisalCycleName(appraisalCycle)
                .feedbackCount(feedbackCount)
                .build();
    }
    
    @Transactional(readOnly = true)
    public List<PIPResponseDTO> getAllPips() {
        List<PerformanceImprovementPlanEntity> pips = pipRepository.findAll();
        return pips.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }
    
    @Transactional
    public PIPResponseDTO getPipById(Long pipId) {
        // Auto-update task and objective statuses based on dates
        autoUpdateTaskAndObjectiveStatuses(pipId, true);
        pipObjectiveRepository.flush();
        
        PerformanceImprovementPlanEntity pip = pipRepository.findById(pipId)
                .orElseThrow(() -> new RuntimeException("PIP not found with id: " + pipId));
        
        List<PipObjectiveEntity> objectives = pipObjectiveRepository.findByPipIdOrderByOrderIndexAsc(pipId);
        
        List<PIPObjectiveResponseDTO> objectiveDTOs = objectives.stream().map(obj -> {
            List<PipTaskEntity> tasks = pipTaskRepository.findByObjectiveId(obj.getId());
            
            
            
            return PIPObjectiveResponseDTO.builder()
                    .id(obj.getId())
                    .description(obj.getDescription())
                    .targetCompletionDate(obj.getTargetCompletionDate())
                    .status(obj.getStatus())
                    .progressPercentage(obj.getProgressPercentage() != null ? 
                            obj.getProgressPercentage().doubleValue() : 0.0)
                    .orderIndex(obj.getOrderIndex())
                    .tasks(tasks.stream().map(task -> PIPTaskResponseDTO.builder()
                            .id(task.getId())
                            .actionItem(task.getActionItem())
                            .dueDate(task.getDueDate())
                            .status(task.getStatus())
                            .managerNotes(task.getManagerNotes())
                            .completedAt(task.getCompletedAt())
                            .progressPercentage(task.getProgressPercentage()) 
                            .build()).collect(Collectors.toList()))
                    .build();
        }).collect(Collectors.toList());
        
        List<PIPMeetingResponseDTO> meetingDTOs = new ArrayList<>();
        if (pipMeetingRepository != null) {
            List<PipMeetingEntity> meetings = pipMeetingRepository.findByPipIdOrderByMeetingDateAsc(pipId);
            meetingDTOs = meetings.stream().map(meeting -> PIPMeetingResponseDTO.builder()
                    .id(meeting.getId())
                    .meetingDate(meeting.getMeetingDate())
                    .location(meeting.getLocation())
                    .agenda(meeting.getAgenda())
                    .status(meeting.getStatus())
                    .reminderSentAt(meeting.getReminderSentAt())
                    .createdById(meeting.getCreatedBy() != null ? meeting.getCreatedBy().getId() : null)
                    .createdByName(meeting.getCreatedBy() != null ? meeting.getCreatedBy().getStaffName() : null)
                    .createdByStaffNo(meeting.getCreatedBy() != null ? meeting.getCreatedBy().getStaffNo() : null)
                    .build()).collect(Collectors.toList());
        }
        
        List<PipHistoryEntity> histories = pipHistoryRepository.findByPipIdOrderByPerformedAtDesc(pipId);
        List<PIPHistoryResponseDTO> historyDTOs = histories.stream().map(h -> PIPHistoryResponseDTO.builder()
                .id(h.getId())
                .action(h.getAction())
                .details(h.getDetails())
                .performedAt(h.getPerformedAt())
                .performedBy(h.getPerformedBy() != null ? h.getPerformedBy().getStaffName() : "System")
                .build()).collect(Collectors.toList());
        
     // In getPipById method, around line 200-220
        return PIPResponseDTO.builder()
                .id(pip.getId())
                .title(pip.getTitle())
                .reason(pip.getReason())
                .startDate(pip.getStartDate())
                .endDate(pip.getEndDate())
                .extendedEndDate(pip.getExtendedEndDate())        // ✅ ADD THIS
                .extensionCount(pip.getExtensionCount())           // ✅ ADD THIS
                .extensionReason(pip.getExtensionReason())         // ✅ ADD THIS
                .status(pip.getStatus())
                .finalOutcome(pip.getFinalOutcome())
                .createdAt(pip.getCreatedAt())
                .updatedAt(pip.getUpdatedAt())
                .approvedAt(pip.getApprovedAt())
                .employeeId(pip.getEmployee().getId())
                .employeeName(pip.getEmployee().getStaffName())
                .employeeStaffNo(pip.getEmployee().getStaffNo())
                .managerId(pip.getManager().getId())
                .managerName(pip.getManager().getStaffName())
                .objectives(objectiveDTOs)
                .meetings(meetingDTOs)
                .histories(historyDTOs)
                .overallProgress(calculateOverallProgress(objectives))
                .build();
    }
    
    private String getPerformanceLevel(Double score) {
        if (score >= 86) return "Outstanding";
        if (score >= 71) return "Good";
        if (score >= 60) return "Meet Requirement";
        if (score >= 40) return "Needs Improvement";
        return "Unsatisfactory";
    }

    private PIPResponseDTO convertToResponse(PerformanceImprovementPlanEntity pip) {
        List<PipObjectiveEntity> objectives = pipObjectiveRepository.findByPipIdOrderByOrderIndexAsc(pip.getId());
        
        return PIPResponseDTO.builder()
                .id(pip.getId())
                .title(pip.getTitle())
                .reason(pip.getReason())
                .startDate(pip.getStartDate())
                .endDate(pip.getEndDate())
                .extendedEndDate(pip.getExtendedEndDate())        // ✅ ADD THIS
                .extensionCount(pip.getExtensionCount())           // ✅ ADD THIS
                .extensionReason(pip.getExtensionReason())         // ✅ ADD THIS
                .status(pip.getStatus())
                .finalOutcome(pip.getFinalOutcome())
                .createdAt(pip.getCreatedAt())
                .updatedAt(pip.getUpdatedAt())
                .approvedAt(pip.getApprovedAt())
                .employeeId(pip.getEmployee().getId())
                .employeeName(pip.getEmployee().getStaffName())
                .employeeStaffNo(pip.getEmployee().getStaffNo())
                .managerId(pip.getManager().getId())
                .managerName(pip.getManager().getStaffName())
                .overallProgress(calculateOverallProgress(objectives))
                .build();
    }
    
    private Double calculateOverallProgress(List<PipObjectiveEntity> objectives) {
        if (objectives == null || objectives.isEmpty()) return 0.0;
        double total = 0.0;
        for (PipObjectiveEntity obj : objectives) {
            if (obj.getProgressPercentage() != null) {
                total += obj.getProgressPercentage().doubleValue();
            }
        }
        return total / objectives.size();
    }
    

    @Transactional
    public PIPTaskResponseDTO updateTaskProgress(Long taskId, UpdateProgressRequestDTO request, UserEntity currentUser) {
        PipTaskEntity task = pipTaskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        
        String oldStatus = task.getStatus();
        BigDecimal oldProgress = task.getProgressPercentage();
        String oldNotes = task.getManagerNotes();
        
        // Calculate new progress value
        BigDecimal newProgress = task.getProgressPercentage();
        if (request.getProgressPercentage() != null) {
            newProgress = BigDecimal.valueOf(request.getProgressPercentage().doubleValue());
        }
        
        // Build OLD value JSON (capture progress percentage)
        String oldValue = String.format("{\"status\":\"%s\",\"progressPercentage\":%s,\"managerNotes\":\"%s\"}",
                oldStatus != null ? oldStatus : "NOT_STARTED",
                oldProgress != null ? oldProgress : 0,
                oldNotes != null ? oldNotes.replace("\"", "\\\"") : "");
        
        // Update task
        task.setStatus(request.getStatus());
        
        if (request.getProgressPercentage() != null) {
            task.setProgressPercentage(newProgress);
        }
        
        if (request.getManagerNotes() != null) {
            task.setManagerNotes(request.getManagerNotes());
        }
        
        if ("COMPLETED".equals(request.getStatus())) {
            task.setCompletedAt(LocalDateTime.now());
            task.setProgressPercentage(BigDecimal.valueOf(100));
            newProgress = BigDecimal.valueOf(100);
        } else {
            task.setCompletedAt(null);
        }
        
        PipTaskEntity updated = pipTaskRepository.save(task);
        
        // Build NEW value JSON (capture progress percentage)
        String newValue = String.format("{\"status\":\"%s\",\"progressPercentage\":%s,\"managerNotes\":\"%s\"}",
                updated.getStatus(),
                updated.getProgressPercentage() != null ? updated.getProgressPercentage() : 0,
                updated.getManagerNotes() != null ? updated.getManagerNotes().replace("\"", "\\\"") : "");
        
        updateObjectiveProgress(task.getObjective().getId());
        
        double progressValue = request.getProgressPercentage() != null ? 
                request.getProgressPercentage().doubleValue() : 
                (oldProgress != null ? oldProgress.doubleValue() : 0);
        
        // Save history
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(task.getObjective().getPip())
                .action("TASK_UPDATED")
                .details(String.format("Task '%s' status: %s → %s, Progress: %.0f%% → %.0f%%. Notes: %s", 
                        task.getActionItem(), 
                        oldStatus, request.getStatus(), 
                        oldProgress != null ? oldProgress.doubleValue() : 0,
                        newProgress != null ? newProgress.doubleValue() : 0,
                        request.getManagerNotes()))
                .performedBy(currentUser)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);
        
        // ✅ AUDIT LOG - UPDATE TASK PROGRESS (capture both status and progress change)
        String changeDescription = "";
        boolean statusChanged = !oldStatus.equals(request.getStatus());
        boolean progressChanged = (oldProgress != null && newProgress != null) && 
                                  oldProgress.compareTo(newProgress) != 0;
        
        if (statusChanged && progressChanged) {
            changeDescription = String.format("Task '%s' status changed from %s to %s, progress changed from %.0f%% to %.0f%%", 
                    task.getActionItem(), oldStatus, request.getStatus(), 
                    oldProgress != null ? oldProgress.doubleValue() : 0,
                    newProgress != null ? newProgress.doubleValue() : 0);
        } else if (statusChanged) {
            changeDescription = String.format("Task '%s' status changed from %s to %s", 
                    task.getActionItem(), oldStatus, request.getStatus());
        } else if (progressChanged) {
            changeDescription = String.format("Task '%s' progress changed from %.0f%% to %.0f%%", 
                    task.getActionItem(), 
                    oldProgress != null ? oldProgress.doubleValue() : 0,
                    newProgress != null ? newProgress.doubleValue() : 0);
        } else {
            changeDescription = String.format("Task '%s' notes updated", task.getActionItem());
        }
        
        auditLogService.logWithDetails(
                currentUser,
                "PIP_TASK",
                "UPDATE",
                taskId,
                oldValue,
                newValue,
                changeDescription
        );
        
        return PIPTaskResponseDTO.builder()
                .id(updated.getId())
                .actionItem(updated.getActionItem())
                .dueDate(updated.getDueDate())
                .status(updated.getStatus())
                .managerNotes(updated.getManagerNotes())
                .completedAt(updated.getCompletedAt())
                .progressPercentage(updated.getProgressPercentage())
                .build();
    }

    @Transactional
    public PIPMeetingResponseDTO scheduleMeeting(Long pipId, ScheduleMeetingRequestDTO request, UserEntity currentUser) {
        PerformanceImprovementPlanEntity pip = pipRepository.findById(pipId)
                .orElseThrow(() -> new RuntimeException("PIP not found"));
        
        PipMeetingEntity meeting = PipMeetingEntity.builder()
                .pip(pip)
                .meetingDate(request.getMeetingDate())
                .location(request.getLocation())
                .agenda(request.getAgenda())
                .status("SCHEDULED")
                .createdAt(LocalDateTime.now())
                .createdBy(currentUser)
                .build();
        
        PipMeetingEntity saved = pipMeetingRepository.save(meeting);
        
        // ✅ ADD NOTIFICATIONS HERE
        // Format the meeting date for display
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MM/dd/yy");
        String formattedDate = request.getMeetingDate().format(formatter);
        
        // 1. Send notification to EMPLOYEE
        Map<String, Object> employeeMetadata = new HashMap<>();
        employeeMetadata.put("meetingId", saved.getId());
        employeeMetadata.put("meetingDate", request.getMeetingDate().toString());
        employeeMetadata.put("pipId", pipId);
        employeeMetadata.put("location", request.getLocation());
        employeeMetadata.put("agenda", request.getAgenda());
        
        notificationService.createNotification(
                pip.getEmployee(),
                "📅 New PIP Meeting Scheduled",
                String.format("A new PIP follow-up meeting has been scheduled for %s by %s. Location: %s", 
                        formattedDate, currentUser.getStaffName(), 
                        request.getLocation() != null ? request.getLocation() : "To be confirmed"),
                "MEETING_SCHEDULED",
                employeeMetadata,
                false  // not critical
        );
        
        // 2. Send notification to MANAGER (if different from current user)
        if (!pip.getManager().getId().equals(currentUser.getId())) {
            Map<String, Object> managerMetadata = new HashMap<>();
            managerMetadata.put("meetingId", saved.getId());
            managerMetadata.put("meetingDate", request.getMeetingDate().toString());
            managerMetadata.put("pipId", pipId);
            managerMetadata.put("employeeName", pip.getEmployee().getStaffName());
            
            notificationService.createNotification(
                    pip.getManager(),
                    "📅 PIP Meeting Scheduled",
                    String.format("You have scheduled a PIP meeting with %s for %s at %s",
                            pip.getEmployee().getStaffName(), formattedDate, request.getLocation()),
                    "MEETING_SCHEDULED",
                    managerMetadata,
                    false
            );
        }
        
        // Save history (existing code)
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(pip)
                .action("MEETING_SCHEDULED")
                .details(String.format("Meeting scheduled for %s at %s by %s", 
                    request.getMeetingDate(), 
                    request.getLocation(),
                    currentUser.getStaffName()))
                .performedBy(currentUser)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);
        
        // Audit log (existing code)
        auditLogService.logWithDetails(
                currentUser,
                "PIP_MEETING",
                "CREATE",
                saved.getId(),
                null,
                String.format("{\"meetingId\":%d,\"meetingDate\":\"%s\",\"location\":\"%s\",\"agenda\":\"%s\",\"status\":\"SCHEDULED\"}",
                    saved.getId(), request.getMeetingDate(), request.getLocation(), request.getAgenda()),
                "Meeting scheduled for PIP: " + pip.getTitle()
        );
        
        return PIPMeetingResponseDTO.builder()
                .id(saved.getId())
                .meetingDate(saved.getMeetingDate())
                .location(saved.getLocation())
                .agenda(saved.getAgenda())
                .status(saved.getStatus())
                .createdById(saved.getCreatedBy().getId())
                .createdByName(saved.getCreatedBy().getStaffName())
                .createdByStaffNo(saved.getCreatedBy().getStaffNo())
                .build();
    }

    @Transactional
    public PIPMeetingResponseDTO addMeetingNotes(Long meetingId, MeetingNoteRequestDTO request, UserEntity currentUser) {
        PipMeetingEntity meeting = pipMeetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));
        
        meeting.setStatus(request.getStatus());
        meeting.setUpdatedAt(LocalDateTime.now());
        
        PipMeetingEntity saved = pipMeetingRepository.save(meeting);
        
        MeetingNoteEntity note = MeetingNoteEntity.builder()
                .meeting(meeting)
                .noteText(request.getMeetingNotes())
                .parentNoteId(null)
                .createdBy(currentUser)
                .createdAt(LocalDateTime.now())
                .build();
        meetingNoteRepository.save(note);
        
        // ✅ ADD NOTIFICATION FOR NEW MEETING NOTE
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy 'at' h:mm a");
        String formattedDate = meeting.getMeetingDate().format(formatter);
        
        // Notify the other party (if current user is manager, notify employee, and vice versa)
        UserEntity notifyUser;
        if (currentUser.getId().equals(meeting.getPip().getManager().getId())) {
            notifyUser = meeting.getPip().getEmployee();
        } else {
            notifyUser = meeting.getPip().getManager();
        }
        
        // Only send notification if the note is from the other person (not self)
        if (notifyUser != null && !notifyUser.getId().equals(currentUser.getId())) {
            Map<String, Object> noteMetadata = new HashMap<>();
            noteMetadata.put("meetingId", meetingId);
            noteMetadata.put("noteId", note.getId());
            noteMetadata.put("pipId", meeting.getPip().getId());
            noteMetadata.put("meetingDate", meeting.getMeetingDate().toString());
            
            notificationService.createNotification(
                    notifyUser,
                    "💬 New Meeting Note",
                    String.format("%s added a note to the PIP meeting scheduled for %s: \"%s\"",
                            currentUser.getStaffName(), formattedDate,
                            request.getMeetingNotes().length() > 100 ? 
                                    request.getMeetingNotes().substring(0, 100) + "..." : 
                                    request.getMeetingNotes()),
                    "MEETING_NOTE_ADDED",
                    noteMetadata,
                    false
            );
        }
        
        // Save history
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(meeting.getPip())
                .action("MEETING_NOTES_ADDED")
                .details(String.format("Meeting notes added. Status: %s. Notes: %s", request.getStatus(), request.getMeetingNotes()))
                .performedBy(currentUser)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);
        
        // ✅ AUDIT LOG - ADD MEETING NOTES
        auditLogService.logWithDetails(
                currentUser,
                "PIP_MEETING_NOTE",
                "CREATE",
                note.getId(),
                null,
                String.format("{\"meetingId\":%d,\"noteText\":\"%s\",\"status\":\"%s\"}",
                    meetingId, request.getMeetingNotes(), request.getStatus()),
                "Meeting notes added for meeting ID: " + meetingId
        );
        
        return PIPMeetingResponseDTO.builder()
                .id(saved.getId())
                .meetingDate(saved.getMeetingDate())
                .location(saved.getLocation())
                .agenda(saved.getAgenda())
                .status(saved.getStatus())
                .reminderSentAt(saved.getReminderSentAt())
                .build();
    }

    public List<PIPMeetingResponseDTO> getMeetingsByPip(Long pipId) {
        List<PipMeetingEntity> meetings = pipMeetingRepository.findByPipIdOrderByMeetingDateAsc(pipId);
        return meetings.stream()
                .map(m -> PIPMeetingResponseDTO.builder()
                        .id(m.getId())
                        .meetingDate(m.getMeetingDate())
                        .location(m.getLocation())
                        .agenda(m.getAgenda())
                        .status(m.getStatus())
                        .reminderSentAt(m.getReminderSentAt())
                        .createdById(m.getCreatedBy() != null ? m.getCreatedBy().getId() : null)
                        .createdByName(m.getCreatedBy() != null ? m.getCreatedBy().getStaffName() : null)
                        .createdByStaffNo(m.getCreatedBy() != null ? m.getCreatedBy().getStaffNo() : null)
                        .build())
                .collect(Collectors.toList());
    }

    private void updateObjectiveProgress(Long objectiveId) {
        PipObjectiveEntity objective = pipObjectiveRepository.findById(objectiveId).orElse(null);
        if (objective == null) return;
        
        List<PipTaskEntity> tasks = pipTaskRepository.findByObjectiveId(objectiveId);
        LocalDate today = LocalDate.now();
        
        if (tasks.isEmpty()) {
            objective.setProgressPercentage(BigDecimal.ZERO);
            // Check if target date has passed
            if (objective.getTargetCompletionDate() != null && objective.getTargetCompletionDate().isBefore(today)) {
                objective.setStatus("DELAYED");
            } else {
                objective.setStatus("NOT_STARTED");
            }
        } else {
            double totalProgress = 0.0;
            int completedTasks = 0;
            boolean hasDelayedTasks = false;
            
            for (PipTaskEntity task : tasks) {
                if (task.getProgressPercentage() != null) {
                    totalProgress += task.getProgressPercentage().doubleValue();
                }
                if ("COMPLETED".equals(task.getStatus())) {
                    completedTasks++;
                }
                if ("DELAYED".equals(task.getStatus())) {
                    hasDelayedTasks = true;
                }
            }
            
            double avgProgress = totalProgress / tasks.size();
            objective.setProgressPercentage(BigDecimal.valueOf(avgProgress));
            
            if (completedTasks == tasks.size()) {
                objective.setStatus("COMPLETED");
            } else if (hasDelayedTasks || (objective.getTargetCompletionDate() != null && objective.getTargetCompletionDate().isBefore(today))) {
                objective.setStatus("DELAYED");
            } else if (avgProgress > 0) {
                objective.setStatus("IN_PROGRESS");
            } else {
                objective.setStatus("NOT_STARTED");
            }
        }
        
        pipObjectiveRepository.save(objective);
        updatePipOverallProgress(objective.getPip().getId());
    }
    
    private void updatePipOverallProgress(Long pipId) {
        List<PipObjectiveEntity> objectives = pipObjectiveRepository.findByPipIdOrderByOrderIndexAsc(pipId);
        if (objectives.isEmpty()) {
            return;
        }
        
        double totalProgress = 0.0;
        for (PipObjectiveEntity obj : objectives) {
            if (obj.getProgressPercentage() != null) {
                totalProgress += obj.getProgressPercentage().doubleValue();
            }
        }
    }

    @Transactional
    public PaginatedResponse<PIPResponseDTO> getAllPipsPaginated(PaginationParams params) {
        autoActivateScheduledPips(); 
        Pageable pageable = PageRequest.of(params.getPage() - 1, params.getPageSize(), Sort.by(Sort.Direction.DESC, "createdAt"));
        
        Page<PerformanceImprovementPlanEntity> pipPage;
        
        if (params.getSearch() != null && !params.getSearch().isEmpty()) {
            pipPage = pipRepository.findByTitleContainingOrEmployeeStaffNameContaining(
                    params.getSearch(), params.getSearch(), pageable);
        } else {
            pipPage = pipRepository.findAll(pageable);
        }
        
        for (PerformanceImprovementPlanEntity pip : pipPage.getContent()) {
            checkAndAutoCompletePipIfEndDatePassed(pip.getId());
        }
        
        List<PIPResponseDTO> items = pipPage.getContent().stream()
                .map(pip -> {
                    List<PipObjectiveEntity> objectives = pipObjectiveRepository.findByPipIdOrderByOrderIndexAsc(pip.getId());
                    Double overallProgress = calculateOverallProgressFromObjectives(objectives);
                    
                 // In getAllPipsPaginated, around line 600-620
                    return PIPResponseDTO.builder()
                            .id(pip.getId())
                            .title(pip.getTitle())
                            .reason(pip.getReason())
                            .startDate(pip.getStartDate())
                            .endDate(pip.getEndDate())
                            .extendedEndDate(pip.getExtendedEndDate())        // ✅ ADD THIS
                            .extensionCount(pip.getExtensionCount())           // ✅ ADD THIS
                            .extensionReason(pip.getExtensionReason())         // ✅ ADD THIS
                            .status(pip.getStatus())
                            .finalOutcome(pip.getFinalOutcome())
                            .createdAt(pip.getCreatedAt())
                            .updatedAt(pip.getUpdatedAt())
                            .employeeId(pip.getEmployee().getId())
                            .employeeName(pip.getEmployee().getStaffName())
                            .employeeStaffNo(pip.getEmployee().getStaffNo())
                            .managerId(pip.getManager().getId())
                            .managerName(pip.getManager().getStaffName())
                            .overallProgress(overallProgress)
                            .build();
                })
                .collect(Collectors.toList());
        
        return PaginatedResponse.<PIPResponseDTO>builder()
                .items(items)
                .pagination(PaginatedResponse.PaginationMetadata.builder()
                        .currentPage(params.getPage())
                        .pageSize(params.getPageSize())
                        .totalItems(pipPage.getTotalElements())
                        .totalPages(pipPage.getTotalPages())
                        .build())
                .build();
    }
    
    @Transactional(readOnly = true)
    public PaginatedResponse<PIPResponseDTO> getPipsByManager(Long managerId, PaginationParams params) {
        Pageable pageable = PageRequest.of(params.getPage() - 1, params.getPageSize(), Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<PerformanceImprovementPlanEntity> pipPage = pipRepository.findByManagerId(managerId, pageable);
        
        List<PIPResponseDTO> items = pipPage.getContent().stream()
                .map(pip -> {
                    List<PipObjectiveEntity> objectives = pipObjectiveRepository.findByPipIdOrderByOrderIndexAsc(pip.getId());
                    Double overallProgress = calculateOverallProgressFromObjectives(objectives);
                    
                    return PIPResponseDTO.builder()
                            .id(pip.getId())
                            .title(pip.getTitle())
                            .reason(pip.getReason())
                            .startDate(pip.getStartDate())
                            .endDate(pip.getEndDate())
                            .status(pip.getStatus())
                            .finalOutcome(pip.getFinalOutcome())
                            .createdAt(pip.getCreatedAt())
                            .updatedAt(pip.getUpdatedAt())
                            .employeeId(pip.getEmployee().getId())
                            .employeeName(pip.getEmployee().getStaffName())
                            .employeeStaffNo(pip.getEmployee().getStaffNo())
                            .managerId(pip.getManager().getId())
                            .managerName(pip.getManager().getStaffName())
                            .overallProgress(overallProgress)
                            .build();
                })
                .collect(Collectors.toList());
        
        return PaginatedResponse.<PIPResponseDTO>builder()
                .items(items)
                .pagination(PaginatedResponse.PaginationMetadata.builder()
                        .currentPage(params.getPage())
                        .pageSize(params.getPageSize())
                        .totalItems(pipPage.getTotalElements())
                        .totalPages(pipPage.getTotalPages())
                        .build())
                .build();
    }

    private PIPResponseDTO convertToSimpleResponse(PerformanceImprovementPlanEntity pip) {
        List<PipObjectiveEntity> objectives = pipObjectiveRepository.findByPipIdOrderByOrderIndexAsc(pip.getId());
        Double overallProgress = calculateOverallProgressFromObjectives(objectives);
        
        return PIPResponseDTO.builder()
                .id(pip.getId())
                .title(pip.getTitle())
                .reason(pip.getReason())
                .startDate(pip.getStartDate())
                .endDate(pip.getEndDate())
                .status(pip.getStatus())
                .finalOutcome(pip.getFinalOutcome())
                .createdAt(pip.getCreatedAt())
                .updatedAt(pip.getUpdatedAt())
                .employeeId(pip.getEmployee().getId())
                .employeeName(pip.getEmployee().getStaffName())
                .employeeStaffNo(pip.getEmployee().getStaffNo())
                .managerId(pip.getManager().getId())
                .managerName(pip.getManager().getStaffName())
                .overallProgress(overallProgress)
                .build();
    }

    private Double calculateOverallProgressFromObjectives(List<PipObjectiveEntity> objectives) {
        if (objectives == null || objectives.isEmpty()) return 0.0;
        
        double totalProgress = 0.0;
        for (PipObjectiveEntity obj : objectives) {
            if (obj.getProgressPercentage() != null) {
                totalProgress += obj.getProgressPercentage().doubleValue();
            }
        }
        return totalProgress / objectives.size();
    }
    
    @Transactional
    public PIPTaskResponseDTO addTaskToObjective(Long objectiveId, AddTaskRequestDTO request, UserEntity currentUser) {
        PipObjectiveEntity objective = pipObjectiveRepository.findById(objectiveId)
                .orElseThrow(() -> new RuntimeException("Objective not found"));
        
        PerformanceImprovementPlanEntity pip = objective.getPip();
        if (!"DRAFT".equals(pip.getStatus()) && !"ACTIVE".equals(pip.getStatus()) && !"EXTENDED".equals(pip.getStatus())) {
            throw new RuntimeException("Tasks can only be added to DRAFT, ACTIVE, or EXTENDED PIPs");
        }
        
        LocalDate dueDate = request.getDueDate();
        
        PipTaskEntity task = PipTaskEntity.builder()
                .objective(objective)
                .actionItem(request.getActionItem())
                .dueDate(dueDate)
                .status("NOT_STARTED")
                .progressPercentage(BigDecimal.ZERO)
                .build();
        
        PipTaskEntity saved = pipTaskRepository.save(task);
        
        // Save history
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(pip)
                .action("TASK_ADDED")
                .details(String.format("New task added: '%s' due %s", request.getActionItem(), request.getDueDate()))
                .performedBy(currentUser)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);
        
        // ✅ AUDIT LOG - ADD TASK
        auditLogService.logWithDetails(
                currentUser,
                "PIP_TASK",
                "CREATE",
                saved.getId(),
                null,
                String.format("{\"taskId\":%d,\"actionItem\":\"%s\",\"dueDate\":\"%s\",\"status\":\"NOT_STARTED\"}",
                    saved.getId(), request.getActionItem(), dueDate),
                "Task added to objective: " + objective.getDescription()
        );
        
        updateObjectiveProgress(objectiveId);
        
        return PIPTaskResponseDTO.builder()
                .id(saved.getId())
                .actionItem(saved.getActionItem())
                .dueDate(saved.getDueDate())
                .status(saved.getStatus())
                .progressPercentage(saved.getProgressPercentage())
                .build();
    }
    
    @Transactional
    public PIPResponseDTO revertPipStatus(Long pipId, RevertStatusRequestDTO request, UserEntity currentUser) {
        PerformanceImprovementPlanEntity pip = pipRepository.findById(pipId)
                .orElseThrow(() -> new RuntimeException("PIP not found"));
        
        String oldStatus = pip.getStatus();
        String newStatus = request.getPreviousStatus();
        String oldValue = String.format("{\"status\":\"%s\"}", oldStatus);
        String newValue = String.format("{\"status\":\"%s\",\"reason\":\"%s\"}", newStatus, request.getReason());
        
        pip.setStatus(newStatus);
        pip.setUpdatedAt(LocalDateTime.now());
        
        if ("COMPLETED".equals(oldStatus)) {
            pip.setFinalOutcome(null);
            pip.setApprovedAt(null);
        }
        
        PerformanceImprovementPlanEntity updated = pipRepository.save(pip);
        
        // Save history
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(updated)
                .action("STATUS_REVERTED")
                .details(String.format("Status reverted from %s back to %s. Reason: %s", oldStatus, newStatus, request.getReason()))
                .performedBy(currentUser)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);
        
        // ✅ AUDIT LOG - REVERT STATUS
        auditLogService.logWithDetails(
                currentUser,
                "PIP",
                "REVERT_STATUS",
                pipId,
                oldValue,
                newValue,
                "PIP status reverted: " + request.getReason()
        );
        
        return getPipById(pipId);
    }
    
    @Transactional
    public PIPObjectiveResponseDTO addObjectiveToPip(Long pipId, AddObjectiveRequestDTO request, UserEntity currentUser) {
        PerformanceImprovementPlanEntity pip = pipRepository.findById(pipId)
                .orElseThrow(() -> new RuntimeException("PIP not found"));
        
        LocalDate targetDate = request.getTargetCompletionDate();
        
        PipObjectiveEntity objective = PipObjectiveEntity.builder()
                .pip(pip)
                .description(request.getDescription())
                .targetCompletionDate(targetDate)
                .status("NOT_STARTED")
                .progressPercentage(BigDecimal.ZERO)
                .orderIndex(pipObjectiveRepository.countByPipId(pipId))
                .build();
        
        PipObjectiveEntity saved = pipObjectiveRepository.save(objective);
        
        // Save history
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(pip)
                .action("OBJECTIVE_ADDED")
                .details("New objective added: " + request.getDescription())
                .performedBy(currentUser)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);
        
        // ✅ AUDIT LOG - ADD OBJECTIVE
        auditLogService.logWithDetails(
                currentUser,
                "PIP_OBJECTIVE",
                "CREATE",
                saved.getId(),
                null,
                String.format("{\"objectiveId\":%d,\"description\":\"%s\",\"targetDate\":\"%s\",\"status\":\"NOT_STARTED\"}",
                    saved.getId(), request.getDescription(), targetDate),
                "Objective added to PIP: " + pip.getTitle()
        );
        
        return PIPObjectiveResponseDTO.builder()
                .id(saved.getId())
                .description(saved.getDescription())
                .targetCompletionDate(saved.getTargetCompletionDate())
                .status(saved.getStatus())
                .progressPercentage(saved.getProgressPercentage().doubleValue())
                .orderIndex(saved.getOrderIndex())
                .tasks(new ArrayList<>())
                .build();
    }
    
    private Double getOverallProgress(Long pipId) {
        return pipObjectiveRepository.calculateOverallProgressByPipId(pipId);
    }
    
    @Transactional
    public PaginatedResponse<PIPResponseDTO> getPipsByEmployeeId(Long employeeId, PaginationParams params) {
        autoActivateScheduledPips();
        Pageable pageable = PageRequest.of(params.getPage() - 1, params.getPageSize(), 
            Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<PerformanceImprovementPlanEntity> pipPage = pipRepository.findByEmployeeId(employeeId, pageable);
        
        for (PerformanceImprovementPlanEntity pip : pipPage.getContent()) {
            autoUpdateTaskAndObjectiveStatuses(pip.getId(), false);
        }
        
        List<PIPResponseDTO> items = pipPage.getContent().stream()
                .map(pip -> {
                    List<PipObjectiveEntity> objectives = pipObjectiveRepository.findByPipIdOrderByOrderIndexAsc(pip.getId());
                    Double overallProgress = calculateOverallProgressFromObjectives(objectives);
                    
                    return PIPResponseDTO.builder()
                            .id(pip.getId())
                            .title(pip.getTitle())
                            .reason(pip.getReason())
                            .startDate(pip.getStartDate())
                            .endDate(pip.getEndDate())
                            .status(pip.getStatus())
                            .finalOutcome(pip.getFinalOutcome())
                            .createdAt(pip.getCreatedAt())
                            .updatedAt(pip.getUpdatedAt())
                            .employeeId(pip.getEmployee().getId())
                            .employeeName(pip.getEmployee().getStaffName())
                            .employeeStaffNo(pip.getEmployee().getStaffNo())
                            .managerId(pip.getManager().getId())
                            .managerName(pip.getManager().getStaffName())
                            .overallProgress(overallProgress)
                            .build();
                })
                .collect(Collectors.toList());
        
        return PaginatedResponse.<PIPResponseDTO>builder()
                .items(items)
                .pagination(PaginatedResponse.PaginationMetadata.builder()
                        .currentPage(params.getPage())
                        .pageSize(params.getPageSize())
                        .totalItems(pipPage.getTotalElements())
                        .totalPages(pipPage.getTotalPages())
                        .hasNext(pipPage.hasNext())
                        .hasPrevious(pipPage.hasPrevious())
                        .build())
                .build();
    }
    
    private LocalDate parseDate(String dateStr) {
        if (dateStr == null || dateStr.isEmpty()) return null;
        
        try {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yy");
            return LocalDate.parse(dateStr, formatter);
        } catch (DateTimeParseException e1) {
            try {
                return LocalDate.parse(dateStr);
            } catch (DateTimeParseException e2) {
                throw new RuntimeException("Invalid date format: " + dateStr + ". Expected dd/MM/yy or yyyy-MM-dd");
            }
        }
    }
    
    @Transactional
    public MeetingNoteResponseDTO addMeetingNote(Long meetingId, AddMeetingNoteRequestDTO request, UserEntity currentUser) {
        PipMeetingEntity meeting = pipMeetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));
        
        MeetingNoteEntity note = MeetingNoteEntity.builder()
                .meeting(meeting)
                .noteText(request.getNoteText())
                .parentNoteId(request.getParentNoteId())
                .createdBy(currentUser)
                .createdAt(LocalDateTime.now())
                .build();
        
        MeetingNoteEntity saved = meetingNoteRepository.save(note);
        
        // ✅ ADD NOTIFICATION FOR NEW MEETING NOTE OR REPLY
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy 'at' h:mm a");
        String formattedDate = meeting.getMeetingDate().format(formatter);
        
        // Determine who to notify (the other party, not the current user)
        UserEntity notifyUser;
        if (currentUser.getId().equals(meeting.getPip().getManager().getId())) {
            notifyUser = meeting.getPip().getEmployee();
        } else {
            notifyUser = meeting.getPip().getManager();
        }
        
        // Only send notification if the note/reply is from the other person (not self)
        if (notifyUser != null && !notifyUser.getId().equals(currentUser.getId())) {
            Map<String, Object> noteMetadata = new HashMap<>();
            noteMetadata.put("meetingId", meetingId);
            noteMetadata.put("noteId", saved.getId());
            noteMetadata.put("pipId", meeting.getPip().getId());
            noteMetadata.put("meetingDate", meeting.getMeetingDate().toString());
            if (request.getParentNoteId() != null) {
                noteMetadata.put("parentNoteId", request.getParentNoteId());
            }
            
            String notificationTitle = request.getParentNoteId() != null ? "💬 New Reply to Meeting Note" : "💬 New Meeting Note";
            String noteType = request.getParentNoteId() != null ? "replied to a note" : "added a note";
            
            notificationService.createNotification(
                    notifyUser,
                    notificationTitle,
                    String.format("%s %s on the PIP meeting scheduled for %s: \"%s\"",
                            currentUser.getStaffName(), noteType, formattedDate,
                            request.getNoteText().length() > 100 ? 
                                    request.getNoteText().substring(0, 100) + "..." : 
                                    request.getNoteText()),
                    request.getParentNoteId() != null ? "MEETING_NOTE_REPLY" : "MEETING_NOTE_ADDED",
                    noteMetadata,
                    false
            );
        }
        
        // Save history
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(meeting.getPip())
                .action("MEETING_NOTE_ADDED")
                .details(String.format("Note added to meeting: %s", request.getNoteText()))
                .performedBy(currentUser)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);
        
        // ✅ AUDIT LOG - ADD MEETING NOTE (with reply support)
        String noteType = request.getParentNoteId() != null ? "REPLY" : "NOTE";
        auditLogService.logWithDetails(
                currentUser,
                "PIP_MEETING_NOTE",
                "CREATE",
                saved.getId(),
                null,
                String.format("{\"noteId\":%d,\"meetingId\":%d,\"noteText\":\"%s\",\"type\":\"%s\"%s}",
                    saved.getId(), meetingId, request.getNoteText(), noteType,
                    request.getParentNoteId() != null ? String.format(",\"parentNoteId\":%d", request.getParentNoteId()) : ""),
                String.format("%s added to meeting", noteType.equals("REPLY") ? "Reply" : "Note")
        );
        
        return convertToNoteDTO(saved);
    }
    
    public List<MeetingNoteResponseDTO> getMeetingNotes(Long meetingId) {
        List<MeetingNoteEntity> notes = meetingNoteRepository.findByMeetingIdAndParentNoteIdIsNullOrderByCreatedAtAsc(meetingId);
        
        for (MeetingNoteEntity note : notes) {
            List<MeetingNoteEntity> replies = meetingNoteRepository.findByMeetingIdAndParentNoteIdOrderByCreatedAtAsc(meetingId, note.getId());
            note.setReplies(replies);
        }
        
        return notes.stream()
                .map(this::convertToNoteDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public PIPMeetingResponseDTO updateMeetingStatus(Long meetingId, String status, UserEntity currentUser) {
        PipMeetingEntity meeting = pipMeetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));
        
        String oldStatus = meeting.getStatus();
        String oldValue = String.format("{\"status\":\"%s\"}", oldStatus);
        String newValue = String.format("{\"status\":\"%s\"}", status);
        
        meeting.setStatus(status);
        meeting.setUpdatedAt(LocalDateTime.now());
        
        PipMeetingEntity saved = pipMeetingRepository.save(meeting);
        
        // ✅ ADD NOTIFICATION FOR STATUS CHANGE
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy 'at' h:mm a");
        String formattedDate = meeting.getMeetingDate().format(formatter);
        
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("meetingId", meeting.getId());
        metadata.put("oldStatus", oldStatus);
        metadata.put("newStatus", status);
        metadata.put("meetingDate", meeting.getMeetingDate().toString());
        
        String statusMessage = "";
        switch (status) {
            case "HELD":
                statusMessage = "has been marked as HELD";
                break;
            case "RESCHEDULED":
                statusMessage = "has been RESCHEDULED";
                break;
            case "MISSED":
                statusMessage = "has been marked as MISSED";
                break;
            default:
                statusMessage = "status changed to " + status;
        }
        
        // Notify both employee and manager
        notificationService.createNotification(
                meeting.getPip().getEmployee(),
                "📅 PIP Meeting " + status,
                String.format("Your PIP meeting scheduled for %s %s.", formattedDate, statusMessage),
                "MEETING_" + status,
                metadata,
                "MISSED".equals(status)  // Mark as critical if missed
        );
        
        if (!meeting.getPip().getManager().getId().equals(currentUser.getId())) {
            notificationService.createNotification(
                    meeting.getPip().getManager(),
                    "📅 PIP Meeting " + status,
                    String.format("The PIP meeting with %s scheduled for %s %s.",
                            meeting.getPip().getEmployee().getStaffName(), formattedDate, statusMessage),
                    "MEETING_" + status,
                    metadata,
                    false
            );
        }
        
        // Rest of existing code...
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(meeting.getPip())
                .action("MEETING_STATUS_UPDATED")
                .details(String.format("Meeting status changed to: %s", status))
                .performedBy(currentUser)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);
        
        auditLogService.logWithDetails(
                currentUser,
                "PIP_MEETING",
                "UPDATE_STATUS",
                meetingId,
                oldValue,
                newValue,
                "Meeting status updated from " + oldStatus + " to " + status
        );
        
        return convertToDTO(meeting);
    }
    
    private PIPMeetingResponseDTO convertToDTO(PipMeetingEntity meeting) {
        return PIPMeetingResponseDTO.builder()
                .id(meeting.getId())
                .meetingDate(meeting.getMeetingDate())
                .location(meeting.getLocation())
                .agenda(meeting.getAgenda())
                .status(meeting.getStatus())
                .reminderSentAt(meeting.getReminderSentAt())
                .createdById(meeting.getCreatedBy() != null ? meeting.getCreatedBy().getId() : null)
                .createdByName(meeting.getCreatedBy() != null ? meeting.getCreatedBy().getStaffName() : null)
                .createdByStaffNo(meeting.getCreatedBy() != null ? meeting.getCreatedBy().getStaffNo() : null)
                .build();
    }
    
    private MeetingNoteResponseDTO convertToNoteDTO(MeetingNoteEntity note) {
        return MeetingNoteResponseDTO.builder()
                .id(note.getId())
                .noteText(note.getNoteText())
                .createdAt(note.getCreatedAt())
                .updatedAt(note.getUpdatedAt())
                .createdById(note.getCreatedBy().getId())
                .createdByName(note.getCreatedBy().getStaffName())
                .createdByStaffNo(note.getCreatedBy().getStaffNo())
                .parentNoteId(note.getParentNoteId())
                .replies(note.getReplies() != null ? 
                    note.getReplies().stream().map(this::convertToNoteDTO).collect(Collectors.toList()) : 
                    new ArrayList<>())
                .build();
    }

    // ==================== DELETE OPERATIONS WITH AUDIT LOGS ====================

    @Transactional
    public void deletePip(Long pipId, UserEntity currentUser) {
        PerformanceImprovementPlanEntity pip = pipRepository.findById(pipId)
                .orElseThrow(() -> new RuntimeException("PIP not found"));
        
        String pipData = String.format("{\"pipId\":%d,\"title\":\"%s\",\"employeeId\":%d,\"employeeName\":\"%s\",\"status\":\"%s\"}",
                pip.getId(), pip.getTitle(), pip.getEmployee().getId(), pip.getEmployee().getStaffName(), pip.getStatus());
        
        // ✅ FIRST: Delete all meetings associated with this PIP
        List<PipMeetingEntity> meetings = pipMeetingRepository.findByPipId(pipId);
        for (PipMeetingEntity meeting : meetings) {
            // Delete meeting notes first
            List<MeetingNoteEntity> notes = meetingNoteRepository.findByMeetingId(meeting.getId());
            for (MeetingNoteEntity note : notes) {
                meetingNoteRepository.delete(note);
            }
            pipMeetingRepository.delete(meeting);
        }
        
        // ✅ SECOND: Delete all objectives and their tasks
        List<PipObjectiveEntity> objectives = pipObjectiveRepository.findByPipIdOrderByOrderIndexAsc(pipId);
        for (PipObjectiveEntity objective : objectives) {
            // Delete tasks
            List<PipTaskEntity> tasks = pipTaskRepository.findByObjectiveId(objective.getId());
            for (PipTaskEntity task : tasks) {
                pipTaskRepository.delete(task);
            }
            // Delete objective
            pipObjectiveRepository.delete(objective);
        }
        
        // ✅ THIRD: Delete history records
        List<PipHistoryEntity> histories = pipHistoryRepository.findByPipId(pipId);
        for (PipHistoryEntity history : histories) {
            pipHistoryRepository.delete(history);
        }
        
        // ✅ FINALLY: Audit log and delete PIP
        auditLogService.logWithDetails(
                currentUser,
                "PIP",
                "DELETE",
                pipId,
                pipData,
                null,
                "PIP deleted: " + pip.getTitle()
        );
        
        pipRepository.delete(pip);
    }

    @Transactional
    public void deleteObjective(Long objectiveId, UserEntity currentUser) {
        PipObjectiveEntity objective = pipObjectiveRepository.findById(objectiveId)
                .orElseThrow(() -> new RuntimeException("Objective not found"));
        
        Long pipId = objective.getPip().getId();
        String objectiveData = String.format("{\"objectiveId\":%d,\"description\":\"%s\",\"status\":\"%s\"}",
                objective.getId(), objective.getDescription(), objective.getStatus());
        
        // ✅ FIRST: Delete all tasks associated with this objective
        List<PipTaskEntity> tasks = pipTaskRepository.findByObjectiveId(objectiveId);
        for (PipTaskEntity task : tasks) {
            auditLogService.logWithDetails(
                    currentUser,
                    "PIP_TASK",
                    "DELETE",
                    task.getId(),
                    String.format("{\"taskId\":%d,\"actionItem\":\"%s\"}", task.getId(), task.getActionItem()),
                    null,
                    "Task deleted as part of objective deletion: " + task.getActionItem()
            );
            pipTaskRepository.delete(task);
        }
        
        // ✅ THEN: Audit log for objective
        auditLogService.logWithDetails(
                currentUser,
                "PIP_OBJECTIVE",
                "DELETE",
                objectiveId,
                objectiveData,
                null,
                "Objective deleted: " + objective.getDescription()
        );
        
        // ✅ FINALLY: Delete the objective
        pipObjectiveRepository.delete(objective);
        
        // Update PIP progress after deletion
        updatePipOverallProgress(pipId);
    }

    @Transactional
    public void deleteTask(Long taskId, UserEntity currentUser) {
        PipTaskEntity task = pipTaskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        
        Long objectiveId = task.getObjective().getId();
        String taskData = String.format("{\"taskId\":%d,\"actionItem\":\"%s\",\"status\":\"%s\"}",
                task.getId(), task.getActionItem(), task.getStatus());
        
        auditLogService.logWithDetails(
                currentUser,
                "PIP_TASK",
                "DELETE",
                taskId,
                taskData,
                null,
                "Task deleted: " + task.getActionItem()
        );
        
        pipTaskRepository.delete(task);
        
        // Update objective progress after deletion
        updateObjectiveProgress(objectiveId);
    }

    @Transactional
    public void deleteMeeting(Long meetingId, UserEntity currentUser) {
        PipMeetingEntity meeting = pipMeetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));
        
        String meetingData = String.format("{\"meetingId\":%d,\"meetingDate\":\"%s\",\"status\":\"%s\"}",
                meeting.getId(), meeting.getMeetingDate(), meeting.getStatus());
        
        // ✅ Delete meeting notes first
        List<MeetingNoteEntity> notes = meetingNoteRepository.findByMeetingId(meetingId);
        for (MeetingNoteEntity note : notes) {
            meetingNoteRepository.delete(note);
        }
        
        auditLogService.logWithDetails(
                currentUser,
                "PIP_MEETING",
                "DELETE",
                meetingId,
                meetingData,
                null,
                "Meeting deleted"
        );
        
        pipMeetingRepository.delete(meeting);
    }
    
    @Transactional
    public void autoActivateScheduledPips() {
        LocalDate today = LocalDate.now();
        List<PerformanceImprovementPlanEntity> draftPips = pipRepository.findByStatus("DRAFT");
        
        int activatedCount = 0;
        for (PerformanceImprovementPlanEntity pip : draftPips) {
            if (pip.getStartDate() != null && !pip.getStartDate().isAfter(today)) {
                pip.setStatus("ACTIVE");
                pip.setUpdatedAt(LocalDateTime.now());
                pipRepository.save(pip);
                
                PipHistoryEntity history = PipHistoryEntity.builder()
                        .pip(pip)
                        .action("AUTO_ACTIVATED")
                        .details("PIP auto-activated because start date (" + pip.getStartDate() + ") has arrived")
                        .performedAt(LocalDateTime.now())
                        .build();
                pipHistoryRepository.save(history);
                
                activatedCount++;
            }
        }
        
        if (activatedCount > 0) {
            log.info("Auto-activated {} PIPs", activatedCount);
        }
    }

    @Scheduled(cron = "0 * * * * ?")
    @Transactional
    public void autoCompleteOverduePips() {
        int autoCompletedCount = 0;
        
        // FIRST: Update all ACTIVE and EXTENDED PIPs (tasks and objectives)
        List<PerformanceImprovementPlanEntity> activePips = pipRepository.findByStatus("ACTIVE");
        List<PerformanceImprovementPlanEntity> extendedPips = pipRepository.findByStatus("EXTENDED");
        
        List<PerformanceImprovementPlanEntity> allActivePips = new ArrayList<>();
        allActivePips.addAll(activePips);
        allActivePips.addAll(extendedPips);
        
        for (PerformanceImprovementPlanEntity pip : allActivePips) {
            // This will mark tasks as DELAYED and objectives as DELAYED
            autoUpdateTaskAndObjectiveStatuses(pip.getId(), true);
        }
        
        // SECOND: Handle ACTIVE PIPs past end date (no extension)
        List<PerformanceImprovementPlanEntity> pastDuePips = pipRepository.findActivePipsPastDue();
        for (PerformanceImprovementPlanEntity pip : pastDuePips) {
            autoCompletePipByProgress(pip.getId());
            autoCompletedCount++;
        }
        
        // THIRD: Handle EXTENDED PIPs past extended end date
        List<PerformanceImprovementPlanEntity> pastExtendedPips = pipRepository.findExtendedPipsPastDue();
        for (PerformanceImprovementPlanEntity pip : pastExtendedPips) {
            autoCompletePipByProgress(pip.getId());
            autoCompletedCount++;
        }
        
        if (autoCompletedCount > 0) {
            log.info("Scheduled job auto-completed {} PIPs based on overall progress", autoCompletedCount);
        }
    }

    @Transactional
    public PIPResponseDTO extendPip(Long pipId, ExtendPIPRequestDTO request, UserEntity currentUser) {
        PerformanceImprovementPlanEntity pip = pipRepository.findById(pipId)
                .orElseThrow(() -> new RuntimeException("PIP not found"));
        
        // Allow extending for ACTIVE, EXTENDED, or COMPLETED
        if (!"ACTIVE".equals(pip.getStatus()) && !"EXTENDED".equals(pip.getStatus()) && !"COMPLETED".equals(pip.getStatus())) {
            throw new RuntimeException("PIP can only be extended when ACTIVE, EXTENDED, or COMPLETED");
        }
        
        // Also allow extension if status is COMPLETED (so you can reopen/extend)
        if ("COMPLETED".equals(pip.getStatus())) {
            // When extending a completed PIP, change status back to EXTENDED
            pip.setStatus("EXTENDED");
        }
        
        if (request.getNewEndDate().isBefore(LocalDate.now())) {
            throw new RuntimeException("New end date must be in the future");
        }
        
        String oldEndDate = pip.getExtendedEndDate() != null ? 
                pip.getExtendedEndDate().toString() : pip.getEndDate().toString();
        String oldStatus = pip.getStatus();
        
        String oldValue = String.format("{\"status\":\"%s\",\"endDate\":\"%s\",\"extendedEndDate\":\"%s\"}", 
                oldStatus, pip.getEndDate(), pip.getExtendedEndDate());
        
        pip.setExtendedEndDate(request.getNewEndDate());
        pip.setExtensionReason(request.getReason());
        pip.setExtensionCount(pip.getExtensionCount() + 1);
        pip.setStatus("EXTENDED");
        pip.setUpdatedAt(LocalDateTime.now());
        
        // If extending a completed PIP, also clear the completion data
        if ("COMPLETED".equals(oldStatus)) {
            pip.setFinalOutcome(null);
            pip.setOutcome(null);
            pip.setApprovedAt(null);
        }
        
        PerformanceImprovementPlanEntity updated = pipRepository.save(pip);
        
        String newValue = String.format("{\"status\":\"EXTENDED\",\"endDate\":\"%s\",\"extendedEndDate\":\"%s\",\"extensionCount\":%d,\"reason\":\"%s\"}", 
                pip.getEndDate(), pip.getExtendedEndDate(), pip.getExtensionCount(), request.getReason());
        
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(updated)
                .action("EXTENDED")
                .details(String.format("PIP extended from %s to %s. Extension #%d. Reason: %s", 
                        oldEndDate, request.getNewEndDate(), pip.getExtensionCount(), request.getReason()))
                .performedBy(currentUser)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);
        
        auditLogService.logWithDetails(
                currentUser,
                "PIP",
                "EXTEND",
                pipId,
                oldValue,
                newValue,
                "PIP extended: " + request.getReason()
        );
        
        log.info("PIP {} extended to {} by {}", pipId, request.getNewEndDate(), currentUser.getStaffName());
        
        return getPipById(pipId);
    }
    
    @Transactional
    public PIPResponseDTO updatePip(Long pipId, PipCreateRequestDTO request, UserEntity currentUser) {
        PerformanceImprovementPlanEntity pip = pipRepository.findById(pipId)
                .orElseThrow(() -> new RuntimeException("PIP not found"));
        
        // Allow editing for ALL statuses (remove the restriction)
        // No status check needed - allow any status to be edited
        
        if (!"DRAFT".equals(pip.getStatus()) && !"ACTIVE".equals(pip.getStatus()) && !"EXTENDED".equals(pip.getStatus())) {
            throw new RuntimeException("PIP can only be edited when DRAFT, ACTIVE, or EXTENDED");
        }
        // Update basic info
        pip.setTitle(request.getTitle());
        pip.setReason(request.getReason());
        pip.setStartDate(request.getStartDate());
        pip.setEndDate(request.getEndDate());
        pip.setUpdatedAt(LocalDateTime.now());
        pipRepository.save(pip);
        
        // Delete existing objectives and tasks
        List<PipObjectiveEntity> existingObjectives = pipObjectiveRepository.findByPipIdOrderByOrderIndexAsc(pipId);
        for (PipObjectiveEntity obj : existingObjectives) {
            List<PipTaskEntity> tasks = pipTaskRepository.findByObjectiveId(obj.getId());
            for (PipTaskEntity task : tasks) {
                pipTaskRepository.delete(task);
            }
            pipObjectiveRepository.delete(obj);
        }
        
        // Create new objectives and tasks from request
        if (request.getObjectives() != null) {
            int orderIndex = 0;
            for (PipCreateRequestDTO.PipObjectiveDTO objDto : request.getObjectives()) {
                PipObjectiveEntity objective = PipObjectiveEntity.builder()
                        .pip(pip)
                        .description(objDto.getDescription())
                        .targetCompletionDate(objDto.getTargetCompletionDate())
                        .status("NOT_STARTED")
                        .progressPercentage(BigDecimal.ZERO)
                        .orderIndex(orderIndex++)
                        .build();
                PipObjectiveEntity savedObjective = pipObjectiveRepository.save(objective);
                
                if (objDto.getTasks() != null) {
                    for (PipCreateRequestDTO.PipTaskDTO taskDto : objDto.getTasks()) {
                        PipTaskEntity task = PipTaskEntity.builder()
                                .objective(savedObjective)
                                .actionItem(taskDto.getActionItem())
                                .dueDate(taskDto.getDueDate())
                                .status("NOT_STARTED")
                                .progressPercentage(BigDecimal.ZERO)
                                .build();
                        pipTaskRepository.save(task);
                    }
                }
            }
        }
        
        // Save history
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(pip)
                .action("UPDATED")
                .details("PIP updated by " + currentUser.getStaffName())
                .performedBy(currentUser)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);
        
        // Audit log
        auditLogService.logWithDetails(
                currentUser,
                "PIP",
                "UPDATE",
                pipId,
                null,
                String.format("{\"title\":\"%s\",\"reason\":\"%s\"}", request.getTitle(), request.getReason()),
                "PIP updated"
        );
        
        return getPipById(pipId);
    }

    @Transactional
    public PIPResponseDTO terminatePip(Long pipId, TerminatePIPRequestDTO request, UserEntity currentUser) {
        PerformanceImprovementPlanEntity pip = pipRepository.findById(pipId)
                .orElseThrow(() -> new RuntimeException("PIP not found"));
        
        if (!"DRAFT".equals(pip.getStatus()) && !"ACTIVE".equals(pip.getStatus()) && !"EXTENDED".equals(pip.getStatus())) {
            throw new RuntimeException("PIP can only be terminated when DRAFT, ACTIVE, or EXTENDED");
        }
        
        String oldStatus = pip.getStatus();
        String oldValue = String.format("{\"status\":\"%s\"}", oldStatus);
        String newValue = String.format("{\"status\":\"TERMINATED\",\"reason\":\"%s\"}", request.getReason());
        
        pip.setStatus("TERMINATED");
        pip.setTerminatedAt(LocalDateTime.now());
        pip.setTerminationReason(request.getReason());
        pip.setUpdatedAt(LocalDateTime.now());
        
        PerformanceImprovementPlanEntity updated = pipRepository.save(pip);
        
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(updated)
                .action("TERMINATED")
                .details(String.format("PIP terminated. Reason: %s", request.getReason()))
                .performedBy(currentUser)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);
        
        auditLogService.logWithDetails(
                currentUser,
                "PIP",
                "TERMINATE",
                pipId,
                oldValue,
                newValue,
                "PIP terminated: " + request.getReason()
        );
        
        log.info("PIP {} terminated by {}", pipId, currentUser.getStaffName());
        
        return getPipById(pipId);
    }
    
    @Transactional
    public PIPResponseDTO updatePipStatus(Long pipId, PIPStatusUpdateRequestDTO request, UserEntity currentUser) {
        PerformanceImprovementPlanEntity pip = pipRepository.findById(pipId)
                .orElseThrow(() -> new RuntimeException("PIP not found"));
        
        String oldStatus = pip.getStatus();
        String oldValue = String.format("{\"status\":\"%s\"}", oldStatus);
        String newValue = String.format("{\"status\":\"%s\",\"reason\":\"%s\"}", request.getStatus(), request.getReason());
        
        if ("ACTIVE".equals(request.getStatus()) && "TERMINATED".equals(oldStatus)) {
            // Re-activation - clear termination data
            pip.setTerminatedAt(null);
            pip.setTerminationReason(null);
        }
        
        pip.setStatus(request.getStatus());
        pip.setUpdatedAt(LocalDateTime.now());
        
        if ("COMPLETED".equals(request.getStatus())) {
            if (request.getOutcome() != null) {
                pip.setOutcome(request.getOutcome());
                pip.setFinalOutcome(request.getOutcome());
            }
            if (request.getOutcome() == null) {
                LocalDate effectiveEndDate = pip.getExtendedEndDate() != null ? 
                        pip.getExtendedEndDate() : pip.getEndDate();
                boolean completedOnTime = effectiveEndDate.isAfter(LocalDate.now()) || 
                                          effectiveEndDate.isEqual(LocalDate.now());
                pip.setOutcome(completedOnTime ? "SUCCESS" : "FAILED");
                pip.setFinalOutcome(pip.getOutcome());
            }
            pip.setApprovedAt(LocalDateTime.now());
        } else if ("CANCELLED".equals(request.getStatus())) {
            pip.setFinalOutcome("CANCELLED");
        } else if ("EXTENDED".equals(request.getStatus()) && request.getNewEndDate() != null) {
            pip.setExtendedEndDate(request.getNewEndDate());
            pip.setExtensionReason(request.getReason());
            pip.setExtensionCount(pip.getExtensionCount() + 1);
            newValue = String.format("{\"status\":\"EXTENDED\",\"newEndDate\":\"%s\",\"reason\":\"%s\"}", 
                    request.getNewEndDate(), request.getReason());
        }
        
        PerformanceImprovementPlanEntity updated = pipRepository.save(pip);
        
        String action = "STATUS_UPDATED";
        if ("COMPLETED".equals(request.getStatus())) {
            action = "COMPLETED";
        } else if ("CANCELLED".equals(request.getStatus())) {
            action = "CANCELLED";
        } else if ("EXTENDED".equals(request.getStatus())) {
            action = "EXTENDED";
        } else if ("TERMINATED".equals(request.getStatus())) {
            action = "TERMINATED";
        }
        
        String historyDetails = String.format("Status changed from %s to %s", oldStatus, request.getStatus());
        if (request.getReason() != null && !request.getReason().isEmpty()) {
            historyDetails += ". Reason: " + request.getReason();
        }
        if (request.getOutcome() != null) {
            historyDetails += ". Outcome: " + request.getOutcome();
        }
        
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(updated)
                .action(action)
                .details(historyDetails)
                .performedBy(currentUser)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);
        
        auditLogService.logWithDetails(
                currentUser,
                "PIP",
                action,
                pipId,
                oldValue,
                newValue,
                historyDetails
        );
        
        return getPipById(pipId);
    }
    
    @Transactional(readOnly = true)
    public List<PIPResponseDTO> getPipsNeedingAttention() {
        LocalDate today = LocalDate.now();
        LocalDate sevenDaysFromNow = today.plusDays(7);
        
        List<PerformanceImprovementPlanEntity> pipsNeedingAttention = new ArrayList<>();
        
        List<PerformanceImprovementPlanEntity> activePips = pipRepository.findAll().stream()
                .filter(pip -> "ACTIVE".equals(pip.getStatus()))
                .collect(Collectors.toList());
        
        for (PerformanceImprovementPlanEntity pip : activePips) {
            LocalDate effectiveEndDate = pip.getExtendedEndDate() != null ? 
                    pip.getExtendedEndDate() : pip.getEndDate();
            
            if (effectiveEndDate.isBefore(sevenDaysFromNow) || effectiveEndDate.isBefore(today)) {
                pipsNeedingAttention.add(pip);
            }
        }
        
        List<PerformanceImprovementPlanEntity> extendedPips = pipRepository.findAll().stream()
                .filter(pip -> "EXTENDED".equals(pip.getStatus()) && pip.getExtendedEndDate() != null)
                .collect(Collectors.toList());
        
        for (PerformanceImprovementPlanEntity pip : extendedPips) {
            if (pip.getExtendedEndDate().isBefore(sevenDaysFromNow)) {
                pipsNeedingAttention.add(pip);
            }
        }
        
        return pipsNeedingAttention.stream()
                .map(this::convertToSimpleResponse)
                .collect(Collectors.toList());
    }
    
    // ==================== AUTO STATUS UPDATE METHODS ====================
    
    @Transactional
    public void autoUpdateTaskAndObjectiveStatuses(Long pipId, boolean shouldLogAudit) {
        PerformanceImprovementPlanEntity pip = pipRepository.findById(pipId)
                .orElseThrow(() -> new RuntimeException("PIP not found"));
        
        if (!"ACTIVE".equals(pip.getStatus()) && !"EXTENDED".equals(pip.getStatus())) {
            return;
        }
        
        LocalDate today = LocalDate.now();
        List<PipObjectiveEntity> objectives = pipObjectiveRepository.findByPipIdOrderByOrderIndexAsc(pipId);
        boolean anyUpdate = false;
        
        for (PipObjectiveEntity objective : objectives) {
            List<PipTaskEntity> tasks = pipTaskRepository.findByObjectiveId(objective.getId());
            boolean objectiveUpdated = false;
            
            // UPDATE TASKS BASED ON DUE DATES
            for (PipTaskEntity task : tasks) {
                String oldStatus = task.getStatus();
                String newStatus = null;
                BigDecimal oldProgress = task.getProgressPercentage();
                BigDecimal newProgress = oldProgress;
                
                // Rule 1: Auto-start task when due date arrives
                if ("NOT_STARTED".equals(task.getStatus()) && task.getDueDate() != null && !task.getDueDate().isAfter(today)) {
                    newStatus = "IN_PROGRESS";
                    newProgress = BigDecimal.ZERO;
                    task.setStatus(newStatus);
                    task.setProgressPercentage(newProgress);
                    objectiveUpdated = true;
                    anyUpdate = true;
                    if (shouldLogAudit) {
                        auditLogService.logWithDetails(null, "PIP_TASK", "AUTO_START", task.getId(),
                                String.format("{\"status\":\"%s\",\"progress\":%s}", oldStatus, oldProgress),
                                String.format("{\"status\":\"%s\",\"progress\":%s,\"reason\":\"Due date %s arrived\"}", newStatus, newProgress, task.getDueDate()),
                                "Task auto-started: " + task.getActionItem());
                    }
                }
                
                // Rule 2: Auto-mark as DELAYED when due date passed
                else if (("IN_PROGRESS".equals(task.getStatus()) || "NOT_STARTED".equals(task.getStatus())) 
                        && task.getDueDate() != null && !task.getDueDate().isAfter(today) 
                        && !"COMPLETED".equals(task.getStatus())) {
                    newStatus = "DELAYED";
                    task.setStatus(newStatus);
                    objectiveUpdated = true;
                    anyUpdate = true;
                    if (shouldLogAudit) {
                        auditLogService.logWithDetails(null, "PIP_TASK", "AUTO_DELAY", task.getId(),
                                String.format("{\"status\":\"%s\",\"progress\":%s}", oldStatus, oldProgress),
                                String.format("{\"status\":\"%s\",\"progress\":%s,\"reason\":\"Due date %s passed\"}", newStatus, newProgress, task.getDueDate()),
                                "Task auto-delayed: " + task.getActionItem());
                    }
                }
                
                // Rule 3: Auto-complete task when progress reaches 100%
                else if (task.getProgressPercentage() != null && task.getProgressPercentage().doubleValue() >= 100 
                        && !"COMPLETED".equals(task.getStatus())) {
                    newStatus = "COMPLETED";
                    task.setStatus(newStatus);
                    task.setCompletedAt(LocalDateTime.now());
                    objectiveUpdated = true;
                    anyUpdate = true;
                    if (shouldLogAudit) {
                        auditLogService.logWithDetails(null, "PIP_TASK", "AUTO_COMPLETE", task.getId(),
                                String.format("{\"status\":\"%s\",\"progress\":%s}", oldStatus, oldProgress),
                                String.format("{\"status\":\"%s\",\"progress\":100,\"reason\":\"Progress reached 100%%\"}", newStatus),
                                "Task auto-completed: " + task.getActionItem());
                    }
                }
            }
            
            if (objectiveUpdated) {
                updateObjectiveProgress(objective.getId());
            }
            
         // Add this log to see what's happening
            log.info("Objective ID: {}, Target Date: {}, Today: {}, Is Passed: {}", 
                objective.getId(), 
                objective.getTargetCompletionDate(), 
                today, 
                objective.getTargetCompletionDate() != null && objective.getTargetCompletionDate().isBefore(today));
            
            // ========== SIMPLIFIED OBJECTIVE STATUS UPDATE ==========
         // ========== SIMPLIFIED OBJECTIVE STATUS UPDATE ==========
            String oldObjStatus = objective.getStatus();
            String newObjStatus = null;

            // Skip if already COMPLETED
            if ("COMPLETED".equals(objective.getStatus())) {
                continue;
            }

            // Check target date
            boolean targetDateExists = objective.getTargetCompletionDate() != null;
            boolean targetDatePassedOrArrived = targetDateExists && !objective.getTargetCompletionDate().isAfter(today);
            boolean targetDateArrived = targetDateExists && !objective.getTargetCompletionDate().isAfter(today);

            // FORCE CHECK: If target date has passed, ALWAYS set to DELAYED (regardless of current status)
            if (targetDatePassedOrArrived && !"DELAYED".equals(objective.getStatus())) {
                newObjStatus = "DELAYED";
                objective.setStatus(newObjStatus);
                pipObjectiveRepository.save(objective);
                anyUpdate = true;
                log.info("✅ Objective {} set to DELAYED - Target date {} has arrived/passed", objective.getId(), objective.getTargetCompletionDate());
                    if (shouldLogAudit) {
                        auditLogService.logWithDetails(null, "PIP_OBJECTIVE", "AUTO_DELAY", objective.getId(),
                                String.format("{\"status\":\"%s\"}", oldObjStatus),
                                String.format("{\"status\":\"%s\",\"reason\":\"Target date %s passed\"}", newObjStatus, objective.getTargetCompletionDate()),
                                "Objective auto-delayed: " + objective.getDescription());
                    }
                }
            
            // If NOT_STARTED and target date arrived, set to IN_PROGRESS
            else if ("NOT_STARTED".equals(objective.getStatus()) && targetDatePassedOrArrived) {
                newObjStatus = "IN_PROGRESS";
                objective.setStatus(newObjStatus);
                pipObjectiveRepository.save(objective);
                anyUpdate = true;
                if (shouldLogAudit) {
                    auditLogService.logWithDetails(null, "PIP_OBJECTIVE", "AUTO_START", objective.getId(),
                            String.format("{\"status\":\"%s\"}", oldObjStatus),
                            String.format("{\"status\":\"%s\",\"reason\":\"Target date %s arrived\"}", newObjStatus, objective.getTargetCompletionDate()),
                            "Objective auto-started: " + objective.getDescription());
                }
            }
            // Check if all tasks are completed (only if not DELAYED)
            else if (!"DELAYED".equals(objective.getStatus()) && !"COMPLETED".equals(objective.getStatus())) {
                List<PipTaskEntity> objectiveTasks = pipTaskRepository.findByObjectiveId(objective.getId());
                if (objectiveTasks != null && !objectiveTasks.isEmpty()) {
                    boolean allTasksCompleted = objectiveTasks.stream().allMatch(task -> "COMPLETED".equals(task.getStatus()));
                    if (allTasksCompleted) {
                        newObjStatus = "COMPLETED";
                        objective.setStatus(newObjStatus);
                        objective.setProgressPercentage(BigDecimal.valueOf(100));
                        pipObjectiveRepository.save(objective);
                        anyUpdate = true;
                        if (shouldLogAudit) {
                            auditLogService.logWithDetails(null, "PIP_OBJECTIVE", "AUTO_COMPLETE", objective.getId(),
                                    String.format("{\"status\":\"%s\"}", oldObjStatus),
                                    String.format("{\"status\":\"%s\",\"reason\":\"All tasks completed\"}", newObjStatus),
                                    "Objective auto-completed: " + objective.getDescription());
                        }
                    }
                }
            }
        }
        
        if (anyUpdate) {
            updatePipOverallProgress(pipId);
            checkAndAutoCompletePipByProgress(pipId, shouldLogAudit);
        }
    }
    
    @Transactional
    public void checkAndAutoCompletePipByProgress(Long pipId, boolean shouldLogAudit) {
        PerformanceImprovementPlanEntity pip = pipRepository.findById(pipId).orElse(null);
        if (pip == null) return;
        
        if (!"ACTIVE".equals(pip.getStatus()) && !"EXTENDED".equals(pip.getStatus())) return;
        
        LocalDate effectiveEndDate = pip.getExtendedEndDate() != null ? pip.getExtendedEndDate() : pip.getEndDate();
        LocalDate today = LocalDate.now();
        
        if (effectiveEndDate == null || effectiveEndDate.isAfter(today)) return;
        
        List<PipObjectiveEntity> objectives = pipObjectiveRepository.findByPipIdOrderByOrderIndexAsc(pipId);
        Double overallProgress = calculateOverallProgressFromObjectives(objectives);
        
        String oldStatus = pip.getStatus();
        String oldOutcome = pip.getFinalOutcome();
        String newStatus = "COMPLETED";
        String newOutcome;
        String reason;
        
        if (overallProgress >= 80.0) {
            newOutcome = "SUCCESS";
            reason = String.format("PIP auto-completed as SUCCESS because overall progress was %.1f%% at end date %s", overallProgress, effectiveEndDate);
        } else {
            newOutcome = "FAILED";
            reason = String.format("PIP auto-completed as FAILED because overall progress was only %.1f%% at end date %s (needs 80%% for SUCCESS)", overallProgress, effectiveEndDate);
        }
        
        pip.setStatus(newStatus);
        pip.setFinalOutcome(newOutcome);
        pip.setOutcome(newOutcome);
        pip.setApprovedAt(LocalDateTime.now());
        pip.setUpdatedAt(LocalDateTime.now());
        pipRepository.save(pip);
        
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(pip)
                .action("AUTO_COMPLETED")
                .details(reason)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);
        
        if (shouldLogAudit) {
            auditLogService.logWithDetails(
                    null, "PIP", "AUTO_COMPLETE", pipId,
                    String.format("{\"status\":\"%s\",\"finalOutcome\":\"%s\"}", oldStatus, oldOutcome),
                    String.format("{\"status\":\"%s\",\"finalOutcome\":\"%s\",\"overallProgress\":%.1f}", newStatus, newOutcome, overallProgress),
                    reason
            );
        }
        
        log.info("PIP {} auto-completed as {} with {:.1f}% progress at end date {}", pipId, newOutcome, overallProgress, effectiveEndDate);
    }

    @Transactional
    public void autoCompletePipByProgress(Long pipId) {
        PerformanceImprovementPlanEntity pip = pipRepository.findById(pipId).orElse(null);
        if (pip == null) return;
        
        if (!"ACTIVE".equals(pip.getStatus()) && !"EXTENDED".equals(pip.getStatus())) return;
        
        LocalDate effectiveEndDate = pip.getExtendedEndDate() != null ? pip.getExtendedEndDate() : pip.getEndDate();
        LocalDate today = LocalDate.now();
        
        if (effectiveEndDate == null || effectiveEndDate.isAfter(today)) return;
        
        List<PipObjectiveEntity> objectives = pipObjectiveRepository.findByPipIdOrderByOrderIndexAsc(pipId);
        Double overallProgress = calculateOverallProgressFromObjectives(objectives);
        
        String oldStatus = pip.getStatus();
        String oldOutcome = pip.getFinalOutcome();
        String newStatus = "COMPLETED";
        String newOutcome;
        String reason;
        
        if (overallProgress >= 80.0) {
            newOutcome = "SUCCESS";
            reason = String.format("PIP auto-completed as SUCCESS because overall progress was %.1f%% at end date %s", overallProgress, effectiveEndDate);
        } else {
            newOutcome = "FAILED";
            reason = String.format("PIP auto-completed as FAILED because overall progress was only %.1f%% at end date %s (needs 80%% for SUCCESS)", overallProgress, effectiveEndDate);
        }
        
        pip.setStatus(newStatus);
        pip.setFinalOutcome(newOutcome);
        pip.setOutcome(newOutcome);
        pip.setApprovedAt(LocalDateTime.now());
        pip.setUpdatedAt(LocalDateTime.now());
        pipRepository.save(pip);
        
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(pip)
                .action("AUTO_COMPLETED")
                .details(reason)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);
        
        auditLogService.logWithDetails(
                null, "PIP", "AUTO_COMPLETE", pipId,
                String.format("{\"status\":\"%s\",\"finalOutcome\":\"%s\"}", oldStatus, oldOutcome),
                String.format("{\"status\":\"%s\",\"finalOutcome\":\"%s\",\"overallProgress\":%.1f}", newStatus, newOutcome, overallProgress),
                reason
        );
        
        log.info("PIP {} auto-completed as {} with {:.1f}% progress at end date {}", pipId, newOutcome, overallProgress, effectiveEndDate);
    }

    @Transactional
    public void checkAndAutoCompletePipIfEndDatePassed(Long pipId) {
        PerformanceImprovementPlanEntity pip = pipRepository.findById(pipId).orElse(null);
        if (pip == null) return;
        
        if (!"ACTIVE".equals(pip.getStatus()) && !"EXTENDED".equals(pip.getStatus())) return;
        
        LocalDate effectiveEndDate = pip.getExtendedEndDate() != null ? pip.getExtendedEndDate() : pip.getEndDate();
        LocalDate today = LocalDate.now();
        
        if (effectiveEndDate != null && !effectiveEndDate.isAfter(today)) {
            autoCompletePipByProgress(pipId);
        }
    }
    
 // ==================== OBJECTIVE EXTENSION METHODS ====================

    @Transactional
    public PIPObjectiveResponseDTO extendObjective(Long objectiveId, ExtendObjectiveRequestDTO request, UserEntity currentUser) {
        PipObjectiveEntity objective = pipObjectiveRepository.findById(objectiveId)
                .orElseThrow(() -> new RuntimeException("Objective not found"));
        
        PerformanceImprovementPlanEntity pip = objective.getPip();
        
        // Only allow extension for ACTIVE or EXTENDED PIPs
        if (!"ACTIVE".equals(pip.getStatus()) && !"EXTENDED".equals(pip.getStatus())) {
            throw new RuntimeException("Objective can only be extended when PIP is ACTIVE or EXTENDED");
        }
        
        if (request.getNewTargetCompletionDate().isBefore(LocalDate.now())) {
            throw new RuntimeException("New target completion date must be in the future");
        }
        
        // Store original date if this is first extension
        if (objective.getOriginalTargetCompletionDate() == null) {
            objective.setOriginalTargetCompletionDate(objective.getTargetCompletionDate());
        }
        
        // Update extension info
        String oldDate = objective.getEffectiveCompletionDate().toString();
        objective.setExtendedTargetCompletionDate(request.getNewTargetCompletionDate());
        objective.setExtensionCount((objective.getExtensionCount() == null ? 0 : objective.getExtensionCount()) + 1);
        objective.setExtensionReason(request.getReason());
        objective.setTargetCompletionDate(request.getNewTargetCompletionDate()); // Update current target date
        
        PipObjectiveEntity saved = pipObjectiveRepository.save(objective);
        
        // Save history
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(pip)
                .action("OBJECTIVE_EXTENDED")
                .details(String.format("Objective '%s' extended from %s to %s. Extension #%d. Reason: %s", 
                        objective.getDescription(), oldDate, request.getNewTargetCompletionDate(), 
                        objective.getExtensionCount(), request.getReason()))
                .performedBy(currentUser)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);
        
        auditLogService.logWithDetails(
                currentUser, "PIP_OBJECTIVE", "EXTEND", objectiveId,
                String.format("{\"targetDate\":\"%s\"}", oldDate),
                String.format("{\"targetDate\":\"%s\",\"reason\":\"%s\",\"extensionCount\":%d}", 
                        request.getNewTargetCompletionDate(), request.getReason(), objective.getExtensionCount()),
                "Objective extended"
        );
        
        return convertToObjectiveResponse(saved);
    }

    // ==================== TASK EXTENSION METHODS ====================

    @Transactional
    public PIPTaskResponseDTO extendTask(Long taskId, ExtendTaskRequestDTO request, UserEntity currentUser) {
        PipTaskEntity task = pipTaskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        
        PerformanceImprovementPlanEntity pip = task.getObjective().getPip();
        
        // Only allow extension for ACTIVE or EXTENDED PIPs
        if (!"ACTIVE".equals(pip.getStatus()) && !"EXTENDED".equals(pip.getStatus())) {
            throw new RuntimeException("Task can only be extended when PIP is ACTIVE or EXTENDED");
        }
        
        if (request.getNewDueDate().isBefore(LocalDate.now())) {
            throw new RuntimeException("New due date must be in the future");
        }
        
        // Store original due date if this is first extension
        if (task.getOriginalDueDate() == null) {
            task.setOriginalDueDate(task.getDueDate());
        }
        
        // Update extension info
        String oldDate = task.getEffectiveDueDate().toString();
        task.setExtendedDueDate(request.getNewDueDate());
        task.setExtensionCount((task.getExtensionCount() == null ? 0 : task.getExtensionCount()) + 1);
        task.setExtensionReason(request.getReason());
        task.setDueDate(request.getNewDueDate()); // Update current due date
        
        PipTaskEntity saved = pipTaskRepository.save(task);
        
        // Update objective progress
        updateObjectiveProgress(task.getObjective().getId());
        
        // Save history
        PipHistoryEntity history = PipHistoryEntity.builder()
                .pip(pip)
                .action("TASK_EXTENDED")
                .details(String.format("Task '%s' extended from %s to %s. Extension #%d. Reason: %s", 
                        task.getActionItem(), oldDate, request.getNewDueDate(), 
                        task.getExtensionCount(), request.getReason()))
                .performedBy(currentUser)
                .performedAt(LocalDateTime.now())
                .build();
        pipHistoryRepository.save(history);
        
        auditLogService.logWithDetails(
                currentUser, "PIP_TASK", "EXTEND", taskId,
                String.format("{\"dueDate\":\"%s\"}", oldDate),
                String.format("{\"dueDate\":\"%s\",\"reason\":\"%s\",\"extensionCount\":%d}", 
                        request.getNewDueDate(), request.getReason(), task.getExtensionCount()),
                "Task extended"
        );
        
        return convertToTaskResponse(saved);
    }

    // Helper method to convert Objective to Response DTO
    private PIPObjectiveResponseDTO convertToObjectiveResponse(PipObjectiveEntity objective) {
        List<PipTaskEntity> tasks = pipTaskRepository.findByObjectiveId(objective.getId());
        
        return PIPObjectiveResponseDTO.builder()
                .id(objective.getId())
                .description(objective.getDescription())
                .targetCompletionDate(objective.getTargetCompletionDate())
                .status(objective.getStatus())
                .progressPercentage(objective.getProgressPercentage() != null ? 
                        objective.getProgressPercentage().doubleValue() : 0.0)
                .orderIndex(objective.getOrderIndex())
                .tasks(tasks.stream().map(this::convertToTaskResponse).collect(Collectors.toList()))
                .build();
    }

    // Helper method to convert Task to Response DTO
    private PIPTaskResponseDTO convertToTaskResponse(PipTaskEntity task) {
        return PIPTaskResponseDTO.builder()
                .id(task.getId())
                .actionItem(task.getActionItem())
                .dueDate(task.getDueDate())
                .status(task.getStatus())
                .managerNotes(task.getManagerNotes())
                .completedAt(task.getCompletedAt())
                .progressPercentage(task.getProgressPercentage())
                .build();
    }
    
    
    //team
    @Transactional(readOnly = true)
    public PaginatedResponse<PIPResponseDTO> getPipsByTeamMembers(Long managerId, PaginationParams params) {
        Pageable pageable = PageRequest.of(params.getPage() - 1, params.getPageSize(), 
                Sort.by(Sort.Direction.DESC, "createdAt"));
        
        Page<PerformanceImprovementPlanEntity> pipPage;
        
        if (params.getSearch() != null && !params.getSearch().isEmpty()) {
            pipPage = pipRepository.findByTeamMembersForManagerWithSearch(managerId, params.getSearch(), pageable);
        } else {
            pipPage = pipRepository.findByTeamMembersForManager(managerId, pageable);
        }
        
        List<PIPResponseDTO> items = pipPage.getContent().stream()
                .map(pip -> {
                    List<PipObjectiveEntity> objectives = pipObjectiveRepository.findByPipIdOrderByOrderIndexAsc(pip.getId());
                    Double overallProgress = calculateOverallProgressFromObjectives(objectives);
                    
                    return PIPResponseDTO.builder()
                            .id(pip.getId())
                            .title(pip.getTitle())
                            .reason(pip.getReason())
                            .startDate(pip.getStartDate())
                            .endDate(pip.getEndDate())
                            .extendedEndDate(pip.getExtendedEndDate())
                            .extensionCount(pip.getExtensionCount())
                            .extensionReason(pip.getExtensionReason())
                            .status(pip.getStatus())
                            .finalOutcome(pip.getFinalOutcome())
                            .createdAt(pip.getCreatedAt())
                            .updatedAt(pip.getUpdatedAt())
                            .employeeId(pip.getEmployee().getId())
                            .employeeName(pip.getEmployee().getStaffName())
                            .employeeStaffNo(pip.getEmployee().getStaffNo())
                            .managerId(pip.getManager().getId())
                            .managerName(pip.getManager().getStaffName())
                            .overallProgress(overallProgress)
                            .build();
                })
                .collect(Collectors.toList());
        
        return PaginatedResponse.<PIPResponseDTO>builder()
                .items(items)
                .pagination(PaginatedResponse.PaginationMetadata.builder()
                        .currentPage(params.getPage())
                        .pageSize(params.getPageSize())
                        .totalItems(pipPage.getTotalElements())
                        .totalPages(pipPage.getTotalPages())
                        .hasNext(pipPage.hasNext())
                        .hasPrevious(pipPage.hasPrevious())
                        .build())
                .build();
    }
    
 // ==================== DEPARTMENT PIP METHODS ====================

    @Transactional(readOnly = true)
    public PaginatedResponse<PIPResponseDTO> getPipsByDepartment(Long departmentId, PaginationParams params) {
        Pageable pageable = PageRequest.of(params.getPage() - 1, params.getPageSize(), 
                Sort.by(Sort.Direction.DESC, "createdAt"));
        
        // Get all users in the department
        List<UserEntity> departmentUsers = userRepository.findByDepartmentId(departmentId);
        List<Long> employeeIds = departmentUsers.stream()
                .map(UserEntity::getId)
                .collect(Collectors.toList());
        
        if (employeeIds.isEmpty()) {
            return createEmptyPaginatedResponse(params);
        }
        
        // Query PIPs where employee is in the department
        Page<PerformanceImprovementPlanEntity> pipPage;
        if (params.getSearch() != null && !params.getSearch().isEmpty()) {
            pipPage = pipRepository.findByEmployeeIdInAndTitleContainingIgnoreCase(
                    employeeIds, params.getSearch(), pageable);
        } else {
            pipPage = pipRepository.findByEmployeeIdIn(employeeIds, pageable);
        }
        
        List<PIPResponseDTO> items = pipPage.getContent().stream()
                .map(pip -> {
                    List<PipObjectiveEntity> objectives = pipObjectiveRepository.findByPipIdOrderByOrderIndexAsc(pip.getId());
                    Double overallProgress = calculateOverallProgressFromObjectives(objectives);
                    
                    return PIPResponseDTO.builder()
                            .id(pip.getId())
                            .title(pip.getTitle())
                            .reason(pip.getReason())
                            .startDate(pip.getStartDate())
                            .endDate(pip.getEndDate())
                            .extendedEndDate(pip.getExtendedEndDate())
                            .extensionCount(pip.getExtensionCount())
                            .extensionReason(pip.getExtensionReason())
                            .status(pip.getStatus())
                            .finalOutcome(pip.getFinalOutcome())
                            .createdAt(pip.getCreatedAt())
                            .updatedAt(pip.getUpdatedAt())
                            .employeeId(pip.getEmployee().getId())
                            .employeeName(pip.getEmployee().getStaffName())
                            .employeeStaffNo(pip.getEmployee().getStaffNo())
                            .managerId(pip.getManager().getId())
                            .managerName(pip.getManager().getStaffName())
                            .overallProgress(overallProgress)
                            .build();
                })
                .collect(Collectors.toList());
        
        return PaginatedResponse.<PIPResponseDTO>builder()
                .items(items)
                .pagination(PaginatedResponse.PaginationMetadata.builder()
                        .currentPage(params.getPage())
                        .pageSize(params.getPageSize())
                        .totalItems(pipPage.getTotalElements())
                        .totalPages(pipPage.getTotalPages())
                        .hasNext(pipPage.hasNext())
                        .hasPrevious(pipPage.hasPrevious())
                        .build())
                .build();
    }

    @Transactional(readOnly = true)
    public PaginatedResponse<PIPResponseDTO> createEmptyPaginatedResponse(PaginationParams params) {
        return PaginatedResponse.<PIPResponseDTO>builder()
                .items(new ArrayList<>())
                .pagination(PaginatedResponse.PaginationMetadata.builder()
                        .currentPage(params.getPage())
                        .pageSize(params.getPageSize())
                        .totalItems(0L)
                        .totalPages(0)
                        .hasNext(false)
                        .hasPrevious(false)
                        .build())
                .build();
    }

    // ==================== DEPARTMENT EMPLOYEE METHODS ====================

    @Transactional(readOnly = true)
    public List<EmployeePerformanceSummaryDTO> getEmployeesWithPerformanceByDepartment(Long departmentId) {
        if (departmentId == null) {
            return new ArrayList<>();
        }
        List<UserEntity> departmentEmployees = userRepository.findByDepartmentIdAndIsActiveTrue(departmentId);
        
        List<EmployeePerformanceSummaryDTO> result = new ArrayList<>();
        for (UserEntity emp : departmentEmployees) {
            if (emp.getRole() != null && 
                ("USER".equals(emp.getRole().getName()) || "EMPLOYEE".equals(emp.getRole().getName()))) {
                EmployeePerformanceSummaryDTO dto = getEmployeePerformanceDetails(emp.getId());
                result.add(dto);
            }
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<EmployeePerformanceSummaryDTO> getEmployeesWithPerformanceByManager(Long managerId) {
        List<ReportingLineEntity> activeReports = reportingLineRepository.findActiveByManagerId(managerId);
        
        List<UserEntity> teamMembers = activeReports.stream()
                .map(ReportingLineEntity::getSubordinate)
                .filter(emp -> emp.getIsActive())
                .collect(Collectors.toList());
        
        List<EmployeePerformanceSummaryDTO> result = new ArrayList<>();
        for (UserEntity emp : teamMembers) {
            if (emp.getRole() != null && 
                ("USER".equals(emp.getRole().getName()) || "EMPLOYEE".equals(emp.getRole().getName()))) {
                EmployeePerformanceSummaryDTO dto = getEmployeePerformanceDetails(emp.getId());
                result.add(dto);
            }
        }
        return result;
    }
    
    
    
}