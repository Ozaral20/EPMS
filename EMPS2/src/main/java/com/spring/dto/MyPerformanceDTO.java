//package com.spring.dto;
//
//import java.math.BigDecimal;
//import java.time.LocalDate;
//import java.util.List;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class MyPerformanceDTO {
//    private MyPerformanceData currentCycle;
//    private List<PerformanceHistoryDTO> history;
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class MyPerformanceData {
//        private SelfAssessmentData selfAssessment;
//        private AppraisalData appraisal;
//    }
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class SelfAssessmentData {
//        private BigDecimal score;
//        private String level;
//        private Long responseId;
//        private String status;
//        private LocalDate date;
//    }
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class AppraisalData {
//        private BigDecimal score;
//        private String level;
//        private Long responseId;
//        private String status;
//        private String managerComment;
//        private String reviewedBy;
//    }
////}package com.spring.dto;
//package com.spring.dto;
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import java.math.BigDecimal;
//import java.util.List;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class MyPerformanceDTO {
//    private Long employeeId;
//    private String employeeName;
//    private String employeeStaffNo;
//    private String positionName;
//    private String departmentName;
//    private MyCycleDTO currentCycle;
//    private List<PerformanceHistoryDTO> history;
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class MyCycleDTO {
//        private Long cycleId;
//        private String cycleName;
//        private String startDate;
//        private String endDate;
//        private BigDecimal selfAssessmentScore;   // ✅ Must have this field
//        private BigDecimal appraisalScore;        // ✅ Must have this field
//        private String performanceLevel;
//        private String managerComment;        // ✅ From self_assessment_responses.manager_comments
//        private Long selfAssessmentResponseId;  // ✅ Add this
//        private Long appraisalResponseId;       // ✅ Add this
//        private Long selfAssessmentTemplateId;  // ✅ Add this
//    }
//}

package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MyPerformanceDTO {
    private Long employeeId;
    private String employeeName;
    private String employeeStaffNo;
    private String positionName;
    private String departmentName;
    private MyCycleDTO currentCycle;
    private List<PerformanceHistoryDTO> history;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MyCycleDTO {
        private Long cycleId;
        private String cycleName;
        private String startDate;
        private String endDate;
        private BigDecimal selfAssessmentScore;
        private BigDecimal appraisalScore;
        private String performanceLevel;
        private String managerComment;
        // ✅ ADD THESE THREE FIELDS
        private Long selfAssessmentResponseId;
        private Long appraisalResponseId;
        private Long selfAssessmentTemplateId;
    }
}