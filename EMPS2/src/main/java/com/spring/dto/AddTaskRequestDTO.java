package com.spring.dto;

import lombok.Data;
import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;

@Data
public class AddTaskRequestDTO {
    private String actionItem;
    @JsonFormat(pattern = "dd/MM/yy")
    private LocalDate dueDate;
}