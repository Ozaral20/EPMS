package com.spring.service;

import com.spring.dto.*;

import com.spring.model.*;
import com.spring.repository.*;
import com.spring.utils.ExcelReportUtil;
import com.spring.utils.PdfReportUtil;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.servlet.http.HttpServletRequest;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
public class ReportService {

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private ReportingLineRepository reportingLineRepository;
    
    @Autowired
    private AppraisalCycleRepository appraisalCycleRepository;
    
    @Autowired
    private KpiResultService kpiResultService;
    
    @Autowired
    private AppraisalResponseRepository appraisalResponseRepository;
    
    @Autowired
    private PerformanceImprovementPlanRepository pipRepository;
    
    @Autowired
    private ExcelReportUtil excelReportUtil;
    
    @Autowired
    private PdfReportUtil pdfReportUtil;
    
    @Autowired
    private AuditLogService auditLogService;
    
    @Autowired
    private DepartmentRepository departmentRepository;
    
    @Autowired
    private PositionRepository positionRepository;
    
    @Autowired
    private KpiResultRepository kpiResultRepository;
    
    @Autowired
    private Feedback360ResponseRepository feedback360ResponseRepository;
    
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final int DEFAULT_PAGE_SIZE = 10;
    
    // ==================== ADMIN DASHBOARD TABLE ====================
    
    @Transactional(readOnly = true)
    public AdminReportTableResponseDTO getAdminReportTable(AdminReportFilterRequestDTO filter, int page, int size) {
        log.info("=== GET ADMIN REPORT TABLE START ===");
        log.info("Filter cycleId: {}", filter.getCycleId());
        
        int pageSize = size > 0 ? size : DEFAULT_PAGE_SIZE;
        
        List<UserEntity> employees;
        try {
            employees = getEmployeesByFilters(filter);
            if (employees == null) {
                employees = new ArrayList<>();
            }
        } catch (Exception e) {
            log.error("Error getting employees by filters: {}", e.getMessage(), e);
            employees = new ArrayList<>();
        }
        
        log.info("Found {} employees matching filters", employees.size());
        
        List<AdminReportRowDTO> rows = new ArrayList<>();
        for (UserEntity employee : employees) {
            try {
                AdminReportRowDTO row = buildAdminReportRow(employee, filter.getCycleId(), filter.getStartDate(), filter.getEndDate());
                rows.add(row);
            } catch (Exception e) {
                log.error("Error building row for employee {}: {}", employee.getId(), e.getMessage());
                // Continue with next employee
            }
        }
        
        int totalRecords = rows.size();
        int totalPages = totalRecords > 0 ? (int) Math.ceil((double) totalRecords / pageSize) : 0;
        int startIndex = page * pageSize;
        int endIndex = Math.min(startIndex + pageSize, totalRecords);
        
        List<AdminReportRowDTO> paginatedRows;
        if (startIndex < totalRecords) {
            paginatedRows = rows.subList(startIndex, endIndex);
        } else {
            paginatedRows = new ArrayList<>();
        }
        
        return AdminReportTableResponseDTO.builder()
                .rows(paginatedRows)
                .totalRecords(totalRecords)
                .totalPages(totalPages)
                .currentPage(page)
                .pageSize(pageSize)
                .build();
    }
    
    private List<UserEntity> getEmployeesByFilters(AdminReportFilterRequestDTO filter) {
        Long cycleId = filter.getCycleId();
        LocalDate startDate = filter.getStartDate();
        LocalDate endDate = filter.getEndDate();
        Long departmentId = filter.getDepartmentId();
        Long positionId = filter.getPositionId();
        Long managerId = filter.getManagerId();
        
        List<UserEntity> baseEmployees = new ArrayList<>();
        
        try {
            // PRIORITY 1: If employeeId is specified directly
            if (filter.getEmployeeId() != null && filter.getEmployeeId() > 0) {
                Optional<UserEntity> employee = userRepository.findById(filter.getEmployeeId());
                if (employee.isPresent()) {
                    baseEmployees = Collections.singletonList(employee.get());
                    log.info("Direct employee filter - found employee ID: {}", filter.getEmployeeId());
                }
            } 
            // PRIORITY 2: If managerId is provided (for TEAM permission)
            else if (managerId != null && managerId > 0) {
                List<UserEntity> subordinates = reportingLineRepository.findActiveSubordinatesByManagerId(managerId);
                if (subordinates != null && !subordinates.isEmpty()) {
                    baseEmployees = subordinates;
                    log.info("Manager filter - Manager ID: {}, found {} subordinates", managerId, subordinates.size());
                    // Log subordinate names for debugging
                    for (UserEntity emp : subordinates) {
                        log.debug("  - Subordinate: {} (ID: {})", emp.getStaffName(), emp.getId());
                    }
                } else {
                    log.warn("Manager filter - No subordinates found for manager ID: {}", managerId);
                    // Try alternative method to find team members
                    List<UserEntity> teamMembers = reportingLineRepository.findTeamMembersByManagerId(managerId);
                    if (teamMembers != null && !teamMembers.isEmpty()) {
                        baseEmployees = teamMembers;
                        log.info("Found {} team members via alternative method for manager: {}", teamMembers.size(), managerId);
                    }
                }
            } 
            // PRIORITY 3: Department/Position filters
            else if (departmentId != null || positionId != null) {
                List<UserEntity> employees = userRepository.findEmployeesByFilters(departmentId, positionId);
                if (employees != null) {
                    baseEmployees = employees;
                    log.info("Department/Position filter - departmentId={}, positionId={}, found {} employees", 
                             departmentId, positionId, employees.size());
                }
            }
            // PRIORITY 4: No filters - get all active employees (only for admin)
            else {
                List<UserEntity> allEmployees = userRepository.findAllActiveEmployeesForReport();
                if (allEmployees != null) {
                    baseEmployees = allEmployees;
                    log.info("No filters - returning all {} active employees", allEmployees.size());
                }
            }
        } catch (Exception e) {
            log.error("Error fetching base employees: {}", e.getMessage(), e);
            return new ArrayList<>();
        }
        
        if (baseEmployees.isEmpty()) {
            log.warn("No base employees found for filters: departmentId={}, positionId={}, managerId={}, employeeId={}", 
                     departmentId, positionId, managerId, filter.getEmployeeId());
            return new ArrayList<>();
        }
        
        // If no cycle and no date range, return all base employees
        if (cycleId == null && startDate == null && endDate == null) {
            log.info("No cycle/date filter - returning all {} base employees", baseEmployees.size());
            return baseEmployees;
        }
        
        // Filter employees who have data in the specified period
        Set<Long> employeesWithData = new HashSet<>();
        
        try {
            if (cycleId != null) {
                // Check if cycle exists first
                boolean cycleExists = appraisalCycleRepository.existsById(cycleId);
                if (!cycleExists) {
                    log.warn("Cycle ID {} does not exist!", cycleId);
                    // For manager with team permission, return team members even if cycle doesn't exist
                    if (managerId != null && managerId > 0 && !baseEmployees.isEmpty()) {
                        log.info("Cycle doesn't exist but manager has team - returning all team members");
                        return baseEmployees;
                    }
                    return new ArrayList<>();
                }
                
                // Get employees with data in this cycle
                List<Long> kpiEmployees = kpiResultRepository.findEmployeeIdsByCycleId(cycleId);
                if (kpiEmployees != null) {
                    employeesWithData.addAll(kpiEmployees);
                    log.info("Cycle {}: Found {} employees with KPI data", cycleId, kpiEmployees.size());
                }
                
                List<Long> appraisalEmployees = appraisalResponseRepository.findEmployeeIdsByCycleId(cycleId);
                if (appraisalEmployees != null) {
                    employeesWithData.addAll(appraisalEmployees);
                    log.info("Cycle {}: Found {} employees with Appraisal data", cycleId, appraisalEmployees.size());
                }
                
                List<Long> feedbackEmployees = feedback360ResponseRepository.findEmployeeIdsByCycleId(cycleId);
                if (feedbackEmployees != null) {
                    employeesWithData.addAll(feedbackEmployees);
                    log.info("Cycle {}: Found {} employees with 360 data", cycleId, feedbackEmployees.size());
                }
                
            } else if (startDate != null && endDate != null) {
                LocalDateTime startDateTime = startDate.atStartOfDay();
                LocalDateTime endDateTime = endDate.atTime(23, 59, 59);
                
                List<Long> kpiEmployees = kpiResultRepository.findEmployeeIdsByDateRange(startDateTime, endDateTime);
                if (kpiEmployees != null) employeesWithData.addAll(kpiEmployees);
                
                List<Long> appraisalEmployees = appraisalResponseRepository.findEmployeeIdsByDateRange(startDateTime, endDateTime);
                if (appraisalEmployees != null) employeesWithData.addAll(appraisalEmployees);
                
                List<Long> feedbackEmployees = feedback360ResponseRepository.findEmployeeIdsByDateRange(startDateTime, endDateTime);
                if (feedbackEmployees != null) employeesWithData.addAll(feedbackEmployees);
                
                log.info("Date range {} to {}: Found {} total employees with data", 
                         startDate, endDate, employeesWithData.size());
            }
        } catch (Exception e) {
            log.error("Error fetching employees with data: {}", e.getMessage(), e);
            // For manager with team permission, return team members even if error occurs
            if (managerId != null && managerId > 0 && !baseEmployees.isEmpty()) {
                log.info("Error occurred but manager has team - returning all team members as fallback");
                return baseEmployees;
            }
            return new ArrayList<>();
        }
        
        log.info("Total employees with data for cycle {}: {}", cycleId, employeesWithData.size());
        
        // IMPORTANT: For manager with TEAM permission, if no data found, still return team members
        if (employeesWithData.isEmpty()) {
            if (managerId != null && managerId > 0 && !baseEmployees.isEmpty()) {
                log.info("No data found for cycle {}, but manager ID {} has team members - returning all {} team members with zero scores", 
                         cycleId, managerId, baseEmployees.size());
                return baseEmployees;
            }
            log.warn("No employees have data for cycle {} and no manager filter - returning empty list", cycleId);
            return new ArrayList<>();
        }
        
        // Filter base employees to only those with data
        List<UserEntity> filteredEmployees = baseEmployees.stream()
                .filter(emp -> employeesWithData.contains(emp.getId()))
                .collect(Collectors.toList());
        
        log.info("After filtering: {} employees have data out of {} base employees", 
                 filteredEmployees.size(), baseEmployees.size());
        
        // If manager and filtered list is empty but we have base employees, return base employees
        if (filteredEmployees.isEmpty() && managerId != null && managerId > 0 && !baseEmployees.isEmpty()) {
            log.info("No filtered employees but manager has team members - returning all team members");
            return baseEmployees;
        }
        
        return filteredEmployees;
    }
    
