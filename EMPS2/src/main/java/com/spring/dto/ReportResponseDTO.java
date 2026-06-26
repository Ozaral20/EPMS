package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReportResponseDTO {
    private String fileName;
    private byte[] fileContent;
    private String contentType;  // "application/pdf" or "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    private Long fileSize;
}