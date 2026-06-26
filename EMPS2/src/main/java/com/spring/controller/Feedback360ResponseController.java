// controller/Feedback360ResponseController.java
package com.spring.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.spring.dto.SubmitFeedbackDTO;
import com.spring.dto.TokenValidationDTO;
import com.spring.service.Feedback360ResponseService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/feedback-360/response")
@RequiredArgsConstructor
@Tag(name = "360 Feedback Response", description = "Public endpoints for submitting 360 feedback")
public class Feedback360ResponseController {

    private final Feedback360ResponseService responseService;
 @GetMapping("/validate/{providerId}")
    @Operation(summary = "Validate invitation token (public endpoint)")
    public ResponseEntity<TokenValidationDTO> validateToken(
            @PathVariable Long providerId,
            @RequestParam String token) {
        log.info("🔐 Validating token for providerId: {}", providerId);
        TokenValidationDTO result = responseService.validateToken(providerId, token);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/submit/{providerId}")
    @Operation(summary = "Submit feedback (public endpoint)")
    public ResponseEntity<Void> submitFeedback(
            @PathVariable Long providerId,
            @RequestParam String token,
            @RequestBody SubmitFeedbackDTO submitDTO,
            HttpServletRequest request) {  // ✅ Add this parameter
        log.info("📝 Submitting feedback for providerId: {}", providerId);
        responseService.submitFeedback(providerId, token, submitDTO, request);
        return ResponseEntity.ok().build();
    }
}