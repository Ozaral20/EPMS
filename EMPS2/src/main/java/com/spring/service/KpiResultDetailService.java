//package com.spring.service;
//
//import com.spring.model.KpiResultDetailEntity;
//import com.spring.repository.KpiResultDetailRepository;
//import lombok.extern.slf4j.Slf4j;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//import java.math.BigDecimal;
//import java.time.LocalDateTime;
//import java.util.List;
//
//@Slf4j
//@Service
//public class KpiResultDetailService {
//    
//    @Autowired
//    private KpiResultDetailRepository kpiResultDetailRepository;
//    
//    @Transactional
//    public void saveAll(List<KpiResultDetailEntity> details) {
//        details.forEach(d -> d.setCreatedAt(LocalDateTime.now()));
//        kpiResultDetailRepository.saveAll(details);
//        log.debug("Saved {} KPI result details", details.size());
//    }
// // KpiResultDetailService.java
//    public KpiResultDetailEntity getByResultIdAndTemplateDetailId(Long resultId, Long templateDetailId) {
//        return kpiResultDetailRepository.findByResultIdAndTemplateDetailId(resultId, templateDetailId).orElse(null);
//    }
//    @Transactional
//    public KpiResultDetailEntity save(KpiResultDetailEntity detail) {
//        detail.setUpdatedAt(LocalDateTime.now());
//        return kpiResultDetailRepository.save(detail);
//    }
//    
//    public List<KpiResultDetailEntity> getByResultId(Long resultId) {
//        return kpiResultDetailRepository.findByResultId(resultId);
//    }
//    
//    public KpiResultDetailEntity getById(Long id) {
//        return kpiResultDetailRepository.findByIdWithResult(id)
//                .orElseThrow(() -> new RuntimeException("KPI result detail not found with id: " + id));
//    }
//    
//    @Transactional
//    public void updateActualAndScores(Long detailId, BigDecimal actualValue, 
//                                       BigDecimal scorePercent, BigDecimal weightedScore) {
//        log.debug("Updating actual value for detail ID: {} (actual: {})", detailId, actualValue);
//        kpiResultDetailRepository.updateActualAndScores(detailId, actualValue, scorePercent, weightedScore);
//        kpiResultDetailRepository.updateUpdatedAt(detailId, LocalDateTime.now());
//    }
//    
//    @Transactional
//    public void deleteByResultId(Long resultId) {
//        kpiResultDetailRepository.deleteByResultId(resultId);
//        log.debug("Deleted all KPI result details for result ID: {}", resultId);
//    }
//    
//    public int countByResultId(Long resultId) {
//        return kpiResultDetailRepository.countByResultId(resultId);
//    }
//    
//    //AMMA
//    public boolean existsByTemplateId(Long templateId) {
//        try {
//            Boolean exists = kpiResultDetailRepository.existsByTemplateDetail_Template_Id(templateId);
//            return exists != null ? exists : false;
//        } catch (Exception e) {
//            log.error("Error checking exists for templateId: {}", templateId, e);
//            return false;
//        }
//    }
//    
//    public BigDecimal calculateScorePercent(BigDecimal actual, BigDecimal target) {
//        if (target == null || target.compareTo(BigDecimal.ZERO) == 0) {
//            return BigDecimal.ZERO;
//        }
//        BigDecimal score = actual.multiply(new BigDecimal("100"))
//                .divide(target, 2, BigDecimal.ROUND_HALF_UP);
//        if (score.compareTo(new BigDecimal("100")) > 0) {
//            score = new BigDecimal("100");
//        }
//        return score;
//    }
//    
//    public BigDecimal calculateWeightedScore(BigDecimal scorePercent, BigDecimal weightPercent) {
//        if (scorePercent == null || weightPercent == null) {
//            return BigDecimal.ZERO;
//        }
//        return scorePercent.multiply(weightPercent).divide(new BigDecimal("100"), 2, BigDecimal.ROUND_HALF_UP);
//    }
//    
//    public BigDecimal recalculateTotalScore(List<KpiResultDetailEntity> details) {
//        if (details == null || details.isEmpty()) {
//            return BigDecimal.ZERO;
//        }
//        return details.stream()
//                .map(KpiResultDetailEntity::getWeightedScore)
//                .filter(ws -> ws != null)
//                .reduce(BigDecimal.ZERO, BigDecimal::add);
//    }
//    
// // Make sure it's public
//    public KpiResultDetailEntity getByResultIdAndCustomDetailId(Long resultId, Long customDetailId) {
//        return kpiResultDetailRepository.findByResultIdAndCustomDetailId(resultId, customDetailId).orElse(null);
//    }
//
//}

