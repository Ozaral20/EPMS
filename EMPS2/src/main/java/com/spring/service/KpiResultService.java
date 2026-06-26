//
//package com.spring.service;
//
//import java.math.BigDecimal;
//import java.time.LocalDateTime;
//import java.util.List;
//
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import com.spring.model.KpiAssignmentEntity;
//import com.spring.model.KpiResultEntity;
//import com.spring.model.KpiTemplateEntity;
//import com.spring.model.UserEntity;
//import com.spring.repository.AppraisalCycleRepository;
//import com.spring.repository.DepartmentRepository;
//import com.spring.repository.KpiAssignmentRepository;
//import com.spring.repository.KpiResultRepository;
//import com.spring.repository.KpiTemplateRepository;
//import com.spring.repository.UserRepository;
//
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class KpiResultService {
//   
//    // Make ALL dependencies final for @RequiredArgsConstructor to work
//    private final KpiResultRepository kpiResultRepository;
//    private final UserRepository userRepository;
//    private final AppraisalCycleRepository appraisalCycleRepository;
//    private final KpiAssignmentRepository kpiAssignmentRepository;
//    private final DepartmentRepository departmentRepository;
//    private final AppraisalCycleRepository cycleRepository;
//    private final KpiAssignmentRepository assignmentRepository;
//    private final KpiTemplateRepository templateRepository;
//    
//    @Transactional
//    public KpiResultEntity createResult(KpiResultEntity result) {
//        result.setCreatedAt(LocalDateTime.now());
//        result.setUpdatedAt(LocalDateTime.now());
//        KpiResultEntity saved = kpiResultRepository.save(result);
//        log.info("Created KPI result for employee {} with total score: {}", 
//                 saved.getEmployee().getId(), saved.getTotalScore());
//        return saved;
//    }
//    
//    public KpiResultEntity getByEmployeeAndCycle(Long employeeId, Long cycleId) {
//        return kpiResultRepository.findByEmployeeIdAndCycleId(employeeId, cycleId)
//                .orElse(null);
//    }
//    
//    public KpiResultEntity getByEmployeeAndCycleAndTemplate(Long employeeId, Long cycleId, Long templateId) {
//        return kpiResultRepository.findByEmployeeIdAndCycleIdAndTemplateId(employeeId, cycleId, templateId)
//                .orElse(null);
//    }
//    
//    public List<KpiResultEntity> getAllByEmployeeAndCycle(Long employeeId, Long cycleId) {
//        return kpiResultRepository.findAllByEmployeeIdAndCycleId(employeeId, cycleId);
//    }
//    
//    public KpiResultEntity getByIdWithDetails(Long id) {
//        return kpiResultRepository.findByIdWithDetails(id)
//                .orElseThrow(() -> new RuntimeException("Result not found with id: " + id));
//    }
//    
//    public KpiResultEntity getByEmployeeAndCycleAndTemplateWithDetails(Long employeeId, Long cycleId, Long templateId) {
//        return kpiResultRepository.findByEmployeeIdAndCycleIdAndTemplateIdWithDetails(employeeId, cycleId, templateId)
//                .orElse(null);
//    }
//    
//    public List<KpiResultEntity> getAllByEmployeeId(Long employeeId) {
//        return kpiResultRepository.findAllByEmployeeId(employeeId);
//    }
//    
//    public List<Object[]> getAverageScoresByDepartment(Long cycleId) {
//        return kpiResultRepository.findAverageScoreByDepartment(cycleId);
//    }
//    
//    @Deprecated
//    @Transactional
//    public void updateTotalScore(Long resultId, BigDecimal totalScore) {
//        log.debug("Updating total score for result ID: {} to {}", resultId, totalScore);
//        kpiResultRepository.updateTotalScore(resultId, totalScore);
//        kpiResultRepository.updateUpdatedAt(resultId, LocalDateTime.now());
//    }
//    
//    @Transactional
//    public KpiResultEntity save(KpiResultEntity result) {
//        log.info("Saving KPI result - ID: {}, TotalScore: {}, Rating: {}, UpdatedAt: {}", 
//                 result.getId(), result.getTotalScore(), result.getRatingLabel(), LocalDateTime.now());
//        result.setUpdatedAt(LocalDateTime.now());
//        KpiResultEntity saved = kpiResultRepository.save(result);
//        
//        if (saved.getId() != null) {
//            log.info("Successfully saved result ID: {} with totalScore: {}", 
//                     saved.getId(), saved.getTotalScore());
//        }
//        return saved;
//    }
//    
//    @Transactional
//    public void deleteResult(Long id) {
//        log.debug("Deleting KPI result with ID: {}", id);
//        kpiResultRepository.deleteById(id);
//    }
//    
//    @Transactional
//    public KpiResultEntity getOrCreateResult(Long employeeId, Long cycleId, Long assignmentId, Long templateId, Integer templateVersion) {
//        KpiResultEntity existing = getByEmployeeAndCycleAndTemplate(employeeId, cycleId, templateId);
//        if (existing != null) {
//            log.info("Found existing result ID: {} with totalScore: {}", existing.getId(), existing.getTotalScore());
//            return existing;
//        }
//        
//        KpiResultEntity newResult = new KpiResultEntity();
//        
//        newResult.setEmployee(userRepository.findById(employeeId)
//                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + employeeId)));
//        
//        newResult.setAppraisalCycle(appraisalCycleRepository.findById(cycleId)
//                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found with id: " + cycleId)));
//        
//        newResult.setAssignment(kpiAssignmentRepository.findById(assignmentId)
//                .orElseThrow(() -> new RuntimeException("Assignment not found with id: " + assignmentId)));
//        
//        KpiTemplateEntity template = new KpiTemplateEntity();
//        template.setId(templateId);
//        newResult.setTemplate(template);
//        
//        newResult.setTemplateVersion(templateVersion);
//        newResult.setTotalScore(BigDecimal.ZERO);
//        newResult.setRatingValue(0);
//        newResult.setRatingLabel("No Data");
//        newResult.setCreatedAt(LocalDateTime.now());
//        newResult.setUpdatedAt(LocalDateTime.now());
//        
//        return createResult(newResult);
//    }
//    
//    @Transactional
//    public KpiResultEntity getOrCreateResult(Long employeeId, Long cycleId, Long assignmentId, KpiTemplateEntity template) {
//        return getOrCreateResult(employeeId, cycleId, assignmentId, template.getId(), template.getVersion());
//    }
//    
//    public KpiResultEntity getById(Long id) {
//        return kpiResultRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Result not found with id: " + id));
//    }
//    
//    public boolean existsByEmployeeAndCycle(Long employeeId, Long cycleId) {
//        return kpiResultRepository.existsByEmployeeIdAndCycleId(employeeId, cycleId);
//    }
//    
//    public boolean existsByEmployeeAndCycleAndTemplate(Long employeeId, Long cycleId, Long templateId) {
//        return kpiResultRepository.existsByEmployeeIdAndCycleIdAndTemplateId(employeeId, cycleId, templateId);
//    }
//    
//    @Transactional(readOnly = true)
//    public List<KpiResultEntity> getAllByCycleId(Long cycleId) {
//        return kpiResultRepository.findAllByAppraisalCycleId(cycleId);
//    }
//    
//    public KpiResultEntity getLatestByEmployeeId(Long employeeId) {
//        List<KpiResultEntity> results = kpiResultRepository.findAllByEmployeeId(employeeId);
//        if (results == null || results.isEmpty()) {
//            return null;
//        }
//        return results.get(0);
//    }
//    
//    public List<KpiResultEntity> getAllByAssignmentId(Long assignmentId) {
//        return kpiResultRepository.findByAssignmentId(assignmentId);
//    }
//    
//    public boolean existsByAssignmentId(Long assignmentId) {
//        return kpiResultRepository.existsByAssignmentId(assignmentId);
//    }
//    
//    // ========== NEW METHODS for getEmployeeKpisForUpdateGrouped ==========
//    
//    public List<KpiResultEntity> getAllByEmployeeAndCycleOrdered(Long employeeId, Long cycleId) {
//        //return kpiResultRepository.findAllByEmployeeIdAndCycleIdOrderByMeasurementNumber(employeeId, cycleId);
//    	return kpiResultRepository.findAllByEmployeeIdAndCycleIdWithFullDetails(employeeId, cycleId);
//    }
//    
//    public List<KpiResultEntity> getLockedResultsByEmployeeAndCycle(Long employeeId, Long cycleId) {
//        return kpiResultRepository.findLockedResultsByEmployeeIdAndCycleId(employeeId, cycleId);
//    }
//    
//    public KpiResultEntity getCurrentUnlockedResult(Long employeeId, Long cycleId) {
//        return kpiResultRepository.findByEmployeeIdAndCycleIdAndIsLockedFalse(employeeId, cycleId)
//                .orElse(null);
//    }
//    
//    public KpiResultEntity getByEmployeeAndCycleAndAssignment(Long employeeId, Long cycleId, Long assignmentId) {
//        return kpiResultRepository.findByEmployeeIdAndCycleIdAndAssignmentId(employeeId, cycleId, assignmentId)
//                .orElse(null);
//    }
//    
//    public int getMeasurementCount(Long employeeId, Long cycleId) {
//        return kpiResultRepository.countByEmployeeIdAndCycleId(employeeId, cycleId);
//    }
//    
//    public int getNextMeasurementNumber(Long employeeId, Long cycleId) {
//        Integer maxNumber = kpiResultRepository.getMaxMeasurementNumber(employeeId, cycleId);
//        return (maxNumber == null) ? 1 : maxNumber + 1;
//    }
//    
//    public boolean hasAnyResult(Long employeeId, Long cycleId) {
//        return kpiResultRepository.existsByEmployeeIdAndCycleId(employeeId, cycleId);
//    }
//    
//    @Transactional
//    public KpiResultEntity createNewMeasurement(Long employeeId, Long cycleId, KpiAssignmentEntity assignment) {
//        int nextNumber = getNextMeasurementNumber(employeeId, cycleId);
//        
//        KpiResultEntity result = new KpiResultEntity();
//        result.setEmployee(userRepository.findById(employeeId).orElseThrow());
//        result.setAppraisalCycle(appraisalCycleRepository.findById(cycleId).orElseThrow());
//        result.setAssignment(assignment);
//        result.setTemplate(assignment.getTemplate());
//        result.setTemplateVersion(assignment.getTemplateVersion());
//        result.setMeasurementNumber(nextNumber);
//        result.setMeasurementStartedAt(LocalDateTime.now());
//        result.setIsLocked(false);
//        result.setTotalScore(BigDecimal.ZERO);
//        result.setRatingValue(0);
//        result.setRatingLabel("No Data");
//        
//        log.info("Created new measurement #{} for employee: {} using assignment: {}",
//                 nextNumber, employeeId, assignment.getAssignmentType());
//        
//        return kpiResultRepository.save(result);
//    }
//    
//    @Transactional
//    public KpiResultEntity getOrCreateCurrentMeasurement(Long employeeId, Long cycleId, KpiAssignmentEntity assignment) {
//        KpiResultEntity existingUnlocked = getCurrentUnlockedResult(employeeId, cycleId);
//        
//        if (existingUnlocked != null) {
//            log.info("Returning existing unlocked measurement #{} for employee: {}",
//                     existingUnlocked.getMeasurementNumber(), employeeId);
//            return existingUnlocked;
//        }
//        
//        return createNewMeasurement(employeeId, cycleId, assignment);
//    }
//    
//    @Transactional
//    public void lockMeasurement(Long resultId, UserEntity lockedBy, String reason) {
//        KpiResultEntity result = getById(resultId);
//        result.lock(lockedBy, reason);
//        kpiResultRepository.save(result);
//        log.info("Locked measurement #{} for employee: {}", result.getMeasurementNumber(), result.getEmployee().getId());
//    }
//    
//    @Transactional
//    public void unlockMeasurement(Long resultId, UserEntity unlockedBy, String reason) {
//        KpiResultEntity result = getById(resultId);
//        result.unlock(unlockedBy, reason);
//        kpiResultRepository.save(result);
//        log.info("Unlocked measurement #{} for employee: {}", result.getMeasurementNumber(), result.getEmployee().getId());
//    }
//    
////    @Transactional
////    public KpiResultEntity getOrCreateResultForDepartment(Long departmentId, Long cycleId, Long assignmentId, Long templateId, Integer templateVersion) {
////        return kpiResultRepository.findByDepartmentIdAndCycleId(departmentId, cycleId)
////            .orElseGet(() -> {
////                KpiResultEntity newResult = new KpiResultEntity();
////                newResult.setDepartment(departmentRepository.findById(departmentId).orElse(null));
////                newResult.setAppraisalCycle(cycleRepository.findById(cycleId).orElse(null));
////                newResult.setAssignment(assignmentRepository.findById(assignmentId).orElse(null));
////                newResult.setTemplate(templateRepository.findById(templateId).orElse(null));
////                newResult.setTemplateVersion(templateVersion);
////                newResult.setMeasurementNumber(1);
////                newResult.setIsLocked(false);
////                return kpiResultRepository.save(newResult);
////            });
////    }
//    @Transactional
//    public KpiResultEntity getOrCreateResultForDepartment(Long departmentId, Long cycleId, Long assignmentId, Long templateId, Integer templateVersion) {
//        // ✅ Search by department, cycle, AND assignment
//        return kpiResultRepository.findByDepartmentIdAndCycleIdAndAssignmentId(departmentId, cycleId, assignmentId)
//            .orElseGet(() -> {
//                KpiResultEntity newResult = new KpiResultEntity();
//                newResult.setDepartment(departmentRepository.findById(departmentId).orElse(null));
//                newResult.setAppraisalCycle(cycleRepository.findById(cycleId).orElse(null));
//                newResult.setAssignment(assignmentRepository.findById(assignmentId).orElse(null));
//                newResult.setTemplate(templateRepository.findById(templateId).orElse(null));
//                newResult.setTemplateVersion(templateVersion);
//                newResult.setMeasurementNumber(1);
//                newResult.setIsLocked(false);
//                return kpiResultRepository.save(newResult);
//            });
//    }
//    
// // Add to KpiResultService.java
//    public KpiResultEntity getByDepartmentAndCycle(Long departmentId, Long cycleId) {
//        return kpiResultRepository.findByDepartmentIdAndCycleId(departmentId, cycleId)
//                .orElse(null);
//    }
//}



package com.spring.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.model.KpiAssignmentEntity;
import com.spring.model.KpiResultEntity;
import com.spring.model.KpiTemplateEntity;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalCycleRepository;
import com.spring.repository.DepartmentRepository;
import com.spring.repository.KpiAssignmentRepository;
import com.spring.repository.KpiResultRepository;
import com.spring.repository.KpiTemplateRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class KpiResultService {
   
    // Make ALL dependencies final for @RequiredArgsConstructor to work
    private final KpiResultRepository kpiResultRepository;
    private final UserRepository userRepository;
    private final AppraisalCycleRepository appraisalCycleRepository;
    private final KpiAssignmentRepository kpiAssignmentRepository;
    private final DepartmentRepository departmentRepository;
    private final AppraisalCycleRepository cycleRepository;
    private final KpiAssignmentRepository assignmentRepository;
    private final KpiTemplateRepository templateRepository;
    
    @Transactional
    public KpiResultEntity createResult(KpiResultEntity result) {
        result.setCreatedAt(LocalDateTime.now());
        result.setUpdatedAt(LocalDateTime.now());
        KpiResultEntity saved = kpiResultRepository.save(result);
        log.info("Created KPI result for employee {} with total score: {}", 
                 saved.getEmployee().getId(), saved.getTotalScore());
        return saved;
    }
    
    public KpiResultEntity getByEmployeeAndCycle(Long employeeId, Long cycleId) {
        return kpiResultRepository.findByEmployeeIdAndCycleId(employeeId, cycleId)
                .orElse(null);
    }
    
    public KpiResultEntity getByEmployeeAndCycleAndTemplate(Long employeeId, Long cycleId, Long templateId) {
        return kpiResultRepository.findByEmployeeIdAndCycleIdAndTemplateId(employeeId, cycleId, templateId)
                .orElse(null);
    }
    
    public List<KpiResultEntity> getAllByEmployeeAndCycle(Long employeeId, Long cycleId) {
        return kpiResultRepository.findAllByEmployeeIdAndCycleId(employeeId, cycleId);
    }
    
    public KpiResultEntity getByIdWithDetails(Long id) {
        return kpiResultRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new RuntimeException("Result not found with id: " + id));
    }
    
    public KpiResultEntity getByEmployeeAndCycleAndTemplateWithDetails(Long employeeId, Long cycleId, Long templateId) {
        return kpiResultRepository.findByEmployeeIdAndCycleIdAndTemplateIdWithDetails(employeeId, cycleId, templateId)
                .orElse(null);
    }
    
    public List<KpiResultEntity> getAllByEmployeeId(Long employeeId) {
        return kpiResultRepository.findAllByEmployeeId(employeeId);
    }
    
    public List<Object[]> getAverageScoresByDepartment(Long cycleId) {
        return kpiResultRepository.findAverageScoreByDepartment(cycleId);
    }
    
    @Deprecated
    @Transactional
    public void updateTotalScore(Long resultId, BigDecimal totalScore) {
        log.debug("Updating total score for result ID: {} to {}", resultId, totalScore);
        kpiResultRepository.updateTotalScore(resultId, totalScore);
        kpiResultRepository.updateUpdatedAt(resultId, LocalDateTime.now());
    }
    
    @Transactional
    public KpiResultEntity save(KpiResultEntity result) {
        log.info("Saving KPI result - ID: {}, TotalScore: {}, Rating: {}, UpdatedAt: {}", 
                 result.getId(), result.getTotalScore(), result.getRatingLabel(), LocalDateTime.now());
        result.setUpdatedAt(LocalDateTime.now());
        KpiResultEntity saved = kpiResultRepository.save(result);
        
        if (saved.getId() != null) {
            log.info("Successfully saved result ID: {} with totalScore: {}", 
                     saved.getId(), saved.getTotalScore());
        }
        return saved;
    }
    
    @Transactional
    public void deleteResult(Long id) {
        log.debug("Deleting KPI result with ID: {}", id);
        kpiResultRepository.deleteById(id);
    }
    
    @Transactional
    public KpiResultEntity getOrCreateResult(Long employeeId, Long cycleId, Long assignmentId, Long templateId, Integer templateVersion) {
        KpiResultEntity existing = getByEmployeeAndCycleAndTemplate(employeeId, cycleId, templateId);
        if (existing != null) {
            log.info("Found existing result ID: {} with totalScore: {}", existing.getId(), existing.getTotalScore());
            return existing;
        }
        
        KpiResultEntity newResult = new KpiResultEntity();
        
        newResult.setEmployee(userRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + employeeId)));
        
        newResult.setAppraisalCycle(appraisalCycleRepository.findById(cycleId)
                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found with id: " + cycleId)));
        
        newResult.setAssignment(kpiAssignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Assignment not found with id: " + assignmentId)));
        
        KpiTemplateEntity template = new KpiTemplateEntity();
        template.setId(templateId);
        newResult.setTemplate(template);
        
        newResult.setTemplateVersion(templateVersion);
        newResult.setTotalScore(BigDecimal.ZERO);
        newResult.setRatingValue(0);
        newResult.setRatingLabel("No Data");
        newResult.setCreatedAt(LocalDateTime.now());
        newResult.setUpdatedAt(LocalDateTime.now());
        
        return createResult(newResult);
    }
    
    @Transactional
    public KpiResultEntity getOrCreateResult(Long employeeId, Long cycleId, Long assignmentId, KpiTemplateEntity template) {
        return getOrCreateResult(employeeId, cycleId, assignmentId, template.getId(), template.getVersion());
    }
    
    public KpiResultEntity getById(Long id) {
        return kpiResultRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Result not found with id: " + id));
    }
    
    public boolean existsByEmployeeAndCycle(Long employeeId, Long cycleId) {
        return kpiResultRepository.existsByEmployeeIdAndCycleId(employeeId, cycleId);
    }
    
    public boolean existsByEmployeeAndCycleAndTemplate(Long employeeId, Long cycleId, Long templateId) {
        return kpiResultRepository.existsByEmployeeIdAndCycleIdAndTemplateId(employeeId, cycleId, templateId);
    }
    
    @Transactional(readOnly = true)
    public List<KpiResultEntity> getAllByCycleId(Long cycleId) {
        return kpiResultRepository.findAllByAppraisalCycleId(cycleId);
    }
    
    public KpiResultEntity getLatestByEmployeeId(Long employeeId) {
        List<KpiResultEntity> results = kpiResultRepository.findAllByEmployeeId(employeeId);
        if (results == null || results.isEmpty()) {
            return null;
        }
        return results.get(0);
    }
    
    public List<KpiResultEntity> getAllByAssignmentId(Long assignmentId) {
        return kpiResultRepository.findByAssignmentId(assignmentId);
    }
    
    public boolean existsByAssignmentId(Long assignmentId) {
        return kpiResultRepository.existsByAssignmentId(assignmentId);
    }
    
    // ========== NEW METHODS for getEmployeeKpisForUpdateGrouped ==========
    
    public List<KpiResultEntity> getAllByEmployeeAndCycleOrdered(Long employeeId, Long cycleId) {
        //return kpiResultRepository.findAllByEmployeeIdAndCycleIdOrderByMeasurementNumber(employeeId, cycleId);
    	return kpiResultRepository.findAllByEmployeeIdAndCycleIdWithFullDetails(employeeId, cycleId);
    }
    
    public List<KpiResultEntity> getLockedResultsByEmployeeAndCycle(Long employeeId, Long cycleId) {
        return kpiResultRepository.findLockedResultsByEmployeeIdAndCycleId(employeeId, cycleId);
    }
    
    public KpiResultEntity getCurrentUnlockedResult(Long employeeId, Long cycleId) {
        return kpiResultRepository.findByEmployeeIdAndCycleIdAndIsLockedFalse(employeeId, cycleId)
                .orElse(null);
    }
    
    public KpiResultEntity getByEmployeeAndCycleAndAssignment(Long employeeId, Long cycleId, Long assignmentId) {
        return kpiResultRepository.findByEmployeeIdAndCycleIdAndAssignmentId(employeeId, cycleId, assignmentId)
                .orElse(null);
    }
    
    public int getMeasurementCount(Long employeeId, Long cycleId) {
        return kpiResultRepository.countByEmployeeIdAndCycleId(employeeId, cycleId);
    }
    
    public int getNextMeasurementNumber(Long employeeId, Long cycleId) {
        Integer maxNumber = kpiResultRepository.getMaxMeasurementNumber(employeeId, cycleId);
        return (maxNumber == null) ? 1 : maxNumber + 1;
    }
    
    public boolean hasAnyResult(Long employeeId, Long cycleId) {
        return kpiResultRepository.existsByEmployeeIdAndCycleId(employeeId, cycleId);
    }
    
    @Transactional
    public KpiResultEntity createNewMeasurement(Long employeeId, Long cycleId, KpiAssignmentEntity assignment) {
        int nextNumber = getNextMeasurementNumber(employeeId, cycleId);
        
        KpiResultEntity result = new KpiResultEntity();
        result.setEmployee(userRepository.findById(employeeId).orElseThrow());
        result.setAppraisalCycle(appraisalCycleRepository.findById(cycleId).orElseThrow());
        result.setAssignment(assignment);
        result.setTemplate(assignment.getTemplate());
        result.setTemplateVersion(assignment.getTemplateVersion());
        result.setMeasurementNumber(nextNumber);
        result.setMeasurementStartedAt(LocalDateTime.now());
        result.setIsLocked(false);
        result.setTotalScore(BigDecimal.ZERO);
        result.setRatingValue(0);
        result.setRatingLabel("No Data");
        
        log.info("Created new measurement #{} for employee: {} using assignment: {}",
                 nextNumber, employeeId, assignment.getAssignmentType());
        
        return kpiResultRepository.save(result);
    }
    
    @Transactional
    public KpiResultEntity getOrCreateCurrentMeasurement(Long employeeId, Long cycleId, KpiAssignmentEntity assignment) {
        KpiResultEntity existingUnlocked = getCurrentUnlockedResult(employeeId, cycleId);
        
        if (existingUnlocked != null) {
            log.info("Returning existing unlocked measurement #{} for employee: {}",
                     existingUnlocked.getMeasurementNumber(), employeeId);
            return existingUnlocked;
        }
        
        return createNewMeasurement(employeeId, cycleId, assignment);
    }
    
    @Transactional
    public void lockMeasurement(Long resultId, UserEntity lockedBy, String reason) {
        KpiResultEntity result = getById(resultId);
        result.lock(lockedBy, reason);
        kpiResultRepository.save(result);
        log.info("Locked measurement #{} for employee: {}", result.getMeasurementNumber(), result.getEmployee().getId());
    }
    
    @Transactional
    public void unlockMeasurement(Long resultId, UserEntity unlockedBy, String reason) {
        KpiResultEntity result = getById(resultId);
        result.unlock(unlockedBy, reason);
        kpiResultRepository.save(result);
        log.info("Unlocked measurement #{} for employee: {}", result.getMeasurementNumber(), result.getEmployee().getId());
    }
    
   
    @Transactional
    public KpiResultEntity getOrCreateResultForDepartment(Long departmentId, Long cycleId, Long assignmentId, Long templateId, Integer templateVersion) {
        // ✅ Search by department, cycle, AND assignment
        return kpiResultRepository.findByDepartmentIdAndCycleIdAndAssignmentId(departmentId, cycleId, assignmentId)
            .orElseGet(() -> {
                KpiResultEntity newResult = new KpiResultEntity();
                newResult.setDepartment(departmentRepository.findById(departmentId).orElse(null));
                newResult.setAppraisalCycle(cycleRepository.findById(cycleId).orElse(null));
                newResult.setAssignment(assignmentRepository.findById(assignmentId).orElse(null));
                newResult.setTemplate(templateRepository.findById(templateId).orElse(null));
                newResult.setTemplateVersion(templateVersion);
                newResult.setMeasurementNumber(1);
                newResult.setIsLocked(false);
                return kpiResultRepository.save(newResult);
            });
    }
 // Add to KpiResultService.java
    public KpiResultEntity getByDepartmentAndCycle(Long departmentId, Long cycleId) {
        return kpiResultRepository.findByDepartmentIdAndCycleId(departmentId, cycleId)
                .orElse(null);
    }
}