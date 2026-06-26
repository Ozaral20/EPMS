package com.spring.dto;

import java.util.List;
import java.util.Map;

import lombok.Data;
@Data
public class FilterSummaryDTO {

	 private Map<String, Long> typeCounts;
	    
	    // Status counts: {"ACTIVE": 20, "INACTIVE": 3}
	    private Map<String, Long> statusCounts;
	    
	    // Available cycles for dropdown
	    private List<CycleOptionDTO> availableCycles;
	    
	    // Available specific items (Type ရွေးပြီးရင် ဒါကို ပြမယ်)
	    private List<SpecificItemDTO> specificItems;
}