//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import java.math.BigDecimal;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class PerformanceHistoryDTO {
//    private Long cycleId;
//    private String cycleName;
//    private String dateRange;
//    private BigDecimal score;
//    private String level;
//    private Long responseId;
////}
//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import java.math.BigDecimal;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class PerformanceHistoryDTO {
//    private Long cycleId;
//    private String cycleName;
//    private String dateRange;
//    private BigDecimal score;
//    private String level;
//    private Long responseId;  // Appraisal response ID
//    
//    // ✅ NEW: Self Assessment fields
//    private Long selfAssessmentResponseId;      // Self assessment response ID
//    private Long selfAssessmentTemplateId;      // Self assessment template ID
//}
package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PerformanceHistoryDTO {
    private Long cycleId;
    private String cycleName;
    private String startDate;
    private String endDate;
    private Double selfAssessmentScore;
    private Double appraisalScore;
    private Double finalScore;
    private String performanceLevel;
    private Long appraisalResponseId;
    private Long selfAssessmentResponseId;
    private Long selfAssessmentTemplateId;
    private String managerComment;  // Manager's comment from appraisal

    // ✅ Optional: Helper method to get dateRange for frontend
    public String getDateRange() {
        return startDate + " → " + endDate;
    }
    
    // ✅ Optional: Helper method to get score (priority: finalScore > appraisalScore)
    public Double getScore() {
        if (finalScore != null) return finalScore;
        if (appraisalScore != null) return appraisalScore;
        return null;
    }
    
    // ✅ Optional: Helper method to get level based on score
    public String getLevel() {
        Double score = getScore();
        if (score == null) return "N/A";
        if (score >= 86) return "Outstanding";
        if (score >= 71) return "Good";
        if (score >= 60) return "Meet Requirement";
        if (score >= 40) return "Need Improvement";
        return "Unsatisfactory";
    }
}