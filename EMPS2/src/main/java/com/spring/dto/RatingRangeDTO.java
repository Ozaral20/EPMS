package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RatingRangeDTO {
    private BigDecimal min;
    private BigDecimal max;
    private String label;
    private String promotion;
    
    // Helper method to display range as "min - max"
    public String getRangeDisplay() {
        if (min == null || max == null) {
            return "";
        }
        return min.intValue() + " - " + max.intValue();
    }
    
    // Helper method to check if score falls in this range
    public boolean isInRange(BigDecimal score) {
        if (score == null || min == null || max == null) {
            return false;
        }
        return score.compareTo(min) >= 0 && score.compareTo(max) <= 0;
    }
}