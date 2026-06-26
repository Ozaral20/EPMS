// dto/TokenValidationDTO.java
package com.spring.dto;

import java.util.Map;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TokenValidationDTO {
    private boolean valid;
    private boolean alreadySubmitted;
    private boolean expired;
    private String revieweeName;
    private String cycleName;
    private Long formId;
    private String providerRole;
    private Map<String, Object> metadata;
    private String revieweeStaffNo;
    private String revieweePosition;
    private String revieweeDepartment;
}