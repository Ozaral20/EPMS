package com.spring.dto;

import lombok.Data;
import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalDate;

@Data
public class ExtendTaskRequestDTO {
    @JsonFormat(pattern = "dd/MM/yyyy")
    private LocalDate newDueDate;
    private String reason;
}