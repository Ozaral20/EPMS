package com.spring.controller;

import com.spring.dto.PasswordResetRequestDto;
import com.spring.model.PasswordResetRequestEntity;
import com.spring.service.PasswordResetRequestService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/v1/admin/password-reset")
@RequiredArgsConstructor
public class AdminPasswordResetController {

    private final PasswordResetRequestService passwordResetRequestService;

    @GetMapping("/requests")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PasswordResetRequestDto>> getAllResetRequests() {
        List<PasswordResetRequestEntity> requests = passwordResetRequestService.getAllPendingRequests();
        
        List<PasswordResetRequestDto> dtos = requests.stream()
            .map(req -> new PasswordResetRequestDto(
                req.getId(),
                req.getUser().getId(),
                req.getUser().getStaffNo(),
                req.getUser().getStaffName(),
                req.getUser().getEmail(),
                req.getRequestedAt(),
                req.getStatus()
            ))
            .collect(Collectors.toList());
        
        return ResponseEntity.ok(dtos);
    }
}