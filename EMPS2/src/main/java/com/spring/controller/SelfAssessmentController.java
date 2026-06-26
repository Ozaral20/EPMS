package com.spring.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.spring.dto.CreateSelfAssessmentTemplateRequestDto;
import com.spring.dto.ManagerReviewRequestDTO;
import com.spring.dto.SelfAssessmentResponseDto;
import com.spring.dto.SelfAssessmentTemplateDto;
import com.spring.dto.SubmitSelfAssessmentRequestDto;
import com.spring.dto.UpdateSelfAssessmentTemplateRequestDto;
import com.spring.model.UserEntity;
import com.spring.repository.UserRepository;
import com.spring.service.SelfAssessmentResponseService;
import com.spring.service.SelfAssessmentTemplateService;

import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/self-assessment")
@RequiredArgsConstructor
public class SelfAssessmentController {

    private final SelfAssessmentTemplateService templateService;
    private final SelfAssessmentResponseService responseService;
    private final UserRepository userRepository;

    // ==================== TEMPLATE MANAGEMENT ====================
    
    @PostMapping("/templates")
    public ResponseEntity<SelfAssessmentTemplateDto> createTemplate(
            @Valid @RequestBody CreateSelfAssessmentTemplateRequestDto requestDto) {
        log.info("📝 Creating self-assessment template: {}", requestDto.getName());
        SelfAssessmentTemplateDto created = templateService.createTemplate(requestDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/templates/{id}")
    public ResponseEntity<SelfAssessmentTemplateDto> updateTemplate(
            @PathVariable Long id,
            @Valid @RequestBody UpdateSelfAssessmentTemplateRequestDto requestDto) {
        log.info("✏️ Updating self-assessment template id: {}", id);
        SelfAssessmentTemplateDto updated = templateService.updateTemplate(id, requestDto);
        return ResponseEntity.ok(updated);
    }

    @PatchMapping("/templates/{id}/toggle-status")
    public ResponseEntity<SelfAssessmentTemplateDto> toggleTemplateStatus(@PathVariable Long id) {
        log.info("🔄 Toggling template status for id: {}", id);
        SelfAssessmentTemplateDto updated = templateService.toggleActiveStatus(id);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/templates")
    public ResponseEntity<List<SelfAssessmentTemplateDto>> getAllTemplates() {
        return ResponseEntity.ok(templateService.getAllTemplates());
    }

    @GetMapping("/templates/active")
    public ResponseEntity<List<SelfAssessmentTemplateDto>> getActiveTemplates() {
        return ResponseEntity.ok(templateService.getActiveTemplates());
    }

    @GetMapping("/templates/{id}")
    public ResponseEntity<SelfAssessmentTemplateDto> getTemplateById(@PathVariable Long id) {
        return ResponseEntity.ok(templateService.getTemplateById(id));
    }

    @GetMapping("/templates/{id}/questions")
    public ResponseEntity<List<com.spring.dto.SelfAssessmentQuestionDto>> getTemplateQuestions(@PathVariable Long id) {
        return ResponseEntity.ok(templateService.getQuestionsFromTemplate(id));
    }

 // ✅ NEW: Import template from Excel file
    @PostMapping("/templates/import")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('Appraisal:CREATE')")
    @Operation(summary = "Import self assessment template from Excel file")
    public ResponseEntity<SelfAssessmentTemplateDto> importTemplate(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "templateName", required = false) String templateName) {
        
        log.info("📥 Importing self assessment template from file: {}", file.getOriginalFilename());
        
        SelfAssessmentTemplateDto imported = templateService.importFromExcel(file, templateName);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(imported);
    }
    // ==================== RESPONSE MANAGEMENT ====================
    
    @PostMapping("/responses/draft")
    public ResponseEntity<SelfAssessmentResponseDto> saveDraft(
            @Valid @RequestBody SubmitSelfAssessmentRequestDto requestDto) {
        log.info("💾 Saving self-assessment draft");
        SelfAssessmentResponseDto saved = responseService.saveOrUpdateDraft(requestDto);
        return ResponseEntity.ok(saved);
    }

    @PostMapping("/responses/submit")
    public ResponseEntity<SelfAssessmentResponseDto> submitAssessment(
            @Valid @RequestBody SubmitSelfAssessmentRequestDto requestDto) {
        log.info("📤 Submitting self-assessment");
        SelfAssessmentResponseDto submitted = responseService.submitSelfAssessment(requestDto);
        return ResponseEntity.ok(submitted);
    }

 // ✅ NEW - signature params ပါ
    @PostMapping("/responses/{responseId}/comments")
    public ResponseEntity<SelfAssessmentResponseDto> addManagerComments(
            @PathVariable Long responseId,
            @RequestParam String comments,
            @RequestParam(required = false) String signatureData,    // ✅ NEW
            @RequestParam(required = false) String signatureType) {  // ✅ NEW
        log.info("💬 Adding manager comments to response: {}, signature: {}", 
                responseId, signatureData != null ? "provided" : "not provided");
        SelfAssessmentResponseDto updated = responseService.addManagerComments(
                responseId, comments, signatureData, signatureType);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/responses/me/current")
    public ResponseEntity<SelfAssessmentResponseDto> getMyCurrentResponse(
            @RequestParam Long cycleId) {
        return ResponseEntity.ok(responseService.getMyCurrentResponse(cycleId));
    }

    @GetMapping("/responses/me")
    public ResponseEntity<List<SelfAssessmentResponseDto>> getMyResponses() {
        return ResponseEntity.ok(responseService.getMyResponses());
    }

    @GetMapping("/responses/cycle/{cycleId}")
    public ResponseEntity<List<SelfAssessmentResponseDto>> getResponsesByCycle(@PathVariable Long cycleId) {
        return ResponseEntity.ok(responseService.getResponsesByCycle(cycleId));
    }
 // ✅ NEW: Get single response by ID (for Manager Review)
    @GetMapping("/responses/{id}")
    public ResponseEntity<SelfAssessmentResponseDto> getResponseById(@PathVariable Long id) {
        log.info("🔍 Fetching self-assessment response: {}", id);
        return ResponseEntity.ok(responseService.getResponseById(id));
    }
 // ==================== RESPONSE MANAGEMENT ====================

    // ✅ NEW: Submit Manager Review (with comment and signature)
    @PostMapping("/responses/{responseId}/manager-review")
    public ResponseEntity<SelfAssessmentResponseDto> submitManagerReview(
            @PathVariable Long responseId,
            @RequestBody ManagerReviewRequestDTO request) {
        log.info("📝 Manager reviewing self-assessment response: {}", responseId);
        SelfAssessmentResponseDto updated = responseService.submitManagerReview(
                responseId,
                request.getManagerComment(),
                request.getManagerSignature(),
                request.getManagerSignatureType(),
                request.getManagerSignatureDate()
        );
        return ResponseEntity.ok(updated);
    }
    @GetMapping("/responses/employee/{employeeId}/cycle/{cycleId}")
    public ResponseEntity<SelfAssessmentResponseDto> getByEmployeeAndCycle(
            @PathVariable Long employeeId,
            @PathVariable Long cycleId) {
        SelfAssessmentResponseDto response = responseService.getResponseByEmployeeAndCycle(employeeId, cycleId);
        if (response == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(response);
    }
    @GetMapping("/responses/assignment/{assignmentId}")
    public ResponseEntity<SelfAssessmentResponseDto> getResponseByAssignmentId(@PathVariable Long assignmentId) {
        SelfAssessmentResponseDto response = responseService.getResponseByAssignmentId(assignmentId);
        if (response == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(response);
    }

@GetMapping("/responses/{responseId}/access-type")//manager permission for review employee's self assessment
public ResponseEntity<Map<String, String>> getAccessType(@PathVariable Long responseId) {
    String email = SecurityContextHolder.getContext().getAuthentication().getName();
    UserEntity currentUser = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
    
    String accessType = responseService.getAccessType(responseId, currentUser.getId());
    
    return ResponseEntity.ok(Map.of("accessType", accessType));
}
// for version MT
@GetMapping("/templates/{id}/versions")
public ResponseEntity<List<SelfAssessmentTemplateDto>> getVersions(@PathVariable Long id) {
    return ResponseEntity.ok(templateService.getVersions(id));
}

@PutMapping("/templates/{id}/activate-version")
public ResponseEntity<SelfAssessmentTemplateDto> switchActiveVersion(@PathVariable Long id) {
    return ResponseEntity.ok(templateService.switchActiveVersion(id));
}
}