package com.spring.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class HRReviewRequestDTO {
    private String reviewBy;
    private LocalDate reviewDate;
    private String hrDesignation;
    private String hrSignatureData;
    private String hrSignatureType;
    private LocalDate hrSignatureDate;
}