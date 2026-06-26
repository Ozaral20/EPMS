package com.spring.dto;

import lombok.Data;
import java.time.LocalDate;
import java.util.Map;

@Data
public class SaveAppraisalRequestDTO {
    private Long assignmentId;
    private Long templateId;
    private Long appraisalCycleId;
    private Long employeeId;
    private Map<String, Integer> ratings; // key: "sectionIdx-criteriaIdx"
    private String appraiserComment;
    private String signatureData;
    private String signatureType;
    private LocalDate signatureDate;
}