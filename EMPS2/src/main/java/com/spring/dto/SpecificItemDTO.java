package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SpecificItemDTO {
    private Long id;
    private String name;
    private String type;
    private Integer assignmentCount;
    
    // Hibernate အတွက် explicit constructor
    public SpecificItemDTO(Long id, String name, String type, Long assignmentCount) {
        this.id = id;
        this.name = name;
        this.type = type;
        this.assignmentCount = assignmentCount != null ? assignmentCount.intValue() : 0;
    }
}