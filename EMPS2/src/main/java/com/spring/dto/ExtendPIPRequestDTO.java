package com.spring.dto;

import lombok.Data;
import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;

@Data
public class ExtendPIPRequestDTO {
    @JsonFormat(pattern = "dd/MM/yyyy")
    private LocalDate newEndDate;
    private String reason;
}