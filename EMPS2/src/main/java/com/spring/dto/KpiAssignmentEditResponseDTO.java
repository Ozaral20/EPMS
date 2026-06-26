package com.spring.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class KpiAssignmentEditResponseDTO {
	 private boolean success;
	    private String message;
	    private Long assignmentId;
	    private Boolean isActive;
	    private Integer customDetailsCount;
}
