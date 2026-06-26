//
//package com.spring.service;
//
//import java.time.LocalDate;
//import java.time.LocalDateTime;
//import java.util.ArrayList;
//import java.util.HashMap;
//import java.util.HashSet;
//import java.util.List;
//import java.util.Map;
//import java.util.Optional;
//import java.util.Set;
//import java.util.stream.Collectors;
//
//import org.springframework.data.domain.Page;
//import org.springframework.data.domain.Pageable;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import com.spring.dto.CreateTeamAssignmentRequest;
//import com.spring.dto.EmployeeManagerConflictDTO;
//import com.spring.dto.EmployeeTeamSearchDTO;
//import com.spring.dto.TeamAssignmentResponse;
//import com.spring.dto.TeamManagerStatsDTO;
//import com.spring.dto.TeamSummaryDTO;
//import com.spring.dto.UpdateTeamAssignmentRequest;
//import com.spring.dto.UserListDTO;
//import com.spring.model.ReportingLineEntity;
//import com.spring.model.TeamAssignmentEntity;
//import com.spring.model.TeamAssignmentStatus;
//import com.spring.model.UserEntity;
//import com.spring.repository.ReportingLineRepository;
//import com.spring.repository.TeamAssignmentRepository;
//import com.spring.repository.UserRepository;
//
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class TeamAssignmentService {
//
//    private final TeamAssignmentRepository teamAssignmentRepository;
//    private final UserRepository userRepository;
//    private final ReportingLineRepository reportingLineRepository;
//    private final AuditLogService auditLogService;
//
//    // ✅ Check employees for primary manager conflicts - returns list, no exception
//    public List<EmployeeManagerConflictDTO> checkEmployeesWithPrimaryManagers(List<Long> employeeIds) {
//        List<EmployeeManagerConflictDTO> conflicts = new ArrayList<>();
//        
//        if (employeeIds == null || employeeIds.isEmpty()) {
//            return conflicts;
//        }
//        
//        for (Long employeeId : employeeIds) {
//            Optional<ReportingLineEntity> existingPrimary = reportingLineRepository
//                    .findPrimaryActiveBySubordinateId(employeeId);
//            
//            if (existingPrimary.isPresent()) {
//                ReportingLineEntity line = existingPrimary.get();
//                UserEntity employee = line.getSubordinate();
//                UserEntity manager = line.getManager();
//                TeamAssignmentEntity team = line.getTeamAssignment();
//                
//                EmployeeManagerConflictDTO dto = new EmployeeManagerConflictDTO();
//                dto.setEmployeeId(employee.getId());
//                dto.setEmployeeName(employee.getStaffName());
//                dto.setEmployeeStaffNo(employee.getStaffNo());
//                dto.setCurrentManagerId(manager.getId());
//                dto.setCurrentManagerName(manager.getStaffName());
//                dto.setCurrentManagerStaffNo(manager.getStaffNo());
//                dto.setCurrentTeamId(team != null ? team.getId() : null);
//                dto.setCurrentTeamName(team != null ? team.getTeamName() : null);
//                
//                conflicts.add(dto);
//            }
//        }
//        
//        return conflicts;
//    }
//    @Transactional
//    public TeamAssignmentResponse createTeamAssignment(CreateTeamAssignmentRequest request, Long currentUserId) {
//        
//        log.info("Creating team assignment: {}", request.getTeamName());
//        
//        // Validate manager
//        UserEntity manager = userRepository.findById(request.getManagerId())
//                .orElseThrow(() -> new RuntimeException("Manager not found: " + request.getManagerId()));
//        
//        // Validate current user
//        UserEntity assignedBy = userRepository.findById(currentUserId)
//                .orElseThrow(() -> new RuntimeException("User not found: " + currentUserId));
//        
//        // Get department name
//        String departmentName = request.getDepartmentName();
//        if (departmentName == null && manager.getDepartment() != null) {
//            departmentName = manager.getDepartment().getName();
//        }
//        if (departmentName == null) {
//            departmentName = "Unknown Department";
//        }
//        
//        // Create team assignment
//        TeamAssignmentEntity assignment = TeamAssignmentEntity.builder()
//                .teamName(request.getTeamName())
//                .description(request.getDescription())
//                .departmentName(departmentName)
//                .manager(manager)
//                .assignedBy(assignedBy)
//                .assignedAt(LocalDateTime.now())
//                .effectiveFrom(request.getEffectiveFrom() != null ? request.getEffectiveFrom().atStartOfDay() : LocalDateTime.now())
//                .effectiveTo(request.getEffectiveTo() != null ? request.getEffectiveTo().atStartOfDay() : null)
//                .status(TeamAssignmentStatus.ACTIVE)
//                .isActive(true)
//                .isDeleted(false)
//                .build();
//        
//        TeamAssignmentEntity savedAssignment = teamAssignmentRepository.save(assignment);
//        
//        boolean isPrimaryManager = request.getIsPrimaryManager() != null && request.getIsPrimaryManager();
//        
//        // Get the lists from request
//        List<Long> replaceMemberIds = request.getReplaceMemberIds() != null ? request.getReplaceMemberIds() : new ArrayList<>();
//        List<Long> assignMemberIds = request.getMemberIdsToAssign() != null ? request.getMemberIdsToAssign() : new ArrayList<>();
//        List<Long> skipMemberIds = request.getMemberIdsToSkip() != null ? request.getMemberIdsToSkip() : new ArrayList<>();
//        
//        // If no per-member lists provided, use traditional approach
//        if (replaceMemberIds.isEmpty() && assignMemberIds.isEmpty() && skipMemberIds.isEmpty()) {
//            boolean forceReplacePrimary = request.getForceReplacePrimary() != null && request.getForceReplacePrimary();
//            
//            // ✅ FIRST: End existing primary relationships for ALL members if force replace
//            if (isPrimaryManager && forceReplacePrimary) {
//                for (Long memberId : request.getMemberIds()) {
//                    List<ReportingLineEntity> existingPrimaries = reportingLineRepository
//                            .findAllPrimaryActiveBySubordinateIdSimple(memberId);
//                    
//                    for (ReportingLineEntity oldPrimary : existingPrimaries) {
//                        oldPrimary.setIsPrimary(false);
//                        oldPrimary.setEffectiveTo(LocalDate.now());
//                        reportingLineRepository.save(oldPrimary);
//                        log.info("Unset old primary manager for member {}: {}", 
//                            memberId, oldPrimary.getManager().getStaffName());
//                    }
//                }
//            }
//            
//            // ✅ SECOND: Create new reporting lines
//            for (Long memberId : request.getMemberIds()) {
//                UserEntity member = userRepository.findById(memberId)
//                        .orElseThrow(() -> new RuntimeException("Member not found: " + memberId));
//                
//                boolean shouldBePrimary = isPrimaryManager && (forceReplacePrimary || !hasExistingPrimary(memberId));
//                
//                ReportingLineEntity reportingLine = ReportingLineEntity.builder()
//                        .subordinate(member)
//                        .manager(manager)
//                        .teamAssignment(savedAssignment)
//                        .effectiveFrom(savedAssignment.getEffectiveFrom().toLocalDate())
//                        .effectiveTo(savedAssignment.getEffectiveTo() != null ? savedAssignment.getEffectiveTo().toLocalDate() : null)
//                        .isPrimary(shouldBePrimary)
//                        .build();
//                
//                reportingLineRepository.save(reportingLine);
//                log.info("Created reporting line for member {} with manager {} (isPrimary: {})", 
//                    member.getStaffName(), manager.getStaffName(), shouldBePrimary);
//            }
//        } else {
//            // ✅ Per-member approach
//            
//            // 1. Handle REPLACE members - END existing primary, set new as primary
//            for (Long memberId : replaceMemberIds) {
//                // End existing primary relationships
//                List<ReportingLineEntity> existingPrimaries = reportingLineRepository
//                        .findAllPrimaryActiveBySubordinateIdSimple(memberId);
//                
//                for (ReportingLineEntity oldPrimary : existingPrimaries) {
//                    oldPrimary.setIsPrimary(false);
//                    oldPrimary.setEffectiveTo(LocalDate.now());
//                    reportingLineRepository.save(oldPrimary);
//                    log.info("Ended old primary for member {} from manager {}", 
//                        memberId, oldPrimary.getManager().getStaffName());
//                }
//                
//                // Create new reporting line with isPrimary = true
//                UserEntity member = userRepository.findById(memberId)
//                        .orElseThrow(() -> new RuntimeException("Member not found: " + memberId));
//                
//                ReportingLineEntity reportingLine = ReportingLineEntity.builder()
//                        .subordinate(member)
//                        .manager(manager)
//                        .teamAssignment(savedAssignment)
//                        .effectiveFrom(savedAssignment.getEffectiveFrom().toLocalDate())
//                        .effectiveTo(savedAssignment.getEffectiveTo() != null ? savedAssignment.getEffectiveTo().toLocalDate() : null)
//                        .isPrimary(true)
//                        .build();
//                
//                reportingLineRepository.save(reportingLine);
//                log.info("Assigned new primary manager {} to member {}", manager.getStaffName(), memberId);
//            }
//            
//            // 2. Handle ASSIGN members - no existing primary, set as primary
//            for (Long memberId : assignMemberIds) {
//                // Just in case, end any existing
//                List<ReportingLineEntity> existingPrimaries = reportingLineRepository
//                        .findAllPrimaryActiveBySubordinateIdSimple(memberId);
//                
//                for (ReportingLineEntity oldPrimary : existingPrimaries) {
//                    oldPrimary.setIsPrimary(false);
//                    oldPrimary.setEffectiveTo(LocalDate.now());
//                    reportingLineRepository.save(oldPrimary);
//                }
//                
//                UserEntity member = userRepository.findById(memberId)
//                        .orElseThrow(() -> new RuntimeException("Member not found: " + memberId));
//                
//                ReportingLineEntity reportingLine = ReportingLineEntity.builder()
//                        .subordinate(member)
//                        .manager(manager)
//                        .teamAssignment(savedAssignment)
//                        .effectiveFrom(savedAssignment.getEffectiveFrom().toLocalDate())
//                        .effectiveTo(savedAssignment.getEffectiveTo() != null ? savedAssignment.getEffectiveTo().toLocalDate() : null)
//                        .isPrimary(true)
//                        .build();
//                
//                reportingLineRepository.save(reportingLine);
//                log.info("Assigned primary manager {} to member {} (no existing)", manager.getStaffName(), memberId);
//            }
//            
//            // 3. Handle SKIP members - keep existing primary, add as non-primary
//            for (Long memberId : skipMemberIds) {
//                UserEntity member = userRepository.findById(memberId)
//                        .orElseThrow(() -> new RuntimeException("Member not found: " + memberId));
//                
//                ReportingLineEntity reportingLine = ReportingLineEntity.builder()
//                        .subordinate(member)
//                        .manager(manager)
//                        .teamAssignment(savedAssignment)
//                        .effectiveFrom(savedAssignment.getEffectiveFrom().toLocalDate())
//                        .effectiveTo(savedAssignment.getEffectiveTo() != null ? savedAssignment.getEffectiveTo().toLocalDate() : null)
//                        .isPrimary(false)
//                        .build();
//                
//                reportingLineRepository.save(reportingLine);
//                log.info("Added member {} to team as non-primary", memberId);
//            }
//        }
//        
//        auditLogService.logWithDetails(
//            assignedBy,
//            "TEAM_ASSIGNMENT",
//            "CREATE",
//            savedAssignment.getId(),
//            null,
//            String.format("Created team '%s' with %d members", savedAssignment.getTeamName(), request.getMemberIds().size()),
//            "Team created"
//        );
//        
//        return convertToResponse(savedAssignment);
//    }
//
//    
//    @Transactional
//    public TeamAssignmentResponse updateTeamAssignment(Long id, UpdateTeamAssignmentRequest request, Long currentUserId) {
//        
//        TeamAssignmentEntity assignment = teamAssignmentRepository.findByIdAndIsDeletedFalse(id)
//                .orElseThrow(() -> new RuntimeException("Team assignment not found: " + id));
//        
//        UserEntity updatedBy = userRepository.findById(currentUserId)
//                .orElseThrow(() -> new RuntimeException("User not found: " + currentUserId));
//        
//        // Store old manager
//        UserEntity oldManager = assignment.getManager();
//        Long oldManagerId = oldManager != null ? oldManager.getId() : null;
//        Long newManagerId = request.getManagerId();
//        boolean managerChanged = newManagerId != null && !newManagerId.equals(oldManagerId);
//        
//        // Update basic fields
//        if (request.getTeamName() != null) assignment.setTeamName(request.getTeamName());
//        if (request.getDescription() != null) assignment.setDescription(request.getDescription());
//        if (request.getDepartmentName() != null) assignment.setDepartmentName(request.getDepartmentName());
//        if (request.getEffectiveTo() != null) assignment.setEffectiveTo(request.getEffectiveTo().atStartOfDay());
//        if (request.getEffectiveFrom() != null) assignment.setEffectiveFrom(request.getEffectiveFrom().atStartOfDay());
//        
//        // Handle manager change
//        UserEntity newManager = null;
//        if (managerChanged) {
//            newManager = userRepository.findById(newManagerId)
//                    .orElseThrow(() -> new RuntimeException("Manager not found: " + newManagerId));
//            assignment.setManager(newManager);
//        }
//        
//        assignment.setUpdatedAt(LocalDateTime.now());
//        TeamAssignmentEntity updatedAssignment = teamAssignmentRepository.save(assignment);
//        
//        boolean isPrimaryManager = request.getIsPrimaryManager() != null && request.getIsPrimaryManager();
//        
//        // Get per-member lists
//        List<Long> replaceMemberIds = request.getReplaceMemberIds() != null ? request.getReplaceMemberIds() : new ArrayList<>();
//        List<Long> assignMemberIds = request.getMemberIdsToAssign() != null ? request.getMemberIdsToAssign() : new ArrayList<>();
//        List<Long> skipMemberIds = request.getMemberIdsToSkip() != null ? request.getMemberIdsToSkip() : new ArrayList<>();
//        List<Long> allMemberIds = request.getMemberIds() != null ? request.getMemberIds() : new ArrayList<>();
//        
//        // Get current members of this team
//        List<ReportingLineEntity> currentLines = reportingLineRepository
//                .findByTeamAssignmentId(updatedAssignment.getId());
//        Set<Long> currentMemberIds = currentLines.stream()
//                .map(rl -> rl.getSubordinate().getId())
//                .collect(Collectors.toSet());
//        Set<Long> newMemberIds = new HashSet<>(allMemberIds);
//        
//        // ✅ STEP 1: Handle members REMOVED from team
//        for (ReportingLineEntity rl : currentLines) {
//            if (!newMemberIds.contains(rl.getSubordinate().getId())) {
//                rl.setEffectiveTo(LocalDate.now());
//                reportingLineRepository.save(rl);
//                log.info("Removed member {} from team", rl.getSubordinate().getStaffName());
//            }
//        }
//        
//        // ✅ STEP 2: For REPLACE members - END their old primary manager relationships (from OTHER teams)
//        for (Long memberId : replaceMemberIds) {
//            // Find ALL primary reporting lines for this member from OTHER teams (not current team)
//            List<ReportingLineEntity> otherPrimaries = reportingLineRepository
//                    .findAllPrimaryActiveBySubordinateIdSimple(memberId);
//            
//            for (ReportingLineEntity otherPrimary : otherPrimaries) {
//                // If this primary is NOT from the current team, end it
//                if (!otherPrimary.getTeamAssignment().getId().equals(updatedAssignment.getId())) {
//                    otherPrimary.setIsPrimary(false);
//                    otherPrimary.setEffectiveTo(LocalDate.now());
//                    reportingLineRepository.save(otherPrimary);
//                    log.info("Ended primary manager for member {} from team {}: old manager {}", 
//                        memberId, otherPrimary.getTeamAssignment().getTeamName(), otherPrimary.getManager().getStaffName());
//                }
//            }
//        }
//        
//        // ✅ STEP 3: Update existing members and their primary status
//        for (ReportingLineEntity rl : currentLines) {
//            if (newMemberIds.contains(rl.getSubordinate().getId())) {
//                Long memberId = rl.getSubordinate().getId();
//                boolean shouldBePrimary = false;
//                
//                // Determine if this member should be primary in THIS team
//                if (replaceMemberIds.contains(memberId)) {
//                    shouldBePrimary = true;  // This member's primary manager should be replaced
//                } else if (assignMemberIds.contains(memberId)) {
//                    shouldBePrimary = true;   // This member gets assigned as primary
//                } else if (skipMemberIds.contains(memberId)) {
//                    shouldBePrimary = false;  // This member keeps their existing primary
//                } else if (replaceMemberIds.isEmpty() && assignMemberIds.isEmpty() && skipMemberIds.isEmpty()) {
//                    shouldBePrimary = isPrimaryManager;
//                }
//                
//                // Update manager if changed
//                if (managerChanged) {
//                    rl.setManager(newManager);
//                }
//                
//                // Update isPrimary status
//                if (rl.getIsPrimary() != shouldBePrimary) {
//                    // If we're setting this as primary, first ensure no other primary exists for this member
//                    if (shouldBePrimary) {
//                        // End any other primary from other teams
//                        List<ReportingLineEntity> otherPrimaries = reportingLineRepository
//                                .findAllPrimaryActiveBySubordinateIdSimple(memberId);
//                        for (ReportingLineEntity other : otherPrimaries) {
//                            if (!other.getId().equals(rl.getId())) {
//                                other.setIsPrimary(false);
//                                other.setEffectiveTo(LocalDate.now());
//                                reportingLineRepository.save(other);
//                                log.info("Ended other primary for member {} from team {}", 
//                                    memberId, other.getTeamAssignment().getTeamName());
//                            }
//                        }
//                    }
//                    
//                    rl.setIsPrimary(shouldBePrimary);
//                    reportingLineRepository.save(rl);
//                    log.info("Updated isPrimary for member {} to: {}", memberId, shouldBePrimary);
//                } else if (managerChanged) {
//                    reportingLineRepository.save(rl);
//                    log.info("Updated manager for member {} to: {}", memberId, newManager.getStaffName());
//                }
//            }
//        }
//        
//        // ✅ STEP 4: Add NEW members
//        for (Long memberId : newMemberIds) {
//            if (!currentMemberIds.contains(memberId)) {
//                UserEntity member = userRepository.findById(memberId)
//                        .orElseThrow(() -> new RuntimeException("Member not found: " + memberId));
//                
//                boolean shouldBePrimary = false;
//                UserEntity currentManager = managerChanged ? newManager : updatedAssignment.getManager();
//                
//                if (replaceMemberIds.contains(memberId)) {
//                    // End any existing primary from other teams first
//                    List<ReportingLineEntity> existingPrimaries = reportingLineRepository
//                            .findAllPrimaryActiveBySubordinateIdSimple(memberId);
//                    for (ReportingLineEntity oldPrimary : existingPrimaries) {
//                        oldPrimary.setIsPrimary(false);
//                        oldPrimary.setEffectiveTo(LocalDate.now());
//                        reportingLineRepository.save(oldPrimary);
//                        log.info("Ended existing primary for new member {} from team {}", 
//                            memberId, oldPrimary.getTeamAssignment().getTeamName());
//                    }
//                    shouldBePrimary = true;
//                } else if (assignMemberIds.contains(memberId)) {
//                    shouldBePrimary = true;
//                } else if (skipMemberIds.contains(memberId)) {
//                    shouldBePrimary = false;
//                } else if (replaceMemberIds.isEmpty() && assignMemberIds.isEmpty() && skipMemberIds.isEmpty()) {
//                    shouldBePrimary = isPrimaryManager;
//                }
//                
//                ReportingLineEntity reportingLine = ReportingLineEntity.builder()
//                        .subordinate(member)
//                        .manager(currentManager)
//                        .teamAssignment(updatedAssignment)
//                        .effectiveFrom(updatedAssignment.getEffectiveFrom() != null ? 
//                                     updatedAssignment.getEffectiveFrom().toLocalDate() : LocalDate.now())
//                        .effectiveTo(updatedAssignment.getEffectiveTo() != null ? 
//                                    updatedAssignment.getEffectiveTo().toLocalDate() : null)
//                        .isPrimary(shouldBePrimary)
//                        .build();
//                
//                reportingLineRepository.save(reportingLine);
//                log.info("Added new member {} to team (isPrimary: {})", member.getStaffName(), shouldBePrimary);
//            }
//        }
//        
//        auditLogService.logWithDetails(
//            updatedBy,
//            "TEAM_ASSIGNMENT",
//            "UPDATE",
//            updatedAssignment.getId(),
//            null,
//            String.format("Updated team '%s'", updatedAssignment.getTeamName()),
//            "Team updated"
//        );
//        
//        return convertToResponse(updatedAssignment);
//    }
//
//    @Transactional(readOnly = true)
//    public List<Map<String, Object>> checkMembersWithPrimaryManagers(List<Long> memberIds, Long managerId) {
//        List<Map<String, Object>> result = new ArrayList<>();
//        
//        if (memberIds == null || memberIds.isEmpty()) {
//            return result;
//        }
//        
//        for (Long memberId : memberIds) {
//            // Skip the manager themselves
//            if (memberId.equals(managerId)) {
//                continue;
//            }
//            
//            // ✅ Find ANY primary manager (from ANY team, active or not)
//            List<ReportingLineEntity> primaries = reportingLineRepository
//                    .findAnyPrimaryManagerBySubordinateId(memberId);
//            
//            if (!primaries.isEmpty()) {
//                // Get the most recent primary manager
//                ReportingLineEntity primary = primaries.get(0);
//                
//                Map<String, Object> info = new HashMap<>();
//                info.put("memberId", memberId);
//                info.put("memberName", primary.getSubordinate().getStaffName());
//                info.put("memberStaffNo", primary.getSubordinate().getStaffNo());
//                info.put("currentManagerId", primary.getManager().getId());
//                info.put("currentManagerName", primary.getManager().getStaffName());
//                info.put("currentManagerStaffNo", primary.getManager().getStaffNo());
//                
//                if (primary.getTeamAssignment() != null) {
//                    info.put("currentTeamId", primary.getTeamAssignment().getId());
//                    info.put("currentTeamName", primary.getTeamAssignment().getTeamName());
//                }
//                
//                result.add(info);
//                log.info("Member {} has primary manager: {}", memberId, primary.getManager().getStaffName());
//            }
//        }
//        
//        log.info("Found {} employees with primary managers", result.size());
//        return result;
//    }
//    private TeamAssignmentResponse convertToResponse(TeamAssignmentEntity entity) {
//        List<UserListDTO> members = getTeamMembers(entity.getId());
//        
//        boolean isPrimaryManager = false;
//        List<ReportingLineEntity> lines = reportingLineRepository.findByTeamAssignmentId(entity.getId());
//        if (!lines.isEmpty() && lines.get(0).getIsPrimary() != null) {
//            isPrimaryManager = lines.get(0).getIsPrimary();
//        }
//        
//        Long departmentId = null;
//        if (entity.getManager() != null && entity.getManager().getDepartment() != null) {
//            departmentId = entity.getManager().getDepartment().getId();
//        }
//        
//        return TeamAssignmentResponse.builder()
//                .id(entity.getId())
//                .teamName(entity.getTeamName())
//                .departmentName(entity.getDepartmentName())
//                .departmentId(departmentId)
//                .manager(TeamAssignmentResponse.TeamManagerDto.builder()
//                        .id(entity.getManager().getId())
//                        .staffNo(entity.getManager().getStaffNo())
//                        .staffName(entity.getManager().getStaffName())
//                        .email(entity.getManager().getEmail())
//                        .build())
//                .assignedBy(TeamAssignmentResponse.TeamAssignedByDto.builder()
//                        .id(entity.getAssignedBy().getId())
//                        .staffNo(entity.getAssignedBy().getStaffNo())
//                        .staffName(entity.getAssignedBy().getStaffName())
//                        .email(entity.getAssignedBy().getEmail())
//                        .build())
//                .status(entity.getStatus())
//                .isActive(entity.getIsActive())
//                .assignedAt(entity.getAssignedAt())
//                .updatedAt(entity.getUpdatedAt())
//                .effectiveFrom(entity.getEffectiveFrom())
//                .effectiveTo(entity.getEffectiveTo())
//                .description(entity.getDescription())
//                .members(members)
//                .memberCount(members != null ? members.size() : 0)
//                .isDeleted(entity.getIsDeleted())
//                .isPrimaryManager(isPrimaryManager)
//                .build();
//    }
//    
//    private UserListDTO convertToUserDTO(UserEntity user) {
//        if (user == null) return null;
//        
//        Object departmentInfo = null;
//        if (user.getDepartment() != null) {
//            Map<String, Object> deptMap = new HashMap<>();
//            deptMap.put("id", user.getDepartment().getId());
//            deptMap.put("name", user.getDepartment().getName());
//            departmentInfo = deptMap;
//        }
//        
//        Object positionInfo = null;
//        String levelCode = null;
//        if (user.getPosition() != null) {
//            Map<String, Object> posMap = new HashMap<>();
//            posMap.put("id", user.getPosition().getId());
//            posMap.put("name", user.getPosition().getName());
//            
//            if (user.getPosition().getLevelCode() != null) {
//                levelCode = user.getPosition().getLevelCode().toString();
//                posMap.put("levelCode", levelCode);
//            } else {
//                posMap.put("levelCode", "");
//            }
//            
//            posMap.put("levelNumber", user.getPosition().getLevelNumber() != null ? user.getPosition().getLevelNumber() : 0);
//            positionInfo = posMap;
//        }
//        
//        return UserListDTO.builder()
//                .id(user.getId())
//                .staffNo(user.getStaffNo() != null ? user.getStaffNo() : "")
//                .staffName(user.getStaffName() != null ? user.getStaffName() : "")
//                .email(user.getEmail() != null ? user.getEmail() : "")
//                .department(departmentInfo)
//                .position(positionInfo)
//                .levelCode(levelCode)
//                .isActive(user.getIsActive() != null ? user.getIsActive() : true)
//                .build();
//    }
//    
//    public List<UserListDTO> getTeamMembers(Long teamAssignmentId) {
//        // ✅ Use findByTeamAssignmentId (no active filter) to get ALL members
//        List<ReportingLineEntity> reportingLines = reportingLineRepository
//                .findByTeamAssignmentId(teamAssignmentId);
//        
//        return reportingLines.stream()
//                .filter(rl -> rl.getEffectiveTo() == null || !rl.getEffectiveTo().isBefore(LocalDate.now()))
//                .map(rl -> convertToUserDTO(rl.getSubordinate()))
//                .collect(Collectors.toList());
//    }
//    
//    public TeamAssignmentResponse getTeamAssignmentById(Long id) {
//        TeamAssignmentEntity entity = teamAssignmentRepository.findByIdAndIsDeletedFalse(id)
//                .orElseThrow(() -> new RuntimeException("Team assignment not found: " + id));
//        return convertToResponse(entity);
//    }
//    
//    public Page<TeamAssignmentResponse> getAllTeamAssignments(Pageable pageable, String teamName, 
//            String departmentName, Long managerId, String status, Boolean isActive) {
//        Page<TeamAssignmentEntity> entities = teamAssignmentRepository.findAllWithFilters(
//                teamName, departmentName, managerId, 
//                status != null ? TeamAssignmentStatus.valueOf(status) : null, 
//                isActive, pageable);
//        return entities.map(this::convertToResponse);
//    }
//    
//    public List<UserListDTO> getAllActiveEmployeesForTeamAssignment() {
//        List<UserEntity> activeUsers = userRepository.findAllByIsActiveTrue();
//        return activeUsers.stream()
//                .map(this::convertToUserDTO)
//                .collect(Collectors.toList());
//    }
//    
//    @Transactional
//    public void softDeleteTeamAssignment(Long id, Long currentUserId, String reason) {
//        TeamAssignmentEntity assignment = teamAssignmentRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Team assignment not found: " + id));
//        
//        assignment.setIsDeleted(true);
//        assignment.setDeletedAt(LocalDateTime.now());
//        assignment.setDeletedById(currentUserId);
//        assignment.setDeletedReason(reason);
//        teamAssignmentRepository.save(assignment);
//        
//        reportingLineRepository.endAllActiveRelationshipsForTeam(id);
//        
//        log.info("Soft deleted team assignment: {}", id);
//    }
//    
//    @Transactional
//    public void restoreTeamAssignment(Long id, Long currentUserId, String reason) {
//        // Native query ignores @Where clause
//        TeamAssignmentEntity assignment = teamAssignmentRepository.findByIdIncludingDeleted(id)
//                .orElseThrow(() -> new RuntimeException("Team assignment not found: " + id));
//        
//        log.info("Found team for restore: id={}, name={}, isDeleted={}", 
//            id, assignment.getTeamName(), assignment.getIsDeleted());
//        
//        assignment.setIsDeleted(false);
//        assignment.setDeletedAt(null);
//        assignment.setDeletedById(null);
//        assignment.setDeletedReason(null);
//        teamAssignmentRepository.save(assignment);
//        
//        log.info("Restored team assignment: {}", id);
//    }
//    
//  
//    public long countByStatus(String status) {
//        try {
//            TeamAssignmentStatus statusEnum = TeamAssignmentStatus.valueOf(status);
//            return teamAssignmentRepository.countByStatusAndIsDeletedFalse(statusEnum);
//        } catch (IllegalArgumentException e) {
//            log.warn("Invalid status value: {}", status);
//            return 0;
//        }
//    }
//    
//    public long countDeletedTeamAssignments() {
//        return teamAssignmentRepository.countDeleted();
//    }
//    
//    @Transactional
//    public void changeTeamAssignmentStatus(Long id, String status, Long currentUserId, String reason) {
//        TeamAssignmentEntity assignment = teamAssignmentRepository.findByIdAndIsDeletedFalse(id)
//                .orElseThrow(() -> new RuntimeException("Team assignment not found: " + id));
//        
//        TeamAssignmentStatus newStatus = TeamAssignmentStatus.valueOf(status);
//        assignment.setStatus(newStatus);
//        assignment.setUpdatedAt(LocalDateTime.now());
//        teamAssignmentRepository.save(assignment);
//        
//        if (newStatus == TeamAssignmentStatus.INACTIVE) {
//            reportingLineRepository.endAllActiveRelationshipsForTeam(id);
//        }
//        
//        log.info("Changed team assignment {} status to: {}", id, status);
//    }
//    
//    @Transactional
//    public void activateTeamAssignment(Long id, Long currentUserId, String reason) {
//        TeamAssignmentEntity assignment = teamAssignmentRepository.findByIdAndIsDeletedFalse(id)
//                .orElseThrow(() -> new RuntimeException("Team assignment not found: " + id));
//        
//        assignment.setStatus(TeamAssignmentStatus.ACTIVE);
//        assignment.setUpdatedAt(LocalDateTime.now());
//        teamAssignmentRepository.save(assignment);
//        
//        log.info("Activated team assignment: {}", id);
//    }
//    
//    @Transactional
//    public void deactivateTeamAssignment(Long id, Long currentUserId, String reason) {
//        TeamAssignmentEntity assignment = teamAssignmentRepository.findByIdAndIsDeletedFalse(id)
//                .orElseThrow(() -> new RuntimeException("Team assignment not found: " + id));
//        
//        assignment.setStatus(TeamAssignmentStatus.INACTIVE);
//        assignment.setUpdatedAt(LocalDateTime.now());
//        teamAssignmentRepository.save(assignment);
//        
//        reportingLineRepository.endAllActiveRelationshipsForTeam(id);
//        
//        log.info("Deactivated team assignment: {}", id);
//    }
//    
//    public boolean existsByTeamName(String teamName) {
//        return teamAssignmentRepository.existsByTeamNameAndIsDeletedFalse(teamName);
//    }
//    
//    public long getExpiredActiveCount() {
//        return teamAssignmentRepository.countByStatusAndEffectiveToBeforeAndIsDeletedFalse(
//                TeamAssignmentStatus.ACTIVE, LocalDateTime.now());
//    }
//    
//    @Transactional
//    public int deactivateExpiredTeamAssignments() {
//        return teamAssignmentRepository.deactivateExpiredAssignments(LocalDateTime.now());
//    }
//    
//    public Page<TeamAssignmentResponse> getDeletedTeamAssignments(Pageable pageable, 
//            String teamName, String departmentName, Long managerId) {
//        log.info("Service - Fetching deleted teams with filters - teamName: {}, departmentName: {}, managerId: {}", 
//            teamName, departmentName, managerId);
//        
//        Page<TeamAssignmentEntity> entities = teamAssignmentRepository.findDeletedWithFilters(
//                teamName, departmentName, managerId, pageable);
//        
//        log.info("Service - Found {} entities", entities.getTotalElements());
//        
//        return entities.map(this::convertToResponse);
//    }
//    //AMMA
//    public List<EmployeeManagerConflictDTO> getEmployeeManagerConflicts(List<Long> employeeIds) {
//        return checkEmployeesWithPrimaryManagers(employeeIds);
//    }
//    
//    //AMMA
//    private boolean hasExistingPrimary(Long memberId) {
//        List<ReportingLineEntity> existingPrimaries = reportingLineRepository
//                .findAllPrimaryActiveBySubordinateIdSimple(memberId);
//        return !existingPrimaries.isEmpty();
//    }
//    
//    //AMMA
// // In TeamAssignmentService.java
//
// // Get manager stats
// // In TeamAssignmentService.java
//    public List<TeamManagerStatsDTO> getTeamManagersStats() {
//        List<TeamManagerStatsDTO> result = new ArrayList<>();
//        Map<Long, TeamManagerStatsDTO> managerStatsMap = new HashMap<>();
//        
//        try {
//            // Use native query to be sure
//            List<TeamAssignmentEntity> activeTeams = teamAssignmentRepository.findAllActiveTeams();
//            
//            log.info("Found {} active teams for manager stats", activeTeams.size());
//            
//            if (activeTeams.isEmpty()) {
//                log.warn("No active teams found! Check your database.");
//                return result;
//            }
//            
//            for (TeamAssignmentEntity team : activeTeams) {
//                if (team.getManager() == null) {
//                    log.warn("Team {} has no manager assigned", team.getId());
//                    continue;
//                }
//                
//                UserEntity manager = team.getManager();
//                Long managerId = manager.getId();
//                
//                TeamManagerStatsDTO stats = managerStatsMap.get(managerId);
//                if (stats == null) {
//                    stats = TeamManagerStatsDTO.builder()
//                        .managerId(managerId)
//                        .managerName(manager.getStaffName())
//                        .managerStaffNo(manager.getStaffNo())
//                        .totalTeams(0)
//                        .totalEmployees(0)
//                        .teams(new ArrayList<>())
//                        .build();
//                    managerStatsMap.put(managerId, stats);
//                }
//                
//                // Count members in this team
//                int memberCount = reportingLineRepository.countActiveByTeamAssignmentId(team.getId());
//                
//                stats.setTotalTeams(stats.getTotalTeams() + 1);
//                stats.setTotalEmployees(stats.getTotalEmployees() + memberCount);
//                
//                stats.getTeams().add(TeamSummaryDTO.builder()
//                    .teamId(team.getId())
//                    .teamName(team.getTeamName())
//                    .memberCount(memberCount)
//                    .status(team.getStatus().toString())
//                    .build());
//                
//                log.info("Added team '{}' for manager {}, member count: {}", 
//                    team.getTeamName(), manager.getStaffName(), memberCount);
//            }
//            
//            result = new ArrayList<>(managerStatsMap.values());
//            log.info("Returning {} manager stats", result.size());
//            
//        } catch (Exception e) {
//            log.error("Error getting manager stats: {}", e.getMessage(), e);
//        }
//        
//        return result;
//    }
//
// // Search employee by name or staff number
// public List<EmployeeTeamSearchDTO> searchEmployeeInTeams(String searchTerm) {
//     List<EmployeeTeamSearchDTO> results = new ArrayList<>();
//     
//     // Find employees matching search term
//     List<UserEntity> employees = userRepository.findByStaffNameContainingIgnoreCaseOrStaffNoContainingIgnoreCase(
//         searchTerm, searchTerm);
//     
//     for (UserEntity employee : employees) {
//         // Find all reporting lines for this employee
//         List<ReportingLineEntity> reportingLines = reportingLineRepository
//             .findActiveBySubordinateId(employee.getId());
//         
//         if (!reportingLines.isEmpty()) {
//             for (ReportingLineEntity rl : reportingLines) {
//                 TeamAssignmentEntity team = rl.getTeamAssignment();
//                 if (team != null && !team.getIsDeleted()) {
//                     results.add(EmployeeTeamSearchDTO.builder()
//                         .employeeId(employee.getId())
//                         .employeeName(employee.getStaffName())
//                         .employeeStaffNo(employee.getStaffNo())
//                         .teamId(team.getId())
//                         .teamName(team.getTeamName())
//                         .teamStatus(team.getStatus().toString())
//                         .managerId(team.getManager().getId())
//                         .managerName(team.getManager().getStaffName())
//                         .managerStaffNo(team.getManager().getStaffNo())
//                         .departmentName(team.getDepartmentName())
//                         .build());
//                 }
//             }
//         }
//     }
//     
//     return results;
// }
//
// // Get filtered assignments with date range
////In TeamAssignmentService.java
//
//public Page<TeamAssignmentResponse> getFilteredTeamAssignments(Pageable pageable,
//      String teamName, String departmentName, Long managerId, String status,
//      LocalDate fromDate, LocalDate toDate) {
//  
//  // Convert empty strings to null
//  if (teamName != null && teamName.trim().isEmpty()) {
//      teamName = null;
//  }
//  if (departmentName != null && departmentName.trim().isEmpty()) {
//      departmentName = null;
//  }
//  
//  // Convert status string to enum
//  TeamAssignmentStatus statusEnum = null;
//  if (status != null && !status.isEmpty()) {
//      try {
//          statusEnum = TeamAssignmentStatus.valueOf(status);
//      } catch (IllegalArgumentException e) {
//          log.warn("Invalid status value: {}", status);
//      }
//  }
//  
//  Page<TeamAssignmentEntity> entities = teamAssignmentRepository.findWithFilters(
//      teamName, departmentName, managerId, statusEnum, fromDate, toDate, pageable);
//  
//  return entities.map(this::convertToResponse);
//}
//}


package com.spring.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.dto.CreateTeamAssignmentRequest;
import com.spring.dto.EmployeeManagerConflictDTO;
import com.spring.dto.EmployeeTeamSearchDTO;
import com.spring.dto.TeamAssignmentResponse;
import com.spring.dto.TeamManagerStatsDTO;
import com.spring.dto.TeamSummaryDTO;
import com.spring.dto.UpdateTeamAssignmentRequest;
import com.spring.dto.UserListDTO;
import com.spring.model.ReportingLineEntity;
import com.spring.model.TeamAssignmentEntity;
import com.spring.model.TeamAssignmentStatus;
import com.spring.model.UserEntity;
import com.spring.repository.ReportingLineRepository;
import com.spring.repository.TeamAssignmentRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class TeamAssignmentService {

    private final TeamAssignmentRepository teamAssignmentRepository;
    private final UserRepository userRepository;
    private final ReportingLineRepository reportingLineRepository;
    private final AuditLogService auditLogService;

    // ✅ Check employees for primary manager conflicts - returns list, no exception
    public List<EmployeeManagerConflictDTO> checkEmployeesWithPrimaryManagers(List<Long> employeeIds) {
        List<EmployeeManagerConflictDTO> conflicts = new ArrayList<>();
        
        if (employeeIds == null || employeeIds.isEmpty()) {
            return conflicts;
        }
        
        for (Long employeeId : employeeIds) {
            Optional<ReportingLineEntity> existingPrimary = reportingLineRepository
                    .findPrimaryActiveBySubordinateId(employeeId);
            
            if (existingPrimary.isPresent()) {
                ReportingLineEntity line = existingPrimary.get();
                UserEntity employee = line.getSubordinate();
                UserEntity manager = line.getManager();
                TeamAssignmentEntity team = line.getTeamAssignment();
                
                EmployeeManagerConflictDTO dto = new EmployeeManagerConflictDTO();
                dto.setEmployeeId(employee.getId());
                dto.setEmployeeName(employee.getStaffName());
                dto.setEmployeeStaffNo(employee.getStaffNo());
                dto.setCurrentManagerId(manager.getId());
                dto.setCurrentManagerName(manager.getStaffName());
                dto.setCurrentManagerStaffNo(manager.getStaffNo());
                dto.setCurrentTeamId(team != null ? team.getId() : null);
                dto.setCurrentTeamName(team != null ? team.getTeamName() : null);
                
                conflicts.add(dto);
            }
        }
        
        return conflicts;
    }

    @Transactional
    public TeamAssignmentResponse createTeamAssignment(CreateTeamAssignmentRequest request, Long currentUserId) {
        
        log.info("Creating team assignment: {}", request.getTeamName());
        
        // Validate manager
        UserEntity manager = userRepository.findById(request.getManagerId())
                .orElseThrow(() -> new RuntimeException("Manager not found: " + request.getManagerId()));
        
        // Validate current user
        UserEntity assignedBy = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("User not found: " + currentUserId));
        
        // Get department name
        String departmentName = request.getDepartmentName();
        if (departmentName == null && manager.getDepartment() != null) {
            departmentName = manager.getDepartment().getName();
        }
        if (departmentName == null) {
            departmentName = "Unknown Department";
        }
        
        // Create team assignment
        TeamAssignmentEntity assignment = TeamAssignmentEntity.builder()
                .teamName(request.getTeamName())
                .description(request.getDescription())
                .departmentName(departmentName)
                .manager(manager)
                .assignedBy(assignedBy)
                .assignedAt(LocalDateTime.now())
                .effectiveFrom(request.getEffectiveFrom() != null ? request.getEffectiveFrom().atStartOfDay() : LocalDateTime.now())
                .effectiveTo(request.getEffectiveTo() != null ? request.getEffectiveTo().atStartOfDay() : null)
                .status(TeamAssignmentStatus.ACTIVE)
                .isActive(true)
                .isDeleted(false)
                .build();
        
        TeamAssignmentEntity savedAssignment = teamAssignmentRepository.save(assignment);
        
        boolean isPrimaryManager = request.getIsPrimaryManager() != null && request.getIsPrimaryManager();
        
        // Get the lists from request
        List<Long> replaceMemberIds = request.getReplaceMemberIds() != null ? request.getReplaceMemberIds() : new ArrayList<>();
        List<Long> assignMemberIds = request.getMemberIdsToAssign() != null ? request.getMemberIdsToAssign() : new ArrayList<>();
        List<Long> skipMemberIds = request.getMemberIdsToSkip() != null ? request.getMemberIdsToSkip() : new ArrayList<>();
        
        // If no per-member lists provided, use traditional approach
        if (replaceMemberIds.isEmpty() && assignMemberIds.isEmpty() && skipMemberIds.isEmpty()) {
            boolean forceReplacePrimary = request.getForceReplacePrimary() != null && request.getForceReplacePrimary();
            
            // ✅ FIRST: End existing primary relationships for ALL members if force replace
            if (isPrimaryManager && forceReplacePrimary) {
                for (Long memberId : request.getMemberIds()) {
                    List<ReportingLineEntity> existingPrimaries = reportingLineRepository
                            .findAllPrimaryActiveBySubordinateIdSimple(memberId);
                    
                    for (ReportingLineEntity oldPrimary : existingPrimaries) {
                        oldPrimary.setIsPrimary(false);
                        oldPrimary.setEffectiveTo(LocalDate.now());
                        reportingLineRepository.save(oldPrimary);
                        log.info("Unset old primary manager for member {}: {}", 
                            memberId, oldPrimary.getManager().getStaffName());
                    }
                }
            }
            
            // ✅ SECOND: Create new reporting lines
            for (Long memberId : request.getMemberIds()) {
                UserEntity member = userRepository.findById(memberId)
                        .orElseThrow(() -> new RuntimeException("Member not found: " + memberId));
                
                boolean shouldBePrimary = isPrimaryManager && (forceReplacePrimary || !hasExistingPrimary(memberId));
                
                ReportingLineEntity reportingLine = ReportingLineEntity.builder()
                        .subordinate(member)
                        .manager(manager)
                        .teamAssignment(savedAssignment)
                        .effectiveFrom(savedAssignment.getEffectiveFrom().toLocalDate())
                        .effectiveTo(savedAssignment.getEffectiveTo() != null ? savedAssignment.getEffectiveTo().toLocalDate() : null)
                        .isPrimary(shouldBePrimary)
                        .build();
                
                reportingLineRepository.save(reportingLine);
                log.info("Created reporting line for member {} with manager {} (isPrimary: {})", 
                    member.getStaffName(), manager.getStaffName(), shouldBePrimary);
            }
        } else {
            // ✅ Per-member approach
            
            // 1. Handle REPLACE members - END existing primary, set new as primary
            for (Long memberId : replaceMemberIds) {
                // End existing primary relationships
                List<ReportingLineEntity> existingPrimaries = reportingLineRepository
                        .findAllPrimaryActiveBySubordinateIdSimple(memberId);
                
                for (ReportingLineEntity oldPrimary : existingPrimaries) {
                    oldPrimary.setIsPrimary(false);
                    oldPrimary.setEffectiveTo(LocalDate.now());
                    reportingLineRepository.save(oldPrimary);
                    log.info("Ended old primary for member {} from manager {}", 
                        memberId, oldPrimary.getManager().getStaffName());
                }
                
                // Create new reporting line with isPrimary = true
                UserEntity member = userRepository.findById(memberId)
                        .orElseThrow(() -> new RuntimeException("Member not found: " + memberId));
                
                ReportingLineEntity reportingLine = ReportingLineEntity.builder()
                        .subordinate(member)
                        .manager(manager)
                        .teamAssignment(savedAssignment)
                        .effectiveFrom(savedAssignment.getEffectiveFrom().toLocalDate())
                        .effectiveTo(savedAssignment.getEffectiveTo() != null ? savedAssignment.getEffectiveTo().toLocalDate() : null)
                        .isPrimary(true)
                        .build();
                
                reportingLineRepository.save(reportingLine);
                log.info("Assigned new primary manager {} to member {}", manager.getStaffName(), memberId);
            }
            
            // 2. Handle ASSIGN members - no existing primary, set as primary
            for (Long memberId : assignMemberIds) {
                // Just in case, end any existing
                List<ReportingLineEntity> existingPrimaries = reportingLineRepository
                        .findAllPrimaryActiveBySubordinateIdSimple(memberId);
                
                for (ReportingLineEntity oldPrimary : existingPrimaries) {
                    oldPrimary.setIsPrimary(false);
                    oldPrimary.setEffectiveTo(LocalDate.now());
                    reportingLineRepository.save(oldPrimary);
                }
                
                UserEntity member = userRepository.findById(memberId)
                        .orElseThrow(() -> new RuntimeException("Member not found: " + memberId));
                
                ReportingLineEntity reportingLine = ReportingLineEntity.builder()
                        .subordinate(member)
                        .manager(manager)
                        .teamAssignment(savedAssignment)
                        .effectiveFrom(savedAssignment.getEffectiveFrom().toLocalDate())
                        .effectiveTo(savedAssignment.getEffectiveTo() != null ? savedAssignment.getEffectiveTo().toLocalDate() : null)
                        .isPrimary(true)
                        .build();
                
                reportingLineRepository.save(reportingLine);
                log.info("Assigned primary manager {} to member {} (no existing)", manager.getStaffName(), memberId);
            }
            
            // 3. Handle SKIP members - keep existing primary, add as non-primary
            for (Long memberId : skipMemberIds) {
                UserEntity member = userRepository.findById(memberId)
                        .orElseThrow(() -> new RuntimeException("Member not found: " + memberId));
                
                ReportingLineEntity reportingLine = ReportingLineEntity.builder()
                        .subordinate(member)
                        .manager(manager)
                        .teamAssignment(savedAssignment)
                        .effectiveFrom(savedAssignment.getEffectiveFrom().toLocalDate())
                        .effectiveTo(savedAssignment.getEffectiveTo() != null ? savedAssignment.getEffectiveTo().toLocalDate() : null)
                        .isPrimary(false)
                        .build();
                
                reportingLineRepository.save(reportingLine);
                log.info("Added member {} to team as non-primary", memberId);
            }
        }
        
        auditLogService.logWithDetails(
            assignedBy,
            "TEAM_ASSIGNMENT",
            "CREATE",
            savedAssignment.getId(),
            null,
            String.format("Created team '%s' with %d members", savedAssignment.getTeamName(), request.getMemberIds().size()),
            "Team created"
        );
        
        return convertToResponse(savedAssignment);
    }

    @Transactional
    public TeamAssignmentResponse updateTeamAssignment(Long id, UpdateTeamAssignmentRequest request, Long currentUserId) {
        
        TeamAssignmentEntity assignment = teamAssignmentRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new RuntimeException("Team assignment not found: " + id));
        
        UserEntity updatedBy = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("User not found: " + currentUserId));
        
        // Store old manager
        UserEntity oldManager = assignment.getManager();
        Long oldManagerId = oldManager != null ? oldManager.getId() : null;
        Long newManagerId = request.getManagerId();
        boolean managerChanged = newManagerId != null && !newManagerId.equals(oldManagerId);
        
        // Update basic fields
        if (request.getTeamName() != null) assignment.setTeamName(request.getTeamName());
        if (request.getDescription() != null) assignment.setDescription(request.getDescription());
        if (request.getDepartmentName() != null) assignment.setDepartmentName(request.getDepartmentName());
        if (request.getEffectiveTo() != null) assignment.setEffectiveTo(request.getEffectiveTo().atStartOfDay());
        if (request.getEffectiveFrom() != null) assignment.setEffectiveFrom(request.getEffectiveFrom().atStartOfDay());
        
        // Handle manager change
        UserEntity newManager = null;
        if (managerChanged) {
            newManager = userRepository.findById(newManagerId)
                    .orElseThrow(() -> new RuntimeException("Manager not found: " + newManagerId));
            assignment.setManager(newManager);
        }
        
        assignment.setUpdatedAt(LocalDateTime.now());
        TeamAssignmentEntity updatedAssignment = teamAssignmentRepository.save(assignment);
        
        boolean isPrimaryManager = request.getIsPrimaryManager() != null && request.getIsPrimaryManager();
        
        // Get per-member lists
        List<Long> replaceMemberIds = request.getReplaceMemberIds() != null ? request.getReplaceMemberIds() : new ArrayList<>();
        List<Long> assignMemberIds = request.getMemberIdsToAssign() != null ? request.getMemberIdsToAssign() : new ArrayList<>();
        List<Long> skipMemberIds = request.getMemberIdsToSkip() != null ? request.getMemberIdsToSkip() : new ArrayList<>();
        List<Long> allMemberIds = request.getMemberIds() != null ? request.getMemberIds() : new ArrayList<>();
        
        // Get current members of this team
        List<ReportingLineEntity> currentLines = reportingLineRepository
                .findByTeamAssignmentId(updatedAssignment.getId());
        Set<Long> currentMemberIds = currentLines.stream()
                .map(rl -> rl.getSubordinate().getId())
                .collect(Collectors.toSet());
        Set<Long> newMemberIds = new HashSet<>(allMemberIds);
        
        // ✅ STEP 1: Handle members REMOVED from team
        for (ReportingLineEntity rl : currentLines) {
            if (!newMemberIds.contains(rl.getSubordinate().getId())) {
                rl.setEffectiveTo(LocalDate.now());
                reportingLineRepository.save(rl);
                log.info("Removed member {} from team", rl.getSubordinate().getStaffName());
            }
        }
        
        // ✅ STEP 2: For REPLACE members - END their old primary manager relationships (from OTHER teams)
        for (Long memberId : replaceMemberIds) {
            // Find ALL primary reporting lines for this member from OTHER teams (not current team)
            List<ReportingLineEntity> otherPrimaries = reportingLineRepository
                    .findAllPrimaryActiveBySubordinateIdSimple(memberId);
            
            for (ReportingLineEntity otherPrimary : otherPrimaries) {
                // If this primary is NOT from the current team, end it
                if (!otherPrimary.getTeamAssignment().getId().equals(updatedAssignment.getId())) {
                    otherPrimary.setIsPrimary(false);
                    otherPrimary.setEffectiveTo(LocalDate.now());
                    reportingLineRepository.save(otherPrimary);
                    log.info("Ended primary manager for member {} from team {}: old manager {}", 
                        memberId, otherPrimary.getTeamAssignment().getTeamName(), otherPrimary.getManager().getStaffName());
                }
            }
        }
        
        // ✅ STEP 3: Update existing members and their primary status
        for (ReportingLineEntity rl : currentLines) {
            if (newMemberIds.contains(rl.getSubordinate().getId())) {
                Long memberId = rl.getSubordinate().getId();
                boolean shouldBePrimary = false;
                
                // Determine if this member should be primary in THIS team
                if (replaceMemberIds.contains(memberId)) {
                    shouldBePrimary = true;  // This member's primary manager should be replaced
                } else if (assignMemberIds.contains(memberId)) {
                    shouldBePrimary = true;   // This member gets assigned as primary
                } else if (skipMemberIds.contains(memberId)) {
                    shouldBePrimary = false;  // This member keeps their existing primary
                } else if (replaceMemberIds.isEmpty() && assignMemberIds.isEmpty() && skipMemberIds.isEmpty()) {
                    shouldBePrimary = isPrimaryManager;
                }
                
                // Update manager if changed
                if (managerChanged) {
                    rl.setManager(newManager);
                }
                
                // Update isPrimary status
                if (rl.getIsPrimary() != shouldBePrimary) {
                    // If we're setting this as primary, first ensure no other primary exists for this member
                    if (shouldBePrimary) {
                        // End any other primary from other teams
                        List<ReportingLineEntity> otherPrimaries = reportingLineRepository
                                .findAllPrimaryActiveBySubordinateIdSimple(memberId);
                        for (ReportingLineEntity other : otherPrimaries) {
                            if (!other.getId().equals(rl.getId())) {
                                other.setIsPrimary(false);
                                other.setEffectiveTo(LocalDate.now());
                                reportingLineRepository.save(other);
                                log.info("Ended other primary for member {} from team {}", 
                                    memberId, other.getTeamAssignment().getTeamName());
                            }
                        }
                    }
                    
                    rl.setIsPrimary(shouldBePrimary);
                    reportingLineRepository.save(rl);
                    log.info("Updated isPrimary for member {} to: {}", memberId, shouldBePrimary);
                } else if (managerChanged) {
                    reportingLineRepository.save(rl);
                    log.info("Updated manager for member {} to: {}", memberId, newManager.getStaffName());
                }
            }
        }
        
        // ✅ STEP 4: Add NEW members
        for (Long memberId : newMemberIds) {
            if (!currentMemberIds.contains(memberId)) {
                UserEntity member = userRepository.findById(memberId)
                        .orElseThrow(() -> new RuntimeException("Member not found: " + memberId));
                
                boolean shouldBePrimary = false;
                UserEntity currentManager = managerChanged ? newManager : updatedAssignment.getManager();
                
                if (replaceMemberIds.contains(memberId)) {
                    // End any existing primary from other teams first
                    List<ReportingLineEntity> existingPrimaries = reportingLineRepository
                            .findAllPrimaryActiveBySubordinateIdSimple(memberId);
                    for (ReportingLineEntity oldPrimary : existingPrimaries) {
                        oldPrimary.setIsPrimary(false);
                        oldPrimary.setEffectiveTo(LocalDate.now());
                        reportingLineRepository.save(oldPrimary);
                        log.info("Ended existing primary for new member {} from team {}", 
                            memberId, oldPrimary.getTeamAssignment().getTeamName());
                    }
                    shouldBePrimary = true;
                } else if (assignMemberIds.contains(memberId)) {
                    shouldBePrimary = true;
                } else if (skipMemberIds.contains(memberId)) {
                    shouldBePrimary = false;
                } else if (replaceMemberIds.isEmpty() && assignMemberIds.isEmpty() && skipMemberIds.isEmpty()) {
                    shouldBePrimary = isPrimaryManager;
                }
                
                ReportingLineEntity reportingLine = ReportingLineEntity.builder()
                        .subordinate(member)
                        .manager(currentManager)
                        .teamAssignment(updatedAssignment)
                        .effectiveFrom(updatedAssignment.getEffectiveFrom() != null ? 
                                     updatedAssignment.getEffectiveFrom().toLocalDate() : LocalDate.now())
                        .effectiveTo(updatedAssignment.getEffectiveTo() != null ? 
                                    updatedAssignment.getEffectiveTo().toLocalDate() : null)
                        .isPrimary(shouldBePrimary)
                        .build();
                
                reportingLineRepository.save(reportingLine);
                log.info("Added new member {} to team (isPrimary: {})", member.getStaffName(), shouldBePrimary);
            }
        }
        
        auditLogService.logWithDetails(
            updatedBy,
            "TEAM_ASSIGNMENT",
            "UPDATE",
            updatedAssignment.getId(),
            null,
            String.format("Updated team '%s'", updatedAssignment.getTeamName()),
            "Team updated"
        );
        
        return convertToResponse(updatedAssignment);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> checkMembersWithPrimaryManagers(List<Long> memberIds, Long managerId) {
        List<Map<String, Object>> result = new ArrayList<>();
        
        if (memberIds == null || memberIds.isEmpty()) {
            return result;
        }
        
        for (Long memberId : memberIds) {
            // Skip the manager themselves
            if (memberId.equals(managerId)) {
                continue;
            }
            
            // ✅ Find ANY primary manager (from ANY team, active or not)
            List<ReportingLineEntity> primaries = reportingLineRepository
                    .findAnyPrimaryManagerBySubordinateId(memberId);
            
            if (!primaries.isEmpty()) {
                // Get the most recent primary manager
                ReportingLineEntity primary = primaries.get(0);
                
                Map<String, Object> info = new HashMap<>();
                info.put("memberId", memberId);
                info.put("memberName", primary.getSubordinate().getStaffName());
                info.put("memberStaffNo", primary.getSubordinate().getStaffNo());
                info.put("currentManagerId", primary.getManager().getId());
                info.put("currentManagerName", primary.getManager().getStaffName());
                info.put("currentManagerStaffNo", primary.getManager().getStaffNo());
                
                if (primary.getTeamAssignment() != null) {
                    info.put("currentTeamId", primary.getTeamAssignment().getId());
                    info.put("currentTeamName", primary.getTeamAssignment().getTeamName());
                }
                
                result.add(info);
                log.info("Member {} has primary manager: {}", memberId, primary.getManager().getStaffName());
            }
        }
        
        log.info("Found {} employees with primary managers", result.size());
        return result;
    }
    private TeamAssignmentResponse convertToResponse(TeamAssignmentEntity entity) {
        List<UserListDTO> members = getTeamMembers(entity.getId());
        
        boolean isPrimaryManager = false;
        List<ReportingLineEntity> lines = reportingLineRepository.findByTeamAssignmentId(entity.getId());
        if (!lines.isEmpty() && lines.get(0).getIsPrimary() != null) {
            isPrimaryManager = lines.get(0).getIsPrimary();
        }
        
        Long departmentId = null;
        if (entity.getManager() != null && entity.getManager().getDepartment() != null) {
            departmentId = entity.getManager().getDepartment().getId();
        }
        
        return TeamAssignmentResponse.builder()
                .id(entity.getId())
                .teamName(entity.getTeamName())
                .departmentName(entity.getDepartmentName())
                .departmentId(departmentId)
                .manager(TeamAssignmentResponse.TeamManagerDto.builder()
                        .id(entity.getManager().getId())
                        .staffNo(entity.getManager().getStaffNo())
                        .staffName(entity.getManager().getStaffName())
                        .email(entity.getManager().getEmail())
                        .build())
                .assignedBy(TeamAssignmentResponse.TeamAssignedByDto.builder()
                        .id(entity.getAssignedBy().getId())
                        .staffNo(entity.getAssignedBy().getStaffNo())
                        .staffName(entity.getAssignedBy().getStaffName())
                        .email(entity.getAssignedBy().getEmail())
                        .build())
                .status(entity.getStatus())
                .isActive(entity.getIsActive())
                .assignedAt(entity.getAssignedAt())
                .updatedAt(entity.getUpdatedAt())
                .effectiveFrom(entity.getEffectiveFrom())
                .effectiveTo(entity.getEffectiveTo())
                .description(entity.getDescription())
                .members(members)
                .memberCount(members != null ? members.size() : 0)
                .isDeleted(entity.getIsDeleted())
                .isPrimaryManager(isPrimaryManager)
                .build();
    }
    
    private UserListDTO convertToUserDTO(UserEntity user) {
        if (user == null) return null;
        
        Object departmentInfo = null;
        if (user.getDepartment() != null) {
            Map<String, Object> deptMap = new HashMap<>();
            deptMap.put("id", user.getDepartment().getId());
            deptMap.put("name", user.getDepartment().getName());
            departmentInfo = deptMap;
        }
        
        Object positionInfo = null;
        String levelCode = null;
        if (user.getPosition() != null) {
            Map<String, Object> posMap = new HashMap<>();
            posMap.put("id", user.getPosition().getId());
            posMap.put("name", user.getPosition().getName());
            
            if (user.getPosition().getLevelCode() != null) {
                levelCode = user.getPosition().getLevelCode().toString();
                posMap.put("levelCode", levelCode);
            } else {
                posMap.put("levelCode", "");
            }
            
            posMap.put("levelNumber", user.getPosition().getLevelNumber() != null ? user.getPosition().getLevelNumber() : 0);
            positionInfo = posMap;
        }
        
        return UserListDTO.builder()
                .id(user.getId())
                .staffNo(user.getStaffNo() != null ? user.getStaffNo() : "")
                .staffName(user.getStaffName() != null ? user.getStaffName() : "")
                .email(user.getEmail() != null ? user.getEmail() : "")
                .department(departmentInfo)
                .position(positionInfo)
                .levelCode(levelCode)
                .isActive(user.getIsActive() != null ? user.getIsActive() : true)
                .build();
    }
    
    public List<UserListDTO> getTeamMembers(Long teamAssignmentId) {
        // ✅ Use findByTeamAssignmentId (no active filter) to get ALL members
        List<ReportingLineEntity> reportingLines = reportingLineRepository
                .findByTeamAssignmentId(teamAssignmentId);
        
        return reportingLines.stream()
                .filter(rl -> rl.getEffectiveTo() == null || !rl.getEffectiveTo().isBefore(LocalDate.now()))
                .map(rl -> convertToUserDTO(rl.getSubordinate()))
                .collect(Collectors.toList());
    }
    
    public TeamAssignmentResponse getTeamAssignmentById(Long id) {
        TeamAssignmentEntity entity = teamAssignmentRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new RuntimeException("Team assignment not found: " + id));
        return convertToResponse(entity);
    }
    
    public Page<TeamAssignmentResponse> getAllTeamAssignments(Pageable pageable, String teamName, 
            String departmentName, Long managerId, String status, Boolean isActive) {
        Page<TeamAssignmentEntity> entities = teamAssignmentRepository.findAllWithFilters(
                teamName, departmentName, managerId, 
                status != null ? TeamAssignmentStatus.valueOf(status) : null, 
                isActive, pageable);
        return entities.map(this::convertToResponse);
    }
    
    public List<UserListDTO> getAllActiveEmployeesForTeamAssignment() {
        List<UserEntity> activeUsers = userRepository.findAllByIsActiveTrue();
        return activeUsers.stream()
                .map(this::convertToUserDTO)
                .collect(Collectors.toList());
    }
    
    @Transactional
    public void softDeleteTeamAssignment(Long id, Long currentUserId, String reason) {
        TeamAssignmentEntity assignment = teamAssignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Team assignment not found: " + id));
        
        assignment.setIsDeleted(true);
        assignment.setDeletedAt(LocalDateTime.now());
        assignment.setDeletedById(currentUserId);
        assignment.setDeletedReason(reason);
        teamAssignmentRepository.save(assignment);
        
        reportingLineRepository.endAllActiveRelationshipsForTeam(id);
        
        log.info("Soft deleted team assignment: {}", id);
    }
  
    @Transactional
    public void restoreTeamAssignment(Long id, Long currentUserId, String reason) {
        // Native query ignores @Where clause
        TeamAssignmentEntity assignment = teamAssignmentRepository.findByIdIncludingDeleted(id)
                .orElseThrow(() -> new RuntimeException("Team assignment not found: " + id));
        
        log.info("Found team for restore: id={}, name={}, isDeleted={}", 
            id, assignment.getTeamName(), assignment.getIsDeleted());
        
        assignment.setIsDeleted(false);
        assignment.setDeletedAt(null);
        assignment.setDeletedById(null);
        assignment.setDeletedReason(null);
        teamAssignmentRepository.save(assignment);
        
        log.info("Restored team assignment: {}", id);
    }
    
  
    public long countByStatus(String status) {
        try {
            TeamAssignmentStatus statusEnum = TeamAssignmentStatus.valueOf(status);
            return teamAssignmentRepository.countByStatusAndIsDeletedFalse(statusEnum);
        } catch (IllegalArgumentException e) {
            log.warn("Invalid status value: {}", status);
            return 0;
        }
    }
    
    public long countDeletedTeamAssignments() {
        return teamAssignmentRepository.countDeleted();
    }
    
    @Transactional
    public void changeTeamAssignmentStatus(Long id, String status, Long currentUserId, String reason) {
        TeamAssignmentEntity assignment = teamAssignmentRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new RuntimeException("Team assignment not found: " + id));
        
        TeamAssignmentStatus newStatus = TeamAssignmentStatus.valueOf(status);
        assignment.setStatus(newStatus);
        assignment.setUpdatedAt(LocalDateTime.now());
        teamAssignmentRepository.save(assignment);
        
        if (newStatus == TeamAssignmentStatus.INACTIVE) {
            reportingLineRepository.endAllActiveRelationshipsForTeam(id);
        }
        
        log.info("Changed team assignment {} status to: {}", id, status);
    }
    
    @Transactional
    public void activateTeamAssignment(Long id, Long currentUserId, String reason) {
        TeamAssignmentEntity assignment = teamAssignmentRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new RuntimeException("Team assignment not found: " + id));
        
        assignment.setStatus(TeamAssignmentStatus.ACTIVE);
        assignment.setUpdatedAt(LocalDateTime.now());
        teamAssignmentRepository.save(assignment);
        
        log.info("Activated team assignment: {}", id);
    }
    
    @Transactional
    public void deactivateTeamAssignment(Long id, Long currentUserId, String reason) {
        TeamAssignmentEntity assignment = teamAssignmentRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new RuntimeException("Team assignment not found: " + id));
        
        assignment.setStatus(TeamAssignmentStatus.INACTIVE);
        assignment.setUpdatedAt(LocalDateTime.now());
        teamAssignmentRepository.save(assignment);
        
        reportingLineRepository.endAllActiveRelationshipsForTeam(id);
        
        log.info("Deactivated team assignment: {}", id);
    }
    
    public boolean existsByTeamName(String teamName) {
        return teamAssignmentRepository.existsByTeamNameAndIsDeletedFalse(teamName);
    }
    
    public long getExpiredActiveCount() {
        return teamAssignmentRepository.countByStatusAndEffectiveToBeforeAndIsDeletedFalse(
                TeamAssignmentStatus.ACTIVE, LocalDateTime.now());
    }
    
    @Transactional
    public int deactivateExpiredTeamAssignments() {
        return teamAssignmentRepository.deactivateExpiredAssignments(LocalDateTime.now());
    }
    
    public Page<TeamAssignmentResponse> getDeletedTeamAssignments(Pageable pageable, 
            String teamName, String departmentName, Long managerId) {
        log.info("Service - Fetching deleted teams with filters - teamName: {}, departmentName: {}, managerId: {}", 
            teamName, departmentName, managerId);
        
        Page<TeamAssignmentEntity> entities = teamAssignmentRepository.findDeletedWithFilters(
                teamName, departmentName, managerId, pageable);
        
        log.info("Service - Found {} entities", entities.getTotalElements());
        
        return entities.map(this::convertToResponse);
    }
    //AMMA
    public List<EmployeeManagerConflictDTO> getEmployeeManagerConflicts(List<Long> employeeIds) {
        return checkEmployeesWithPrimaryManagers(employeeIds);
    }
    
    //AMMA
    private boolean hasExistingPrimary(Long memberId) {
        List<ReportingLineEntity> existingPrimaries = reportingLineRepository
                .findAllPrimaryActiveBySubordinateIdSimple(memberId);
        return !existingPrimaries.isEmpty();
    }
    
    //AMMA
 // Get manager stats
 // In TeamAssignmentService.java
    public List<TeamManagerStatsDTO> getTeamManagersStats() {
        List<TeamManagerStatsDTO> result = new ArrayList<>();
        Map<Long, TeamManagerStatsDTO> managerStatsMap = new HashMap<>();
        
        try {
            // Use native query to be sure
            List<TeamAssignmentEntity> activeTeams = teamAssignmentRepository.findAllActiveTeams();
            
            log.info("Found {} active teams for manager stats", activeTeams.size());
            
            if (activeTeams.isEmpty()) {
                log.warn("No active teams found! Check your database.");
                return result;
            }
            
            for (TeamAssignmentEntity team : activeTeams) {
                if (team.getManager() == null) {
                    log.warn("Team {} has no manager assigned", team.getId());
                    continue;
                }
                
                UserEntity manager = team.getManager();
                Long managerId = manager.getId();
                
                TeamManagerStatsDTO stats = managerStatsMap.get(managerId);
                if (stats == null) {
                    stats = TeamManagerStatsDTO.builder()
                        .managerId(managerId)
                        .managerName(manager.getStaffName())
                        .managerStaffNo(manager.getStaffNo())
                        .totalTeams(0)
                        .totalEmployees(0)
                        .teams(new ArrayList<>())
                        .build();
                    managerStatsMap.put(managerId, stats);
                }
                
                // Count members in this team
                int memberCount = reportingLineRepository.countActiveByTeamAssignmentId(team.getId());
                
                stats.setTotalTeams(stats.getTotalTeams() + 1);
                stats.setTotalEmployees(stats.getTotalEmployees() + memberCount);
                
                stats.getTeams().add(TeamSummaryDTO.builder()
                    .teamId(team.getId())
                    .teamName(team.getTeamName())
                    .memberCount(memberCount)
                    .status(team.getStatus().toString())
                    .build());
                
                log.info("Added team '{}' for manager {}, member count: {}", 
                    team.getTeamName(), manager.getStaffName(), memberCount);
            }
            
            result = new ArrayList<>(managerStatsMap.values());
            log.info("Returning {} manager stats", result.size());
            
        } catch (Exception e) {
            log.error("Error getting manager stats: {}", e.getMessage(), e);
        }
        
        return result;
    }

 // Search employee by name or staff number
 public List<EmployeeTeamSearchDTO> searchEmployeeInTeams(String searchTerm) {
     List<EmployeeTeamSearchDTO> results = new ArrayList<>();
     
     // Find employees matching search term
     List<UserEntity> employees = userRepository.findByStaffNameContainingIgnoreCaseOrStaffNoContainingIgnoreCase(
         searchTerm, searchTerm);
     
     for (UserEntity employee : employees) {
         // Find all reporting lines for this employee
         List<ReportingLineEntity> reportingLines = reportingLineRepository
             .findActiveBySubordinateId(employee.getId());
         
         if (!reportingLines.isEmpty()) {
             for (ReportingLineEntity rl : reportingLines) {
                 TeamAssignmentEntity team = rl.getTeamAssignment();
                 if (team != null && !team.getIsDeleted()) {
                     results.add(EmployeeTeamSearchDTO.builder()
                         .employeeId(employee.getId())
                         .employeeName(employee.getStaffName())
                         .employeeStaffNo(employee.getStaffNo())
                         .teamId(team.getId())
                         .teamName(team.getTeamName())
                         .teamStatus(team.getStatus().toString())
                         .managerId(team.getManager().getId())
                         .managerName(team.getManager().getStaffName())
                         .managerStaffNo(team.getManager().getStaffNo())
                         .departmentName(team.getDepartmentName())
                         .build());
                 }
             }
         }
     }
     
     return results;
 }

 // Get filtered assignments with date range
