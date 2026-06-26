package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Feedback360ResultDetailDTO {
    private Long id;
    private Long employeeId;
    private String employeeName;
    private String employeeStaffNo;
    private String employeeDepartment;
    private String employeePosition;
    private Long cycleId;
    private String cycleName;
    private String cyclePeriod;
    private Double totalScore;
    private String rating;
    private String recommendation;
    private LocalDateTime submittedAt;
    
    // ✅ Add form version info for tracking
    private Long formTemplateId;
    private String formTemplateName;
    private Integer formVersion;
    private String ratingScaleDefinition; // JSON string from rating scale
    private Long ratingScaleId;
    private String ratingScaleName;
    
    
    private List<CriteriaScore> criteriaScores;
    private List<Comment> comments;
    private Map<String, Object> providerBreakdown;
    
    // ✅ Formula fields from the version's formula reference
    private Long formulaId;
    private String formulaName;
    private String formulaExpression;
    private String formulaDescription;
    private Integer maxRating;
    private Integer minScore;
    private Integer maxScore;
    private Integer clampMin;
    private Integer clampMax;
    private Integer decimalPlaces;
    private Map<Long, Double> providerScores;
    
   
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CriteriaScore {
        private String criteria;
        private Double averageRating;
        private Double managerRating;
        private Double peerRating;
        private Double subordinateRating;
        private Double selfRating;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Comment {
        private String role;
        private String comment;
        private String criteriaName;      // Which criteria this comment belongs to
        private String commentType;       // "CRITERIA" or "ADDITIONAL"
        private boolean isAnonymous;
        private String providerName;
        private String providerStaffNo;
        private String providerPosition;
        private String providerDepartment;
        private Double rating;
        private Double providerScore;
    }
}