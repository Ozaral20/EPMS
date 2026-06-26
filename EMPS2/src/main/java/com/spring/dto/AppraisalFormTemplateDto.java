// com.spring.dto.AppraisalFormTemplateDto.java
//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import java.time.LocalDateTime;
//import java.util.List;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class AppraisalFormTemplateDto {
//    private Long id;
//    private String name;
//    private Integer version;
//    private Boolean isActive;
//    private List<SectionDto> sections;
//    private Long ratingScaleId;
//    private String ratingScaleName;
//    private LocalDateTime createdAt;
//    private LocalDateTime updatedAt;
//    private Long createdByAdminId;
//    private String createdByAdminName;
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class SectionDto {
//        private String sectionName;
//        private List<CriteriaDto> criteria;
//        
//        @Data
//        @Builder
//        @NoArgsConstructor
//        @AllArgsConstructor
//        public static class CriteriaDto {
//            private String criteriaName;
//            private Integer sortOrder;
//        }
//    }
////} form
//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import java.time.LocalDateTime;
//import java.util.List;
//import java.util.Map;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class AppraisalFormTemplateDto {
//    private Long id;
//    private String name;
//    private Integer version;
//    private Boolean isActive;
//    private List<SectionDto> sections;
//    private Map<String, Object> ratingScale;
//    private LocalDateTime createdAt;
//    private LocalDateTime updatedAt;
//    private Long createdByAdminId;
//    private String createdByAdminName;
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class SectionDto {
//        private String sectionName;
//        private List<CriteriaDto> criteria;
//        
//        @Data
//        @Builder
//        @NoArgsConstructor
//        @AllArgsConstructor
//        public static class CriteriaDto {
//            private String criteriaName;
//            private String description;
//            private Integer sortOrder;
//        }
//    }
//}

//
//// dto/AppraisalFormTemplateDto.java
//package com.spring.dto;
//import java.time.LocalDateTime;
//import java.util.List;
//import java.util.Map;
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
//public class AppraisalFormTemplateDto {
//    private Long id;
//    private String name;
//    private Integer version;
//    private Boolean isActive;
//    private List<SectionDto> sections;
//    private Map<String, Object> ratingScale;
//    private LocalDateTime createdAt;
//    private LocalDateTime updatedAt;
//    private Long createdByAdminId;
//    private String createdByAdminName;
//    
//    // ✅ NEW: Formula information
//    private Long formulaConfigId;
//    private String formulaConfigName;
//    private String formulaExpression;
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class SectionDto {
//        private Long id;
//        private String sectionName;
//        private List<CriteriaDto> criteria;
//        
//        @Data
//        @Builder
//        @NoArgsConstructor
//        @AllArgsConstructor
//        public static class CriteriaDto {
//            private Long id;
//            private String criteriaName;
//            private String description;
//            private Integer sortOrder;
//            private Integer maxRating = 5;
//            private Double weight = 1.0;
//        }
//    }
//}

//
//package com.spring.dto;
//
//import java.time.LocalDateTime;
//import java.util.List;
//import java.util.Map;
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
//public class AppraisalFormTemplateDto {
//    private Long id;
//    private String name;
//    private Integer version;
//    private Boolean isActive;
//    private List<SectionDto> sections;
//    private Map<String, Object> ratingScale;
//    private LocalDateTime createdAt;
//    private LocalDateTime updatedAt;
//    private Long createdByAdminId;
//    private String createdByAdminName;
//    
//    // ✅ Formula information
//    private Long formulaConfigId;
//    private String formulaConfigName;
//    private String formulaExpression;
//    private String formulaDescription;
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class SectionDto {
//        private Long id;
//        private String sectionName;
//        private List<CriteriaDto> criteria;
//        
//        @Data
//        @Builder
//        @NoArgsConstructor
//        @AllArgsConstructor
//        public static class CriteriaDto {
//            private Long id;
//            private String criteriaName;
//            private String description;
//            private Integer sortOrder;
//            private Integer maxRating = 5;
//            private Double weight = 1.0;
//        }
//    }
//}


package com.spring.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppraisalFormTemplateDto {
    private Long id;
    private String name;
    private Integer version;
    private Boolean isActive;
    private List<SectionDto> sections;
    private Map<String, Object> ratingScale;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long createdByAdminId;
    private String createdByAdminName;
    
    private Long ratingScaleId;
    private String ratingScaleName;
    
    private Long formulaConfigId;
    private String formulaConfigName;
    private String formulaExpression;
    private String formulaDescription;
    
    //add version by mt
 // ✅ Version tracking
    private Long parentTemplateId;
    private Integer parentTemplateVersion;
    private Integer totalVersions;  // Total number of versions for this form name
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SectionDto {
        private Long id;
        private String sectionName;
        private List<CriteriaDto> criteria;
        
        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class CriteriaDto {
            private Long id;
            private String criteriaName;
            private String description;
            private Integer sortOrder;
            private Integer maxRating = 5;
            private Double weight = 1.0;
        }
    }
}