package com.spring.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.model.KpiResultDetailEntity;
import com.spring.model.KpiResultEntity;
import com.spring.repository.KpiResultDetailRepository;
import com.spring.repository.KpiResultRepository;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class KpiResultDetailService {
    
    @Autowired
    private KpiResultDetailRepository kpiResultDetailRepository;
    @Autowired
    private KpiResultRepository kpiResultRepository;
//    @Transactional
//    public void saveAll(List<KpiResultDetailEntity> details) {
//        details.forEach(d -> d.setCreatedAt(LocalDateTime.now()));
//        kpiResultDetailRepository.saveAll(details);
//        log.debug("Saved {} KPI result details", details.size());
//    }
    @Transactional
    public void saveAll(List<KpiResultDetailEntity> details) {
        if (details == null || details.isEmpty()) {
            return;
        }
        
        // Ensure parent result is saved first
        KpiResultEntity parentResult = details.get(0).getResult();
        if (parentResult != null && parentResult.getId() == null) {
            log.warn("Parent result has no ID, saving it first");
            kpiResultRepository.save(parentResult);
        }
        
        // Set creation timestamp and ensure parent reference
        for (KpiResultDetailEntity detail : details) {
            detail.setCreatedAt(LocalDateTime.now());
            // Ensure the detail has the parent reference
            if (detail.getResult() == null || detail.getResult().getId() == null) {
                throw new RuntimeException("Result detail must have a valid parent result");
            }
        }
        
        kpiResultDetailRepository.saveAll(details);
        log.debug("Saved {} KPI result details", details.size());
    }
 // KpiResultDetailService.java
    public KpiResultDetailEntity getByResultIdAndTemplateDetailId(Long resultId, Long templateDetailId) {
        return kpiResultDetailRepository.findByResultIdAndTemplateDetailId(resultId, templateDetailId).orElse(null);
    }
    @Transactional
    public KpiResultDetailEntity save(KpiResultDetailEntity detail) {
        detail.setUpdatedAt(LocalDateTime.now());
        return kpiResultDetailRepository.save(detail);
    }
    
    public List<KpiResultDetailEntity> getByResultId(Long resultId) {
        return kpiResultDetailRepository.findByResultId(resultId);
    }
    
    public KpiResultDetailEntity getById(Long id) {
        return kpiResultDetailRepository.findByIdWithResult(id)
                .orElseThrow(() -> new RuntimeException("KPI result detail not found with id: " + id));
    }
    
    @Transactional
    public void updateActualAndScores(Long detailId, BigDecimal actualValue, 
                                       BigDecimal scorePercent, BigDecimal weightedScore) {
        log.debug("Updating actual value for detail ID: {} (actual: {})", detailId, actualValue);
        kpiResultDetailRepository.updateActualAndScores(detailId, actualValue, scorePercent, weightedScore);
        kpiResultDetailRepository.updateUpdatedAt(detailId, LocalDateTime.now());
    }
    
    @Transactional
    public void deleteByResultId(Long resultId) {
        kpiResultDetailRepository.deleteByResultId(resultId);
        log.debug("Deleted all KPI result details for result ID: {}", resultId);
    }
    
    public int countByResultId(Long resultId) {
        return kpiResultDetailRepository.countByResultId(resultId);
    }
    
    //AMMA
    public boolean existsByTemplateId(Long templateId) {
        try {
            Boolean exists = kpiResultDetailRepository.existsByTemplateDetail_Template_Id(templateId);
            return exists != null ? exists : false;
        } catch (Exception e) {
            log.error("Error checking exists for templateId: {}", templateId, e);
            return false;
        }
    }
    
    public BigDecimal calculateScorePercent(BigDecimal actual, BigDecimal target) {
        if (target == null || target.compareTo(BigDecimal.ZERO) == 0) {
            return BigDecimal.ZERO;
        }
        BigDecimal score = actual.multiply(new BigDecimal("100"))
                .divide(target, 2, BigDecimal.ROUND_HALF_UP);
        if (score.compareTo(new BigDecimal("100")) > 0) {
            score = new BigDecimal("100");
        }
        return score;
    }
    
    public BigDecimal calculateWeightedScore(BigDecimal scorePercent, BigDecimal weightPercent) {
        if (scorePercent == null || weightPercent == null) {
            return BigDecimal.ZERO;
        }
        return scorePercent.multiply(weightPercent).divide(new BigDecimal("100"), 2, BigDecimal.ROUND_HALF_UP);
    }
    
    public BigDecimal recalculateTotalScore(List<KpiResultDetailEntity> details) {
        if (details == null || details.isEmpty()) {
            return BigDecimal.ZERO;
        }
        return details.stream()
                .map(KpiResultDetailEntity::getWeightedScore)
                .filter(ws -> ws != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
    
 // Make sure it's public
    public KpiResultDetailEntity getByResultIdAndCustomDetailId(Long resultId, Long customDetailId) {
        return kpiResultDetailRepository.findByResultIdAndCustomDetailId(resultId, customDetailId).orElse(null);
    }

}