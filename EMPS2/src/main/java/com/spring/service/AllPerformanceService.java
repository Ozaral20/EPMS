package com.spring.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.dto.AllPerformanceEmployeeDTO;
import com.spring.model.AppraisalAssignmentEntity;
import com.spring.model.AppraisalResponseEntity;
import com.spring.model.SelfAssessmentResponseEntity;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalAssignmentRepository;
import com.spring.repository.AppraisalResponseRepository;
import com.spring.repository.ReportingLineRepository;
import com.spring.repository.SelfAssessmentResponseRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class AllPerformanceService {

    private final AppraisalAssignmentRepository assignmentRepository;
    private final UserRepository userRepository;
    private final AppraisalResponseRepository appraisalResponseRepository;
    private final SelfAssessmentResponseRepository selfAssessmentResponseRepository;
    private final ReportingLineRepository reportingLineRepository;
    private final ModelMapper modelMapper;

    /**
     * Get all employees for a specific cycle
     * Only returns employees from positions that have APPRAISAL assignments in this cycle
     */
    @Transactional(readOnly = true)
    public List<AllPerformanceEmployeeDTO> getCycleEmployees(Long cycleId) {
        log.info("📋 Getting ALL employees for cycle ID: {}", cycleId);
        
        List<AllPerformanceEmployeeDTO> result = new ArrayList<>();
        
        // ✅ Get all APPRAISAL assignments for this cycle
        List<AppraisalAssignmentEntity> assignments = assignmentRepository.findByCycleId(cycleId);
        
        log.info("🔍 Found {} APPRAISAL assignments for cycle {}", assignments.size(), cycleId);
        
        for (AppraisalAssignmentEntity assignment : assignments) {
            // Only process APPRAISAL type
            if (!"APPRAISAL".equals(assignment.getFormType())) {
                continue;
            }
            
            if (assignment.getPosition() == null) {
                log.warn("⚠️ Assignment {} has no position", assignment.getId());
                continue;
            }
            
            // ✅ Get ALL employees in this position
            List<UserEntity> usersInPosition = userRepository.findByPositionId(assignment.getPosition().getId());
            
            log.info("🔍 Position '{}' has {} employees", 
                    assignment.getPosition().getName(), usersInPosition.size());
            
            for (UserEntity user : usersInPosition) {
                AllPerformanceEmployeeDTO dto = buildEmployeeDTO(assignment, user, cycleId);
                result.add(dto);
            }
        }
        
        log.info("✅ Total employees found for cycle {}: {}", cycleId, result.size());
        return result;
    }
    
//    private AllPerformanceEmployeeDTO buildEmployeeDTO(AppraisalAssignmentEntity assignment, 
//            UserEntity user, Long cycleId) {
//        
//        AllPerformanceEmployeeDTO dto = new AllPerformanceEmployeeDTO();
//        
//        // Employee Info
//        dto.setEmployeeId(user.getId());
//        dto.setEmployeeName(user.getStaffName());
//        dto.setEmployeeStaffNo(user.getStaffNo());
//        dto.setDepartmentName(user.getDepartment() != null ? user.getDepartment().getName() : null);
//        
//        // Position Info
//        if (assignment.getPosition() != null) {
//            dto.setPositionId(assignment.getPosition().getId());
//            dto.setPositionName(assignment.getPosition().getName());
//        }
//        
//        // Assignment Info
//        dto.setAssignmentId(assignment.getId());
//        if (assignment.getTemplate() != null) {
//            dto.setTemplateId(assignment.getTemplate().getId());
//            dto.setTemplateName(assignment.getTemplate().getName());
//        }
//        
//        // Cycle Info
//        if (assignment.getCycle() != null) {
//            dto.setCycleId(assignment.getCycle().getId());
//            dto.setCycleName(assignment.getCycle().getName());
//        }
//        
//        // ✅ Get Self Assessment data
//        SelfAssessmentResponseEntity selfResponse = selfAssessmentResponseRepository
//            .findByEmployeeIdAndAppraisalCycleId(user.getId(), cycleId)
//            .orElse(null);
//        
//        if (selfResponse != null) {
//            dto.setSelfAssessmentResponseId(selfResponse.getId());
//            dto.setSelfAssessmentStatus(selfResponse.getStatus());
//            dto.setSelfAssessmentScore(selfResponse.getScorePercentage());
//            if (selfResponse.getTemplate() != null) {
//                dto.setSelfAssessmentTemplateId(selfResponse.getTemplate().getId());
//            }
//        } else {
//            dto.setSelfAssessmentStatus("NOT_STARTED");
//        }
//        
//        // ✅ Get Appraisal Response data
//        Optional<AppraisalResponseEntity> appraisalResponse = appraisalResponseRepository
//            .findByEmployeeIdAndCycleId(user.getId(), cycleId);
//        
//        if (appraisalResponse.isPresent()) {
//            AppraisalResponseEntity ar = appraisalResponse.get();
//            dto.setAppraisalResponseId(ar.getId());
//            dto.setAppraisalStatus(ar.getStatus());
//            dto.setAppraisalScore(ar.getScorePercentage());
//            dto.setManagerComment(ar.getComments());
//        } else {
//            dto.setAppraisalStatus("NOT_STARTED");
//        }
//        
//        return dto;
//    }
    private AllPerformanceEmployeeDTO buildEmployeeDTO(AppraisalAssignmentEntity assignment, 
            UserEntity user, Long cycleId) {
        
        AllPerformanceEmployeeDTO dto = new AllPerformanceEmployeeDTO();
        
        // Employee Info
        dto.setEmployeeId(user.getId());
        dto.setEmployeeName(user.getStaffName());
        dto.setEmployeeStaffNo(user.getStaffNo());
        dto.setDepartmentName(user.getDepartment() != null ? user.getDepartment().getName() : null);
        
        // Position Info
        if (assignment.getPosition() != null) {
            dto.setPositionId(assignment.getPosition().getId());
            dto.setPositionName(assignment.getPosition().getName());
        }
        
        // Assignment Info
        dto.setAssignmentId(assignment.getId());
        if (assignment.getTemplate() != null) {
            dto.setTemplateId(assignment.getTemplate().getId());
            dto.setTemplateName(assignment.getTemplate().getName());
        }
        
        // Cycle Info
        if (assignment.getCycle() != null) {
            dto.setCycleId(assignment.getCycle().getId());
            dto.setCycleName(assignment.getCycle().getName());
        }
        
        // ✅ Get Self Assessment data
        SelfAssessmentResponseEntity selfResponse = selfAssessmentResponseRepository
            .findByEmployeeIdAndAppraisalCycleId(user.getId(), cycleId)
            .orElse(null);
        
        if (selfResponse != null) {
            dto.setSelfAssessmentResponseId(selfResponse.getId());
            dto.setSelfAssessmentStatus(selfResponse.getStatus());
            dto.setSelfAssessmentScore(selfResponse.getScorePercentage());
            if (selfResponse.getTemplate() != null) {
                dto.setSelfAssessmentTemplateId(selfResponse.getTemplate().getId());
            }
        } else {
            dto.setSelfAssessmentStatus("NOT_STARTED");
        }
        
        // ✅ Get Appraisal Response data
        Optional<AppraisalResponseEntity> appraisalResponse = appraisalResponseRepository
            .findByEmployeeIdAndCycleId(user.getId(), cycleId);
        
        if (appraisalResponse.isPresent()) {
            AppraisalResponseEntity ar = appraisalResponse.get();
            dto.setAppraisalResponseId(ar.getId());
            dto.setAppraisalStatus(ar.getStatus());
            dto.setAppraisalScore(ar.getScorePercentage());
            dto.setManagerComment(ar.getComments());
        } else {
            dto.setAppraisalStatus("NOT_STARTED");
        }
        
        // ✅ Get Manager Name from Reporting Line
        try {
            // Find the reporting line where this employee is subordinate
            Optional<com.spring.model.ReportingLineEntity> reportingLine = reportingLineRepository
                .findBySubordinateId(user.getId());
            
            if (reportingLine.isPresent()) {
                UserEntity manager = reportingLine.get().getManager();
                if (manager != null) {
                    dto.setManagerId(manager.getId());
                    dto.setManagerName(manager.getStaffName());
                }
            }
        } catch (Exception e) {
            log.warn("Could not find manager for employee ID: {}", user.getId());
        }
        
        return dto;
    }
}