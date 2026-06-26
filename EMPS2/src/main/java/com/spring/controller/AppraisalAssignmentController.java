
package com.spring.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.AppraisalAssignmentDto;
import com.spring.dto.CreateAppraisalAssignmentDto;
import com.spring.service.AppraisalAssignmentService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/appraisal/assignments")
@RequiredArgsConstructor
@Tag(name = "Appraisal Assignment Management", description = "APIs for managing appraisal form assignments to positions")
public class AppraisalAssignmentController {
    
    private final AppraisalAssignmentService assignmentService;
    
    // ==================== READ AUTHORITIES ====================
    // ✅ CREATE, UPDATE, DELETE အားလုံးက READ access ရှိသည်
    private static final String READ_AUTHORITIES = 
        "hasRole('ADMIN') or hasAnyAuthority(" +
        "'Appraisal:READ', " +
        "'Appraisal:READ_OWN', " +
        "'Appraisal:READ_TEAM', " +
        "'Appraisal:READ_ALL', " +
        "'Appraisal:CREATE', " +
        "'Appraisal:UPDATE', " +
        "'Appraisal:DELETE')";
    
    // ==================== CREATE PERMISSION ====================
    // ✅ Appraisal:CREATE ရှိသူသာ assignment ဖန်တီးနိုင်သည်
    
    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:CREATE')")
    @Operation(summary = "Create a new appraisal assignment for a position")
    public ResponseEntity<AppraisalAssignmentDto> createAssignment(
            @Valid @RequestBody CreateAppraisalAssignmentDto createDto) {
        AppraisalAssignmentDto created = assignmentService.createAssignment(createDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
    
    @PostMapping("/batch")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:CREATE')")
    @Operation(summary = "Create multiple appraisal assignments for multiple positions")
    public ResponseEntity<List<AppraisalAssignmentDto>> createAssignments(
            @Valid @RequestBody CreateAppraisalAssignmentDto createDto) {
        List<AppraisalAssignmentDto> created = assignmentService.createAssignments(createDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
    
    // ==================== READ PERMISSION ====================
    // ✅ Appraisal:CREATE ရှိသူလည်း assignments မြင်နိုင်သည်
    
    @GetMapping
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Get all active assignments")
    public ResponseEntity<List<AppraisalAssignmentDto>> getAllAssignments() {
        return ResponseEntity.ok(assignmentService.getAllAssignments());
    }
    
    @GetMapping("/{id}")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Get assignment by ID")
    public ResponseEntity<AppraisalAssignmentDto> getAssignmentById(@PathVariable Long id) {
        AppraisalAssignmentDto assignment = assignmentService.getAssignmentById(id);
        return ResponseEntity.ok(assignment);
    }
    
    @GetMapping("/position/{positionId}")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Get assignments by position ID")
    public ResponseEntity<List<AppraisalAssignmentDto>> getAssignmentsByPositionId(@PathVariable Long positionId) {
        return ResponseEntity.ok(assignmentService.getAssignmentsByPositionId(positionId));
    }
    
    @GetMapping("/cycle/{cycleId}")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Get assignments by cycle ID")
    public ResponseEntity<List<AppraisalAssignmentDto>> getAssignmentsByCycleId(@PathVariable Long cycleId) {
        return ResponseEntity.ok(assignmentService.getAssignmentsByCycleId(cycleId));
    }
    
    @GetMapping("/check")
    @PreAuthorize(READ_AUTHORITIES)
    @Operation(summary = "Check assignment for a position and cycle")
    public ResponseEntity<AppraisalAssignmentDto> getAssignmentByPositionAndCycle(
            @RequestParam Long positionId,
            @RequestParam Long cycleId) {
        AppraisalAssignmentDto assignment = assignmentService.getAssignmentByPositionAndCycle(positionId, cycleId);
        return ResponseEntity.ok(assignment);
    }
    
    // ==================== DELETE PERMISSION ====================
    // ✅ Appraisal:DELETE ရှိသူသာ assignment ဖျက်နိုင်သည်
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:DELETE')")
    @Operation(summary = "Delete an assignment (soft delete)")
    public ResponseEntity<Void> deleteAssignment(@PathVariable Long id) {
        assignmentService.deleteAssignment(id);
        return ResponseEntity.noContent().build();
    }
}