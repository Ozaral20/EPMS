package com.spring.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeedbackRequestDTO {
    
    private Long receiverId;     // ဘယ်သူ့ကို feedback ပေးမလဲ (Employee ID)
    private String title;        // Feedback ခေါင်းစဉ်
    private String content;      // Feedback အကြောင်းအရာ
    private String type;         // POSITIVE, CONSTRUCTIVE, COACHING, NEGATIVE
    
    
 // Optional fields (Accept Criteria)
    private Boolean isShared = true;       // Private (false) or Shared (true)
    private LocalDateTime scheduledFor;   // Schedule for future date
    private String attachmentUrl;    
    
    // Supporting evidence (file path or URL)
 // Add these fields to existing FeedbackRequestDTO
    private Long templateId;      // which template was used (optional)
    private String templateTitle; // snapshot of template title at creation
}