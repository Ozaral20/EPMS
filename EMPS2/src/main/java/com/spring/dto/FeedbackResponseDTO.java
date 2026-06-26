package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeedbackResponseDTO {
    
    private Long id;
    private String title;
    private String content;
    private String type;
    private LocalDateTime givenAt;
    private Boolean isDeleted;
    private Boolean isShared;
    private LocalDateTime scheduledFor;
    private String attachmentUrl;
    // Giver info (ဘယ်သူပေးလဲ)
    private Long giverId;
    private String giverName;
    private String giverStaffNo;
    private String giverRole;    
    private Integer giverDepartmentId;      // ✅ NEW
    private String giverDepartmentName;    // ✅ NEW
    // Receiver info (ဘယ်သူ့ကိုပေးလဲ)
    private Long receiverId;
    private String receiverName;
    private String receiverStaffNo;
    private Integer receiverDepartmentId;   // ✅ NEW
    private String receiverDepartmentName; // ✅ NEW
    
    // Reply count
    private Long replyCount;
    private Long templateId;
    private String templateTitle;
    private Boolean isRead;
}