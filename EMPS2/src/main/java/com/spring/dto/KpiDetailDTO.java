package com.spring.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class KpiDetailDTO {
    
    @NotBlank(message = "KPI name is required")
    private String kpiName;

    @NotBlank(message = "Category name is required")
    private String categoryName;

    @NotNull(message = "Target value is required")
    @DecimalMin(value = "0.01", message = "Target value must be greater than 0")
    private BigDecimal targetValue;

    @NotBlank(message = "Unit name is required")
    private String unitName;

    @NotNull(message = "Weight percentage is required")
    @DecimalMin(value = "0.1", message = "Weight must be at least 0.1%")
    @DecimalMax(value = "100.0", message = "Weight cannot exceed 100%")
    private BigDecimal weightPercent;
    
    // Optional fields
    private String priorityLevel;    // CRITICAL, HIGH, MEDIUM, LOWER
    private String kpiDescription;   // Optional description
    private Integer sortOrder;       // Display order
}