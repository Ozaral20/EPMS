// com.spring.dto/FeedbackUpdateDTO.java
package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeedbackUpdateDTO {
    private Long id;
    private Boolean isShared;
}