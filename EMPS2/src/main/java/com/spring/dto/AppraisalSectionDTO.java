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
public class AppraisalSectionDTO {
    private List<AppraisalItemDTO> appraisalItems;
    private BigDecimal totalAppraisalScore;
    private String totalAppraisalScoreLabel;  // "88.00 %"
}