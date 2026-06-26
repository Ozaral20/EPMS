// dto/SubmitFeedbackDTO.java
package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubmitFeedbackDTO {

	private Map<String, Integer> ratings;
	private Map<String, String> comments;
	private String additionalComments;
	private String ipAddress;
}