package com.spring.controller;

import com.spring.dto.FeedbackTemplateRequestDTO;
import com.spring.dto.FeedbackTemplateResponseDTO;
import com.spring.dto.FeedbackTemplateUsageDTO;
import com.spring.model.UserEntity;
import com.spring.repository.UserRepository;
import com.spring.service.FeedbackTemplateService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/v1/admin/templates")
@RequiredArgsConstructor
public class FeedbackTemplateController {

    private final FeedbackTemplateService templateService;
    private final UserRepository userRepository;

    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) throw new RuntimeException("Not authenticated");
        Object principal = auth.getPrincipal();
        String username = (principal instanceof UserDetails) ? ((UserDetails) principal).getUsername() : principal.toString();
        UserEntity user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getId();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FeedbackTemplateResponseDTO> createTemplate(@Valid @RequestBody FeedbackTemplateRequestDTO request) {
        Long adminId = getCurrentUserId();
        FeedbackTemplateResponseDTO response = templateService.createTemplate(adminId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<FeedbackTemplateResponseDTO>> getAllTemplates(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String search) {
        Page<FeedbackTemplateResponseDTO> templates = templateService.getAllTemplates(page, size, type, search);
        return ResponseEntity.ok(templates);
    }

    @GetMapping("/active")
    public ResponseEntity<List<FeedbackTemplateResponseDTO>> getActiveTemplates() {
        List<FeedbackTemplateResponseDTO> templates = templateService.getActiveTemplates();
        return ResponseEntity.ok(templates);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FeedbackTemplateResponseDTO> getTemplateById(@PathVariable Long id) {
        FeedbackTemplateResponseDTO template = templateService.getTemplateById(id);
        return ResponseEntity.ok(template);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FeedbackTemplateResponseDTO> updateTemplate(
            @PathVariable Long id,
            @Valid @RequestBody FeedbackTemplateRequestDTO request) {
        Long adminId = getCurrentUserId();
        FeedbackTemplateResponseDTO response = templateService.updateTemplate(adminId, id, request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/duplicate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FeedbackTemplateResponseDTO> duplicateTemplate(@PathVariable Long id) {
        Long adminId = getCurrentUserId();
        FeedbackTemplateResponseDTO response = templateService.duplicateTemplate(adminId, id);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteTemplate(@PathVariable Long id) {
        Long adminId = getCurrentUserId();
        templateService.deleteTemplate(adminId, id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/usage-stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<FeedbackTemplateUsageDTO>> getUsageStats() {
        List<FeedbackTemplateUsageDTO> stats = templateService.getTemplateUsageStats();
        return ResponseEntity.ok(stats);
    }
}