    private AdminReportRowDTO buildAdminReportRow(UserEntity employee, Long cycleId, LocalDate startDate, LocalDate endDate) {
        log.debug("Building report row for employee: {} (ID: {}) with cycleId: {}", employee.getStaffName(), employee.getId(), cycleId);
        
        BigDecimal kpiScore = getKpiScore(employee.getId(), cycleId, startDate, endDate);
        BigDecimal appraisalScore = getAppraisalScore(employee.getId(), cycleId, startDate, endDate);
        BigDecimal feedback360Score = getFeedback360Score(employee.getId(), cycleId, startDate, endDate);
        BigDecimal avgScore = calculateAvgScore(kpiScore, appraisalScore, feedback360Score);
        String pipDisplay = getPipDisplay(employee.getId(), cycleId, startDate, endDate);
        
        log.debug("Employee {} - KPI: {}, Appraisal: {}, Feedback360: {}, Avg: {}", 
                employee.getId(), kpiScore, appraisalScore, feedback360Score, avgScore);
        
        return AdminReportRowDTO.builder()
                .employeeId(employee.getId())
                .staffName(employee.getStaffName())
                .staffNo(employee.getStaffNo())
                .department(employee.getDepartment() != null ? employee.getDepartment().getName() : "N/A")
                .position(employee.getPosition() != null ? employee.getPosition().getName() : "N/A")
                .kpiScore(kpiScore)
                .appraisalScore(appraisalScore)
                .feedback360Score(feedback360Score)
                .pipStatus(pipDisplay.contains("Active") ? "ACTIVE" : "NO_ACTIVE")
                .pipDisplay(pipDisplay)
                .avgScore(avgScore)
                .build();
    }
    
//    private BigDecimal getKpiScore(Long employeeId, Long cycleId, LocalDate startDate, LocalDate endDate) {
//        if (cycleId != null) {
//            log.debug("Getting KPI score for employee {} with cycleId: {}", employeeId, cycleId);
//            return kpiResultRepository.findKpiScoreByEmployeeAndCycle(employeeId, cycleId).orElse(BigDecimal.ZERO);
//        } else if (startDate != null && endDate != null) {
//            log.debug("Getting KPI score for employee {} with date range: {} - {}", employeeId, startDate, endDate);
//            LocalDateTime startDateTime = startDate.atStartOfDay();
//            LocalDateTime endDateTime = endDate.atTime(23, 59, 59);
//            return kpiResultRepository.findAverageKpiScoreByEmployeeAndDateRange(employeeId, startDateTime, endDateTime).orElse(BigDecimal.ZERO);
//        } else {
//            log.debug("Getting average KPI score for employee {} (All Cycles)", employeeId);
//            return kpiResultRepository.findAverageKpiScoreByEmployee(employeeId).orElse(BigDecimal.ZERO);
//        }
//    }
//    
//    private BigDecimal getAppraisalScore(Long employeeId, Long cycleId, LocalDate startDate, LocalDate endDate) {
//        if (cycleId != null) {
//            log.debug("Getting Appraisal score for employee {} with cycleId: {}", employeeId, cycleId);
//            return appraisalResponseRepository.findAppraisalScoreByEmployeeAndCycle(employeeId, cycleId).orElse(BigDecimal.ZERO);
//        } else if (startDate != null && endDate != null) {
//            log.debug("Getting Appraisal score for employee {} with date range: {} - {}", employeeId, startDate, endDate);
//            LocalDateTime startDateTime = startDate.atStartOfDay();
//            LocalDateTime endDateTime = endDate.atTime(23, 59, 59);
//            return appraisalResponseRepository.findAverageAppraisalScoreByEmployeeAndDateRange(employeeId, startDateTime, endDateTime).orElse(BigDecimal.ZERO);
//        } else {
//            log.debug("Getting average Appraisal score for employee {} (All Cycles)", employeeId);
//            return appraisalResponseRepository.findAverageAppraisalScoreByEmployee(employeeId).orElse(BigDecimal.ZERO);
//        }
//    }
    
    private BigDecimal getFeedback360Score(Long employeeId, Long cycleId, LocalDate startDate, LocalDate endDate) {
        Double score = null;
        
        if (cycleId != null) {
            score = feedback360ResponseRepository.getAverageScoreByEmployeeAndCycle(employeeId, cycleId);
            log.debug("Getting 360 score for employee {} with cycleId: {} = {}%", employeeId, cycleId, score);
        } else if (startDate != null && endDate != null) {
            LocalDateTime startDateTime = startDate.atStartOfDay();
            LocalDateTime endDateTime = endDate.atTime(23, 59, 59);
            score = feedback360ResponseRepository.getAverageScoreByEmployeeAndDateRange(employeeId, startDateTime, endDateTime);
            log.debug("Getting 360 score for employee {} with date range: {} - {} = {}%", employeeId, startDate, endDate, score);
        } else {
            score = feedback360ResponseRepository.getAverageScoreByEmployeeAllCycles(employeeId);
            log.debug("Getting average 360 score for employee {} (All Cycles) = {}%", employeeId, score);
        }
        
        if (score == null) {
            log.debug("No 360 score found for employee {}", employeeId);
            return BigDecimal.ZERO;
        }
        
        // calculatedScore is already 0-100, no need to multiply
        return BigDecimal.valueOf(score);
    }
    
    private String getPipDisplay(Long employeeId, Long cycleId, LocalDate startDate, LocalDate endDate) {
        if (cycleId != null) {
            Optional<AppraisalCycleEntity> cycle = appraisalCycleRepository.findById(cycleId);
            if (cycle.isPresent()) {
                List<PerformanceImprovementPlanEntity> activePips = pipRepository.findActivePipByEmployeeAndDateRange(
                        employeeId, cycle.get().getStartDate(), cycle.get().getEndDate());
                if (!activePips.isEmpty()) {
                    return "🟡 Active PIP";
                }
            }
            return "⚪ No Active PIP";
        } else if (startDate != null && endDate != null) {
            List<PerformanceImprovementPlanEntity> activePips = pipRepository.findActivePipByEmployeeAndDateRange(
                    employeeId, startDate, endDate);
            if (!activePips.isEmpty()) {
                return "🟡 Active PIP";
            }
            return "⚪ No Active PIP";
        } else {
            List<PerformanceImprovementPlanEntity> activePips = pipRepository.findActivePipByEmployeeId(employeeId);
            if (!activePips.isEmpty()) {
                return "🟡 Active PIP";
            }
            return "⚪ No Active PIP";
        }
    }
    
    private BigDecimal calculateAvgScore(BigDecimal kpiScore, BigDecimal appraisalScore, BigDecimal feedback360Score) {
        BigDecimal kpi = kpiScore != null ? kpiScore : BigDecimal.ZERO;
        BigDecimal appraisal = appraisalScore != null ? appraisalScore : BigDecimal.ZERO;
        BigDecimal feedback = feedback360Score != null ? feedback360Score : BigDecimal.ZERO;
        return kpi.add(appraisal).add(feedback).divide(BigDecimal.valueOf(3), 2, RoundingMode.HALF_UP);
    }
    
    private static class PipStatusInfo {
        private final String status;
        private final String display;
        public PipStatusInfo(String status, String display) {
            this.status = status;
            this.display = display;
        }
        public String getStatus() { return status; }
        public String getDisplay() { return display; }
    }
    
    // ==================== EMPLOYEE PREVIEW (VIEW BUTTON) ====================
    
