package com.spring.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.dto.EmployeePerformanceDTO;
import com.spring.dto.MyPerformanceDTO;
import com.spring.dto.PerformanceHistoryDTO;
import com.spring.model.AppraisalCycleEntity;
import com.spring.model.AppraisalResponseEntity;
import com.spring.model.ReportingLineEntity;
import com.spring.model.SelfAssessmentResponseEntity;
import com.spring.model.SelfAssessmentTemplateEntity;
import com.spring.model.SelfAssessmentTemplateEntity;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalCycleRepository;
import com.spring.repository.AppraisalResponseRepository;
import com.spring.repository.ReportingLineRepository;
import com.spring.repository.SelfAssessmentResponseRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class PerformanceResultService {

    private final UserRepository userRepository;
    private final AppraisalCycleRepository cycleRepository;
    private final AppraisalResponseRepository appraisalResponseRepository;
    private final SelfAssessmentResponseRepository selfAssessmentResponseRepository;
    private final ReportingLineRepository reportingLineRepository;
    private final ModelMapper modelMapper;

    @Transactional(readOnly = true)
    public MyPerformanceDTO getMyPerformance() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));
        
        Long employeeId = currentUser.getId();
        
        log.info("📊 Getting my performance for employee: {} ({})", 
                currentUser.getStaffName(), employeeId);
        
        // ✅ DEBUG: Log user info
        log.info("🔍 User Info - ID: {}, Name: {}, StaffNo: {}", 
                employeeId, currentUser.getStaffName(), currentUser.getStaffNo());
        log.info("🔍 User Position: {}, Department: {}", 
                currentUser.getPosition() != null ? currentUser.getPosition().getName() : "NULL",
                currentUser.getDepartment() != null ? currentUser.getDepartment().getName() : "NULL");
        
        // Get current active cycle
        Optional<AppraisalCycleEntity> activeCycleOpt = cycleRepository.findFirstByStatusOrderByCreatedAtDesc("ACTIVE");
        
        // ✅ DEBUG: Log cycle status
        if (activeCycleOpt.isPresent()) {
            log.info("🔍 Active Cycle Found - ID: {}, Name: {}, Status: {}", 
                    activeCycleOpt.get().getId(), 
                    activeCycleOpt.get().getName(),
                    activeCycleOpt.get().getStatus());
        } else {
            log.warn("⚠️ No active cycle found!");
        }
        
        MyPerformanceDTO.MyCycleDTO currentCycleDTO = null;
        if (activeCycleOpt.isPresent()) {
            AppraisalCycleEntity activeCycle = activeCycleOpt.get();
            
            try {
                Optional<AppraisalResponseEntity> appraisalResponse = 
                    appraisalResponseRepository.findByEmployeeIdAndCycleId(employeeId, activeCycle.getId());
                
                Optional<SelfAssessmentResponseEntity> selfResponse = 
                    selfAssessmentResponseRepository.findByEmployeeIdAndAppraisalCycleId(employeeId, activeCycle.getId());
                
                // ✅ DEBUG: Log response status
                log.info("🔍 Appraisal Response exists: {}", appraisalResponse.isPresent());
                log.info("🔍 Self Assessment Response exists: {}", selfResponse.isPresent());
                
                if (appraisalResponse.isPresent()) {
                    log.info("🔍 Appraisal Score: {}, Status: {}", 
                            appraisalResponse.get().getScorePercentage(),
                            appraisalResponse.get().getStatus());
                }
                if (selfResponse.isPresent()) {
                    log.info("🔍 Self Assessment Score: {}, Status: {}", 
                            selfResponse.get().getScorePercentage(),
                            selfResponse.get().getStatus());
                }
                
                currentCycleDTO = MyPerformanceDTO.MyCycleDTO.builder()
                    .cycleId(activeCycle.getId())
                    .cycleName(activeCycle.getName())
                    .startDate(activeCycle.getStartDate() != null ? activeCycle.getStartDate().toString() : null)
                    .endDate(activeCycle.getEndDate() != null ? activeCycle.getEndDate().toString() : null)
                    .selfAssessmentScore(selfResponse.map(SelfAssessmentResponseEntity::getScorePercentage).orElse(null))
                    .appraisalScore(appraisalResponse.map(AppraisalResponseEntity::getScorePercentage).orElse(null))
                    .performanceLevel(appraisalResponse.map(AppraisalResponseEntity::getStatus).orElse(null))
                    .managerComment(selfResponse.map(SelfAssessmentResponseEntity::getManagerComments).orElse(null))
                    .selfAssessmentResponseId(selfResponse.map(SelfAssessmentResponseEntity::getId).orElse(null))
                    .appraisalResponseId(appraisalResponse.map(AppraisalResponseEntity::getId).orElse(null))
                    .selfAssessmentTemplateId(selfResponse.map(s -> {
                        if (s.getTemplate() != null) {
                            return s.getTemplate().getId();
                        }
                        return null;
                    }).orElse(null))
                    .build();
            } catch (Exception e) {
                log.error("❌ Error building current cycle DTO: {}", e.getMessage(), e);
                currentCycleDTO = null;
            }
        }
        
        // Get history (all completed/closed cycles with responses)
        List<PerformanceHistoryDTO> history = new ArrayList<>();
        try {
            history = getPerformanceHistory(employeeId);
            log.info("📜 Found {} history records", history.size());
        } catch (Exception e) {
            log.error("❌ Error getting performance history: {}", e.getMessage(), e);
            history = new ArrayList<>();
        }
        
        // ✅ DEBUG: Log final DTO values before return
        log.info("📊 Final DTO - Name: {}, StaffNo: {}, Position: {}, Department: {}", 
                currentUser.getStaffName(),
                currentUser.getStaffNo(),
                currentUser.getPosition() != null ? currentUser.getPosition().getName() : "NULL",
                currentUser.getDepartment() != null ? currentUser.getDepartment().getName() : "NULL");
        
        if (currentCycleDTO != null) {
            log.info("📊 Current Cycle - Name: {}, SelfScore: {}, AppraisalScore: {}", 
                    currentCycleDTO.getCycleName(),
                    currentCycleDTO.getSelfAssessmentScore(),
                    currentCycleDTO.getAppraisalScore());
        } else {
            log.info("📊 No current cycle data");
        }
        
        log.info("📊 History count: {}", history.size());
        
        return MyPerformanceDTO.builder()
            .employeeId(employeeId)
            .employeeName(currentUser.getStaffName() != null ? currentUser.getStaffName() : "N/A")
            .employeeStaffNo(currentUser.getStaffNo() != null ? currentUser.getStaffNo() : "N/A")
            .positionName(currentUser.getPosition() != null ? currentUser.getPosition().getName() : null)
            .departmentName(currentUser.getDepartment() != null ? currentUser.getDepartment().getName() : null)
            .currentCycle(currentCycleDTO)
            .history(history)
            .build();
    }

    /**
     * Get performance history for a specific employee
     */
