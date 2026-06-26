package com.spring.dto;

import lombok.Data;

@Data
public class ManagerReviewRequestDTO {
    private String managerComment;
    private String managerSignature;
    private String managerSignatureType;
    private String managerSignatureDate;
}