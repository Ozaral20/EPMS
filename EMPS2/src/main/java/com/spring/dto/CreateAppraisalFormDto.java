//// com.spring.dto.CreateAppraisalFormDto.java
//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import jakarta.validation.constraints.NotBlank;
//import jakarta.validation.constraints.NotNull;
//import jakarta.validation.constraints.Size;
//import java.util.List;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class CreateAppraisalFormDto {
//    @NotBlank(message = "Form name is required")
//    @Size(max = 100, message = "Form name must be less than 100 characters")
//    private String name;
//    
//    @NotNull(message = "Rating scale ID is required")
//    private Long ratingScaleId;
//    
//    @NotNull(message = "At least one section is required")
//    @Size(min = 1, message = "At least one section is required")
//    private List<SectionDto> sections;
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class SectionDto {
//        @NotBlank(message = "Section name is required")
//        private String sectionName;
//        
//        @NotNull(message = "At least one criteria is required per section")
//        @Size(min = 1, message = "At least one criteria is required per section")
//        private List<CriteriaDto> criteria;
//        
//        @Data
//        @Builder
//        @NoArgsConstructor
//        @AllArgsConstructor
//        public static class CriteriaDto {
//            @NotBlank(message = "Criteria name is required")
//            private String criteriaName;
//            private Integer sortOrder;
//        }
//    }
//} form
//
//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import jakarta.validation.constraints.NotBlank;
//import jakarta.validation.constraints.NotNull;
//import jakarta.validation.constraints.Size;
//import java.util.List;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class CreateAppraisalFormDto {
//    
//    @NotBlank(message = "Form name is required")
//    @Size(max = 100, message = "Form name must be less than 100 characters")
//    private String name;
//    
//    @NotNull(message = "Rating scale is required")
//    private RatingScaleConfig ratingScale;
//    
//    @NotNull(message = "At least one section is required")
//    @Size(min = 1, message = "At least one section is required")
//    private List<SectionDto> sections;
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class SectionDto {
//        @NotBlank(message = "Section name is required")
//        private String sectionName;
//        
//        @NotNull(message = "At least one criteria is required per section")
//        @Size(min = 1, message = "At least one criteria is required per section")
//        private List<CriteriaDto> criteria;
//        
//        @Data
//        @Builder
//        @NoArgsConstructor
//        @AllArgsConstructor
//        public static class CriteriaDto {
//            @NotBlank(message = "Criteria name is required")
//            private String criteriaName;
//            private String description;
//            private Integer sortOrder;
//        }
//    }
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class RatingScaleConfig {
//        private String name;
//        private String type;
//        private List<ScaleLevel> levels;
//        
//        @Data
//        @Builder
//        @NoArgsConstructor
//        @AllArgsConstructor
//        public static class ScaleLevel {
//            private Integer rating;
//            private String label;
//            private Integer minScore;
//            private Integer maxScore;
//            private String color;
//            private String promotionEligibility;
//        }
//    }
//}


//// dto/CreateAppraisalFormDto.java
//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import jakarta.validation.constraints.NotBlank;
//import jakarta.validation.constraints.NotNull;
//import jakarta.validation.constraints.Size;
//import java.util.List;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class CreateAppraisalFormDto {
//    
//    @NotBlank(message = "Form name is required")
//    @Size(max = 100, message = "Form name must be less than 100 characters")
//    private String name;
//    
//    @NotNull(message = "Rating scale is required")
//    private RatingScaleConfig ratingScale;
//    
//    @NotNull(message = "At least one section is required")
//    @Size(min = 1, message = "At least one section is required")
//    private List<SectionDto> sections;
//    
//    // ✅ NEW: Formula integration
//    private Long formulaConfigId;  // Reference to formula_configs table
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class SectionDto {
//        @NotBlank(message = "Section name is required")
//        private String sectionName;
//        
//        @NotNull(message = "At least one criteria is required per section")
//        @Size(min = 1, message = "At least one criteria is required per section")
//        private List<CriteriaDto> criteria;
//        
//        @Data
//        @Builder
//        @NoArgsConstructor
//        @AllArgsConstructor
//        public static class CriteriaDto {
//            @NotBlank(message = "Criteria name is required")
//            private String criteriaName;
//            private String description;
//            private Integer sortOrder;
//            private Integer maxRating = 5;  // ✅ Per-criteria max rating
//            private Double weight = 1.0;    // ✅ Weight for weighted calculation
//        }
//    }
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class RatingScaleConfig {
//        private String name;
//        private String type;
//        private List<ScaleLevel> levels;
//        
//        @Data
//        @Builder
//        @NoArgsConstructor
//        @AllArgsConstructor
//        public static class ScaleLevel {
//            private Integer rating;
//            private String label;
//            private Integer minScore;
//            private Integer maxScore;
//            private String color;
//            private String promotionEligibility;
//        }
//    }
//}


//
//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import jakarta.validation.constraints.NotBlank;
//import jakarta.validation.constraints.NotNull;
//import jakarta.validation.constraints.Size;
//import java.util.List;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class CreateAppraisalFormDto {
//    
//    @NotBlank(message = "Form name is required")
//    @Size(max = 100, message = "Form name must be less than 100 characters")
//    private String name;
//    
//    @NotNull(message = "Rating scale is required")
//    private RatingScaleConfig ratingScale;
//    
//    @NotNull(message = "At least one section is required")
//    @Size(min = 1, message = "At least one section is required")
//    private List<SectionDto> sections;
//    
//    // ✅ Formula integration
//    private Long formulaConfigId;
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class SectionDto {
//        @NotBlank(message = "Section name is required")
//        private String sectionName;
//        
//        @NotNull(message = "At least one criteria is required per section")
//        @Size(min = 1, message = "At least one criteria is required per section")
//        private List<CriteriaDto> criteria;
//        
//        @Data
//        @Builder
//        @NoArgsConstructor
//        @AllArgsConstructor
//        public static class CriteriaDto {
//            @NotBlank(message = "Criteria name is required")
//            private String criteriaName;
//            private String description;
//            private Integer sortOrder;
//            private Integer maxRating = 5;
//            private Double weight = 1.0;
//        }
//    }
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class RatingScaleConfig {
//        private String name;
//        private String type;
//        private List<ScaleLevel> levels;
//        
//        @Data
//        @Builder
//        @NoArgsConstructor
//        @AllArgsConstructor
//        public static class ScaleLevel {
//            private Integer rating;
//            private String label;
//            private Integer minScore;
//            private Integer maxScore;
//            private String color;
//            private String promotionEligibility;
//        }
//    }
//}
//
//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//import jakarta.validation.constraints.NotBlank;
//import jakarta.validation.constraints.NotNull;
//import jakarta.validation.constraints.Size;
//import java.util.List;
//import java.util.Map;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class CreateAppraisalFormDto {
//    
//    @NotBlank(message = "Form name is required")
//    @Size(max = 100, message = "Form name must be less than 100 characters")
//    private String name;
//    
//    // ✅ Changed to accept both formats
//    @NotNull(message = "Rating scale is required")
//    private Object ratingScale;  // Can be either Map<String, String> or RatingScaleConfig
//    
//    private Long ratingScaleId;
//    
//    @NotNull(message = "At least one section is required")
//    @Size(min = 1, message = "At least one section is required")
//    private List<SectionDto> sections;
//    
//    private Long formulaConfigId;
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class SectionDto {
//        @NotBlank(message = "Section name is required")
//        private String sectionName;
//        
//        @NotNull(message = "At least one criteria is required per section")
//        @Size(min = 1, message = "At least one criteria is required per section")
//        private List<CriteriaDto> criteria;
//        
//        @Data
//        @Builder
//        @NoArgsConstructor
//        @AllArgsConstructor
//        public static class CriteriaDto {
//            @NotBlank(message = "Criteria name is required")
//            private String criteriaName;
//            private String description;
//            private Integer sortOrder;
//            private Integer maxRating = 5;
//            private Double weight = 1.0;
//        }
//    }
//    
//    // ✅ Keep this for backward compatibility
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class RatingScaleConfig {
//        private String name;
//        private String type;
//        private List<ScaleLevel> levels;
//        private Integer maxRating;
//        private Integer minRating;
//        
//        @Data
//        @Builder
//        @NoArgsConstructor
//        @AllArgsConstructor
//        public static class ScaleLevel {
//            private Integer rating;
//            private String label;
//            private Integer minScore;
//            private Integer maxScore;
//            private String description;
//        }
//    }
//}

package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateAppraisalFormDto {
    
    @NotBlank(message = "Form name is required")
    @Size(max = 100, message = "Form name must be less than 100 characters")
    private String name;
    
    @NotNull(message = "Rating scale is required")
    private Map<String, String> ratingScale;  // ✅ This is Map<String, String>
    
    private Long ratingScaleId;
    
    @NotNull(message = "At least one section is required")
    @Size(min = 1, message = "At least one section is required")
    private List<SectionDto> sections;
    
    private Long formulaConfigId;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SectionDto {
        @NotBlank(message = "Section name is required")
        private String sectionName;
        
        @NotNull(message = "At least one criteria is required per section")
        @Size(min = 1, message = "At least one criteria is required per section")
        private List<CriteriaDto> criteria;
        
        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class CriteriaDto {
            @NotBlank(message = "Criteria name is required")
            private String criteriaName;
            private String description;
            private Integer sortOrder;
            private Integer maxRating = 5;
            private Double weight = 1.0;
        }
    }
}