//    @Transactional(readOnly = true)
//    public List<PerformanceHistoryDTO> getPerformanceHistory(Long employeeId) {
//        log.info("📜 Getting performance history for employee: {}", employeeId);
//        
//        List<AppraisalCycleEntity> closedCycles = cycleRepository.findByStatusOrderByCreatedAtDesc("CLOSED");
//        List<PerformanceHistoryDTO> history = new ArrayList<>();
//        
//        for (AppraisalCycleEntity cycle : closedCycles) {
//            try {
//                Optional<AppraisalResponseEntity> appraisalResponse = 
//                    appraisalResponseRepository.findByEmployeeIdAndCycleId(employeeId, cycle.getId());
//                Optional<SelfAssessmentResponseEntity> selfResponse = 
//                    selfAssessmentResponseRepository.findByEmployeeIdAndAppraisalCycleId(employeeId, cycle.getId());
//                
//                if (appraisalResponse.isPresent() || selfResponse.isPresent()) {
//                    PerformanceHistoryDTO dto = PerformanceHistoryDTO.builder()
//                        .cycleId(cycle.getId())
//                        .cycleName(cycle.getName())
//                        .startDate(cycle.getStartDate().toString())
//                        .endDate(cycle.getEndDate().toString())
//                        .selfAssessmentScore(selfResponse.map(s -> s.getScorePercentage().doubleValue()).orElse(null))
//                        .appraisalScore(appraisalResponse.map(a -> a.getScorePercentage().doubleValue()).orElse(null))
//                        .finalScore(appraisalResponse.map(a -> a.getScorePercentage().doubleValue()).orElse(null))
//                        .performanceLevel(appraisalResponse.map(AppraisalResponseEntity::getStatus).orElse(null))
//                        .appraisalResponseId(appraisalResponse.map(AppraisalResponseEntity::getId).orElse(null))
//                        .selfAssessmentResponseId(selfResponse.map(SelfAssessmentResponseEntity::getId).orElse(null))
//                        .selfAssessmentTemplateId(selfResponse.map(SelfAssessmentResponseEntity::getTemplate).map(SelfAssessmentTemplateEntity::getId).orElse(null))
//                        // ✅ Get manager comment from SELF ASSESSMENT response
//                        .managerComment(selfResponse.map(SelfAssessmentResponseEntity::getManagerComments).orElse(null))
//                        .build();
//                    
//                    history.add(dto);
//                }
//            } catch (Exception e) {
//                log.error("❌ Error processing cycle {}: {}", cycle.getId(), e.getMessage());
//            }
//        }
//        
//        return history;
//    }
    @Transactional(readOnly = true)
    public List<PerformanceHistoryDTO> getPerformanceHistory(Long employeeId) {
        log.info("📜 Getting performance history for employee: {}", employeeId);
        
        List<PerformanceHistoryDTO> history = new ArrayList<>();
        
        try {
            // Get all cycles that are CLOSED
            List<AppraisalCycleEntity> closedCycles = cycleRepository.findByStatusOrderByCreatedAtDesc("CLOSED");
            
            log.info("🔍 Found {} closed cycles", closedCycles.size());
            
            for (AppraisalCycleEntity cycle : closedCycles) {
                try {
                    Optional<AppraisalResponseEntity> appraisalResponse = 
                        appraisalResponseRepository.findByEmployeeIdAndCycleId(employeeId, cycle.getId());
                    Optional<SelfAssessmentResponseEntity> selfResponse = 
                        selfAssessmentResponseRepository.findByEmployeeIdAndAppraisalCycleId(employeeId, cycle.getId());
                    
                    if (appraisalResponse.isPresent() || selfResponse.isPresent()) {
                        PerformanceHistoryDTO dto = PerformanceHistoryDTO.builder()
                            .cycleId(cycle.getId())
                            .cycleName(cycle.getName())
                            .startDate(cycle.getStartDate() != null ? cycle.getStartDate().toString() : null)
                            .endDate(cycle.getEndDate() != null ? cycle.getEndDate().toString() : null)
                            .selfAssessmentScore(selfResponse.map(s -> {
                                if (s.getScorePercentage() != null) {
                                    return s.getScorePercentage().doubleValue();
                                }
                                return null;
                            }).orElse(null))
                            .appraisalScore(appraisalResponse.map(a -> {
                                if (a.getScorePercentage() != null) {
                                    return a.getScorePercentage().doubleValue();
                                }
                                return null;
                            }).orElse(null))
                            .finalScore(appraisalResponse.map(a -> {
                                if (a.getScorePercentage() != null) {
                                    return a.getScorePercentage().doubleValue();
                                }
                                return null;
                            }).orElse(null))
                            .performanceLevel(appraisalResponse.map(AppraisalResponseEntity::getStatus).orElse(null))
                            .appraisalResponseId(appraisalResponse.map(AppraisalResponseEntity::getId).orElse(null))
                            .selfAssessmentResponseId(selfResponse.map(SelfAssessmentResponseEntity::getId).orElse(null))
                            .selfAssessmentTemplateId(selfResponse.map(s -> {
                                if (s.getTemplate() != null) {
                                    return s.getTemplate().getId();
                                }
                                return null;
                            }).orElse(null))
                            .managerComment(selfResponse.map(SelfAssessmentResponseEntity::getManagerComments).orElse(null))
                            .build();
                        
                        history.add(dto);
                        log.info("✅ Added history for cycle: {}", cycle.getName());
                    }
                } catch (Exception e) {
                    log.error("❌ Error processing cycle {}: {}", cycle.getId(), e.getMessage());
                }
            }
        } catch (Exception e) {
            log.error("❌ Error getting closed cycles: {}", e.getMessage());
        }
        
        log.info("📜 Total history records: {}", history.size());
        return history;
    }
    /**
     * Get team performance (for managers)
     */
    @Transactional(readOnly = true)
    public List<EmployeePerformanceDTO> getTeamPerformance(Long cycleId) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        log.info("👥 Getting team performance for manager: {}", currentUser.getStaffName());
        
        // ✅ Get subordinates from ReportingLineRepository instead
        List<ReportingLineEntity> reportingLines = reportingLineRepository.findByManagerId(currentUser.getId());
        
        if (reportingLines.isEmpty()) {
            log.info("No subordinates found for manager: {}", currentUser.getStaffName());
            return new ArrayList<>();
        }
        
        List<UserEntity> subordinates = reportingLines.stream()
                .map(ReportingLineEntity::getSubordinate)
                .collect(Collectors.toList());
        
        Long targetCycleId = cycleId;
        if (targetCycleId == null) {
            Optional<AppraisalCycleEntity> activeCycle = cycleRepository.findFirstByStatusOrderByCreatedAtDesc("ACTIVE");
            if (activeCycle.isPresent()) {
                targetCycleId = activeCycle.get().getId();
            }
        }
        
        final Long finalCycleId = targetCycleId;
        List<EmployeePerformanceDTO> result = new ArrayList<>();
        
        for (UserEntity subordinate : subordinates) {
            try {
                EmployeePerformanceDTO dto = getEmployeePerformance(subordinate.getId(), finalCycleId);
                if (dto != null) {
                    result.add(dto);
                }
            } catch (Exception e) {
                log.error("Error getting performance for employee {}: {}", subordinate.getId(), e.getMessage());
            }
        }
        return result;
    }
    /**
     * Get all employees performance (for HR/Admin)
     */
    @Transactional(readOnly = true)
    public List<EmployeePerformanceDTO> getAllPerformance(Long cycleId, Long departmentId, Long positionId) {
        log.info("🏢 Getting all performance - cycle: {}, dept: {}, pos: {}", cycleId, departmentId, positionId);
        
        // Build query to get employees based on filters
        List<UserEntity> employees;
        
        if (departmentId != null && positionId != null) {
            employees = userRepository.findByDepartmentIdAndPositionId(departmentId, positionId);
        } else if (departmentId != null) {
            employees = userRepository.findByDepartmentId(departmentId);
        } else if (positionId != null) {
            employees = userRepository.findByPositionId(positionId);
        } else {
            employees = userRepository.findAll();
        }
        
        Long targetCycleId = cycleId;
        if (targetCycleId == null) {
            Optional<AppraisalCycleEntity> activeCycle = cycleRepository.findFirstByStatusOrderByCreatedAtDesc("ACTIVE");
            if (activeCycle.isPresent()) {
                targetCycleId = activeCycle.get().getId();
            }
        }
        
        final Long finalCycleId = targetCycleId;
        List<EmployeePerformanceDTO> result = new ArrayList<>();
        
        for (UserEntity employee : employees) {
            try {
                EmployeePerformanceDTO dto = getEmployeePerformance(employee.getId(), finalCycleId);
                if (dto != null) {
                    result.add(dto);
                }
            } catch (Exception e) {
                log.error("Error getting performance for employee {}: {}", employee.getId(), e.getMessage());
            }
        }
        
        return result;
    }

    /**
     * Get single employee performance detail
     */
    @Transactional(readOnly = true)
    public EmployeePerformanceDTO getEmployeePerformance(Long employeeId, Long cycleId) {
        UserEntity employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found: " + employeeId));
        
        Long targetCycleId = cycleId;
        if (targetCycleId == null) {
            Optional<AppraisalCycleEntity> activeCycle = cycleRepository.findFirstByStatusOrderByCreatedAtDesc("ACTIVE");
            if (activeCycle.isPresent()) {
                targetCycleId = activeCycle.get().getId();
            }
        }
        
        if (targetCycleId == null) {
            return null;
        }
        
        Optional<AppraisalResponseEntity> appraisalResponse = 
            appraisalResponseRepository.findByEmployeeIdAndCycleId(employeeId, targetCycleId);
        Optional<SelfAssessmentResponseEntity> selfResponse = 
            selfAssessmentResponseRepository.findByEmployeeIdAndAppraisalCycleId(employeeId, targetCycleId);
        
        return EmployeePerformanceDTO.builder()
            .employeeId(employeeId)
            .employeeName(employee.getStaffName())
            .employeeStaffNo(employee.getStaffNo())
            .positionName(employee.getPosition() != null ? employee.getPosition().getName() : null)
            .departmentName(employee.getDepartment() != null ? employee.getDepartment().getName() : null)
            .selfAssessmentScore(selfResponse.map(SelfAssessmentResponseEntity::getScorePercentage).orElse(null))
            .appraisalScore(appraisalResponse.map(AppraisalResponseEntity::getScorePercentage).orElse(null))
            .finalScore(appraisalResponse.map(AppraisalResponseEntity::getScorePercentage).orElse(null))
            .performanceLevel(appraisalResponse.map(AppraisalResponseEntity::getStatus).orElse(null))
            .build();
    }
}