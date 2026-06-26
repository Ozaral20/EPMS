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
public class ReplyResponseDTO {
    private Long id;
    private Long feedbackId;
    private Long replyById;
    private String replyByName;
    private String content;
    private LocalDateTime repliedAt;
    private LocalDateTime updatedAt;
    private Boolean isDeleted;
}