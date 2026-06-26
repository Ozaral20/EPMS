
package com.spring.controller;

import com.spring.dto.SignatureDto;
import com.spring.service.SignatureService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/v1/signatures")
@RequiredArgsConstructor
@Tag(name = "Signature Management", description = "APIs for managing signatures")
public class SignatureController {
    
    private final SignatureService signatureService;
    
    private Long getCurrentUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        // TODO: Replace with actual user lookup from database
        return 1L;
    }
    
    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("HTTP_CLIENT_IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("HTTP_X_FORWARDED_FOR");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        return ip;
    }
    
    // ==================== SAVE SIGNATURE ====================
    
    /**
     * Save signature for appraisal response
     * Permission: ADMIN, HR, MANAGER, EMPLOYEE (who can sign)
     * Matches EPMS-5.06, 5.07 - Manager Evaluation and Finalize
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    @Operation(summary = "Save signature for appraisal response")
    public ResponseEntity<SignatureDto> saveSignature(
            @RequestBody SaveSignatureRequest request,
            HttpServletRequest httpRequest) {
        
        Long currentUserId = getCurrentUserId();
        String ipAddress = getClientIp(httpRequest);
        String userAgent = httpRequest.getHeader("User-Agent");
        
        SignatureDto dto = signatureService.saveSignature(
            request.getResponseId(),
            currentUserId,
            request.getSignerType(),
            request.getSignatureType(),
            request.getSignatureData(),
            request.getSignatureText(),
            request.getFontFamily(),
            ipAddress,
            userAgent
        );
        
        return ResponseEntity.ok(dto);
    }
    
    // ==================== GET SIGNATURES ====================
    
    /**
     * Get all signatures by response ID
     * Permission: ADMIN, HR, MANAGER (EPMS-12.07 - View Audit Log Dashboard)
     */
    @GetMapping("/response/{responseId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER') and (hasAuthority('Signature:READ') or hasRole('ADMIN'))")
    @Operation(summary = "Get all signatures by response ID")
    public ResponseEntity<List<SignatureDto>> getSignaturesByResponse(@PathVariable Long responseId) {
        List<SignatureDto> signatures = signatureService.getAllSignaturesByResponse(responseId);
        return ResponseEntity.ok(signatures);
    }
    
    /**
     * Get signature by response ID and signer type
     * Permission: ADMIN, HR, MANAGER, EMPLOYEE (self - EPMS-5.08)
     */
    @GetMapping("/response/{responseId}/type/{signerType}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    @Operation(summary = "Get signature by response ID and signer type")
    public ResponseEntity<SignatureDto> getSignatureByResponseAndType(
            @PathVariable Long responseId,
            @PathVariable String signerType) {
        SignatureDto dto = signatureService.getSignatureByResponseAndType(responseId, signerType);
        if (dto == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(dto);
    }
    
    /**
     * Get all signatures by signer ID
     * Permission: ADMIN, HR only (EPMS-12.15 - View Continuous Feedback Audit Log HR)
     */
    @GetMapping("/signer/{signerId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Signature:READ_ADMIN')")
    @Operation(summary = "Get all signatures by signer ID")
    public ResponseEntity<List<SignatureDto>> getSignaturesBySigner(@PathVariable Long signerId) {
        List<SignatureDto> signatures = signatureService.getSignaturesBySigner(signerId);
        return ResponseEntity.ok(signatures);
    }
    
    /**
     * Check if signature exists
     * Permission: ADMIN, HR, MANAGER, EMPLOYEE (self)
     */
    @GetMapping("/exists")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    @Operation(summary = "Check if signature exists")
    public ResponseEntity<Map<String, Boolean>> checkSignatureExists(
            @RequestParam Long responseId,
            @RequestParam String signerType) {
        boolean exists = signatureService.signatureExists(responseId, signerType);
        Map<String, Boolean> response = new HashMap<>();
        response.put("exists", exists);
        return ResponseEntity.ok(response);
    }
    
    // ==================== VERIFY SIGNATURE ====================
    
    /**
     * Verify signature
     * Permission: ADMIN, HR only (EPMS-5.08 - Unlock Appraisal Form)
     */
    @PutMapping("/{signatureId}/verify")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Signature:VERIFY')")
    @Operation(summary = "Verify signature")
    public ResponseEntity<SignatureDto> verifySignature(@PathVariable Long signatureId) {
        Long currentUserId = getCurrentUserId();
        SignatureDto dto = signatureService.verifySignature(signatureId, currentUserId);
        return ResponseEntity.ok(dto);
    }
    
    // ==================== DELETE SIGNATURES ====================
    
    /**
     * Delete all signatures by response ID
     * Permission: ADMIN, HR only (EPMS-5.08 - Unlock Appraisal Form)
     */
    @DeleteMapping("/response/{responseId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Signature:DELETE')")
    @Operation(summary = "Delete all signatures by response ID")
    public ResponseEntity<Map<String, String>> deleteSignaturesByResponse(@PathVariable Long responseId) {
        signatureService.deleteSignaturesByResponse(responseId);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Signatures deleted successfully");
        return ResponseEntity.ok(response);
    }
    
    /**
     * Delete single signature
     * Permission: ADMIN, HR only
     */
    @DeleteMapping("/{signatureId}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Signature:DELETE')")
    @Operation(summary = "Delete single signature")
    public ResponseEntity<Map<String, String>> deleteSignature(@PathVariable Long signatureId) {
        signatureService.deleteSignature(signatureId);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Signature deleted successfully");
        return ResponseEntity.ok(response);
    }
    
    // ==================== REQUEST DTO ====================
    
    @lombok.Data
    @lombok.Builder
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    public static class SaveSignatureRequest {
        private Long responseId;
        private String signerType;  // APPRAISEE, APPRAISER, HR, MANAGER
        private String signatureType; // UPLOAD, DRAW, TYPE, STAMP
        private String signatureData;
        private String signatureText;
        private String fontFamily;
    }
}