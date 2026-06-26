package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PositionRequestDTO {
    private String name;
    private String description;
    private String levelCode;
    private Boolean isActive; // ✅ Add this field
}