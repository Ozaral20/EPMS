package com.spring.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.ReportingLineDto;
import com.spring.model.ReportingLineEntity;
import com.spring.model.UserEntity;
import com.spring.repository.ReportingLineRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/reporting-lines")
@RequiredArgsConstructor
public class ReportingLineController {

    private final ReportingLineRepository reportingLineRepository;
    private final UserRepository userRepository;

    @GetMapping("/my")
    public ResponseEntity<List<ReportingLineDto>> getMyReportingLines() {
        
        // ✅ Get current user from SecurityContext
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        UserEntity currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<ReportingLineEntity> reportingLines = reportingLineRepository
                .findBySubordinateIdAndEffectiveToIsNullOrEffectiveToAfter(
                        currentUser.getId(),
                        java.time.LocalDate.now()
                );

        List<ReportingLineDto> dtos = reportingLines.stream()
                .filter(rl -> rl.isActive())
                .map(rl -> ReportingLineDto.builder()
                        .id(rl.getId())
                        .managerId(rl.getManagerId())
                        .managerName(rl.getManager().getStaffName())
                        .managerEmail(rl.getManager().getEmail())
                        .managerStaffNo(rl.getManager().getStaffNo())
                        .isPrimary(rl.getIsPrimary())
                        .effectiveFrom(rl.getEffectiveFrom())
                        .effectiveTo(rl.getEffectiveTo())
                        .build())
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }
    /**
     * ✅ Get current user's subordinates (team members I manage)
     * Manager အတွက် - သူ့ရဲ့ Subordinate တွေကို ပြန်ပေးမယ်
     */
    @GetMapping("/my-subordinates")
    public ResponseEntity<List<ReportingLineDto>> getMySubordinates() {
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        UserEntity currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // ✅ This now works with the fixed repository
//        List<ReportingLineEntity> reportingLines = reportingLineRepository
//                .findByManagerIdAndEffectiveToIsNull  (currentUser.getId());
        
//        List<ReportingLineDto> dtos = reportingLines.stream()
//                .filter(rl -> rl.isActive())
//                .map(rl -> ReportingLineDto.builder()
//                        .id(rl.getId())
//                        .subordinateId(rl.getSubordinate().getId())
//                        .subordinateName(rl.getSubordinate().getStaffName())
//                        .subordinateEmail(rl.getSubordinate().getEmail())
//                        .subordinateStaffNo(rl.getSubordinate().getStaffNo())
//                        .subordinatePositionName(rl.getSubordinate().getPosition() != null ? 
//                                rl.getSubordinate().getPosition().getName() : null)
//                        .subordinateDepartmentName(rl.getSubordinate().getDepartment() != null ? 
//                                rl.getSubordinate().getDepartment().getName() : null)
//                        .managerId(rl.getManagerId())
//                        .managerName(rl.getManager().getStaffName())
//                        .isPrimary(rl.getIsPrimary())
//                        .effectiveFrom(rl.getEffectiveFrom())
//                        .effectiveTo(rl.getEffectiveTo())
//                        .build())
//                .collect(Collectors.toList());
        List<UserEntity> reportingLines = reportingLineRepository
                .findSubordinatesByManagerId(currentUser.getId());
                
        List<ReportingLineDto> dtos = reportingLines.stream()
                .map(subordinate -> ReportingLineDto.builder()
                        .id(subordinate.getId())
                        .subordinateId(subordinate.getId())
                        .subordinateName(subordinate.getStaffName())
                        .subordinateEmail(subordinate.getEmail())
                        .subordinateStaffNo(subordinate.getStaffNo())
                        .subordinatePositionName(subordinate.getPosition() != null ? 
                                subordinate.getPosition().getName() : null)
                        .subordinateDepartmentName(subordinate.getDepartment() != null ? 
                                subordinate.getDepartment().getName() : null)
                        .managerId(currentUser.getId())
                        .managerName(currentUser.getStaffName())
                        .isPrimary(true)
                        .build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }
}
