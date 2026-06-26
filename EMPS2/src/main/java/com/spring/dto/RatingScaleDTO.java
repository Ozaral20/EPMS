package com.spring.dto;

import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RatingScaleDTO {
    private Long id;
    private String name;
    private String type;
    private String scaleDefinition;
    private Boolean isDefault;
    private Long createdByAdminId;
    private String createdByAdminName;
    private LocalDateTime createdAt;
    private Boolean canEdit;
    private Boolean canDelete;
    private String editBlockReason;
    // Inner class for scale definition structure
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ScaleDefinition {
        private List<Range> ranges;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Range {
        private Integer min;
        private Integer max;
        private String label;
        private String description;
        private String promotion;
    }
}