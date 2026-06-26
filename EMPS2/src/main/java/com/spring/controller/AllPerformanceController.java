package com.spring.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.AllPerformanceEmployeeDTO;
import com.spring.service.AllPerformanceService;

import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/all-performance")
@RequiredArgsConstructor
public class AllPerformanceController {

    private final AllPerformanceService allPerformanceService;

    @GetMapping("/cycle/{cycleId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:VIEW_RESULT')")
    @Operation(summary = "Get all employees for a specific cycle (positions with APPRAISAL assignments only)")
    public ResponseEntity<List<AllPerformanceEmployeeDTO>> getCycleEmployees(
            @PathVariable Long cycleId) {
        log.info("📋 Getting ALL employees for cycle ID: {}", cycleId);
        
        List<AllPerformanceEmployeeDTO> employees = allPerformanceService.getCycleEmployees(cycleId);
        
        log.info("✅ Found {} employees for cycle {}", employees.size(), cycleId);
        
        return ResponseEntity.ok(employees);
    }
}