//In TeamAssignmentService.java

public Page<TeamAssignmentResponse> getFilteredTeamAssignments(Pageable pageable,
      String teamName, String departmentName, Long managerId, String status,
      LocalDate fromDate, LocalDate toDate) {
  
  // Convert empty strings to null
  if (teamName != null && teamName.trim().isEmpty()) {
      teamName = null;
  }
  if (departmentName != null && departmentName.trim().isEmpty()) {
      departmentName = null;
  }
  
  // Convert status string to enum
  TeamAssignmentStatus statusEnum = null;
  if (status != null && !status.isEmpty()) {
      try {
          statusEnum = TeamAssignmentStatus.valueOf(status);
      } catch (IllegalArgumentException e) {
          log.warn("Invalid status value: {}", status);
      }
  }
  
  Page<TeamAssignmentEntity> entities = teamAssignmentRepository.findWithFilters(
      teamName, departmentName, managerId, statusEnum, fromDate, toDate, pageable);
  
  return entities.map(this::convertToResponse);
}


//TDS added
//✅ Get all managers for filter dropdown
public List<TeamManagerStatsDTO> getAllManagers() {
 try {
     List<Object[]> results = teamAssignmentRepository.findAllManagersNative();
     List<TeamManagerStatsDTO> managers = new ArrayList<>();
     
     for (Object[] row : results) {
         Long managerId = ((Number) row[0]).longValue();
         String managerName = (String) row[1];
         String managerStaffNo = (String) row[2];
         
         TeamManagerStatsDTO dto = TeamManagerStatsDTO.builder()
             .managerId(managerId)
             .managerName(managerName)
             .managerStaffNo(managerStaffNo)
             .totalTeams(0)
             .totalEmployees(0)
             .teams(new ArrayList<>())
             .build();
         managers.add(dto);
     }
     return managers;
 } catch (Exception e) {
     log.error("Error getting all managers: {}", e.getMessage());
     return new ArrayList<>();
 }
}