    @Transactional(readOnly = true)
    public EmployeeReportPreviewDTO getEmployeePreview(Long employeeId, Long cycleId, LocalDate startDate, LocalDate endDate) {
        log.info("=== getEmployeePreview called ===");
        log.info("employeeId: {}, cycleId: {}, startDate: {}, endDate: {}", employeeId, cycleId, startDate, endDate);
        
        if (cycleId != null) {
            Optional<AppraisalCycleEntity> cycle = appraisalCycleRepository.findById(cycleId);
            if (cycle.isPresent()) {
                startDate = cycle.get().getStartDate();
                endDate = cycle.get().getEndDate();
            }
        }
        
        EmployeeInfoDTO employeeInfo = getEmployeeInfo(employeeId, cycleId);
        KPISectionDTO kpiSection = getKpiSection(employeeId, cycleId);
        AppraisalSectionDTO appraisalSection = getAppraisalSection(employeeId, cycleId);
        PIPSummaryDTO pipSummary = getPipSummary(employeeId, cycleId, startDate, endDate);
        Feedback360SummaryDTO feedback360Summary = getFeedback360Summary(employeeId, cycleId, startDate, endDate);
        
        return EmployeeReportPreviewDTO.builder()
                .employeeInfo(employeeInfo)
                .kpiSection(kpiSection)
                .appraisalSection(appraisalSection)
                .pipSummary(pipSummary)
                .feedback360Summary(feedback360Summary)
                .generatedDate(LocalDateTime.now())
                .generatedDateLabel(LocalDateTime.now().format(DATETIME_FORMATTER))
                .build();
    }
    
    private PIPSummaryDTO getPipSummary(Long employeeId, Long cycleId, LocalDate startDate, LocalDate endDate) {
        List<PerformanceImprovementPlanEntity> activePips = new ArrayList<>();
        
        if (cycleId != null) {
            Optional<AppraisalCycleEntity> cycle = appraisalCycleRepository.findById(cycleId);
            if (cycle.isPresent()) {
                activePips = pipRepository.findActivePipByEmployeeAndDateRange(
                        employeeId, cycle.get().getStartDate(), cycle.get().getEndDate());
            }
        } else if (startDate != null && endDate != null) {
            activePips = pipRepository.findActivePipByEmployeeAndDateRange(employeeId, startDate, endDate);
        } else {
            activePips = pipRepository.findActivePipByEmployeeId(employeeId);
            log.debug("All Cycles - Active PIP count for employee {}: {}", employeeId, activePips.size());
        }
        
        if (activePips.isEmpty()) {
            return PIPSummaryDTO.builder()
                    .hasActivePIP(false)
                    .summaryText("No active Performance Improvement Plan")
                    .build();
        }
        
        PerformanceImprovementPlanEntity pip = activePips.get(0);
        String summaryText = String.format("PIP: %s | Status: %s | Period: %s - %s",
                pip.getTitle(),
                pip.getStatus() != null ? pip.getStatus() : "DRAFT",
                pip.getStartDate().format(DATE_FORMATTER),
                pip.getEndDate().format(DATE_FORMATTER));
        
        return PIPSummaryDTO.builder()
                .hasActivePIP(true)
                .pipTitle(pip.getTitle())
                .pipStatus(pip.getStatus() != null ? pip.getStatus() : "DRAFT")
                .pipStartDate(pip.getStartDate())
                .pipEndDate(pip.getEndDate())
                .progress(null)
                .summaryText(summaryText)
                .build();
    }
    
    private PIPSummaryDTO getPipSummaryWithDateRange(Long employeeId, LocalDate startDate, LocalDate endDate) {
        List<PerformanceImprovementPlanEntity> activePips = new ArrayList<>();
        
        if (startDate != null && endDate != null) {
            activePips = pipRepository.findActivePipByEmployeeAndDateRange(employeeId, startDate, endDate);
        } else {
            activePips = pipRepository.findActivePipByEmployeeId(employeeId);
        }
        
        if (activePips == null || activePips.isEmpty()) {
            return PIPSummaryDTO.builder()
                    .hasActivePIP(false)
                    .summaryText("No active Performance Improvement Plan")
                    .build();
        }
        
        PerformanceImprovementPlanEntity pip = activePips.get(0);
        String summaryText = String.format("PIP: %s | Status: %s | Period: %s - %s",
                pip.getTitle(),
                pip.getStatus() != null ? pip.getStatus() : "DRAFT",
                pip.getStartDate().format(DATE_FORMATTER),
                pip.getEndDate().format(DATE_FORMATTER));
        
        return PIPSummaryDTO.builder()
                .hasActivePIP(true)
                .pipTitle(pip.getTitle())
                .pipStatus(pip.getStatus() != null ? pip.getStatus() : "DRAFT")
                .pipStartDate(pip.getStartDate())
                .pipEndDate(pip.getEndDate())
                .progress(null)
                .summaryText(summaryText)
                .build();
    }
    
    // ==================== EMPLOYEE INFORMATION ====================
    
