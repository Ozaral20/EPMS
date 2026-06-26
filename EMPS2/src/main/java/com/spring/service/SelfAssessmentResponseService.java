//package com.spring.service;
//
//import java.math.BigDecimal;
//import java.math.RoundingMode;
//import java.time.LocalDateTime;
//import java.util.ArrayList;
//import java.util.HashMap;
//import java.util.List;
//import java.util.Map;
//import java.util.Optional;
//import java.util.stream.Collectors;
//
//import org.modelmapper.ModelMapper;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import com.fasterxml.jackson.core.JsonProcessingException;
//import com.fasterxml.jackson.databind.ObjectMapper;
//import com.spring.dto.SelfAssessmentAnswerDto;
//import com.spring.dto.SelfAssessmentResponseDetailDto;
//import com.spring.dto.SelfAssessmentResponseDto;
//import com.spring.dto.SignatureDto;
//import com.spring.dto.SubmitSelfAssessmentRequestDto;
//import com.spring.model.AppraisalCycleEntity;
//import com.spring.model.ReportingLineEntity;
//import com.spring.model.SelfAssessmentResponseDetailEntity;
//import com.spring.model.SelfAssessmentResponseEntity;
//import com.spring.model.SelfAssessmentTemplateEntity;
//import com.spring.model.SignatureEntity;
//import com.spring.model.UserEntity;
//import com.spring.repository.AppraisalCycleRepository;
//import com.spring.repository.ReportingLineRepository;
//import com.spring.repository.SelfAssessmentResponseDetailRepository;
//import com.spring.repository.SelfAssessmentResponseRepository;
//import com.spring.repository.SelfAssessmentTemplateRepository;
//import com.spring.repository.SignatureRepository;
//import com.spring.repository.UserRepository;
//
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class SelfAssessmentResponseService {
//
//    private final SelfAssessmentResponseRepository responseRepository;
//    private final SelfAssessmentResponseDetailRepository detailRepository;
//    private final SelfAssessmentTemplateRepository templateRepository;
//    private final AppraisalCycleRepository cycleRepository;
//    private final UserRepository userRepository;
//    private final SelfAssessmentTemplateService templateService;
//    private final ObjectMapper objectMapper;
//    private final ModelMapper modelMapper;
//    private final SignatureRepository signatureRepository;
//    private final ReportingLineRepository reportingLineRepository;
//    private final NotificationService notificationService;
//
//    @Transactional
//    public SelfAssessmentResponseDto saveOrUpdateDraft(SubmitSelfAssessmentRequestDto requestDto) {
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentUser = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//
//        SelfAssessmentTemplateEntity template = templateRepository.findById(requestDto.getTemplateId())
//                .orElseThrow(() -> new RuntimeException("Template not found"));
//
//        AppraisalCycleEntity cycle = cycleRepository.findById(requestDto.getAppraisalCycleId())
//                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));
//
//        if (!"ACTIVE".equals(cycle.getStatus())) {
//            throw new RuntimeException("Appraisal cycle is not active. Cannot submit self-assessment.");
//        }
//
//        // Check if response already exists
//        SelfAssessmentResponseEntity response = responseRepository
//                .findByEmployeeIdAndAppraisalCycleId(currentUser.getId(), cycle.getId())
//                .orElse(null);
//
//        boolean isNew = false;
//        if (response == null) {
//            response = new SelfAssessmentResponseEntity();
//            response.setEmployee(currentUser);
//            response.setTemplate(template);
//            response.setAppraisalCycle(cycle);
//            response.setStatus("DRAFT");
//            response.setCreatedAt(LocalDateTime.now());
//            isNew = true;
//            
//            // Save response FIRST to get an ID
//            response = responseRepository.save(response);
//        } else {
//            // Delete existing details ONLY if response already exists (has an ID)
//            detailRepository.deleteByResponseId(response.getId());
//            
//            // Delete existing signature for this response (if updating)
//            signatureRepository.deleteBySelfAssessmentResponseId(response.getId());
//        }
//
//        // Save appraisal_assignment_id if provided
//        if (requestDto.getAssignmentId() != null) {
//            response.setAppraisalAssignmentId(requestDto.getAssignmentId());
//            log.info("✅ Set appraisal_assignment_id = {} for response: {}", 
//                    requestDto.getAssignmentId(), response.getId());
//        }
//
//        // Calculate total points and score
//        BigDecimal totalPoints = BigDecimal.ZERO;
//        int maxPossiblePoints = 0;
//        int answeredQuestions = 0;
//
//        List<SelfAssessmentResponseDetailEntity> details = new ArrayList<>();
//
//        for (SelfAssessmentAnswerDto answer : requestDto.getAnswers()) {
//            SelfAssessmentResponseDetailEntity detail = new SelfAssessmentResponseDetailEntity();
//            detail.setResponse(response);
//            detail.setQuestionNumber(answer.getQuestionNumber());
//            
//            String questionText = getQuestionTextFromTemplate(template, answer.getQuestionNumber());
//            detail.setQuestionText(questionText);
//            detail.setYesNoValue(answer.getYesNoValue());
//            detail.setRatingValue(answer.getRatingValue());
//            
//            if (answer.getRatingValue() != null) {
//                totalPoints = totalPoints.add(BigDecimal.valueOf(answer.getRatingValue()));
//                maxPossiblePoints += 5;
//                answeredQuestions++;
//            }
//            
//            details.add(detail);
//        }
//
//        detailRepository.saveAll(details);
//        
//        BigDecimal scorePercentage = null;
//        if (maxPossiblePoints > 0 && answeredQuestions > 0) {
//            BigDecimal maxPoints = BigDecimal.valueOf(maxPossiblePoints);
//            scorePercentage = totalPoints.divide(maxPoints, 4, RoundingMode.HALF_UP)
//                    .multiply(BigDecimal.valueOf(100));
//            response.setTotalPoints(totalPoints);
//            response.setScorePercentage(scorePercentage);
//        } else {
//            response.setTotalPoints(null);
//            response.setScorePercentage(null);
//        }
//        
//        // Save employee's own remarks
//        response.setEmployeeRemarks(requestDto.getRemarks());
//        response.setUpdatedAt(LocalDateTime.now());
//        
//        // ✅ NEW: Save signature date if provided
//        if (requestDto.getSignatureDate() != null) {
//            response.setSignatureDate(requestDto.getSignatureDate());
//            log.info("✅ Set signature_date = {} for response: {}", 
//                    requestDto.getSignatureDate(), response.getId());
//        }
//        
//        // Save response again with updated fields
//        SelfAssessmentResponseEntity saved = responseRepository.save(response);
//        log.info("{} self-assessment response for employee: {}", 
//                isNew ? "Created" : "Updated", currentUser.getStaffName());
//        
//        // ✅ Save signature if provided
//        if (requestDto.getSignatureData() != null && !requestDto.getSignatureData().isEmpty()) {
//            SignatureEntity.SignatureType sigType = SignatureEntity.SignatureType.UPLOAD;
//            if (requestDto.getSignatureType() != null) {
//                try {
//                    sigType = SignatureEntity.SignatureType.valueOf(requestDto.getSignatureType());
//                } catch (IllegalArgumentException e) {
//                    log.warn("Invalid signature type: {}, defaulting to UPLOAD", requestDto.getSignatureType());
//                }
//            }
//            
//            SignatureEntity signature = SignatureEntity.builder()
//                    .responseId(null)
//                    .selfAssessmentResponseId(saved.getId())
//                    .signerId(currentUser.getId())
//                    .signerType(SignatureEntity.SignerType.APPRAISEE)
//                    .signatureType(sigType)
//                    .signatureData(requestDto.getSignatureData())
//                    .signedAt(LocalDateTime.now())
//                    .build();
//            signatureRepository.save(signature);
//            log.info("✅ Signature saved for self-assessment response: {}", saved.getId());
//        }
//        
//        return convertToDto(saved);
//    }
//    @Transactional
//    public SelfAssessmentResponseDto submitSelfAssessment(SubmitSelfAssessmentRequestDto requestDto) {
//        SelfAssessmentResponseDto draft = saveOrUpdateDraft(requestDto);
//        
//        SelfAssessmentResponseEntity response = responseRepository.findById(draft.getId())
//                .orElseThrow(() -> new RuntimeException("Response not found"));
//        
//        if ("SUBMITTED".equals(response.getStatus())) {
//            throw new RuntimeException("Self-assessment already submitted");
//        }
//        
//        response.setStatus("SUBMITTED");
//        response.setSubmittedAt(LocalDateTime.now());
//        
//        SelfAssessmentResponseEntity saved = responseRepository.save(response);
//        log.info("✅ Employee {} submitted self-assessment", response.getEmployee().getStaffName());
//        
//        // ✅ Send WebSocket notification to manager
//        sendWebSocketNotificationToManager(saved);
//        
//        return convertToDto(saved);
//    }
//
//    /**
//     * ✅ Send WebSocket notification to manager when employee submits self-assessment
//     * Uses reporting_lines table to find the primary manager
//     */
//    private void sendWebSocketNotificationToManager(SelfAssessmentResponseEntity response) {
//        try {
//            UserEntity employee = response.getEmployee();
//            String cycleName = response.getAppraisalCycle().getName();
//            Long cycleId = response.getAppraisalCycle().getId();
//            
//            // ✅ FIXED: Use findBySubordinateId (returns Optional<ReportingLineEntity>)
//            // The method in your repository that works
//            Optional<ReportingLineEntity> reportingLine = reportingLineRepository
//                    .findBySubordinateId(employee.getId());  // ✅ This method exists
//            
//            if (reportingLine.isPresent()) {
//                UserEntity manager = reportingLine.get().getManager();
//                
//                Map<String, Object> metadata = new HashMap<>();
//                metadata.put("type", "SELF_ASSESSMENT_SUBMITTED");
//                metadata.put("cycleId", cycleId);
//                metadata.put("cycleName", cycleName);
//                metadata.put("employeeId", employee.getId());
//                metadata.put("employeeName", employee.getStaffName());
//                metadata.put("employeeStaffNo", employee.getStaffNo());
//                metadata.put("submittedAt", response.getSubmittedAt().toString());
//                metadata.put("redirectUrl", "/appraisal/pending");
//                
//                String notificationContent = String.format(
//                    "%s (%s) has submitted their self-assessment for cycle '%s'.",
//                    employee.getStaffName(), employee.getStaffNo(), cycleName
//                );
//                
//                notificationService.createNotification(
//                    manager,
//                    "📝 Self Assessment Submitted: " + employee.getStaffName(),
//                    notificationContent,
//                    "SELF_ASSESSMENT_SUBMITTED",
//                    metadata,
//                    true
//                );
//                log.info("📱 WebSocket notification sent to manager {} about {}'s self-assessment",
//                        manager.getEmail(), employee.getStaffName());
//            } else {
//                log.warn("⚠️ No manager found for employee: {}", employee.getStaffName());
//            }
//        } catch (Exception e) {
//            log.error("❌ Failed to send WebSocket notification to manager: {}", e.getMessage());
//        }
//    }
// // ✅ NEW - signature params ပါ
//    @Transactional
//    public SelfAssessmentResponseDto addManagerComments(
//            Long responseId, 
//            String comments,
//            String signatureData,      // ✅ NEW
//            String signatureType) {    // ✅ NEW
//        
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentUser = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        SelfAssessmentResponseEntity response = responseRepository.findById(responseId)
//                .orElseThrow(() -> new RuntimeException("Response not found"));
//        
//        UserEntity employee = response.getEmployee();
//        
//        boolean isAdmin = currentUser.getRole() != null && 
//                "ADMIN".equals(currentUser.getRole().getName());
//        
//        if (!isAdmin) {
//            // Optional: Add proper manager validation
//            log.info("User {} is reviewing self-assessment of {}", 
//                    currentUser.getStaffName(), employee.getStaffName());
//        }
//        
//        // Save comments
//        response.setManagerComments(comments);
//        response.setStatus("REVIEWED");
//        
//        SelfAssessmentResponseEntity saved = responseRepository.save(response);
//        
//        // ✅ Save Manager Signature
//        if (signatureData != null && !signatureData.isEmpty()) {
//            SignatureEntity.SignatureType sigType = SignatureEntity.SignatureType.UPLOAD;
//            if (signatureType != null) {
//                try {
//                    sigType = SignatureEntity.SignatureType.valueOf(signatureType);
//                } catch (IllegalArgumentException e) {
//                    log.warn("Invalid signature type: {}, defaulting to UPLOAD", signatureType);
//                }
//            }
//            
//            SignatureEntity signature = SignatureEntity.builder()
//                .responseId(null)                          // Not appraisal
//                .selfAssessmentResponseId(saved.getId())   // ✅ Self Assessment ID
//                .signerId(currentUser.getId())
//                .signerType(SignatureEntity.SignerType.MANAGER)  // ✅ MANAGER
//                .signatureType(sigType)
//                .signatureData(signatureData)
//                .signedAt(LocalDateTime.now())
//                .build();
//            signatureRepository.save(signature);
//            log.info("✅ Manager signature saved for self-assessment response: {}", saved.getId());
//        }
//        
//        log.info("📝 Manager {} reviewed self-assessment for {}", 
//                currentUser.getStaffName(), employee.getStaffName());
//        
//        return convertToDto(saved);
//    }
// // ✅ NEW: Get response by ID
//    public SelfAssessmentResponseDto getResponseById(Long id) {
//        SelfAssessmentResponseEntity response = responseRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Response not found with id: " + id));
//        return convertToDto(response);
//    }
//
//    public SelfAssessmentResponseDto getMyCurrentResponse(Long cycleId) {
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentUser = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        return responseRepository.findByEmployeeIdAndAppraisalCycleId(currentUser.getId(), cycleId)
//                .map(this::convertToDto)
//                .orElse(null);
//    }
//
//    public List<SelfAssessmentResponseDto> getResponsesByCycle(Long cycleId) {
//        return responseRepository.findByAppraisalCycleId(cycleId).stream()
//                .map(this::convertToDto)
//                .collect(Collectors.toList());
//    }
//
//    public List<SelfAssessmentResponseDto> getMyResponses() {
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentUser = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        return responseRepository.findByEmployeeId(currentUser.getId()).stream()
//                .map(this::convertToDto)
//                .collect(Collectors.toList());
//    }
//
//    private String getQuestionTextFromTemplate(SelfAssessmentTemplateEntity template, Integer questionNumber) {
//        try {
//            List<com.spring.dto.SelfAssessmentQuestionDto> questions = objectMapper.readValue(
//                    template.getQuestions(),
//                    objectMapper.getTypeFactory().constructCollectionType(List.class, 
//                            com.spring.dto.SelfAssessmentQuestionDto.class));
//            
//            return questions.stream()
//                    .filter(q -> q.getQuestionNumber().equals(questionNumber))
//                    .findFirst()
//                    .map(com.spring.dto.SelfAssessmentQuestionDto::getQuestionText)
//                    .orElse("Question " + questionNumber);
//        } catch (JsonProcessingException e) {
//            return "Question " + questionNumber;
//        }
//    }
//    private SelfAssessmentResponseDto convertToDto(SelfAssessmentResponseEntity entity) {
//        SelfAssessmentResponseDto dto = modelMapper.map(entity, SelfAssessmentResponseDto.class);
//        
//        if (entity.getEmployee() != null) {
//            dto.setEmployeeId(entity.getEmployee().getId());
//            dto.setEmployeeName(entity.getEmployee().getStaffName());
//            dto.setEmployeeStaffNo(entity.getEmployee().getStaffNo());
//        }
//        if (entity.getEmployee().getPosition() != null) {
//            dto.setPositionName(entity.getEmployee().getPosition().getName());
//        }
//        if (entity.getEmployee().getDepartment() != null) {
//            dto.setDepartmentName(entity.getEmployee().getDepartment().getName());
//        }
//        
//        if (entity.getTemplate() != null) {
//            dto.setTemplateId(entity.getTemplate().getId());
//            dto.setTemplateName(entity.getTemplate().getName());
//            dto.setTemplateVersion(entity.getTemplate().getVersion());
//        }
//        
//        if (entity.getAppraisalCycle() != null) {
//            dto.setAppraisalCycleId(entity.getAppraisalCycle().getId());
//            dto.setAppraisalCycleName(entity.getAppraisalCycle().getName());
//        }
//        
//        dto.setMaxPoints(calculateMaxPoints(entity));
//        dto.setEmployeeRemarks(entity.getEmployeeRemarks());
//        dto.setManagerComments(entity.getManagerComments());
//
//        // ✅ Get ALL signatures
//        List<SignatureEntity> signatures = signatureRepository
//            .findBySelfAssessmentResponseId(entity.getId());
//        
//        log.info("🔍 Response ID: {}, Found {} signatures", entity.getId(), signatures.size());
//        
//        if (!signatures.isEmpty()) {
//            // ✅ Use plain setters instead of builder
//            List<SignatureDto> signatureDtos = new ArrayList<>();
//            for (SignatureEntity sig : signatures) {
//                SignatureDto sigDto = new SignatureDto();
//                sigDto.setId(sig.getId());
//                sigDto.setSelfAssessmentResponseId(sig.getSelfAssessmentResponseId());
//                sigDto.setSignerId(sig.getSignerId());
//                sigDto.setSignerType(sig.getSignerType().name());
//                sigDto.setSignatureType(sig.getSignatureType().name());
//                sigDto.setSignatureData(sig.getSignatureData());
//                sigDto.setSignedAt(sig.getSignedAt());
//                signatureDtos.add(sigDto);
//            }
//            dto.setSignatures(signatureDtos);
//            
//            // Backward compatibility
//            for (SignatureEntity sig : signatures) {
//                if (sig.getSignerType() == SignatureEntity.SignerType.APPRAISEE) {
//                    dto.setSignatureData(sig.getSignatureData());
//                    dto.setSignatureType(sig.getSignatureType().name());
//                    break;
//                }
//            }
//         // ✅✅✅ NEW: Manager signature (backward compatibility)
//            for (SignatureEntity sig : signatures) {
//                if (sig.getSignerType() == SignatureEntity.SignerType.MANAGER) {
//                    dto.setManagerSignature(sig.getSignatureData());
//                    dto.setManagerSignatureType(sig.getSignatureType().name());
//                    if (sig.getSignedAt() != null) {
//                        dto.setManagerSignatureDate(sig.getSignedAt().toLocalDate().toString());
//                    }
//                    break;
//                }
//            }
//        }
//        // Get details
//        List<SelfAssessmentResponseDetailEntity> details = detailRepository.findByResponseId(entity.getId());
//        
//        List<SelfAssessmentResponseDetailDto> detailDtos = new ArrayList<>();
//        for (SelfAssessmentResponseDetailEntity detail : details) {
//            SelfAssessmentResponseDetailDto detailDto = new SelfAssessmentResponseDetailDto();
//            detailDto.setId(detail.getId());
//            detailDto.setQuestionNumber(detail.getQuestionNumber());
//            detailDto.setQuestionText(detail.getQuestionText());
//            detailDto.setYesNoValue(detail.getYesNoValue());
//            detailDto.setRatingValue(detail.getRatingValue());
//            // detailDto.setTextValue(detail.getTextValue()); // Uncomment if field exists
//            detailDtos.add(detailDto);
//        }
//        dto.setDetails(detailDtos);
//
//        return dto;
//    }
//    private BigDecimal calculateMaxPoints(SelfAssessmentResponseEntity entity) {
//        try {
//            List<com.spring.dto.SelfAssessmentQuestionDto> questions = objectMapper.readValue(
//                    entity.getTemplate().getQuestions(),
//                    objectMapper.getTypeFactory().constructCollectionType(List.class, 
//                            com.spring.dto.SelfAssessmentQuestionDto.class));
//            
//            int ratingQuestions = (int) questions.stream()
//                    .filter(q -> "RATING".equals(q.getQuestionType()))
//                    .count();
//            
//            return BigDecimal.valueOf(ratingQuestions * 5L);
//        } catch (JsonProcessingException e) {
//            return BigDecimal.ZERO;
//        }
//    }
//    @Transactional
//    public SelfAssessmentResponseDto submitManagerReview(
//            Long responseId,
//            String managerComment,
//            String managerSignature,
//            String managerSignatureType,
//            String managerSignatureDate) {
//        
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentUser = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        SelfAssessmentResponseEntity response = responseRepository.findById(responseId)
//                .orElseThrow(() -> new RuntimeException("Response not found with id: " + responseId));
//        
//        UserEntity employee = response.getEmployee();
//        
//        // Check if current user is the manager of this employee
//        Optional<ReportingLineEntity> reportingLine = reportingLineRepository
//                .findBySubordinateId(employee.getId());
//        
//        boolean isManager = reportingLine.isPresent() && 
//                reportingLine.get().getManager().getId().equals(currentUser.getId());
//        
//        boolean isAdmin = currentUser.getRole() != null && 
//                "ADMIN".equals(currentUser.getRole().getName());
//        
//        if (!isManager && !isAdmin) {
//            throw new RuntimeException("You are not authorized to review this self-assessment");
//        }
//        
//        // ✅ Save manager comment (using setManagerComments)
//        response.setManagerComments(managerComment);
//        response.setStatus("REVIEWED");
//        
//        SelfAssessmentResponseEntity saved = responseRepository.save(response);
//        
//        // ✅ Save Manager Signature
//        if (managerSignature != null && !managerSignature.isEmpty()) {
//            SignatureEntity.SignatureType sigType = SignatureEntity.SignatureType.UPLOAD;
//            if (managerSignatureType != null) {
//                try {
//                    sigType = SignatureEntity.SignatureType.valueOf(managerSignatureType);
//                } catch (IllegalArgumentException e) {
//                    log.warn("Invalid signature type: {}, defaulting to UPLOAD", managerSignatureType);
//                }
//            }
//            
//            SignatureEntity signature = SignatureEntity.builder()
//                    .responseId(null)
//                    .selfAssessmentResponseId(saved.getId())
//                    .signerId(currentUser.getId())
//                    .signerType(SignatureEntity.SignerType.MANAGER)
//                    .signatureType(sigType)
//                    .signatureData(managerSignature)
//                    .signedAt(LocalDateTime.now())
//                    .build();
//            signatureRepository.save(signature);
//            log.info("✅ Manager signature saved for self-assessment response: {}", saved.getId());
//        }
//        
//        log.info("📝 Manager {} reviewed self-assessment for employee {}", 
//                currentUser.getStaffName(), employee.getStaffName());
//        
//        return convertToDto(saved);
//    }
//    public SelfAssessmentResponseDto getResponseByEmployeeAndCycle(Long employeeId, Long cycleId) {
//        return responseRepository.findByEmployeeIdAndAppraisalCycleId(employeeId, cycleId)
//                .map(this::convertToDto)
//                .orElse(null);
//    }
//    public SelfAssessmentResponseDto getResponseByAssignmentId(Long assignmentId) {
//        return responseRepository.findByAppraisalAssignmentId(assignmentId)
//                .map(this::convertToDto)
//                .orElse(null);
//    }
//    
// // SelfAssessmentResponseService.java check manager
//
//    public String getAccessType(Long responseId, Long currentUserId) {
//        SelfAssessmentResponseEntity response = responseRepository.findById(responseId)
//                .orElseThrow(() -> new RuntimeException("Response not found with id: " + responseId));
//        
//        UserEntity employee = response.getEmployee();
//        
//        // Check if current user is the employee (self)
//        if (currentUserId.equals(employee.getId())) {
//            return "SELF";
//        }
//        
//        // Check if current user is the manager of this employee
//        Optional<ReportingLineEntity> reportingLine = reportingLineRepository
//                .findBySubordinateId(employee.getId());
//        
//        boolean isManager = reportingLine.isPresent() && 
//                reportingLine.get().getManager().getId().equals(currentUserId);
//        
//        if (isManager) {
//            return "MANAGER_REVIEW";
//        }
//        
//        // Check if current user is admin
//        UserEntity currentUser = userRepository.findById(currentUserId)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//        
//        if (currentUser.getRole() != null && "ADMIN".equals(currentUser.getRole().getName())) {
//            return "MANAGER_REVIEW"; // Admin can also review
//        }
//        
//        return "NONE";
//    }
//}



package com.spring.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring.dto.SelfAssessmentAnswerDto;
import com.spring.dto.SelfAssessmentResponseDetailDto;
import com.spring.dto.SelfAssessmentResponseDto;
import com.spring.dto.SignatureDto;
import com.spring.dto.SubmitSelfAssessmentRequestDto;
import com.spring.model.AppraisalCycleEntity;
import com.spring.model.ReportingLineEntity;
import com.spring.model.SelfAssessmentResponseDetailEntity;
import com.spring.model.SelfAssessmentResponseEntity;
import com.spring.model.SelfAssessmentTemplateEntity;
import com.spring.model.SignatureEntity;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalCycleRepository;
import com.spring.repository.ReportingLineRepository;
import com.spring.repository.SelfAssessmentResponseDetailRepository;
import com.spring.repository.SelfAssessmentResponseRepository;
import com.spring.repository.SelfAssessmentTemplateRepository;
import com.spring.repository.SignatureRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class SelfAssessmentResponseService {

    private final SelfAssessmentResponseRepository responseRepository;
    private final SelfAssessmentResponseDetailRepository detailRepository;
    private final SelfAssessmentTemplateRepository templateRepository;
    private final AppraisalCycleRepository cycleRepository;
    private final UserRepository userRepository;
    private final SelfAssessmentTemplateService templateService;
    private final ObjectMapper objectMapper;
    private final ModelMapper modelMapper;
    private final SignatureRepository signatureRepository;
    private final ReportingLineRepository reportingLineRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;  // ✅ Added for audit logging

    @Transactional
    public SelfAssessmentResponseDto saveOrUpdateDraft(SubmitSelfAssessmentRequestDto requestDto) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        SelfAssessmentTemplateEntity template = templateRepository.findById(requestDto.getTemplateId())
                .orElseThrow(() -> new RuntimeException("Template not found"));

        AppraisalCycleEntity cycle = cycleRepository.findById(requestDto.getAppraisalCycleId())
                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found"));

        if (!"ACTIVE".equals(cycle.getStatus())) {
            throw new RuntimeException("Appraisal cycle is not active. Cannot submit self-assessment.");
        }

        // Check if response already exists
        SelfAssessmentResponseEntity response = responseRepository
                .findByEmployeeIdAndAppraisalCycleId(currentUser.getId(), cycle.getId())
                .orElse(null);

        boolean isNew = false;
        String oldStatus = null;
        if (response == null) {
            response = new SelfAssessmentResponseEntity();
            response.setEmployee(currentUser);
            response.setTemplate(template);
            response.setAppraisalCycle(cycle);
            response.setStatus("DRAFT");
            response.setCreatedAt(LocalDateTime.now());
            isNew = true;
            
            // Save response FIRST to get an ID
            response = responseRepository.save(response);
        } else {
            oldStatus = response.getStatus();
            // Delete existing details ONLY if response already exists (has an ID)
            detailRepository.deleteByResponseId(response.getId());
            
            // Delete existing signature for this response (if updating)
            signatureRepository.deleteBySelfAssessmentResponseId(response.getId());
        }

        // Save appraisal_assignment_id if provided
        if (requestDto.getAssignmentId() != null) {
            response.setAppraisalAssignmentId(requestDto.getAssignmentId());
            log.info("✅ Set appraisal_assignment_id = {} for response: {}", 
                    requestDto.getAssignmentId(), response.getId());
        }

        // Calculate total points and score
        BigDecimal totalPoints = BigDecimal.ZERO;
        int maxPossiblePoints = 0;
        int answeredQuestions = 0;

        List<SelfAssessmentResponseDetailEntity> details = new ArrayList<>();

        for (SelfAssessmentAnswerDto answer : requestDto.getAnswers()) {
            SelfAssessmentResponseDetailEntity detail = new SelfAssessmentResponseDetailEntity();
            detail.setResponse(response);
            detail.setQuestionNumber(answer.getQuestionNumber());
            
            String questionText = getQuestionTextFromTemplate(template, answer.getQuestionNumber());
            detail.setQuestionText(questionText);
            detail.setYesNoValue(answer.getYesNoValue());
            detail.setRatingValue(answer.getRatingValue());
            
            if (answer.getRatingValue() != null) {
                totalPoints = totalPoints.add(BigDecimal.valueOf(answer.getRatingValue()));
                maxPossiblePoints += 5;
                answeredQuestions++;
            }
            
            details.add(detail);
        }

        detailRepository.saveAll(details);
        
        BigDecimal scorePercentage = null;
        if (maxPossiblePoints > 0 && answeredQuestions > 0) {
            BigDecimal maxPoints = BigDecimal.valueOf(maxPossiblePoints);
            scorePercentage = totalPoints.divide(maxPoints, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100));
            response.setTotalPoints(totalPoints);
            response.setScorePercentage(scorePercentage);
        } else {
            response.setTotalPoints(null);
            response.setScorePercentage(null);
        }
        
        // Save employee's own remarks
        response.setEmployeeRemarks(requestDto.getRemarks());
        response.setUpdatedAt(LocalDateTime.now());
        
        // ✅ NEW: Save signature date if provided
        if (requestDto.getSignatureDate() != null) {
            response.setSignatureDate(requestDto.getSignatureDate());
            log.info("✅ Set signature_date = {} for response: {}", 
                    requestDto.getSignatureDate(), response.getId());
        }
        
        // Save response again with updated fields
        SelfAssessmentResponseEntity saved = responseRepository.save(response);
        log.info("{} self-assessment response for employee: {}", 
                isNew ? "Created" : "Updated", currentUser.getStaffName());
        
        // ✅ Save signature if provided
        if (requestDto.getSignatureData() != null && !requestDto.getSignatureData().isEmpty()) {
            SignatureEntity.SignatureType sigType = SignatureEntity.SignatureType.UPLOAD;
            if (requestDto.getSignatureType() != null) {
                try {
                    sigType = SignatureEntity.SignatureType.valueOf(requestDto.getSignatureType());
                } catch (IllegalArgumentException e) {
                    log.warn("Invalid signature type: {}, defaulting to UPLOAD", requestDto.getSignatureType());
                }
            }
            
            SignatureEntity signature = SignatureEntity.builder()
                    .responseId(null)
                    .selfAssessmentResponseId(saved.getId())
                    .signerId(currentUser.getId())
                    .signerType(SignatureEntity.SignerType.APPRAISEE)
                    .signatureType(sigType)
                    .signatureData(requestDto.getSignatureData())
                    .signedAt(LocalDateTime.now())
                    .build();
            signatureRepository.save(signature);
            log.info("✅ Signature saved for self-assessment response: {}", saved.getId());
        }
        
        // ✅ Audit Log
        String actionType = isNew ? "CREATE" : "UPDATE";
        String oldValueStr = isNew ? null : String.format("Status: %s", oldStatus);
        String newValueStr = String.format("Status: DRAFT, Template: %s, Cycle: %s, Score: %s%%", 
                template.getName(), cycle.getName(), 
                scorePercentage != null ? scorePercentage : "Not calculated");
        
        auditLogService.logWithDetails(
            currentUser,
            "SELF_ASSESSMENT_RESPONSE",
            actionType,
            saved.getId(),
            oldValueStr,
            newValueStr,
            (isNew ? "Created" : "Updated") + " self-assessment draft"
        );
        
        return convertToDto(saved);
    }
    
    @Transactional
    public SelfAssessmentResponseDto submitSelfAssessment(SubmitSelfAssessmentRequestDto requestDto) {
        SelfAssessmentResponseDto draft = saveOrUpdateDraft(requestDto);
        
        SelfAssessmentResponseEntity response = responseRepository.findById(draft.getId())
                .orElseThrow(() -> new RuntimeException("Response not found"));
        
        if ("SUBMITTED".equals(response.getStatus())) {
            throw new RuntimeException("Self-assessment already submitted");
        }
        
        String oldStatus = response.getStatus();
        response.setStatus("SUBMITTED");
        response.setSubmittedAt(LocalDateTime.now());
        
        SelfAssessmentResponseEntity saved = responseRepository.save(response);
        log.info("✅ Employee {} submitted self-assessment", response.getEmployee().getStaffName());
        
        // ✅ Audit Log: SUBMIT
        auditLogService.logWithDetails(
            response.getEmployee(),
            "SELF_ASSESSMENT_RESPONSE",
            "SUBMIT",
            saved.getId(),
            String.format("Status: %s", oldStatus),
            String.format("Status: SUBMITTED, Submitted At: %s, Score: %s%%", 
                saved.getSubmittedAt(), saved.getScorePercentage()),
            "Submitted self-assessment"
        );
        
        // ✅ Send WebSocket notification to manager
        sendWebSocketNotificationToManager(saved);
        
        return convertToDto(saved);
    }

    /**
     * ✅ Send WebSocket notification to manager when employee submits self-assessment
     * Uses reporting_lines table to find the primary manager
     */
    private void sendWebSocketNotificationToManager(SelfAssessmentResponseEntity response) {
        try {
            UserEntity employee = response.getEmployee();
            String cycleName = response.getAppraisalCycle().getName();
            Long cycleId = response.getAppraisalCycle().getId();
            
            // ✅ FIXED: Use findBySubordinateId (returns Optional<ReportingLineEntity>)
            // The method in your repository that works
            Optional<ReportingLineEntity> reportingLine = reportingLineRepository
                    .findBySubordinateId(employee.getId());  // ✅ This method exists
            
            if (reportingLine.isPresent()) {
                UserEntity manager = reportingLine.get().getManager();
                
                Map<String, Object> metadata = new HashMap<>();
                metadata.put("type", "SELF_ASSESSMENT_SUBMITTED");
                metadata.put("cycleId", cycleId);
                metadata.put("cycleName", cycleName);
                metadata.put("employeeId", employee.getId());
                metadata.put("employeeName", employee.getStaffName());
                metadata.put("employeeStaffNo", employee.getStaffNo());
                metadata.put("submittedAt", response.getSubmittedAt().toString());
                metadata.put("redirectUrl", "/appraisal/pending");
                
                String notificationContent = String.format(
                    "%s (%s) has submitted their self-assessment for cycle '%s'.",
                    employee.getStaffName(), employee.getStaffNo(), cycleName
                );
                
                notificationService.createNotification(
                    manager,
                    "📝 Self Assessment Submitted: " + employee.getStaffName(),
                    notificationContent,
                    "SELF_ASSESSMENT_SUBMITTED",
                    metadata,
                    true
                );
                log.info("📱 WebSocket notification sent to manager {} about {}'s self-assessment",
                        manager.getEmail(), employee.getStaffName());
            } else {
                log.warn("⚠️ No manager found for employee: {}", employee.getStaffName());
            }
        } catch (Exception e) {
            log.error("❌ Failed to send WebSocket notification to manager: {}", e.getMessage());
        }
    }
    
    // ✅ NEW - signature params ပါ
    @Transactional
    public SelfAssessmentResponseDto addManagerComments(
            Long responseId, 
            String comments,
            String signatureData,      // ✅ NEW
            String signatureType) {    // ✅ NEW
        
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        SelfAssessmentResponseEntity response = responseRepository.findById(responseId)
                .orElseThrow(() -> new RuntimeException("Response not found"));
        
        UserEntity employee = response.getEmployee();
        
        boolean isAdmin = currentUser.getRole() != null && 
                "ADMIN".equals(currentUser.getRole().getName());
        
        if (!isAdmin) {
            // Optional: Add proper manager validation
            log.info("User {} is reviewing self-assessment of {}", 
                    currentUser.getStaffName(), employee.getStaffName());
        }
        
        String oldStatus = response.getStatus();
        String oldComments = response.getManagerComments();
        
        // Save comments
        response.setManagerComments(comments);
        response.setStatus("REVIEWED");
        
        SelfAssessmentResponseEntity saved = responseRepository.save(response);
        
        // ✅ Save Manager Signature
        if (signatureData != null && !signatureData.isEmpty()) {
            SignatureEntity.SignatureType sigType = SignatureEntity.SignatureType.UPLOAD;
            if (signatureType != null) {
                try {
                    sigType = SignatureEntity.SignatureType.valueOf(signatureType);
                } catch (IllegalArgumentException e) {
                    log.warn("Invalid signature type: {}, defaulting to UPLOAD", signatureType);
                }
            }
            
            SignatureEntity signature = SignatureEntity.builder()
                .responseId(null)                          // Not appraisal
                .selfAssessmentResponseId(saved.getId())   // ✅ Self Assessment ID
                .signerId(currentUser.getId())
                .signerType(SignatureEntity.SignerType.MANAGER)  // ✅ MANAGER
                .signatureType(sigType)
                .signatureData(signatureData)
                .signedAt(LocalDateTime.now())
                .build();
            signatureRepository.save(signature);
            log.info("✅ Manager signature saved for self-assessment response: {}", saved.getId());
        }
        
        log.info("📝 Manager {} reviewed self-assessment for {}", 
                currentUser.getStaffName(), employee.getStaffName());
        
        // ✅ Audit Log: MANAGER_REVIEW
        auditLogService.logWithDetails(
            currentUser,
            "SELF_ASSESSMENT_RESPONSE",
            "MANAGER_REVIEW",
            saved.getId(),
            String.format("Status: %s, Manager Comments: %s", oldStatus, oldComments),
            String.format("Status: REVIEWED, Manager Comments: %s, Reviewed By: %s", 
                comments, currentUser.getStaffName()),
            "Manager reviewed self-assessment"
        );
        
        return convertToDto(saved);
    }
    
    // ✅ NEW: Get response by ID
    public SelfAssessmentResponseDto getResponseById(Long id) {
        SelfAssessmentResponseEntity response = responseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Response not found with id: " + id));
        return convertToDto(response);
    }

    public SelfAssessmentResponseDto getMyCurrentResponse(Long cycleId) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        return responseRepository.findByEmployeeIdAndAppraisalCycleId(currentUser.getId(), cycleId)
                .map(this::convertToDto)
                .orElse(null);
    }

    public List<SelfAssessmentResponseDto> getResponsesByCycle(Long cycleId) {
        return responseRepository.findByAppraisalCycleId(cycleId).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public List<SelfAssessmentResponseDto> getMyResponses() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        return responseRepository.findByEmployeeId(currentUser.getId()).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    private String getQuestionTextFromTemplate(SelfAssessmentTemplateEntity template, Integer questionNumber) {
        try {
            List<com.spring.dto.SelfAssessmentQuestionDto> questions = objectMapper.readValue(
                    template.getQuestions(),
                    objectMapper.getTypeFactory().constructCollectionType(List.class, 
                            com.spring.dto.SelfAssessmentQuestionDto.class));
            
            return questions.stream()
                    .filter(q -> q.getQuestionNumber().equals(questionNumber))
                    .findFirst()
                    .map(com.spring.dto.SelfAssessmentQuestionDto::getQuestionText)
                    .orElse("Question " + questionNumber);
        } catch (JsonProcessingException e) {
            return "Question " + questionNumber;
        }
    }
    
    private SelfAssessmentResponseDto convertToDto(SelfAssessmentResponseEntity entity) {
        SelfAssessmentResponseDto dto = modelMapper.map(entity, SelfAssessmentResponseDto.class);
        
        if (entity.getEmployee() != null) {
            dto.setEmployeeId(entity.getEmployee().getId());
            dto.setEmployeeName(entity.getEmployee().getStaffName());
            dto.setEmployeeStaffNo(entity.getEmployee().getStaffNo());
        }
        if (entity.getEmployee().getPosition() != null) {
            dto.setPositionName(entity.getEmployee().getPosition().getName());
        }
        if (entity.getEmployee().getDepartment() != null) {
            dto.setDepartmentName(entity.getEmployee().getDepartment().getName());
        }
        
        if (entity.getTemplate() != null) {
            dto.setTemplateId(entity.getTemplate().getId());
            dto.setTemplateName(entity.getTemplate().getName());
            dto.setTemplateVersion(entity.getTemplate().getVersion());
        }
        
        if (entity.getAppraisalCycle() != null) {
            dto.setAppraisalCycleId(entity.getAppraisalCycle().getId());
            dto.setAppraisalCycleName(entity.getAppraisalCycle().getName());
        }
        
        dto.setMaxPoints(calculateMaxPoints(entity));
        dto.setEmployeeRemarks(entity.getEmployeeRemarks());
        dto.setManagerComments(entity.getManagerComments());

        // ✅ Get ALL signatures
        List<SignatureEntity> signatures = signatureRepository
            .findBySelfAssessmentResponseId(entity.getId());
        
        log.info("🔍 Response ID: {}, Found {} signatures", entity.getId(), signatures.size());
        
        if (!signatures.isEmpty()) {
            // ✅ Use plain setters instead of builder
            List<SignatureDto> signatureDtos = new ArrayList<>();
            for (SignatureEntity sig : signatures) {
                SignatureDto sigDto = new SignatureDto();
                sigDto.setId(sig.getId());
                sigDto.setSelfAssessmentResponseId(sig.getSelfAssessmentResponseId());
                sigDto.setSignerId(sig.getSignerId());
                sigDto.setSignerType(sig.getSignerType().name());
                sigDto.setSignatureType(sig.getSignatureType().name());
                sigDto.setSignatureData(sig.getSignatureData());
                sigDto.setSignedAt(sig.getSignedAt());
                signatureDtos.add(sigDto);
            }
            dto.setSignatures(signatureDtos);
            
            // Backward compatibility
            for (SignatureEntity sig : signatures) {
                if (sig.getSignerType() == SignatureEntity.SignerType.APPRAISEE) {
                    dto.setSignatureData(sig.getSignatureData());
                    dto.setSignatureType(sig.getSignatureType().name());
                    break;
                }
            }
         // ✅✅✅ NEW: Manager signature (backward compatibility)
            for (SignatureEntity sig : signatures) {
                if (sig.getSignerType() == SignatureEntity.SignerType.MANAGER) {
                    dto.setManagerSignature(sig.getSignatureData());
                    dto.setManagerSignatureType(sig.getSignatureType().name());
                    if (sig.getSignedAt() != null) {
                        dto.setManagerSignatureDate(sig.getSignedAt().toLocalDate().toString());
                    }
                    break;
                }
            }
        }
        // Get details
        List<SelfAssessmentResponseDetailEntity> details = detailRepository.findByResponseId(entity.getId());
        
        List<SelfAssessmentResponseDetailDto> detailDtos = new ArrayList<>();
        for (SelfAssessmentResponseDetailEntity detail : details) {
            SelfAssessmentResponseDetailDto detailDto = new SelfAssessmentResponseDetailDto();
            detailDto.setId(detail.getId());
            detailDto.setQuestionNumber(detail.getQuestionNumber());
            detailDto.setQuestionText(detail.getQuestionText());
            detailDto.setYesNoValue(detail.getYesNoValue());
            detailDto.setRatingValue(detail.getRatingValue());
            // detailDto.setTextValue(detail.getTextValue()); // Uncomment if field exists
            detailDtos.add(detailDto);
        }
        dto.setDetails(detailDtos);

        return dto;
    }
    
    private BigDecimal calculateMaxPoints(SelfAssessmentResponseEntity entity) {
        try {
            List<com.spring.dto.SelfAssessmentQuestionDto> questions = objectMapper.readValue(
                    entity.getTemplate().getQuestions(),
                    objectMapper.getTypeFactory().constructCollectionType(List.class, 
                            com.spring.dto.SelfAssessmentQuestionDto.class));
            
            int ratingQuestions = (int) questions.stream()
                    .filter(q -> "RATING".equals(q.getQuestionType()))
                    .count();
            
            return BigDecimal.valueOf(ratingQuestions * 5L);
        } catch (JsonProcessingException e) {
            return BigDecimal.ZERO;
        }
    }
    
    @Transactional
    public SelfAssessmentResponseDto submitManagerReview(
            Long responseId,
            String managerComment,
            String managerSignature,
            String managerSignatureType,
            String managerSignatureDate) {
        
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        SelfAssessmentResponseEntity response = responseRepository.findById(responseId)
                .orElseThrow(() -> new RuntimeException("Response not found with id: " + responseId));
        
        UserEntity employee = response.getEmployee();
        
        // Check if current user is the manager of this employee
//        Optional<ReportingLineEntity> reportingLine = reportingLineRepository
//                .findBySubordinateId(employee.getId());
       Optional<UserEntity> reportingLine = reportingLineRepository.findActiveManagerByEmployeeId(employee.getId());
        boolean isManager = reportingLine.isPresent() && 
                reportingLine.get().getId().equals(currentUser.getId());
        
        boolean isAdmin = currentUser.getRole() != null && 
                "ADMIN".equals(currentUser.getRole().getName());
        
        if (!isManager && !isAdmin) {
            throw new RuntimeException("You are not authorized to review this self-assessment");
        }
        
        String oldStatus = response.getStatus();
        String oldComments = response.getManagerComments();
        
        // ✅ Save manager comment (using setManagerComments)
        response.setManagerComments(managerComment);
        response.setStatus("REVIEWED");
        
        SelfAssessmentResponseEntity saved = responseRepository.save(response);
        
        // ✅ Save Manager Signature
        if (managerSignature != null && !managerSignature.isEmpty()) {
            SignatureEntity.SignatureType sigType = SignatureEntity.SignatureType.UPLOAD;
            if (managerSignatureType != null) {
                try {
                    sigType = SignatureEntity.SignatureType.valueOf(managerSignatureType);
                } catch (IllegalArgumentException e) {
                    log.warn("Invalid signature type: {}, defaulting to UPLOAD", managerSignatureType);
                }
            }
            
            SignatureEntity signature = SignatureEntity.builder()
                    .responseId(null)
                    .selfAssessmentResponseId(saved.getId())
                    .signerId(currentUser.getId())
                    .signerType(SignatureEntity.SignerType.MANAGER)
                    .signatureType(sigType)
                    .signatureData(managerSignature)
                    .signedAt(LocalDateTime.now())
                    .build();
            signatureRepository.save(signature);
            log.info("✅ Manager signature saved for self-assessment response: {}", saved.getId());
        }
        
        log.info("📝 Manager {} reviewed self-assessment for employee {}", 
                currentUser.getStaffName(), employee.getStaffName());
        
        // ✅ Audit Log: MANAGER_REVIEW_SUBMIT
        auditLogService.logWithDetails(
            currentUser,
            "SELF_ASSESSMENT_RESPONSE",
            "MANAGER_REVIEW_SUBMIT",
            saved.getId(),
            String.format("Status: %s, Manager Comments: %s", oldStatus, oldComments),
            String.format("Status: REVIEWED, Manager Comments: %s, Reviewed By: %s", 
                managerComment, currentUser.getStaffName()),
            "Manager submitted self-assessment review"
        );
        
        return convertToDto(saved);
    }
    
    public SelfAssessmentResponseDto getResponseByEmployeeAndCycle(Long employeeId, Long cycleId) {
        return responseRepository.findByEmployeeIdAndAppraisalCycleId(employeeId, cycleId)
                .map(this::convertToDto)
                .orElse(null);
    }
    
    public SelfAssessmentResponseDto getResponseByAssignmentId(Long assignmentId) {
        return responseRepository.findByAppraisalAssignmentId(assignmentId)
                .map(this::convertToDto)
                .orElse(null);
    }
    
    // SelfAssessmentResponseService.java check manager

    public String getAccessType(Long responseId, Long currentUserId) {
        SelfAssessmentResponseEntity response = responseRepository.findById(responseId)
                .orElseThrow(() -> new RuntimeException("Response not found with id: " + responseId));
        
        UserEntity employee = response.getEmployee();
        
        // Check if current user is the employee (self)
        if (currentUserId.equals(employee.getId())) {
            return "SELF";
        }
        
        // Check if current user is the manager of this employee
        Optional<ReportingLineEntity> reportingLine = reportingLineRepository
                .findBySubordinateId(employee.getId());
        
        boolean isManager = reportingLine.isPresent() && 
                reportingLine.get().getManager().getId().equals(currentUserId);
        
        if (isManager) {
            return "MANAGER_REVIEW";
        }
        
        // Check if current user is admin
        UserEntity currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (currentUser.getRole() != null && "ADMIN".equals(currentUser.getRole().getName())) {
            return "MANAGER_REVIEW"; // Admin can also review
        }
        
        return "NONE";
    }
}