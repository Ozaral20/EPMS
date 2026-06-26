package com.spring.dto;

import java.util.List;

import lombok.Builder;
import lombok.Data;
@Data
@Builder
public class AssignmentFilterResponseDTO {
	 private List<KpiAssignmentResponseDTO> assignments;
	    private Long totalCount;
	    private int currentPage;
	    private int pageSize;
	    private FilterSummaryDTO filterSummary;
}
