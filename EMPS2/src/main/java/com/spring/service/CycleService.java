package com.spring.service;

import com.spring.dto.CycleOptionDTO;
import com.spring.model.AppraisalCycleEntity;
import com.spring.model.CycleTemplateAssignmentEntity;
import com.spring.model.KpiTemplateEntity;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalCycleRepository;
import com.spring.repository.CycleTemplateAssignmentRepository;
import com.spring.repository.KpiTemplateRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class CycleService {
    
    private final AppraisalCycleRepository appraisalCycleRepository;
    private final CycleTemplateAssignmentRepository cycleTemplateAssignmentRepository;
    private final KpiTemplateRepository templateRepository;
    private final KpiTemplateService templateService;
    // ==================== BASIC CYCLE OPERATIONS ====================
    
    public AppraisalCycleEntity getCycleById(Long id) {
        return appraisalCycleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cycle not found with id: " + id));
    }
    
    public List<AppraisalCycleEntity> getAllCycles() {
        return appraisalCycleRepository.findAllOrderByStartDateDesc();
    }
    
    public AppraisalCycleEntity getCurrentActiveCycle() {
        return appraisalCycleRepository.findCurrentActiveCycle()
                .orElseThrow(() -> new RuntimeException("No active appraisal cycle found"));
    }
    
    public AppraisalCycleEntity getCurrentActiveCycleOrNull() {
        return appraisalCycleRepository.findCurrentActiveCycle().orElse(null);
    }
    
    @Transactional
    public AppraisalCycleEntity save(AppraisalCycleEntity cycle) {
        return appraisalCycleRepository.save(cycle);
    }
    
    // ==================== CYCLE TEMPLATE ASSIGNMENT ====================
    
    @Transactional
    public void assignTemplateToCycle(Long cycleId, Long templateId, UserEntity assignedBy) {
        AppraisalCycleEntity cycle = getCycleById(cycleId);
        KpiTemplateEntity template = templateRepository.findById(templateId)
                .orElseThrow(() -> new RuntimeException("Template not found with id: " + templateId));
        
        // Check if already assigned
        Optional<CycleTemplateAssignmentEntity> existing = 
            cycleTemplateAssignmentRepository.findByCycleIdAndTemplateId(cycleId, templateId);
        
        if (existing.isPresent()) {
            if (existing.get().getIsActive()) {
                throw new RuntimeException("Template already assigned to this cycle");
            } else {
                // Reactivate if exists but inactive
                existing.get().setIsActive(true);
                existing.get().setAssignedDate(LocalDate.now());
                cycleTemplateAssignmentRepository.save(existing.get());
                log.info("Reactivated template {} for cycle {}", template.getName(), cycle.getName());
                return;
            }
        }
        
        CycleTemplateAssignmentEntity assignment = new CycleTemplateAssignmentEntity();
        assignment.setCycle(cycle);
        assignment.setTemplate(template);
        assignment.setAssignedDate(LocalDate.now());
        assignment.setAssignedBy(assignedBy);
        assignment.setIsActive(true);
        
        cycleTemplateAssignmentRepository.save(assignment);
        log.info("Assigned template {} to cycle {}", template.getName(), cycle.getName());
    }
    
    @Transactional
    public void removeTemplateFromCycle(Long cycleId, Long templateId) {
        CycleTemplateAssignmentEntity assignment = cycleTemplateAssignmentRepository
            .findByCycleIdAndTemplateId(cycleId, templateId)
            .orElseThrow(() -> new RuntimeException("Assignment not found"));
        
        assignment.setIsActive(false);
        cycleTemplateAssignmentRepository.save(assignment);
        log.info("Removed template {} from cycle {}", templateId, cycleId);
    }
    
    public List<KpiTemplateEntity> getTemplatesByCycleId(Long cycleId) {
        List<CycleTemplateAssignmentEntity> assignments = 
            cycleTemplateAssignmentRepository.findActiveByCycleId(cycleId);
        
        return assignments.stream()
            .map(CycleTemplateAssignmentEntity::getTemplate)
            .collect(Collectors.toList());
    }
    
    public List<Long> getTemplateIdsByCycleId(Long cycleId) {
        return cycleTemplateAssignmentRepository.findTemplateIdsByCycleId(cycleId);
    }
    
    public boolean isTemplateAssignedToCycle(Long cycleId, Long templateId) {
        return cycleTemplateAssignmentRepository.findByCycleIdAndTemplateId(cycleId, templateId)
            .map(CycleTemplateAssignmentEntity::getIsActive)
            .orElse(false);
    }
    
    // ==================== CYCLE OPTIONS FOR DROPDOWN ====================
    
    public List<CycleOptionDTO> getAllCycleOptions() {
        return appraisalCycleRepository.findAllCycleOptions();
    }
    
    //AMMA
 // In CycleService.java - without exists method
    @Transactional
    public void assignTemplateToCycleIfNotExists(Long cycleId, Long templateId, UserEntity assignedBy) {
        // ✅ Check if already assigned using existing method
        List<CycleTemplateAssignmentEntity> existingAssignments = cycleTemplateAssignmentRepository
            .findByTemplateId(templateId);
        
        boolean alreadyAssigned = existingAssignments.stream()
            .anyMatch(cta -> cta.getCycle().getId().equals(cycleId) && cta.getIsActive());
        
        if (alreadyAssigned) {
            log.info("Template {} is already assigned to cycle {}, skipping", templateId, cycleId);
            return;
        }
        
        // Proceed with assignment...
        CycleTemplateAssignmentEntity assignment = new CycleTemplateAssignmentEntity();
        assignment.setCycle(appraisalCycleRepository.findById(cycleId)
                .orElseThrow(() -> new RuntimeException("Cycle not found")));
        assignment.setTemplate(templateService.getById(templateId));
        assignment.setAssignedBy(assignedBy);
        assignment.setAssignedDate(LocalDate.now());
        assignment.setIsActive(true);
        
        cycleTemplateAssignmentRepository.save(assignment);
    }
}