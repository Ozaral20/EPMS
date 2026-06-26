package com.spring.dto;

import lombok.Data;
import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;

@Data
public class AddObjectiveRequestDTO {
    private String description;
    @JsonFormat(pattern = "dd/MM/yy")
    private LocalDate targetCompletionDate;
}