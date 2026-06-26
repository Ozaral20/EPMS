package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentRequestDTO {
    private String code;
    private String name;
    private Long parentDepartmentId;
    private Boolean isActive; // ✅ Add this for restore functionality
}