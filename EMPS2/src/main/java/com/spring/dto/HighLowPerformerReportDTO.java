package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HighLowPerformerReportDTO {
	private String reportTitle;
    private String cycleName;
    private String cyclePeriod;
    private LocalDateTime generatedDate;
    private String generatedDateLabel;
    
    // High Performers (Rating 5 and 4)
    private List<HighPerformerRowDTO> highPerformers;
    private Integer highPerformerCount;
    private BigDecimal highPerformerPercentage;
    
    // Low Performers (Rating 2 and 1)
    private List<LowPerformerRowDTO> lowPerformers;
    private Integer lowPerformerCount;
    private BigDecimal lowPerformerPercentage;
    
    // Rating Scale Definition
    private RatingScaleDefinitionDTO ratingScaleDefinition;
    
    // Summary Stats
    private Integer totalEmployeesWithRating;
    private Integer totalEmployeesInCycle;
    
    // Helper methods
    public boolean hasHighPerformers() {
        return highPerformers != null && !highPerformers.isEmpty();
    }
    
    public boolean hasLowPerformers() {
        return lowPerformers != null && !lowPerformers.isEmpty();
    }
    
    public boolean hasRatingScaleDefinition() {
        return ratingScaleDefinition != null && 
               ratingScaleDefinition.getRanges() != null && 
               !ratingScaleDefinition.getRanges().isEmpty();
    }
}