    private EmployeeInfoDTO getEmployeeInfo(Long employeeId, Long cycleId) {
        UserEntity employee = userRepository.findByIdWithRelationsForReport(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found: " + employeeId));
        
        String managerName = reportingLineRepository.findActiveManagerNameByEmployeeId(employeeId)
                .orElse("N/A");
        
        String cycleName = "";
        String cyclePeriod = "";
        if (cycleId != null) {
            Optional<AppraisalCycleEntity> cycle = appraisalCycleRepository.findByIdForReport(cycleId);
            if (cycle.isPresent()) {
                cycleName = cycle.get().getName();
                cyclePeriod = cycle.get().getStartDate().format(DATE_FORMATTER) + " - " + 
                             cycle.get().getEndDate().format(DATE_FORMATTER);
            }
        }
        
        return EmployeeInfoDTO.builder()
                .employeeId(employee.getId())
                .staffName(employee.getStaffName())
                .staffNo(employee.getStaffNo())
                .position(employee.getPosition() != null ? employee.getPosition().getName() : "N/A")
                .positionLevel(employee.getPosition() != null && employee.getPosition().getLevelCode() != null ? 
                              employee.getPosition().getLevelCode().toString() : "N/A")
                .department(employee.getDepartment() != null ? employee.getDepartment().getName() : "N/A")
                .managerName(managerName)
                .managerId(null)
                .cycleName(cycleName)
                .appraisalPeriod(cyclePeriod)
                .build();
    }
    
    public List<EmployeeInfoDTO> getEmployeesForManager(Long managerId) {
        log.info("=== Getting employees for manager ID: {} ===", managerId);
        
        if (managerId == null || managerId <= 0) {
            log.warn("Invalid manager ID: {}", managerId);
            return new ArrayList<>();
        }
        
        List<UserEntity> subordinates = new ArrayList<>();
        
        try {
            // Try primary method first
            subordinates = reportingLineRepository.findActiveSubordinatesByManagerId(managerId);
            
            if (subordinates == null || subordinates.isEmpty()) {
                log.warn("No active subordinates found for manager ID: {} using primary method", managerId);
                
                // Try alternative method
                subordinates = reportingLineRepository.findTeamMembersByManagerId(managerId);
                
                if (subordinates == null || subordinates.isEmpty()) {
                    log.warn("No team members found for manager ID: {} using alternative method", managerId);
                    
                    // Debug: Check if manager exists
                    Optional<UserEntity> manager = userRepository.findById(managerId);
                    if (manager.isPresent()) {
                        log.info("Manager found: {} (ID: {})", manager.get().getStaffName(), managerId);
                        
                        // Check if there are any reporting lines at all for this manager
                        List<ReportingLineEntity> reportingLines = reportingLineRepository.findActiveByManagerId(managerId);
                        log.info("Total active reporting lines for manager {}: {}", managerId, reportingLines.size());
                        
                        if (!reportingLines.isEmpty()) {
                            log.info("Reporting lines exist but findActiveSubordinatesByManagerId returned empty - checking each line");
                            for (ReportingLineEntity rl : reportingLines) {
                                if (rl.getSubordinate() != null) {
                                    log.info("  - Subordinate: {} (ID: {}, EffectiveTo: {})", 
                                             rl.getSubordinate().getStaffName(), 
                                             rl.getSubordinate().getId(),
                                             rl.getEffectiveTo());
                                }
                            }
                        }
                    } else {
                        log.warn("Manager with ID {} not found in database", managerId);
                    }
                    
                    return new ArrayList<>();
                }
            }
            
            log.info("Found {} subordinates for manager {}", subordinates.size(), managerId);
            
            // Log subordinate details for debugging
            for (UserEntity emp : subordinates) {
                log.debug("  - Subordinate: ID={}, Name={}, Department={}, Position={}", 
                         emp.getId(), 
                         emp.getStaffName(), 
                         emp.getDepartment() != null ? emp.getDepartment().getName() : "N/A",
                         emp.getPosition() != null ? emp.getPosition().getName() : "N/A");
            }
            
        } catch (Exception e) {
            log.error("Error getting employees for manager ID {}: {}", managerId, e.getMessage(), e);
            return new ArrayList<>();
        }
        
        // Convert to DTO
        List<EmployeeInfoDTO> result = subordinates.stream()
                .filter(emp -> emp != null && emp.getIsActive() != null && emp.getIsActive())
                .map(emp -> EmployeeInfoDTO.builder()
                        .employeeId(emp.getId())
                        .staffName(emp.getStaffName())
                        .staffNo(emp.getStaffNo())
                        .position(emp.getPosition() != null ? emp.getPosition().getName() : "N/A")
                        .department(emp.getDepartment() != null ? emp.getDepartment().getName() : "N/A")
                        .build())
                .collect(Collectors.toList());
        
        log.info("Returning {} EmployeeInfoDTO objects for manager {}", result.size(), managerId);
        
        return result;
    }
    
    public List<EmployeeInfoDTO> getAllEmployees() {
        List<UserEntity> employees = userRepository.findAllActiveEmployeesForReport();
        return employees.stream()
                .map(emp -> EmployeeInfoDTO.builder()
                        .employeeId(emp.getId())
                        .staffName(emp.getStaffName())
                        .staffNo(emp.getStaffNo())
                        .position(emp.getPosition() != null ? emp.getPosition().getName() : "N/A")
                        .department(emp.getDepartment() != null ? emp.getDepartment().getName() : "N/A")
                        .build())
                .collect(Collectors.toList());
    }
    
    public List<DepartmentDto> getAllDepartments() {
        List<DepartmentEntity> departments = departmentRepository.findAllActive();
        return departments.stream()
                .map(dept -> DepartmentDto.builder()
                        .id(dept.getId())
                        .code(dept.getCode())
                        .name(dept.getName())
                        .parentDepartmentId(dept.getParentDepartment() != null ? dept.getParentDepartment().getId() : null)
                        .parentDepartmentName(dept.getParentDepartment() != null ? dept.getParentDepartment().getName() : null)
                        .isActive(dept.getIsActive())
                        .build())
                .collect(Collectors.toList());
    }
    
    public List<PositionDto> getAllPositions() {
        List<PositionEntity> positions = positionRepository.findAllActive();
        return positions.stream()
                .map(pos -> PositionDto.builder()
                        .id(pos.getId())
                        .name(pos.getName())
                        .levelCode(pos.getLevelCode() != null ? pos.getLevelCode().toString() : null)
                        .description(pos.getDescription())
                        .isSystem(pos.getIsSystem())
                        .isActive(pos.getIsActive())
                        .build())
                .collect(Collectors.toList());
    }
    
    public List<PositionDto> getPositionsByDepartment(Long departmentId) {
        List<PositionEntity> positions = positionRepository.findByDepartmentId(departmentId);
        return positions.stream()
                .map(pos -> PositionDto.builder()
                        .id(pos.getId())
                        .name(pos.getName())
                        .levelCode(pos.getLevelCode() != null ? pos.getLevelCode().toString() : null)
                        .description(pos.getDescription())
                        .isSystem(pos.getIsSystem())
                        .isActive(pos.getIsActive())
                        .build())
                .collect(Collectors.toList());
    }
    
    public boolean isManagerOf(Long managerId, Long employeeId) {
        return reportingLineRepository.isManagerOf(managerId, employeeId);
    }
    
    // ==================== KPI SECTION ====================
    
    private KPISectionDTO getKpiSection(Long employeeId, Long cycleId) {
        List<KpiResultEntity> results = new ArrayList<>();
        
        if (cycleId != null) {
            KpiResultEntity kpiResult = kpiResultService.getByEmployeeAndCycle(employeeId, cycleId);
            if (kpiResult != null) {
                results.add(kpiResult);
            }
        } else {
            results = kpiResultRepository.findAllByEmployeeId(employeeId);
            log.debug("All Cycles - Found {} KPI results for employee {}", results.size(), employeeId);
        }
        
        if (results.isEmpty()) {
            KPISectionDTO emptyDto = KPISectionDTO.builder()
                    .kpiItems(new ArrayList<>())
                    .totalKpiScore(BigDecimal.ZERO)
                    .totalKpiScoreLabel("0 %")
                    .build();
            emptyDto.setTemplateGroups(new ArrayList<>());
            return emptyDto;
        }
        
        List<KPIItemDTO> allKpiItems = new ArrayList<>();
        Map<String, List<KPIItemDTO>> templateGroupMap = new LinkedHashMap<>();
        Map<String, BigDecimal> templateTotalScoreMap = new LinkedHashMap<>();
        
        // Store template total scores from database
        for (KpiResultEntity result : results) {
            String templateName = getTemplateNameFromResult(result);
            BigDecimal templateTotalScore = result.getTotalScore() != null ? result.getTotalScore() : BigDecimal.ZERO;
            templateTotalScoreMap.put(templateName, templateTotalScore);
            
            if (result.getResultDetails() != null) {
                for (KpiResultDetailEntity detail : result.getResultDetails()) {
                    KPIItemDTO item = KPIItemDTO.builder()
                            .kpiName(getKpiNameFromDetail(detail))
                            .category(getCategoryFromDetail(detail))
                            .unit(getUnitFromDetail(detail))
                            .target(getTargetFromDetail(detail))
                            .actual(detail.getActualValue())
                            .scorePercent(detail.getScorePercent())
                            .weightPercent(getWeightFromDetail(detail))
                            .weightedScore(detail.getWeightedScore())
                            .templateName(templateName)
                            .build();
                    
                    allKpiItems.add(item);
                    templateGroupMap.computeIfAbsent(templateName, k -> new ArrayList<>()).add(item);
                }
            }
        }
        
        // Build template groups with database total_score
        List<KPITemplateGroupDTO> templateGroups = new ArrayList<>();
        for (Map.Entry<String, List<KPIItemDTO>> entry : templateGroupMap.entrySet()) {
            String templateName = entry.getKey();
            BigDecimal templateTotal = templateTotalScoreMap.getOrDefault(templateName, BigDecimal.ZERO);
            
            KPITemplateGroupDTO group = KPITemplateGroupDTO.builder()
                    .templateName(templateName)
                    .kpiItems(entry.getValue())
                    .templateTotalScore(templateTotal)
                    .templateTotalScoreLabel(templateTotal + " %")
                    .build();
            templateGroups.add(group);
        }
        
        // Calculate overall total KPI score (Simple Average of template total scores)
        BigDecimal overallTotal = BigDecimal.ZERO;
        if (!templateTotalScoreMap.isEmpty()) {
            BigDecimal sum = BigDecimal.ZERO;
            for (BigDecimal score : templateTotalScoreMap.values()) {
                sum = sum.add(score);
            }
            overallTotal = sum.divide(BigDecimal.valueOf(templateTotalScoreMap.size()), 2, RoundingMode.HALF_UP);
        }
        
        KPISectionDTO result = KPISectionDTO.builder()
                .kpiItems(allKpiItems)
                .totalKpiScore(overallTotal)
                .totalKpiScoreLabel(overallTotal + " %")
                .build();
        result.setTemplateGroups(templateGroups);
        
        return result;
    }

    // Helper method to get template name from KpiResultEntity
    private String getTemplateNameFromResult(KpiResultEntity result) {
        if (result.getTemplate() != null) {
            return result.getTemplate().getName();
        }
        if (result.getAssignment() != null && result.getAssignment().getTemplate() != null) {
            return result.getAssignment().getTemplate().getName();
        }
        return "KPI Performance";
    }
    
    private BigDecimal calculateTemplateTotal(List<KPIItemDTO> kpiItems) {
        BigDecimal totalWeighted = BigDecimal.ZERO;
        BigDecimal totalWeight = BigDecimal.ZERO;
        
        for (KPIItemDTO item : kpiItems) {
            if (item.getWeightedScore() != null && item.getWeightPercent() != null) {
                totalWeighted = totalWeighted.add(item.getWeightedScore());
                totalWeight = totalWeight.add(item.getWeightPercent());
            }
        }
        
        if (totalWeight.compareTo(BigDecimal.ZERO) > 0) {
            return totalWeighted.multiply(BigDecimal.valueOf(100))
                    .divide(totalWeight, 2, RoundingMode.HALF_UP);
        }
        return BigDecimal.ZERO;
    }
    
    private String getTemplateNameFromDetail(KpiResultDetailEntity detail) {
        if (detail.getCustomDetail() != null && detail.getCustomDetail().getAssignment() != null 
                && detail.getCustomDetail().getAssignment().getTemplate() != null) {
            return detail.getCustomDetail().getAssignment().getTemplate().getName();
        }
        if (detail.getTemplateDetail() != null && detail.getTemplateDetail().getTemplate() != null) {
            return detail.getTemplateDetail().getTemplate().getName();
        }
        return "KPI Performance";
    }
    
    // ==================== APPRAISAL SECTION ====================
    
    private AppraisalSectionDTO getAppraisalSection(Long employeeId, Long cycleId) {
        List<AppraisalResponseEntity> responses = new ArrayList<>();
        
        if (cycleId != null) {
            // Get all responses for this cycle (multiple managers can comment)
            responses = appraisalResponseRepository.findAllByEmployeeIdAndCycleId(employeeId, cycleId);
            log.debug("Cycle {} - Found {} Appraisal responses for employee {}", cycleId, responses.size(), employeeId);
        } else {
            responses = appraisalResponseRepository.findAllByEmployeeId(employeeId);
            log.debug("All Cycles - Found {} Appraisal responses for employee {}", responses.size(), employeeId);
        }
        
        if (responses.isEmpty()) {
            return AppraisalSectionDTO.builder()
                    .appraisalItems(new ArrayList<>())
                    .totalAppraisalScore(BigDecimal.ZERO)
                    .totalAppraisalScoreLabel("0 %")
                    .build();
        }
        
        List<AppraisalItemDTO> allAppraisalItems = new ArrayList<>();
        BigDecimal totalScore = BigDecimal.ZERO;
        int validCount = 0;
        
        for (AppraisalResponseEntity response : responses) {
            String cycleName = response.getAppraisalCycle() != null ? response.getAppraisalCycle().getName() : "";
            String managerName = response.getManager() != null ? response.getManager().getStaffName() : "";
            
            // Create one item per manager comment
            String criteriaDisplay = String.format("%s - %s", cycleName, managerName);
            
            AppraisalItemDTO item = AppraisalItemDTO.builder()
                    .criteriaName(criteriaDisplay)
                    
                    .managerComment(response.getComments())
                    .build();
            allAppraisalItems.add(item);
            
            if (response.getScorePercentage() != null) {
                totalScore = totalScore.add(response.getScorePercentage());
                validCount++;
            }
        }
        
        BigDecimal avgScore = validCount > 0 ? totalScore.divide(BigDecimal.valueOf(validCount), 2, RoundingMode.HALF_UP) : BigDecimal.ZERO;
        
        return AppraisalSectionDTO.builder()
                .appraisalItems(allAppraisalItems)
                .totalAppraisalScore(avgScore)
                .totalAppraisalScoreLabel(avgScore + " %")
                .build();
    }
    
    // ==================== FILTER DROPDOWNS ====================
    
    public List<CycleOptionDTO> getAvailableCycles() {
        return appraisalCycleRepository.findAllCycleOptions();
    }
    
    public List<Integer> getAvailableYears() {
        return appraisalCycleRepository.findAllOrderByStartDateDesc()
                .stream()
                .map(cycle -> cycle.getStartDate().getYear())
                .distinct()
                .sorted((a, b) -> b - a)
                .collect(Collectors.toList());
    }
    
    // ==================== HELPER METHODS ====================
    
    private String getKpiNameFromDetail(KpiResultDetailEntity detail) {
        if (detail.getCustomDetail() != null && detail.getCustomDetail().getKpiName() != null) {
            return detail.getCustomDetail().getKpiName();
        }
        if (detail.getTemplateDetail() != null && detail.getTemplateDetail().getKpiName() != null) {
            return detail.getTemplateDetail().getKpiName();
        }
        return "N/A";
    }
    
    private String getCategoryFromDetail(KpiResultDetailEntity detail) {
        if (detail.getCustomDetail() != null && detail.getCustomDetail().getCategory() != null) {
            return detail.getCustomDetail().getCategory();
        }
        if (detail.getTemplateDetail() != null && detail.getTemplateDetail().getCategoryName() != null) {
            return detail.getTemplateDetail().getCategoryName();
        }
        return "General";
    }
    
    private BigDecimal getWeightFromDetail(KpiResultDetailEntity detail) {
        if (detail.getCustomDetail() != null && detail.getCustomDetail().getWeightPercent() != null) {
            return detail.getCustomDetail().getWeightPercent();
        }
        if (detail.getTemplateDetail() != null && detail.getTemplateDetail().getWeightPercent() != null) {
            return detail.getTemplateDetail().getWeightPercent();
        }
        return BigDecimal.ZERO;
    }
    
    private String getUnitFromDetail(KpiResultDetailEntity detail) {
        if (detail.getCustomDetail() != null && detail.getCustomDetail().getUnit() != null) {
            return detail.getCustomDetail().getUnit();
        }
        if (detail.getTemplateDetail() != null) {
            if (detail.getTemplateDetail().getUnitName() != null && !detail.getTemplateDetail().getUnitName().isEmpty()) {
                return detail.getTemplateDetail().getUnitName();
            }
            if (detail.getTemplateDetail().getUnit() != null && detail.getTemplateDetail().getUnit().getName() != null) {
                return detail.getTemplateDetail().getUnit().getName();
            }
        }
        return "N/A";
    }
    
    private BigDecimal getTargetFromDetail(KpiResultDetailEntity detail) {
        if (detail.getCustomDetail() != null && detail.getCustomDetail().getTargetValue() != null) {
            return detail.getCustomDetail().getTargetValue();
        }
        if (detail.getTemplateDetail() != null && detail.getTemplateDetail().getTargetValue() != null) {
            return detail.getTemplateDetail().getTargetValue();
        }
        return BigDecimal.ZERO;
    }
    
    // ==================== MAIN REPORT GENERATION ====================
    
    @Transactional(readOnly = true)
    public EmployeePerformanceReportDTO generatePerformanceReport(ReportFilterRequestDTO filter) {
        LocalDate startDate = filter.getStartDate();
        LocalDate endDate = filter.getEndDate();
        
        if (filter.getCycleId() != null) {
            Optional<AppraisalCycleEntity> cycle = appraisalCycleRepository.findById(filter.getCycleId());
            if (cycle.isPresent()) {
                startDate = cycle.get().getStartDate();
                endDate = cycle.get().getEndDate();
            }
        }
        
        EmployeeInfoDTO employeeInfo = getEmployeeInfo(filter.getEmployeeId(), filter.getCycleId());
        KPISectionDTO kpiSection = getKpiSection(filter.getEmployeeId(), filter.getCycleId());
        AppraisalSectionDTO appraisalSection = getAppraisalSection(filter.getEmployeeId(), filter.getCycleId());
        PIPSummaryDTO pipSummary = getPipSummary(filter.getEmployeeId(), filter.getCycleId(), startDate, endDate);
        Feedback360SummaryDTO feedback360Summary = getFeedback360Summary(filter.getEmployeeId(), filter.getCycleId(), startDate, endDate);
        
        return EmployeePerformanceReportDTO.builder()
                .employeeInfo(employeeInfo)
                .kpiSection(kpiSection)
                .appraisalSection(appraisalSection)
                .pipSummary(pipSummary)
                .feedback360Summary(feedback360Summary)
                .generatedDate(LocalDateTime.now())
                .generatedDateLabel(LocalDateTime.now().format(DATETIME_FORMATTER))
                .build();
    }
    
    private Feedback360SummaryDTO getFeedback360Summary(Long employeeId, Long cycleId, LocalDate startDate, LocalDate endDate) {
        Double avgScore = null;
        Integer providerCount = 0;
        
        if (cycleId != null) {
            avgScore = feedback360ResponseRepository.getAverageScoreByEmployeeAndCycle(employeeId, cycleId);
            providerCount = feedback360ResponseRepository.countProvidersByEmployeeAndCycle(employeeId, cycleId);
            log.debug("Cycle {} - Avg score: {}%, Provider count: {}", cycleId, avgScore, providerCount);
        } else if (startDate != null && endDate != null) {
            LocalDateTime startDateTime = startDate.atStartOfDay();
            LocalDateTime endDateTime = endDate.atTime(23, 59, 59);
            avgScore = feedback360ResponseRepository.getAverageScoreByEmployeeAndDateRange(employeeId, startDateTime, endDateTime);
            providerCount = feedback360ResponseRepository.countProvidersByEmployeeAndDateRange(employeeId, startDateTime, endDateTime);
            log.debug("Date range - Avg score: {}%, Provider count: {}", avgScore, providerCount);
        } else {
            avgScore = feedback360ResponseRepository.getAverageScoreByEmployeeAllCycles(employeeId);
            providerCount = feedback360ResponseRepository.countProvidersByEmployeeAllCycles(employeeId);
            log.debug("All Cycles - Avg score: {}%, Provider count: {}", avgScore, providerCount);
        }
        
        if (avgScore == null || providerCount == null || providerCount == 0) {
            return Feedback360SummaryDTO.builder()
                    .averageScore(BigDecimal.ZERO)
                    .providerCount(0)
                    .summaryText("No 360 feedback data available")
                    .build();
        }
        
        BigDecimal score = BigDecimal.valueOf(avgScore);
        String summaryText = String.format("Average Score: %.0f%% | Based on %d feedback provider(s)", 
                score, providerCount);
        
        return Feedback360SummaryDTO.builder()
                .averageScore(score)
                .providerCount(providerCount)
                .summaryText(summaryText)
                .build();
    }
    
    private Feedback360SummaryDTO getFeedback360SummaryLegacy(Long employeeId, Long cycleId) {
        if (cycleId == null) {
            return Feedback360SummaryDTO.builder()
                    .averageRating(BigDecimal.ZERO)
                    .averageScore(BigDecimal.ZERO)
                    .providerCount(0)
                    .summaryText("No 360 feedback data available for this cycle")
                    .build();
        }
        
        Double avgRating = feedback360ResponseRepository.getAverageScoreByEmployeeAndCycle(employeeId, cycleId);
        Integer providerCount = feedback360ResponseRepository.countProvidersByEmployeeAndCycle(employeeId, cycleId);
        
        if (avgRating == null || providerCount == null || providerCount == 0) {
            return Feedback360SummaryDTO.builder()
                    .averageRating(BigDecimal.ZERO)
                    .averageScore(BigDecimal.ZERO)
                    .providerCount(0)
                    .summaryText("No 360 feedback submitted for this cycle")
                    .build();
        }
        
        BigDecimal rating = BigDecimal.valueOf(avgRating);
        BigDecimal score = rating.multiply(BigDecimal.valueOf(20));
        
        String summaryText = String.format("Average Rating: %.1f / 5 (%.0f%%) | Based on %d feedback provider(s)",
                rating, score, providerCount);
        
        return Feedback360SummaryDTO.builder()
                .averageRating(rating)
                .averageScore(score)
                .providerCount(providerCount)
                .summaryText(summaryText)
                .build();
    }
    
    @Transactional
    public EmployeePerformanceReportDTO previewReport(ReportFilterRequestDTO filter, 
                                                       UserEntity currentUser, 
                                                       HttpServletRequest request) {
        EmployeePerformanceReportDTO report = generatePerformanceReport(filter);
        
        if (currentUser != null) {
            try {
                auditLogService.logWithDetailsAndRequest(
                        currentUser,
                        "REPORT",
                        "VIEW",
                        filter.getEmployeeId(),
                        null,
                        String.format("{\"employeeId\":%d,\"cycleId\":%d}",
                                filter.getEmployeeId(), filter.getCycleId()),
                        "User previewed performance summary report",
                        request
                );
            } catch (Exception e) {
                log.error("Failed to save audit log: {}", e.getMessage());
            }
        }
        return report;
    }
    
    public List<EmployeeInfoDTO> getEmployeesByDepartment(Long departmentId) {
        List<UserEntity> employees = userRepository.findByDepartmentId(departmentId);
        return employees.stream()
                .filter(emp -> emp.getIsActive() != null && emp.getIsActive())
                .map(emp -> EmployeeInfoDTO.builder()
                        .employeeId(emp.getId())
                        .staffName(emp.getStaffName())
                        .staffNo(emp.getStaffNo())
                        .position(emp.getPosition() != null ? emp.getPosition().getName() : "N/A")
                        .department(emp.getDepartment() != null ? emp.getDepartment().getName() : "N/A")
                        .build())
                .collect(Collectors.toList());
    }
    
    public List<EmployeeInfoDTO> getEmployeesByPosition(Long positionId) {
        List<UserEntity> employees = userRepository.findByPositionId(positionId);
        return employees.stream()
                .filter(emp -> emp.getIsActive() != null && emp.getIsActive())
                .map(emp -> EmployeeInfoDTO.builder()
                        .employeeId(emp.getId())
                        .staffName(emp.getStaffName())
                        .staffNo(emp.getStaffNo())
                        .position(emp.getPosition() != null ? emp.getPosition().getName() : "N/A")
                        .department(emp.getDepartment() != null ? emp.getDepartment().getName() : "N/A")
                        .build())
                .collect(Collectors.toList());
    }
    
    @Transactional
    public byte[] exportToExcel(ReportFilterRequestDTO filter, UserEntity currentUser, HttpServletRequest request) {
        EmployeePerformanceReportDTO report = generatePerformanceReport(filter);
        
        if (currentUser != null) {
            try {
                auditLogService.logWithDetailsAndRequest(
                        currentUser,
                        "REPORT",
                        "EXPORT",
                        filter.getEmployeeId(),
                        null,
                        String.format("{\"employeeId\":%d,\"cycleId\":%d,\"format\":\"EXCEL\"}",
                                filter.getEmployeeId(), filter.getCycleId()),
                        "User exported performance report to Excel",
                        request
                );
            } catch (Exception e) {
                log.error("Failed to save audit log: {}", e.getMessage());
            }
        }
        return excelReportUtil.generatePerformanceReportExcel(report);
    }
    
    @Transactional
    public byte[] exportToPdf(ReportFilterRequestDTO filter, UserEntity currentUser, HttpServletRequest request) {
        EmployeePerformanceReportDTO report = generatePerformanceReport(filter);
        
        if (currentUser != null) {
            try {
                auditLogService.logWithDetailsAndRequest(
                        currentUser,
                        "REPORT",
                        "EXPORT",
                        filter.getEmployeeId(),
                        null,
                        String.format("{\"employeeId\":%d,\"cycleId\":%d,\"format\":\"PDF\"}",
                                filter.getEmployeeId(), filter.getCycleId()),
                        "User exported performance report to PDF",
                        request
                );
            } catch (Exception e) {
                log.error("Failed to save audit log: {}", e.getMessage());
            }
        }
        return pdfReportUtil.generatePerformanceReportPdf(report);
    }
    
    @Transactional
    public byte[] exportTeamToExcel(Long managerId, Long cycleId, UserEntity currentUser, HttpServletRequest request) {
        List<UserEntity> teamMembers = reportingLineRepository.findActiveSubordinatesByManagerId(managerId);
        
        if (teamMembers == null || teamMembers.isEmpty()) {
            throw new RuntimeException("No team members found for manager: " + managerId);
        }
        
        if (currentUser != null) {
            try {
                auditLogService.logWithDetailsAndRequest(
                        currentUser,
                        "REPORT",
                        "BULK_EXPORT",
                        managerId,
                        null,
                        String.format("{\"managerId\":%d,\"cycleId\":%d,\"teamSize\":%d,\"format\":\"EXCEL\"}",
                                managerId, cycleId, teamMembers.size()),
                        "User exported team performance report to Excel",
                        request
                );
            } catch (Exception e) {
                log.error("Failed to save audit log: {}", e.getMessage());
            }
        }
        
        try (Workbook workbook = new XSSFWorkbook()) {
            for (UserEntity member : teamMembers) {
                ReportFilterRequestDTO filter = ReportFilterRequestDTO.builder()
                        .employeeId(member.getId())
                        .cycleId(cycleId)
                        .build();
                
                EmployeePerformanceReportDTO report = generatePerformanceReport(filter);
                
                String sheetName = member.getStaffName();
                if (sheetName.length() > 31) {
                    sheetName = sheetName.substring(0, 31);
                }
                Sheet sheet = workbook.createSheet(sheetName);
                
                int rowNum = 0;
                Row titleRow = sheet.createRow(rowNum++);
                titleRow.createCell(0).setCellValue("Employee Performance Summary Report");
                rowNum++;
                rowNum = addEmployeeInfoToSheet(sheet, rowNum, report);
                rowNum++;
                rowNum = addKpiSectionToSheet(sheet, rowNum, report);
            }
            
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            workbook.write(outputStream);
            return outputStream.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Error exporting team to Excel: " + e.getMessage(), e);
        }
    }
    
    @Transactional
    public byte[] exportTeamToPdf(Long managerId, Long cycleId, UserEntity currentUser, HttpServletRequest request) {
        List<UserEntity> teamMembers = reportingLineRepository.findActiveSubordinatesByManagerId(managerId);
        
        if (teamMembers == null || teamMembers.isEmpty()) {
            throw new RuntimeException("No team members found for manager: " + managerId);
        }
        
        if (currentUser != null) {
            try {
                auditLogService.logWithDetailsAndRequest(
                        currentUser,
                        "REPORT",
                        "BULK_EXPORT",
                        managerId,
                        null,
                        String.format("{\"managerId\":%d,\"cycleId\":%d,\"teamSize\":%d,\"format\":\"PDF\"}",
                                managerId, cycleId, teamMembers.size()),
                        "User exported team performance report to PDF",
                        request
                );
            } catch (Exception e) {
                log.error("Failed to save audit log: {}", e.getMessage());
            }
        }
        
        if (!teamMembers.isEmpty()) {
            ReportFilterRequestDTO filter = ReportFilterRequestDTO.builder()
                    .employeeId(teamMembers.get(0).getId())
                    .cycleId(cycleId)
                    .build();
            return exportToPdf(filter, currentUser, request);
        }
        throw new RuntimeException("No team members found");
    }
    
    @Transactional
    public byte[] exportAdminReportToExcel(AdminReportFilterRequestDTO filter, UserEntity currentUser, HttpServletRequest request) {
        AdminReportTableResponseDTO tableData = getAdminReportTable(filter, 0, Integer.MAX_VALUE);
        
        if (currentUser != null) {
            try {
                auditLogService.logWithDetailsAndRequest(
                        currentUser,
                        "REPORT",
                        "EXPORT",
                        null,
                        null,
                        "{\"reportType\":\"ADMIN_REPORT\",\"format\":\"EXCEL\"}",
                        "Admin exported performance report to Excel",
                        request
                );
            } catch (Exception e) {
                log.error("Failed to save audit log: {}", e.getMessage());
            }
        }
        return excelReportUtil.generateAdminReportExcel(tableData);
    }
    
    @Transactional
    public byte[] exportAdminReportToPdf(AdminReportFilterRequestDTO filter, UserEntity currentUser, HttpServletRequest request) {
        AdminReportTableResponseDTO tableData = getAdminReportTable(filter, 0, Integer.MAX_VALUE);
        
        if (currentUser != null) {
            try {
                auditLogService.logWithDetailsAndRequest(
                        currentUser,
                        "REPORT",
                        "EXPORT",
                        null,
                        null,
                        "{\"reportType\":\"ADMIN_REPORT\",\"format\":\"PDF\"}",
                        "Admin exported performance report to PDF",
                        request
                );
            } catch (Exception e) {
                log.error("Failed to save audit log: {}", e.getMessage());
            }
        }
        return pdfReportUtil.generateAdminReportPdf(tableData);
    }
    
    // ==================== HELPER METHODS FOR EXCEL ====================
    
    private int addEmployeeInfoToSheet(Sheet sheet, int startRow, EmployeePerformanceReportDTO report) {
        int rowNum = startRow;
        Row empLabelRow = sheet.createRow(rowNum++);
        empLabelRow.createCell(0).setCellValue("EMPLOYEE INFORMATION");
        
        Row empNameRow = sheet.createRow(rowNum++);
        empNameRow.createCell(0).setCellValue("Employee Name:");
        empNameRow.createCell(1).setCellValue(report.getEmployeeInfo().getStaffName());
        
        Row empIdRow = sheet.createRow(rowNum++);
        empIdRow.createCell(0).setCellValue("Employee ID:");
        empIdRow.createCell(1).setCellValue(String.valueOf(report.getEmployeeInfo().getEmployeeId()));
        
        Row positionRow = sheet.createRow(rowNum++);
        positionRow.createCell(0).setCellValue("Position:");
        positionRow.createCell(1).setCellValue(report.getEmployeeInfo().getPosition());
        
        Row deptRow = sheet.createRow(rowNum++);
        deptRow.createCell(0).setCellValue("Department:");
        deptRow.createCell(1).setCellValue(report.getEmployeeInfo().getDepartment());
        
        Row managerRow = sheet.createRow(rowNum++);
        managerRow.createCell(0).setCellValue("Manager:");
        managerRow.createCell(1).setCellValue(report.getEmployeeInfo().getManagerName());
        
        Row periodRow = sheet.createRow(rowNum++);
        periodRow.createCell(0).setCellValue("Appraisal Period:");
        periodRow.createCell(1).setCellValue(report.getEmployeeInfo().getAppraisalPeriod());
        return rowNum;
    }
    
    private int addKpiSectionToSheet(Sheet sheet, int startRow, EmployeePerformanceReportDTO report) {
        int rowNum = startRow;
        Row kpiHeaderRow = sheet.createRow(rowNum++);
        kpiHeaderRow.createCell(0).setCellValue("KPI PERFORMANCE SUMMARY");
        
        Row headerRow = sheet.createRow(rowNum++);
        String[] headers = {"KPI Name", "Category", "Unit", "Target", "Actual", "Score (%)", "Weight (%)", "Weighted Score"};
        for (int i = 0; i < headers.length; i++) {
            headerRow.createCell(i).setCellValue(headers[i]);
        }
        
        for (KPIItemDTO kpi : report.getKpiSection().getKpiItems()) {
            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(kpi.getKpiName());
            row.createCell(1).setCellValue(kpi.getCategory());
            row.createCell(2).setCellValue(kpi.getUnit() != null ? kpi.getUnit() : "N/A");
            row.createCell(3).setCellValue(kpi.getTarget() != null ? kpi.getTarget().doubleValue() : 0);
            row.createCell(4).setCellValue(kpi.getActual() != null ? kpi.getActual().doubleValue() : 0);
            row.createCell(5).setCellValue(kpi.getScorePercent() != null ? kpi.getScorePercent().doubleValue() : 0);
            row.createCell(6).setCellValue(kpi.getWeightPercent() != null ? kpi.getWeightPercent().doubleValue() : 0);
            row.createCell(7).setCellValue(kpi.getWeightedScore() != null ? kpi.getWeightedScore().doubleValue() : 0);
        }
        
        rowNum++;
        Row totalRow = sheet.createRow(rowNum++);
        totalRow.createCell(0).setCellValue("TOTAL KPI SCORE:");
        totalRow.createCell(1).setCellValue(report.getKpiSection().getTotalKpiScoreLabel());
        
        return rowNum;
    }
    // ==================== HIGH LOW PERFORMER REPORT SHARED METHODS ====================
    // ဒီ Method တွေက HighLowPerformerReportService က သုံးနိုင်ဖို့ Public လုပ်ထားတယ်
    // လက်ရှိ private method တွေကို မပြောင်းဘူး - wrapper method အသစ်တွေ ထည့်တယ်
    
    /**
     * Get KPI Score for Employee (Public wrapper for HighLowPerformerReportService)
     */
    public BigDecimal getKpiScoreForEmployee(Long employeeId, Long cycleId) {
        return getKpiScore(employeeId, cycleId, null, null);
    }
    
    /**
     * Get Appraisal Score for Employee (Public wrapper for HighLowPerformerReportService)
     */
    public BigDecimal getAppraisalScoreForEmployee(Long employeeId, Long cycleId) {
        return getAppraisalScore(employeeId, cycleId, null, null);
    }
    
    /**
     * Get 360 Feedback Score for Employee (Public wrapper for HighLowPerformerReportService)
     */
    public BigDecimal getFeedback360ScoreForEmployee(Long employeeId, Long cycleId) {
        Double score = feedback360ResponseRepository.getAverageScoreByEmployeeAndCycle(employeeId, cycleId);
        if (score == null) {
            return BigDecimal.ZERO;
        }
        return BigDecimal.valueOf(score);
    }
    
    /**
     * Calculate Average Score for Employee (Public wrapper for HighLowPerformerReportService)
     */
    public BigDecimal calculateAvgScoreForEmployee(Long employeeId, Long cycleId) {
        BigDecimal kpiScore = getKpiScoreForEmployee(employeeId, cycleId);
        BigDecimal appraisalScore = getAppraisalScoreForEmployee(employeeId, cycleId);
        BigDecimal feedback360Score = getFeedback360ScoreForEmployee(employeeId, cycleId);
        
        return calculateAvgScore(kpiScore, appraisalScore, feedback360Score);
    }
    
    /**
     * Get Employee Basic Info for Report (Public wrapper)
     */
 // ReportService.java - getEmployeeSimpleInfo() method
    public EmployeeSimpleInfoDTO getEmployeeSimpleInfo(Long employeeId) {
        UserEntity employee = userRepository.findById(employeeId).orElse(null);
        if (employee == null) return null;
        
        String managerName = reportingLineRepository.findActiveManagerNameByEmployeeId(employeeId)
                .orElse("N/A");
        
        // ✅ Get manager ID
        Long managerId = reportingLineRepository.findActiveManagerIdByEmployeeId(employeeId)
                .orElse(null);
        
        return EmployeeSimpleInfoDTO.builder()
                .employeeId(employee.getId())
                .staffName(employee.getStaffName())
                .staffNo(employee.getStaffNo())
                .position(employee.getPosition() != null ? employee.getPosition().getName() : "N/A")
                .positionLevel(employee.getPosition() != null && employee.getPosition().getLevelCode() != null ? 
                              employee.getPosition().getLevelCode().toString() : "N/A")
                .department(employee.getDepartment() != null ? employee.getDepartment().getName() : "N/A")
                .departmentId(employee.getDepartment() != null ? employee.getDepartment().getId() : null)  // ✅ ADD
                .positionId(employee.getPosition() != null ? employee.getPosition().getId() : null)        // ✅ ADD
                .managerName(managerName)
                .managerId(managerId)  // ✅ ADD
                .build();
    }
    
    /**
     * Get All Employee Data with Avg Scores for a Cycle (Public wrapper)
     * This is the main method that HighLowPerformerReportService will use
     */
//    public List<EmployeePerformanceDataDTO> getEmployeePerformanceDataByCycle(Long cycleId) {
//        log.info("Getting employee performance data for cycle: {}", cycleId);
//        
//        if (cycleId == null) {
//            log.warn("Cycle ID is null, returning empty list");
//            return new ArrayList<>();
//        }
//        
//        // Check if cycle exists
//        Optional<AppraisalCycleEntity> cycleOpt = appraisalCycleRepository.findById(cycleId);
//        if (cycleOpt.isEmpty()) {
//            log.warn("Cycle {} not found", cycleId);
//            return new ArrayList<>();
//        }
//        
//        AppraisalCycleEntity cycle = cycleOpt.get();
//        
//        // Get employees with data in this cycle
//        Set<Long> employeesWithData = new HashSet<>();
//        
//        List<Long> kpiEmployees = kpiResultRepository.findEmployeeIdsByCycleId(cycleId);
//        if (kpiEmployees != null) employeesWithData.addAll(kpiEmployees);
//        
//        List<Long> appraisalEmployees = appraisalResponseRepository.findEmployeeIdsByCycleId(cycleId);
//        if (appraisalEmployees != null) employeesWithData.addAll(appraisalEmployees);
//        
//        List<Long> feedbackEmployees = feedback360ResponseRepository.findEmployeeIdsByCycleId(cycleId);
//        if (feedbackEmployees != null) employeesWithData.addAll(feedbackEmployees);
//        
//        if (employeesWithData.isEmpty()) {
//            log.info("No employees have data for cycle: {}", cycleId);
//            return new ArrayList<>();
//        }
//        
//        // Convert to list of EmployeePerformanceDataDTO
//        List<EmployeePerformanceDataDTO> result = new ArrayList<>();
//        for (Long employeeId : employeesWithData) {
//            try {
//                BigDecimal avgScore = calculateAvgScoreForEmployee(employeeId, cycleId);
//                
//                EmployeeSimpleInfoDTO simpleInfo = getEmployeeSimpleInfo(employeeId);
//                if (simpleInfo == null) continue;
//                
//                EmployeePerformanceDataDTO data = EmployeePerformanceDataDTO.builder()
//                        .employeeId(employeeId)
//                        .staffName(simpleInfo.getStaffName())
//                        .staffNo(simpleInfo.getStaffNo())
//                        .position(simpleInfo.getPosition())
//                        .positionLevel(simpleInfo.getPositionLevel())
//                        .department(simpleInfo.getDepartment())
//                        .managerName(simpleInfo.getManagerName())
//                        .avgScore(avgScore)
//                        // ✅ ADD THESE 3 LINES - IMPORTANT!
//                        .departmentId(simpleInfo.getDepartmentId())
//                        .positionId(simpleInfo.getPositionId())
//                        .managerId(simpleInfo.getManagerId())
//                        .build();
//                
//                result.add(data);
//            } catch (Exception e) {
//                log.error("Error getting performance data for employee {}: {}", employeeId, e.getMessage());
//            }
//        }
//        
//        log.info("Found {} employees with performance data for cycle: {}", result.size(), cycleId);
//        return result;
//    }
    /**
     * Get Cycle Info by ID
     */
    public CycleInfoDTO getCycleInfoById(Long cycleId) {
        if (cycleId == null) {
            return null;
        }
        Optional<AppraisalCycleEntity> cycleOpt = appraisalCycleRepository.findById(cycleId);
        if (cycleOpt.isEmpty()) {
            return null;
        }
        AppraisalCycleEntity cycle = cycleOpt.get();
        return CycleInfoDTO.builder()
                .cycleId(cycle.getId())
                .cycleName(cycle.getName())
                .startDate(cycle.getStartDate())
                .endDate(cycle.getEndDate())
                .status(cycle.getStatus())
                .build();
    }
    
    //AMMA
 // ==================== UPDATED KPI SCORE METHOD (Handles duplicates) ====================

 // ==================== KPI SCORE WITH AVERAGE (Handle duplicates by averaging) ====================

    private BigDecimal getKpiScore(Long employeeId, Long cycleId, LocalDate startDate, LocalDate endDate) {
        if (employeeId == null) {
            log.warn("Employee ID is null, skipping KPI score");
            return BigDecimal.ZERO;
        }
        
        try {
            if (cycleId != null) {
                log.debug("Getting KPI score for employee {} with cycleId: {}", employeeId, cycleId);
                
                // ✅ Use KpiResultRepository (NOT AppraisalResponseRepository)
                List<BigDecimal> scores = kpiResultRepository.findKpiScoresByEmployeeAndCycle(employeeId, cycleId);
                
                if (scores == null || scores.isEmpty()) {
                    log.debug("No KPI score found for employee {} cycle {}", employeeId, cycleId);
                    return BigDecimal.ZERO;
                }
                
                if (scores.size() > 1) {
                    log.warn("Found {} KPI scores for employee {} cycle {}, calculating average", 
                             scores.size(), employeeId, cycleId);
                }
                
                // Calculate average of all scores
                BigDecimal sum = BigDecimal.ZERO;
                int validCount = 0;
                for (BigDecimal score : scores) {
                    if (score != null) {
                        sum = sum.add(score);
                        validCount++;
                    }
                }
                
                if (validCount == 0) {
                    return BigDecimal.ZERO;
                }
                
                return sum.divide(BigDecimal.valueOf(validCount), 2, RoundingMode.HALF_UP);
                
            } else if (startDate != null && endDate != null) {
                LocalDateTime startDateTime = startDate.atStartOfDay();
                LocalDateTime endDateTime = endDate.atTime(23, 59, 59);
                return kpiResultRepository.findAverageKpiScoreByEmployeeAndDateRange(employeeId, startDateTime, endDateTime)
                        .orElse(BigDecimal.ZERO);
            } else {
                return kpiResultRepository.findAverageKpiScoreByEmployee(employeeId).orElse(BigDecimal.ZERO);
            }
            
        } catch (Exception e) {
            log.error("Error getting KPI score for employee {}: {}", employeeId, e.getMessage());
            return BigDecimal.ZERO;
        }
    }

    // ==================== APPRAISAL SCORE WITH AVERAGE (Handle duplicates by averaging) ====================

    private BigDecimal getAppraisalScore(Long employeeId, Long cycleId, LocalDate startDate, LocalDate endDate) {
        if (employeeId == null) {
            log.warn("Employee ID is null, skipping Appraisal score");
            return BigDecimal.ZERO;
        }
        
        try {
            if (cycleId != null) {
                log.debug("Getting Appraisal score for employee {} with cycleId: {}", employeeId, cycleId);
                
                // ✅ Get all scores (including duplicates)
                List<BigDecimal> scores = appraisalResponseRepository.findAppraisalScoresByEmployeeAndCycle(employeeId, cycleId);
                
                if (scores == null || scores.isEmpty()) {
                    log.debug("No Appraisal score found for employee {} cycle {}", employeeId, cycleId);
                    return BigDecimal.ZERO;
                }
                
                if (scores.size() > 1) {
                    log.warn("Found {} Appraisal scores for employee {} cycle {}, calculating average", 
                             scores.size(), employeeId, cycleId);
                }
                
                // ✅ Calculate average of all scores
                BigDecimal sum = BigDecimal.ZERO;
                int validCount = 0;
                for (BigDecimal score : scores) {
                    if (score != null) {
                        sum = sum.add(score);
                        validCount++;
                    }
                }
                
                if (validCount == 0) {
                    return BigDecimal.ZERO;
                }
                
                BigDecimal average = sum.divide(BigDecimal.valueOf(validCount), 2, RoundingMode.HALF_UP);
                log.debug("Appraisal average score for employee {}: {} (from {} records)", 
                         employeeId, average, validCount);
                return average;
                
            } else if (startDate != null && endDate != null) {
                LocalDateTime startDateTime = startDate.atStartOfDay();
                LocalDateTime endDateTime = endDate.atTime(23, 59, 59);
                return appraisalResponseRepository.findAverageAppraisalScoreByEmployeeAndDateRange(employeeId, startDateTime, endDateTime)
                        .orElse(BigDecimal.ZERO);
            } else {
                return appraisalResponseRepository.findAverageAppraisalScoreByEmployee(employeeId).orElse(BigDecimal.ZERO);
            }
            
        } catch (Exception e) {
            log.error("Error getting Appraisal score for employee {}: {}", employeeId, e.getMessage());
            return BigDecimal.ZERO;
        }
    }
    
    /**
     * Get All Employee Data with Avg Scores for a Cycle
     * Uses Appraisal Response table as the primary source for employees
     */
    public List<EmployeePerformanceDataDTO> getEmployeePerformanceDataByCycle(Long cycleId) {
        log.info("Getting employee performance data for cycle: {}", cycleId);
        
        if (cycleId == null) {
            log.warn("Cycle ID is null, returning empty list");
            return new ArrayList<>();
        }
        
        // Check if cycle exists
        Optional<AppraisalCycleEntity> cycleOpt = appraisalCycleRepository.findById(cycleId);
        if (cycleOpt.isEmpty()) {
            log.warn("Cycle {} not found", cycleId);
            return new ArrayList<>();
        }
        
        Set<Long> employeesWithData = new HashSet<>();
        
        // ✅ PRIORITY 1: Get employees from Appraisal Response table
        List<Long> appraisalEmployees = appraisalResponseRepository.findEmployeeIdsByCycleId(cycleId);
        if (appraisalEmployees != null && !appraisalEmployees.isEmpty()) {
            employeesWithData.addAll(appraisalEmployees);
            log.info("Found {} employees from Appraisal Responses for cycle: {}", 
                     appraisalEmployees.size(), cycleId);
        }
        
        // ✅ PRIORITY 2: Also get employees from KPI Results
        List<Long> kpiEmployees = kpiResultRepository.findEmployeeIdsByCycleId(cycleId);
        if (kpiEmployees != null && !kpiEmployees.isEmpty()) {
            employeesWithData.addAll(kpiEmployees);
            log.info("Found {} employees from KPI Results for cycle: {}", 
                     kpiEmployees.size(), cycleId);
        }
        
        // ✅ PRIORITY 3: Also get employees from 360 Feedback
        List<Long> feedbackEmployees = feedback360ResponseRepository.findEmployeeIdsByCycleId(cycleId);
        if (feedbackEmployees != null && !feedbackEmployees.isEmpty()) {
            employeesWithData.addAll(feedbackEmployees);
            log.info("Found {} employees from 360 Feedback for cycle: {}", 
                     feedbackEmployees.size(), cycleId);
        }
        
        if (employeesWithData.isEmpty()) {
            log.info("No employees have data for cycle: {}", cycleId);
            return new ArrayList<>();
        }
        
        log.info("Total unique employees with data for cycle {}: {}", cycleId, employeesWithData.size());
        
        // Convert to list of EmployeePerformanceDataDTO
        List<EmployeePerformanceDataDTO> result = new ArrayList<>();
        for (Long employeeId : employeesWithData) {
            try {
                // Get individual scores (using average for duplicates)
                BigDecimal kpiScore = getKpiScoreForEmployee(employeeId, cycleId);
                BigDecimal appraisalScore = getAppraisalScoreForEmployee(employeeId, cycleId);
                BigDecimal feedback360Score = getFeedback360ScoreForEmployee(employeeId, cycleId);
                BigDecimal avgScore = calculateAvgScoreForEmployee(employeeId, cycleId);
                
                EmployeeSimpleInfoDTO simpleInfo = getEmployeeSimpleInfo(employeeId);
                if (simpleInfo == null) {
                    log.warn("Employee {} not found in user table", employeeId);
                    continue;
                }
                
                EmployeePerformanceDataDTO data = EmployeePerformanceDataDTO.builder()
                        .employeeId(employeeId)
                        .staffName(simpleInfo.getStaffName())
                        .staffNo(simpleInfo.getStaffNo())
                        .position(simpleInfo.getPosition())
                        .positionLevel(simpleInfo.getPositionLevel())
                        .department(simpleInfo.getDepartment())
                        .managerName(simpleInfo.getManagerName())
                        
                        .avgScore(avgScore)
                        .departmentId(simpleInfo.getDepartmentId())
                        .positionId(simpleInfo.getPositionId())
                        .managerId(simpleInfo.getManagerId())
                        .build();
                
                result.add(data);
                log.debug("Added employee {}: {} - Avg Score: {}%", 
                         employeeId, simpleInfo.getStaffName(), avgScore);
                
            } catch (Exception e) {
                log.error("Error getting performance data for employee {}: {}", employeeId, e.getMessage());
            }
        }
        
        // Sort by avgScore descending (highest first)
        result.sort((a, b) -> {
            BigDecimal scoreA = a.getAvgScore() != null ? a.getAvgScore() : BigDecimal.ZERO;
            BigDecimal scoreB = b.getAvgScore() != null ? b.getAvgScore() : BigDecimal.ZERO;
            return scoreB.compareTo(scoreA);
        });
        
        log.info("Successfully processed {} employees with performance data for cycle: {}", 
                 result.size(), cycleId);
        return result;
    }
    
    
}