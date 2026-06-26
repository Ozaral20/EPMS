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
public class KpiImportResultDTO {
    private String fileName;
    private boolean success;
    private int totalRowsProcessed;
    private int successCount;
    private int failureCount;
    private List<String> errorMessages; // ဘယ် row မှာ ဘာမှားလဲဆိုတာ သိမ်းဖို့ (ဥပမာ - "Row 5: Weight exceeds 100%")
    private Long generatedTemplateId; // အောင်မြင်ရင် ထွက်လာတဲ့ Template ID
}