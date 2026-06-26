

package com.spring.controller;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.ActiveTemplateDTO;
import com.spring.dto.DepartmentDto;
import com.spring.dto.DepartmentTemplateGroupDTO;
import com.spring.dto.EmployeeFilterDTO;
import com.spring.dto.EmployeeKpiDTO;
import com.spring.dto.EmployeeKpiDataDTO;
import com.spring.dto.EmployeeKpiTemplateGroupDTO;
import com.spring.dto.KpiActualUpdateRequestDTO;
import com.spring.dto.KpiActualUpdateResponseDTO;
import com.spring.dto.KpiResponseDTO;
import com.spring.dto.PositionDto;
import com.spring.dto.PositionTemplateGroupDTO;
import com.spring.dto.TeamMemberDTO;
import com.spring.model.AppraisalCycleEntity;
import com.spring.service.KpiManagementService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/kpi-actual")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class KpiActualUpdateController {

    private final KpiManagementService kpiManagementService;

    @GetMapping("/team-members")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:VIEW_TEAM_KPI') or hasAuthority('KPI:UPDATE_KPI_ACTUAL') or hasAuthority('KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<List<TeamMemberDTO>> getTeamMembers() {
        log.debug("Getting team members for current manager");
        return ResponseEntity.ok(kpiManagementService.getTeamMembers());
    }

    @GetMapping("/team-members/assignment")
    @PreAuthorize("hasAuthority('KPI:ASSIGN_TEAM_KPI') or hasRole('ADMIN')")
    public ResponseEntity<List<EmployeeFilterDTO>> getTeamMembersForAssignment() {
        return ResponseEntity.ok(kpiManagementService.getTeamMembersForAssignment());
    }
    
    @GetMapping("/cycles")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:VIEW_TEAM_KPI','KPI:VIEW_DEPARTMENT_KPI','KPI:VIEW_OWN_KPI','KPI:UPDATE_ALL_KPI_ACTUAL','KPI:VIEW_ALL_KPI','KPI:UPDATE_KPI_ACTUAL','KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<List<AppraisalCycleEntity>> getAvailableCycles() {
        log.debug("Getting available appraisal cycles");
        return ResponseEntity.ok(kpiManagementService.getAvailableCycles());
    }                                                                                                                                                                  

    @GetMapping("/employee/{employeeId}/kpis/grouped")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:VIEW_TEAM_KPI','KPI:VIEW_DEPARTMENT_KPI','KPI:VIEW_OWN_KPI','KPI:UPDATE_ALL_KPI_ACTUAL','KPI:VIEW_ALL_KPI','KPI:UPDATE_KPI_ACTUAL','KPI:ASSIGN_TEAM_KPI')")
    @Transactional
    public ResponseEntity<List<EmployeeKpiTemplateGroupDTO>> getEmployeeKpisGrouped(
            @PathVariable Long employeeId,
            @RequestParam Long cycleId) {
        log.debug("Getting grouped KPIs for employee: {}, cycle: {}", employeeId, cycleId);
        return ResponseEntity.ok(kpiManagementService.getEmployeeKpisForViewGrouped(employeeId, cycleId));
    }

    @PutMapping("/update")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:UPDATE_KPI_ACTUAL') or hasAuthority('KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<KpiActualUpdateResponseDTO> updateActualValues(
            @Valid @RequestBody KpiActualUpdateRequestDTO request) {
        log.info("Updating actual values for employee: {}, cycle: {}, template: {}", 
                 request.getEmployeeId(), request.getAppraisalCycleId(), request.getTemplateId());
        return ResponseEntity.ok(kpiManagementService.updateActualValues(request));
    }
    
 // Add this method to KpiActualUpdateController.java - after the existing update endpoint

    @PutMapping("/department/update")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:UPDATE_ALL_KPI_ACTUAL') or hasAuthority('KPI:ASSIGN_TEAM_KPI') or "
    		+ "hasAuthority('KPI:UPDATE_KPI_ACTUAL')")
    public ResponseEntity<KpiActualUpdateResponseDTO> updateDepartmentActualValues(
            @Valid @RequestBody KpiActualUpdateRequestDTO request) {
        log.info("Updating department actual values for departmentId: {}, cycle: {}, template: {}", 
                 request.getDepartmentId(), request.getAppraisalCycleId(), request.getTemplateId());
        
        // Set employeeId to null to indicate department-level update
        request.setEmployeeId(null);
        
        return ResponseEntity.ok(kpiManagementService.updateActualValues(request));
    }

    @GetMapping("/filters/departments")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:VIEW_TEAM_KPI','KPI:VIEW_DEPARTMENT_KPI','KPI:VIEW_OWN_KPI','KPI:UPDATE_ALL_KPI_ACTUAL','KPI:VIEW_ALL_KPI','KPI:UPDATE_KPI_ACTUAL','KPI:ASSIGN_TEAM_KPI','Reporting:CREATE','Reprting:READ')")
     public ResponseEntity<List<DepartmentDto>> getDepartmentsForFilter() {
        return ResponseEntity.ok(kpiManagementService.getDepartmentsForFilter());
    }

    @GetMapping("/filters/positions")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:VIEW_TEAM_KPI','KPI:VIEW_DEPARTMENT_KPI','KPI:VIEW_OWN_KPI','KPI:UPDATE_ALL_KPI_ACTUAL','KPI:VIEW_ALL_KPI','KPI:UPDATE_KPI_ACTUAL','KPI:ASSIGN_TEAM_KPI')")
     public ResponseEntity<List<PositionDto>> getPositionsForFilter(
            @RequestParam(required = false) Long departmentId) {
        return ResponseEntity.ok(kpiManagementService.getPositionsForFilter(departmentId));
    }

    @GetMapping("/filters/employees")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:VIEW_TEAM_KPI','KPI:VIEW_DEPARTMENT_KPI','KPI:VIEW_OWN_KPI','KPI:UPDATE_ALL_KPI_ACTUAL','KPI:VIEW_ALL_KPI','KPI:UPDATE_KPI_ACTUAL','KPI:ASSIGN_TEAM_KPI')")
      public ResponseEntity<List<EmployeeFilterDTO>> getEmployeesForFilter(
            @RequestParam(required = false) Long positionId) {
        return ResponseEntity.ok(kpiManagementService.getEmployeesForFilter(positionId));
    }

    @GetMapping("/filters/positions/all")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:VIEW_TEAM_KPI') or hasAuthority('KPI:UPDATE_KPI_ACTUAL') or hasAuthority('KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<List<PositionDto>> getAllPositionsForFilter() {
        return ResponseEntity.ok(kpiManagementService.getAllPositionsForFilter());
    }

    @GetMapping("/filters/employees/all")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:VIEW_TEAM_KPI') or hasAuthority('KPI:UPDATE_KPI_ACTUAL') or hasAuthority('KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<List<EmployeeFilterDTO>> getAllEmployeesForFilter() {
        return ResponseEntity.ok(kpiManagementService.getAllEmployeesForFilter());
    }

    @GetMapping("/employee/{employeeId}/active-templates")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:VIEW_TEAM_KPI') or hasAuthority('KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<List<ActiveTemplateDTO>> getActiveTemplatesForEmployee(
            @PathVariable Long employeeId,
            @RequestParam Long cycleId) {
        return ResponseEntity.ok(kpiManagementService.getActiveTemplatesForEmployee(employeeId, cycleId));
    }

    @GetMapping("/templates/{templateId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:VIEW_TEAM_KPI') or hasAuthority('KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<KpiResponseDTO> getTemplateById(@PathVariable Long templateId) {
        return ResponseEntity.ok(kpiManagementService.getTemplateById(templateId));
    }

    @GetMapping("/templates/active")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:VIEW_TEAM_KPI') or hasAuthority('KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<List<KpiResponseDTO>> getActiveTemplates() {
        return ResponseEntity.ok(kpiManagementService.getActiveTemplates());
    }

    @GetMapping("/department/{departmentId}/templates")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:VIEW_DEPARTMENT_KPI','KPI:VIEW_ALL_KPI','KPI:UPDATE_ALL_KPI_ACTUAL','KPI:UPDATE_KPI_ACTUAL','ASSIGN_TEAM_KPI')")
    public ResponseEntity<List<DepartmentTemplateGroupDTO>> getTemplatesByDepartment(
            @PathVariable Long departmentId,
            @RequestParam Long cycleId) {
        return ResponseEntity.ok(kpiManagementService.getTemplatesByDepartment(departmentId, cycleId));
    }

