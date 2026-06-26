// com.spring.controller.ManagerAssessmentController.java
package com.spring.controller;

import com.spring.service.ManagerAssessmentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
public class ManagerAssessmentController {

    private final ManagerAssessmentService managerAssessmentService;

    @GetMapping("/manager")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:READ_TEAM')")
    public ResponseEntity<Map<String, Object>> getManagerDashboard() {
        log.info("📊 Fetching manager dashboard data");
        Map<String, Object> dashboardData = managerAssessmentService.getManagerDashboardData();
        return ResponseEntity.ok(dashboardData);
    }

    @GetMapping("/employee")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:READ_OWN')")
    public ResponseEntity<Map<String, Object>> getEmployeeDashboard() {
        log.info("👤 Fetching employee dashboard data");
        Map<String, Object> dashboardData = managerAssessmentService.getEmployeeDashboardData();
        return ResponseEntity.ok(dashboardData);
    }
}