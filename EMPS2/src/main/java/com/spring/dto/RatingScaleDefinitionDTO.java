package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RatingScaleDefinitionDTO {
    private String name;                    // Scale name (e.g., "Final Report Scale")
    private String type;                    // "FINAL_REPORT"
    private Boolean isDefault;
    private List<RatingRangeDTO> ranges;    // List of rating ranges
    
    // Helper method to get rating label by score
    public String getRatingLabelByScore(java.math.BigDecimal score) {
        if (ranges == null || score == null) {
            return "N/A";
        }
        return ranges.stream()
            .filter(range -> range.isInRange(score))
            .map(RatingRangeDTO::getLabel)
            .findFirst()
            .orElse("N/A");
    }
    
    // Helper method to get rating value (1-5) by score
    public Integer getRatingValueByScore(java.math.BigDecimal score) {
        String label = getRatingLabelByScore(score);
        if (label == null || label.equals("N/A")) {
            return 0;
        }
        switch (label) {
            case "Excellent": return 5;
            case "Good": return 4;
            case "Meet requirement": return 3;
            case "Needs improvement": return 2;
            case "Unsatisfactory": return 1;
            default: return 0;
        }
    }
}