package com.spring.dto;

import lombok.Data;

@Data
public class AssignmentFilterRequestDTO {
    private String type;           // ALL, POSITION, DEPARTMENT, INDIVIDUAL
    private String status;         // ALL, ACTIVE, INACTIVE
    private Long cycleId;          // cycle filter
    private String searchKeyword;  // template name or assigned to name
    private Long specificItemId;   // Type ရွေးပြီးရင် အဲဒီ type ထဲက တစ်ခုချင်းစီကို filter
    private int page = 0;
    private int pageSize = 20;
}