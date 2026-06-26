package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
public class PIPObjectiveResponseDTO {
    private Long id;
    private String description;
    private LocalDate targetCompletionDate;
    private String status;
    private Double progressPercentage;
    private Integer orderIndex;
    private List<PIPTaskResponseDTO> tasks;
}