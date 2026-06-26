
package com.spring.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.CreateCycleWithAssignmentsRequestDto;
import com.spring.dto.CycleAssignmentDto;
import com.spring.dto.CycleWithAssignmentsResponseDto;
import com.spring.service.CycleWithAssignmentsService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/appraisal/cycles")
@RequiredArgsConstructor
public class AppraisalCycleController {

    private final CycleWithAssignmentsService cycleWithAssignmentsService;
    
    // ✅ NEW ENDPOINT: Create cycle with assignments in one request
    @PostMapping("/with-assignments")
    public ResponseEntity<CycleWithAssignmentsResponseDto> createCycleWithAssignments(
            @RequestBody @Valid CreateCycleWithAssignmentsRequestDto requestDto) {
        
        log.info("📝 Creating cycle with assignments: {}", requestDto.getCycle().getName());
        
        CycleWithAssignmentsResponseDto response = 
            cycleWithAssignmentsService.createCycleWithAssignments(requestDto);
        
        log.info("✅ Cycle created with {} assignments, {} skipped", 
            response.getTotalAssignmentsCreated(), 
            response.getTotalAssignmentsSkipped());
        
        return ResponseEntity.ok(response);
    }
    
    // ✅ NEW: Get assignments for a specific cycle
    @GetMapping("/{cycleId}/assignments")
    public ResponseEntity<List<CycleAssignmentDto>> getCycleAssignments(@PathVariable Long cycleId) {
        log.info("📋 Fetching assignments for cycle ID: {}", cycleId);
        
        List<CycleAssignmentDto> assignments = cycleWithAssignmentsService.getCycleAssignments(cycleId);
        
        log.info("✅ Found {} assignments for cycle ID: {}", assignments.size(), cycleId);
        
        return ResponseEntity.ok(assignments);
    }
}