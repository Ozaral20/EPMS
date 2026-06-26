package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TeamMemberDTO {
    
    private Long id;
    private String staffNo;
    private String staffName;    // ✅ ဒါကို တိုက်ရိုက်သုံးမယ်
    
    private String email;
    private String positionName;
    private String departmentName;
    private LocalDateTime lastUpdateDate;
    private BigDecimal totalScore;
    private String ratingLabel;
    
    //AMMA
    private String cycleName;
    private String templateName;

    
    // ✅ Helper method for display
    public String getDisplayName() {
        return staffName != null ? staffName : (staffNo != null ? staffNo : "Unknown");
    }
}