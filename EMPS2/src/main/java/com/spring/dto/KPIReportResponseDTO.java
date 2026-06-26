package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class KPIReportResponseDTO {
    
    // Report metadata
    private String reportTitle;
    private String cycleName;
    private String generatedDate;
    private LocalDateTime generatedDateTime;
    
    // Filter applied
    private KPIReportFilterRequestDTO appliedFilters;
    
    // Data
    private List<KPIReportRowDTO> rows;
    private KPIReportSummaryDTO summary;
    
    // Pagination
    private Integer totalRecords;
    private Integer totalPages;
    private Integer currentPage;
    private Integer pageSize;
}