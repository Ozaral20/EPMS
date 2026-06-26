package com.spring.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring.dto.AppraisalResultSummaryDTO;
import com.spring.dto.FinalPerformanceRatingDTO;
import com.spring.model.*;
import com.spring.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class FinalPerformanceRatingService {

    private final FinalPerformanceRatingRepository finalRatingRepository;
    private final AppraisalResponseRepository appraisalResponseRepository;
    private final SelfAssessmentResponseRepository selfAssessmentResponseRepository;
    private final RatingScaleRepository ratingScaleRepository;
    private final FormulaConfigRepository formulaConfigRepository;
    private final FormulaService formulaService;
    private final ObjectMapper objectMapper;
    private final ModelMapper modelMapper;

    @Transactional
    public FinalPerformanceRatingDTO calculateAndSaveFinalRating(Long employeeId, Long cycleId) {
        
        log.info("📊 Calculating final rating for employeeId: {}, cycleId: {}", employeeId, cycleId);
        
        // Fetch Appraisal Response (Manager Evaluation)
        AppraisalResponseEntity appraisalResponse = appraisalResponseRepository
                .findByEmployeeIdAndCycleId(employeeId, cycleId).orElse(null);
        
        // Fetch Self Assessment Response
        SelfAssessmentResponseEntity selfAssessmentResponse = selfAssessmentResponseRepository
                .findByEmployeeIdAndAppraisalCycleId(employeeId, cycleId).orElse(null);

        // ✅ Initialize scores with ZERO instead of null
        BigDecimal selfAssessmentScore = BigDecimal.ZERO;
        BigDecimal appraisalScore = BigDecimal.ZERO;

        // ✅ Get Self Assessment Score
        if (selfAssessmentResponse != null && selfAssessmentResponse.getScorePercentage() != null) {
            selfAssessmentScore = selfAssessmentResponse.getScorePercentage();
            log.info("✅ Self Assessment Score found: {}%", selfAssessmentScore);
        } else {
            log.info("ℹ️ No Self Assessment score found for employeeId: {}, cycleId: {}", employeeId, cycleId);
        }
        
        // ✅ Get Appraisal Score
        if (appraisalResponse != null && appraisalResponse.getScorePercentage() != null) {
            appraisalScore = appraisalResponse.getScorePercentage();
            log.info("✅ Appraisal Score found: {}%", appraisalScore);
        } else {
            log.info("ℹ️ No Appraisal score found for employeeId: {}, cycleId: {}", employeeId, cycleId);
        }

        // ✅ Calculate Final Score
        BigDecimal finalScore = calculateFinalScore(selfAssessmentScore, appraisalScore);
        String performanceLevel = determinePerformanceLevel(finalScore, "APPRAISAL");

        // ✅ Find existing or create new final rating
        FinalPerformanceRatingEntity finalRating = finalRatingRepository
                .findByEmployeeIdAndAppraisalCycleId(employeeId, cycleId)
                .orElse(new FinalPerformanceRatingEntity());

        // ✅ Set references (only IDs to avoid lazy loading issues)
        if (finalRating.getId() == null) {
            UserEntity employee = new UserEntity();
            employee.setId(employeeId);
            finalRating.setEmployee(employee);
            
            AppraisalCycleEntity cycle = new AppraisalCycleEntity();
            cycle.setId(cycleId);
            finalRating.setAppraisalCycle(cycle);
        }

        // ✅ Set ALL scores (including selfAssessmentScore)
        finalRating.setSelfAssessmentScore(selfAssessmentScore);  // ✅ CRITICAL: Save self score
        finalRating.setAppraisalScore(appraisalScore);
        finalRating.setFinalScore(finalScore);
        finalRating.setPerformanceLevel(performanceLevel);
        finalRating.setCalculatedAt(LocalDateTime.now());

        // ✅ Save to database
        FinalPerformanceRatingEntity saved = finalRatingRepository.save(finalRating);
        
        log.info("📊 Final rating saved: employeeId={}, selfScore={}%, appraisalScore={}%, finalScore={}%, level={}", 
                employeeId, selfAssessmentScore, appraisalScore, finalScore, performanceLevel);
        
        return convertToDTO(saved, selfAssessmentScore);
    }

    public FinalPerformanceRatingDTO getFinalRating(Long employeeId, Long cycleId) {
        return finalRatingRepository.findByEmployeeIdAndAppraisalCycleId(employeeId, cycleId)
                .map(entity -> {
                    BigDecimal selfScore = entity.getSelfAssessmentScore(); // ✅ Get from entity
                    if (selfScore == null) {
                        // Fallback to fetch from self assessment if not in entity
                        selfScore = selfAssessmentResponseRepository
                                .findByEmployeeIdAndAppraisalCycleId(employeeId, cycleId)
                                .map(SelfAssessmentResponseEntity::getScorePercentage)
                                .orElse(BigDecimal.ZERO);
                    }
                    return convertToDTO(entity, selfScore);
                }).orElse(null);
    }

    public AppraisalResultSummaryDTO getResultSummary(Long employeeId, Long cycleId) {
        log.info("🔍 ===== getResultSummary START =====");
        log.info("🔍 Looking for self assessment: employeeId={}, cycleId={}", employeeId, cycleId);
        
        AppraisalResponseEntity appraisalResponse = appraisalResponseRepository
                .findByEmployeeIdAndCycleId(employeeId, cycleId).orElse(null);
        
        SelfAssessmentResponseEntity selfAssessment = selfAssessmentResponseRepository
                .findByEmployeeIdAndAppraisalCycleId(employeeId, cycleId).orElse(null);

        log.info("🔍 Appraisal Response found: {}", appraisalResponse != null);
        log.info("🔍 Self Assessment found: {}", selfAssessment != null);
        
        if (selfAssessment != null) {
            log.info("🔍 Self Assessment ID: {}", selfAssessment.getId());
            log.info("🔍 Self Assessment Score: {}", selfAssessment.getScorePercentage());
            log.info("🔍 Self Assessment Status: {}", selfAssessment.getStatus());
        } else {
            log.warn("⚠️ Self Assessment NOT FOUND for employeeId={}, cycleId={}", employeeId, cycleId);
        }

        if (appraisalResponse == null) {
            log.warn("⚠️ Appraisal Response NOT FOUND for employeeId={}, cycleId={}", employeeId, cycleId);
            return null;
        }

        log.info("🔍 Appraisal Score: {}", appraisalResponse.getScorePercentage());
        log.info("🔍 Appraisal Total Points: {}", appraisalResponse.getTotalPoints());
        log.info("🔍 Appraisal Max Points: {}", appraisalResponse.getMaxPoints());

        // ✅ Get self score with proper null handling
        BigDecimal selfScore = BigDecimal.ZERO;
        if (selfAssessment != null && selfAssessment.getScorePercentage() != null) {
            selfScore = selfAssessment.getScorePercentage();
        }
        
        String performanceLevel = determinePerformanceLevel(appraisalResponse.getScorePercentage(), "APPRAISAL");

        log.info("🔍 Final selfScore: {}", selfScore);
        log.info("🔍 Final performanceLevel: {}", performanceLevel);
        log.info("🔍 ===== getResultSummary END =====");

        return AppraisalResultSummaryDTO.builder()
                .responseId(appraisalResponse.getId())
                .employeeId(employeeId)
                .employeeName(appraisalResponse.getEmployee().getStaffName())
                .cycleName(appraisalResponse.getAppraisalCycle().getName())
                .selfAssessmentScore(selfScore)  // ✅ Always has value (not null)
                .appraisalScore(appraisalResponse.getScorePercentage())
                .totalPoints(appraisalResponse.getTotalPoints())
                .maxPoints(appraisalResponse.getMaxPoints())
                .scorePercentage(appraisalResponse.getScorePercentage())
                .performanceLevel(performanceLevel)
                .performanceLabel(getPerformanceLabel(performanceLevel))
                .performanceDescription(getPerformanceDescription(performanceLevel))
                .managerComments(appraisalResponse.getComments())
                .lockedByName(appraisalResponse.getLockedBy() != null ? appraisalResponse.getLockedBy().getStaffName() : null)
                .lockedAt(appraisalResponse.getLockedAt() != null ? appraisalResponse.getLockedAt().toString() : null)
                .build();
    }

    private BigDecimal calculateFinalScore(BigDecimal selfScore, BigDecimal appraisalScore) {
        // ✅ Ensure values are not null
        if (selfScore == null) selfScore = BigDecimal.ZERO;
        if (appraisalScore == null) appraisalScore = BigDecimal.ZERO;
        
        Optional<FormulaConfigEntity> formulaOpt = formulaConfigRepository.findByModuleTypeAndIsDefaultTrue("APPRAISAL");
        if (formulaOpt.isPresent()) {
            try {
                Map<String, Object> variables = new java.util.HashMap<>();
                variables.put("selfAssessmentScore", selfScore.doubleValue());
                variables.put("appraisalScore", appraisalScore.doubleValue());
                double result = formulaService.calculateById(formulaOpt.get().getId(), variables);
                return BigDecimal.valueOf(result).setScale(2, RoundingMode.HALF_UP);
            } catch (Exception e) {
                log.warn("Formula failed, using default: {}", e.getMessage());
            }
        }
        // Default: 30% Self + 70% Appraisal
        BigDecimal selfWeight = new BigDecimal("0.30");
        BigDecimal appraisalWeight = new BigDecimal("0.70");
        BigDecimal weightedSelf = selfScore.multiply(selfWeight);
        BigDecimal weightedAppraisal = appraisalScore.multiply(appraisalWeight);
        return weightedSelf.add(weightedAppraisal).setScale(2, RoundingMode.HALF_UP);
    }

    private String determinePerformanceLevel(BigDecimal score, String type) {
        if (score == null) return "Not Rated";
        try {
            List<RatingScaleEntity> scales = ratingScaleRepository.findByTypeOrderByCreatedAtDesc(type);
            if (!scales.isEmpty()) {
                Map<String, Object> definition = objectMapper.readValue(
                        scales.get(0).getScaleDefinition(), new TypeReference<Map<String, Object>>() {});
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> ranges = (List<Map<String, Object>>) definition.get("ranges");
                if (ranges != null) {
                    double sv = score.doubleValue();
                    for (Map<String, Object> range : ranges) {
                        int min = ((Number) range.get("min")).intValue();
                        int max = ((Number) range.get("max")).intValue();
                        if (sv >= min && sv <= max) {
                            return (String) range.get("label");
                        }
                    }
                }
            }
        } catch (Exception e) {
            log.error("Error determining level: {}", e.getMessage());
        }
        // Fallback
        double s = score.doubleValue();
        if (s >= 86) return "Outstanding";
        if (s >= 71) return "Good";
        if (s >= 60) return "Meet Requirement";
        if (s >= 40) return "Needs Improvement";
        return "Unsatisfactory";
    }

    private String getPerformanceLabel(String level) {
        if (level == null) return "";
        return switch (level) {
            case "Outstanding" -> "Outstanding";
            case "Good" -> "Good";
            case "Meet Requirement" -> "Meet Requirement";
            case "Needs Improvement" -> "Needs Improvement";
            case "Unsatisfactory" -> "Unsatisfactory";
            default -> level;
        };
    }

    private String getPerformanceDescription(String level) {
        if (level == null) return "";
        return switch (level) {
            case "Outstanding" -> "Performance exceptional and far exceeds expectations.";
            case "Good" -> "Performance is consistent. Clearly meets essential requirements.";
            case "Meet Requirement" -> "Performance is satisfactory. Meets requirements of the job.";
            case "Needs Improvement" -> "Performance is inconsistent. Requires supervision and training.";
            case "Unsatisfactory" -> "Performance does not meet the minimum requirements.";
            default -> "";
        };
    }

    private FinalPerformanceRatingDTO convertToDTO(FinalPerformanceRatingEntity entity, BigDecimal selfAssessmentScore) {
        FinalPerformanceRatingDTO dto = modelMapper.map(entity, FinalPerformanceRatingDTO.class);
        if (entity.getEmployee() != null) {
            dto.setEmployeeId(entity.getEmployee().getId());
            dto.setEmployeeName(entity.getEmployee().getStaffName());
            dto.setEmployeeStaffNo(entity.getEmployee().getStaffNo());
        }
        if (entity.getAppraisalCycle() != null) {
            dto.setAppraisalCycleId(entity.getAppraisalCycle().getId());
            dto.setAppraisalCycleName(entity.getAppraisalCycle().getName());
        }
        // ✅ Use entity's selfAssessmentScore if available, otherwise use parameter
        if (entity.getSelfAssessmentScore() != null) {
            dto.setSelfAssessmentScore(entity.getSelfAssessmentScore());
        } else {
            dto.setSelfAssessmentScore(selfAssessmentScore != null ? selfAssessmentScore : BigDecimal.ZERO);
        }
        dto.setAppraisalScore(entity.getAppraisalScore());
        dto.setFinalScore(entity.getFinalScore());
        dto.setPerformanceLevel(entity.getPerformanceLevel());
        dto.setCalculatedAt(entity.getCalculatedAt());
        return dto;
    }
}