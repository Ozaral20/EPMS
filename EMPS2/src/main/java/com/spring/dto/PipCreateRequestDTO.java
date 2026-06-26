package com.spring.dto;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonFormat;

@Data
public class PipCreateRequestDTO {
    private Long employeeId;
    private String title;
    private String reason;
    @JsonFormat(pattern = "dd/MM/yy")
    private LocalDate startDate;
    
    @JsonFormat(pattern = "dd/MM/yy")
    private LocalDate endDate;
    private List<PipObjectiveDTO> objectives;
    
    @Data
    public static class PipObjectiveDTO {
        private String description;
        @JsonFormat(pattern = "dd/MM/yy")
        private LocalDate targetCompletionDate;
        private Integer orderIndex;
        private List<PipTaskDTO> tasks;
    }
    
    @Data
    public static class PipTaskDTO {
        private String actionItem;
        @JsonFormat(pattern = "dd/MM/yy")
        private LocalDate dueDate;
    }
}