//    @GetMapping("/position/{positionId}/templates")
//    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:VIEW_TEAM_KPI')")
//    public ResponseEntity<List<PositionTemplateGroupDTO>> getTemplatesByPosition(
//            @PathVariable Long positionId,
//            @RequestParam Long cycleId) {
//        return ResponseEntity.ok(kpiManagementService.getTemplatesByPosition(positionId, cycleId));
//    }
    @GetMapping("/position/{positionId}/templates")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:VIEW_TEAM_KPI')")
    @Transactional(readOnly = true)
    public ResponseEntity<List<PositionTemplateGroupDTO>> getTemplatesByPosition(
            @PathVariable Long positionId,
            @RequestParam Long cycleId) {
        log.debug("Getting templates for position: {}, cycle: {}", positionId, cycleId);
        
        //List<EmployeeKpiTemplateGroupDTO> employeeKpis = kpiManagementService.getPositionKpisForUpdateGrouped(positionId, cycleId);
        List<EmployeeKpiTemplateGroupDTO> employeeKpis = kpiManagementService.getPositionKpisForViewGrouped(positionId, cycleId);
        
        // Group by template
        Map<Long, PositionTemplateGroupDTO> groupMap = new LinkedHashMap<>();
        
        for (EmployeeKpiTemplateGroupDTO empKpi : employeeKpis) {
            PositionTemplateGroupDTO group = groupMap.computeIfAbsent(empKpi.getTemplateId(), id -> {
                PositionTemplateGroupDTO newGroup = new PositionTemplateGroupDTO();
                newGroup.setTemplateId(empKpi.getTemplateId());
                newGroup.setTemplateName(empKpi.getTemplateName());
                newGroup.setTemplateVersion(empKpi.getTemplateVersion());
                newGroup.setEffectiveStartDate(empKpi.getEffectiveStartDate());
                newGroup.setEffectiveEndDate(empKpi.getEffectiveEndDate());
                newGroup.setIsEditable(false);
                newGroup.setEmployees(new ArrayList<>());
                
                // Add template metadata
                newGroup.setTemplateStatus(empKpi.getTemplateStatus());
                newGroup.setIsLatestVersion(empKpi.getIsLatestVersion());
                newGroup.setTotalKpiCount(empKpi.getTotalKpiCount());
                newGroup.setTotalWeight(empKpi.getTotalWeight());
                
                return newGroup;
            });
            
            // ✅ Extract employee info from the first KPI
            Long employeeId = null;
            String employeeName = null;
            String employeePosition = null;
            String employeeDepartment = null;
            
            if (empKpi.getKpis() != null && !empKpi.getKpis().isEmpty()) {
                EmployeeKpiDTO firstKpi = empKpi.getKpis().get(0);
                employeeId = firstKpi.getEmployeeId();
                employeeName = firstKpi.getEmployeeName();
                employeePosition = firstKpi.getEmployeePosition();
                employeeDepartment = firstKpi.getEmployeeDepartment();  // ✅ Get department from KPI
            }
            
            // Convert to EmployeeKpiDataDTO
            EmployeeKpiDataDTO empData = new EmployeeKpiDataDTO();
            empData.setEmployeeId(employeeId);
            empData.setEmployeeName(employeeName);
            empData.setPositionName(employeePosition);
            empData.setEmployeeDepartment(employeeDepartment);  // ✅ Set department
            empData.setHasActualValues(empKpi.getHasActualValues());
            empData.setKpis(empKpi.getKpis());
            
            // Add measurement and lock info
            empData.setMeasurementNumber(empKpi.getMeasurementNumber());
            empData.setIsLocked(empKpi.isLocked());
            empData.setAssignmentType(empKpi.getAssignmentType());
            
            // Add total score
            empData.setTotalScore(empKpi.getTotalScore());
            empData.setRatingLabel(empKpi.getRatingLabel());
            
            group.getEmployees().add(empData);
        }
        
        return ResponseEntity.ok(new ArrayList<>(groupMap.values()));
    }

    @PostMapping("/bulk-update")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI:UPDATE_KPI_ACTUAL') or hasAuthority('KPI:ASSIGN_TEAM_KPI')")
    public ResponseEntity<List<KpiActualUpdateResponseDTO>> bulkUpdateActualValues(
            @Valid @RequestBody List<KpiActualUpdateRequestDTO> requests) {
        log.info("Bulk updating actual values for {} employees", requests.size());
        return ResponseEntity.ok(kpiManagementService.bulkUpdateActualValues(requests));
    }

    @GetMapping("/history/employee/{employeeId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('KPI_HISTORY_VIEW')")
    public ResponseEntity<?> getUpdateHistory(
            @PathVariable Long employeeId,
            @RequestParam(required = false) Long cycleId) {
        log.debug("Getting update history for employee: {}, cycle: {}", employeeId, cycleId);
        return ResponseEntity.ok().build();
    }
    
    //AMMA

    @GetMapping("/filters/departments/all")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'KPI:VIEW_ALL_KPI', 'KPI:VIEW_DEPARTMENT_KPI', 'KPI:VIEW_TEAM_KPI')")
    public ResponseEntity<List<DepartmentDto>> getAllDepartmentsForFilter() {
        return ResponseEntity.ok(kpiManagementService.getAllDepartmentsForFilter());
    }

    @GetMapping("/filters/positions/by-department/{departmentId}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('KPI:VIEW_ALL_KPI', 'KPI:VIEW_DEPARTMENT_KPI', 'KPI:VIEW_TEAM_KPI','Reporting:VIEW_ALL')")
    public ResponseEntity<List<PositionDto>> getPositionsByDepartment(@PathVariable Long departmentId) {
        return ResponseEntity.ok(kpiManagementService.getPositionsByDepartment(departmentId));
    }

    @GetMapping("/filters/employees/by-position/{positionId}")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'KPI:VIEW_ALL_KPI', 'KPI:VIEW_DEPARTMENT_KPI', 'KPI:VIEW_TEAM_KPI', 'KPI:UPDATE_KPI_ACTUAL')")
    public ResponseEntity<List<EmployeeFilterDTO>> getEmployeesByPosition(@PathVariable Long positionId) {
        return ResponseEntity.ok(kpiManagementService.getEmployeesByPosition(positionId));
    }
}