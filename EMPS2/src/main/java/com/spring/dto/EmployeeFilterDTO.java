package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for employee selection in filters
 * Used for Department → Position → Employee cascading dropdowns
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeFilterDTO {
    
    private Long id;
    private String staffNo;
    private String staffName;
    private String email;
    private String gender;
    
    // Employment info
    private Long positionId;
    private String positionName;
    private String levelCode;
    
    private Long departmentId;
    private String departmentName;
    private String departmentCode;
    
    // Status
    private Boolean isActive;
    private String staffType;
    
    // ✅ REMOVED - မလိုအပ်တော့ဘူး
    // private String displayName;
    
    // Optional - for quick info
    private Boolean hasActiveKpiTemplates;
    private Integer activeTemplateCount;
    private String latestTotalScore;
    
    // ✅ FIXED - Helper method to get display name (staffName only, no extra info)
    public String getDisplayName() {
        // နာမည်တစ်ခုတည်းပဲ ပြန်ပေးမယ်၊ ဘာမှနောက်မထည့်ဘူး
        return staffName != null ? staffName : (staffNo != null ? staffNo : "Unknown");
    }
}