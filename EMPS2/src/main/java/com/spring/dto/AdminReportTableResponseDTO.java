package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminReportTableResponseDTO {
    private List<AdminReportRowDTO> rows;
    private int totalRecords;
    private int totalPages;
    private int currentPage;
    private int pageSize;
}