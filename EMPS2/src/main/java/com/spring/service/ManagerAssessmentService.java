// com.spring.service.ManagerAssessmentService.java (Upgraded)
package com.spring.service;

import com.spring.dto.AppraisalAssignmentDto;
import com.spring.model.AppraisalAssignmentEntity;
import com.spring.model.AppraisalCycleEntity;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalAssignmentRepository;
import com.spring.repository.AppraisalCycleRepository;
import com.spring.repository.ReportingLineRepository;
import com.spring.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ManagerAssessmentService {

    private final ReportingLineRepository reportingLineRepository;
    private final AppraisalAssignmentRepository assignmentRepository;
    private final AppraisalCycleRepository cycleRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    /**
     * ✅ Manager Dashboard အတွက်
     */
 // ManagerAssessmentService.java - getManagerDashboardData() Method ကို ပြင်ရန်

    @Transactional(readOnly = true)
    public Map<String, Object> getManagerDashboardData() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity manager = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Manager not found"));

        List<AppraisalCycleEntity> activeCycles = cycleRepository.findActiveCycles();
        if (activeCycles.isEmpty()) {
            return createEmptyResponse("No active appraisal cycle found");
        }
        AppraisalCycleEntity activeCycle = activeCycles.get(0);

        // ✅ FIX: Set<Long> ကို List<Long> ပြောင်းမယ်
        Set<Long> subordinateIdsSet = reportingLineRepository
                .findSubordinateIdsByManagerId(manager.getId());
        List<Long> subordinateIds = new ArrayList<>(subordinateIdsSet);
        
        // Manager ကိုယ်တိုင်လည်း Self-Assessment လုပ်ဖို့ ထည့်
        List<Long> allIds = new ArrayList<>(subordinateIds);
        allIds.add(manager.getId());

        // ဒီ Cycle ရဲ့ Assignment အားလုံးကို ရယူ
        List<AppraisalAssignmentEntity> cycleAssignments = assignmentRepository
                .findByCycleIdWithDetails(activeCycle.getId());

        // Subordinate တစ်ယောက်ချင်းစီအတွက် Form တွေ စုစည်း
        List<Map<String, Object>> subordinateList = new ArrayList<>();

        for (Long userId : allIds) {
            UserEntity user = userRepository.findById(userId).orElse(null);
            if (user == null || user.getPosition() == null) continue;

            Long positionId = user.getPosition().getId();
            
            List<AppraisalAssignmentEntity> userAssignments = cycleAssignments.stream()
                    .filter(a -> a.getPosition() != null && 
                                a.getPosition().getId().equals(positionId))
                    .collect(Collectors.toList());

            if (userAssignments.isEmpty()) continue;

            Map<String, Object> userData = new HashMap<>();
            userData.put("userId", user.getId());
            userData.put("staffName", user.getStaffName());
            userData.put("staffNo", user.getStaffNo());
            userData.put("positionId", positionId);
            userData.put("positionName", user.getPosition().getName());
            userData.put("isManager", userId.equals(manager.getId()));

            for (AppraisalAssignmentEntity assignment : userAssignments) {
                if ("APPRAISAL".equals(assignment.getFormType())) {
                    Map<String, Object> appraisalForm = new HashMap<>();
                    appraisalForm.put("assignmentId", assignment.getId());
                    appraisalForm.put("formType", "APPRAISAL");
                    if (assignment.getTemplate() != null) {
                        appraisalForm.put("templateId", assignment.getTemplate().getId());
                        appraisalForm.put("templateName", assignment.getTemplate().getName());
                        appraisalForm.put("templateVersion", assignment.getTemplateVersion());
                    }
                    userData.put("appraisalForm", appraisalForm);
                } else if ("SELF_ASSESSMENT".equals(assignment.getFormType())) {
                    Map<String, Object> selfForm = new HashMap<>();
                    selfForm.put("assignmentId", assignment.getId());
                    selfForm.put("formType", "SELF_ASSESSMENT");
                    if (assignment.getSelfAssessmentTemplate() != null) {
                        selfForm.put("templateId", assignment.getSelfAssessmentTemplate().getId());
                        selfForm.put("templateName", assignment.getSelfAssessmentTemplate().getName());
                        selfForm.put("templateVersion", assignment.getTemplateVersion());
                    }
                    userData.put("selfAssessmentForm", selfForm);
                }
            }

            subordinateList.add(userData);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("hasActiveCycle", true);
        result.put("cycleId", activeCycle.getId());
        result.put("cycleName", activeCycle.getName());
        result.put("cycleStartDate", activeCycle.getStartDate());
        result.put("cycleEndDate", activeCycle.getEndDate());
        result.put("cyclePeriodDays", activeCycle.getPeriodDays());
        result.put("cycleStatus", activeCycle.getStatus());
        result.put("managerId", manager.getId());
        result.put("managerName", manager.getStaffName());
        result.put("totalSubordinates", subordinateIds.size());
        result.put("subordinates", subordinateList);

        log.info("📊 Manager Dashboard: {} has {} subordinates in cycle '{}'",
                manager.getStaffName(), subordinateIds.size(), activeCycle.getName());

        return result;
    }

    /**
     * ✅ Employee Dashboard အတွက်
     */
    @Transactional(readOnly = true)
    public Map<String, Object> getEmployeeDashboardData() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity employee = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        List<AppraisalCycleEntity> activeCycles = cycleRepository.findActiveCycles();
        if (activeCycles.isEmpty()) {
            return createEmptyResponse("No active appraisal cycle found");
        }
        AppraisalCycleEntity activeCycle = activeCycles.get(0);

        if (employee.getPosition() == null) {
            throw new RuntimeException("Employee has no position assigned");
        }

        Long positionId = employee.getPosition().getId();
        
        List<AppraisalAssignmentEntity> userAssignments = assignmentRepository
                .findByCycleIdWithDetails(activeCycle.getId())
                .stream()
                .filter(a -> a.getPosition() != null && 
                            a.getPosition().getId().equals(positionId))
                .collect(Collectors.toList());

        Map<String, Object> result = new HashMap<>();
        result.put("hasActiveCycle", true);
        result.put("cycleId", activeCycle.getId());
        result.put("cycleName", activeCycle.getName());
        result.put("cycleStartDate", activeCycle.getStartDate());
        result.put("cycleEndDate", activeCycle.getEndDate());
        result.put("cycleStatus", activeCycle.getStatus());
        result.put("employeeId", employee.getId());
        result.put("employeeName", employee.getStaffName());
        result.put("positionName", employee.getPosition().getName());

        for (AppraisalAssignmentEntity assignment : userAssignments) {
            if ("APPRAISAL".equals(assignment.getFormType())) {
                Map<String, Object> form = new HashMap<>();
                form.put("assignmentId", assignment.getId());
                form.put("formType", "APPRAISAL");
                if (assignment.getTemplate() != null) {
                    form.put("templateId", assignment.getTemplate().getId());
                    form.put("templateName", assignment.getTemplate().getName());
                }
                result.put("appraisalForm", form);
            } else if ("SELF_ASSESSMENT".equals(assignment.getFormType())) {
                Map<String, Object> form = new HashMap<>();
                form.put("assignmentId", assignment.getId());
                form.put("formType", "SELF_ASSESSMENT");
                if (assignment.getSelfAssessmentTemplate() != null) {
                    form.put("templateId", assignment.getSelfAssessmentTemplate().getId());
                    form.put("templateName", assignment.getSelfAssessmentTemplate().getName());
                }
                result.put("selfAssessmentForm", form);
            }
        }

        return result;
    }

    private Map<String, Object> createEmptyResponse(String message) {
        Map<String, Object> emptyResult = new HashMap<>();
        emptyResult.put("message", message);
        emptyResult.put("hasActiveCycle", false);
        return emptyResult;
    }
}