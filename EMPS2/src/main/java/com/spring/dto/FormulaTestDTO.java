// dto/FormulaTestDTO.java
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
public class FormulaTestDTO {
    private String formula;
    private Map<String, Object> variables;
    private String moduleType;  // Optional
}