//✅ Get managers by department
public List<TeamManagerStatsDTO> getManagersByDepartment(String departmentName) {
 try {
     if (departmentName == null || departmentName.isEmpty()) {
         return getAllManagers();
     }
     
     List<Object[]> results = teamAssignmentRepository.findManagersByDepartmentNative(departmentName);
     List<TeamManagerStatsDTO> managers = new ArrayList<>();
     
     for (Object[] row : results) {
         Long managerId = ((Number) row[0]).longValue();
         String managerName = (String) row[1];
         String managerStaffNo = (String) row[2];
         
         TeamManagerStatsDTO dto = TeamManagerStatsDTO.builder()
             .managerId(managerId)
             .managerName(managerName)
             .managerStaffNo(managerStaffNo)
             .totalTeams(0)
             .totalEmployees(0)
             .teams(new ArrayList<>())
             .build();
         managers.add(dto);
     }
     return managers;
 } catch (Exception e) {
     log.error("Error getting managers by department: {}", e.getMessage());
     return new ArrayList<>();
 }
}

//✅ Get subordinates by primary manager
public List<UserListDTO> getSubordinatesByPrimaryManager(Long managerId) {
 try {
     List<UserEntity> subordinates = teamAssignmentRepository.findSubordinatesByPrimaryManager(managerId);
     return subordinates.stream()
         .map(this::convertToUserDTO)
         .collect(Collectors.toList());
 } catch (Exception e) {
     log.error("Error getting subordinates for manager {}: {}", managerId, e.getMessage());
     return new ArrayList<>();
 }
}
}