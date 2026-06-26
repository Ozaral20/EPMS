package com.spring.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.model.KpiCustomDetailEntity;
import com.spring.repository.KpiCustomDetailRepository;

@Service
public class KpiCustomDetailService {
    
    @Autowired
    private KpiCustomDetailRepository kpiCustomDetailRepository;
    
    // EPMS-4.03: Create custom KPIs for individual employee
    @Transactional
    public List<KpiCustomDetailEntity> createCustomDetails(Long assignmentId, List<KpiCustomDetailEntity> details) {
        for (KpiCustomDetailEntity detail : details) {
            detail.setId(null);
        }
        return kpiCustomDetailRepository.saveAll(details);
    }
    
    // EPMS-4.03: Get custom KPIs by assignment ID
    public List<KpiCustomDetailEntity> getByAssignmentId(Long assignmentId) {
        return kpiCustomDetailRepository.findByAssignmentIdOrderBySortOrder(assignmentId);
    }
    
    // EPMS-4.11: Calculate total weight for custom assignment
    public BigDecimal calculateTotalWeight(Long assignmentId) {
        return kpiCustomDetailRepository.calculateTotalWeightByAssignmentId(assignmentId);
    }
    
    // EPMS-4.11: Validate total weight
    public void validateTotalWeight(Long assignmentId) {
        BigDecimal totalWeight = calculateTotalWeight(assignmentId);
        if (totalWeight == null || totalWeight.compareTo(new BigDecimal("100")) != 0) {
            throw new RuntimeException("Total weight must be exactly 100%. Current total: " + totalWeight);
        }
    }
    
    // EPMS-4.03: Update custom KPI
    @Transactional
    public KpiCustomDetailEntity updateCustomDetail(Long id, String kpiName, 
                                                     BigDecimal weightPercent, BigDecimal targetValue,
                                                     String category, String unit) {
        KpiCustomDetailEntity detail = kpiCustomDetailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Custom KPI not found with id: " + id));
        
        detail.setKpiName(kpiName);
        detail.setWeightPercent(weightPercent);
        detail.setTargetValue(targetValue);
        detail.setCategory(category);
        detail.setUnit(unit);
        
        return kpiCustomDetailRepository.save(detail);
    }
    
    // EPMS-4.03: Delete custom KPI
    @Transactional
    public void deleteCustomDetail(Long id) {
        kpiCustomDetailRepository.deleteById(id);
    }
    
    // EPMS-4.03: Delete all by assignment ID
    @Transactional
    public void deleteByAssignmentId(Long assignmentId) {
        kpiCustomDetailRepository.deleteByAssignmentId(assignmentId);
    }
 // ==================== CHECK IF ASSIGNMENT HAS CUSTOM DETAILS ====================
    public boolean existsByAssignmentId(Long assignmentId) {
        return kpiCustomDetailRepository.existsByAssignmentId(assignmentId);
    }

    // ==================== COUNT CUSTOM DETAILS BY ASSIGNMENT ====================
    public int countByAssignmentId(Long assignmentId) {
        return kpiCustomDetailRepository.countByAssignmentId(assignmentId);
    }

    // ==================== SAVE ALL CUSTOM DETAILS ====================
    @Transactional
    public List<KpiCustomDetailEntity> saveAll(List<KpiCustomDetailEntity> details) {
        return kpiCustomDetailRepository.saveAll(details);
    }
    
    public Optional<KpiCustomDetailEntity> findById(Long id) {
        return kpiCustomDetailRepository.findById(id);
    }
}