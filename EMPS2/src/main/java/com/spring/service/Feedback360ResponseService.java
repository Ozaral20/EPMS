//// service/Feedback360ResponseService.java
//package com.spring.service;
//
//import java.time.LocalDateTime;
//import java.util.HashMap;
//import java.util.Map;
//
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import com.fasterxml.jackson.databind.ObjectMapper;
//import com.spring.dto.SubmitFeedbackDTO;
//import com.spring.dto.TokenValidationDTO;
//import com.spring.model.Feedback360CycleEntity;
//import com.spring.model.Feedback360ProviderEntity;
//import com.spring.model.Feedback360ResponseEntity;
//import com.spring.model.UserEntity;
//import com.spring.repository.Feedback360ProviderRepository;
//import com.spring.repository.Feedback360ResponseRepository;
//
//import jakarta.servlet.http.HttpServletRequest;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class Feedback360ResponseService {
//
//    private final Feedback360ProviderRepository providerRepository;
//    private final Feedback360ResponseRepository responseRepository;
//    private final TokenService tokenService;
//    private final ObjectMapper objectMapper;
//    private final NotificationService notificationService;
//
//    @Transactional(readOnly = true)
//    public TokenValidationDTO validateToken(Long providerId, String token) {
//        log.info("Validating token for providerId: {}", providerId);
//        
//        // 1. Validate the token format and association with providerId
//        Long validatedProviderId = tokenService.validateInvitationToken(token);
//        
//        if (validatedProviderId == null || !validatedProviderId.equals(providerId)) {
//            log.warn("Invalid token for providerId: {}", providerId);
//            return TokenValidationDTO.builder()
//                .valid(false)
//                .alreadySubmitted(false)
//                .expired(false)
//                .build();
//        }
//        
//        // 2. Fetch the Provider and Cycle information
//        Feedback360ProviderEntity provider = providerRepository.findById(providerId).orElse(null);
//        if (provider == null) {
//            log.warn("Provider not found: {}", providerId);
//            return TokenValidationDTO.builder()
//                .valid(false)
//                .build();
//        }
//
//        // 3. Extract Cycle and Reviewee details
//        var cycle = provider.getCycle();
//        UserEntity reviewee = provider.getReviewee();
//        
//        // Check if the cycle is no longer active or has passed the end date
//        boolean isExpired = !"ACTIVE".equalsIgnoreCase(cycle.getStatus()) || 
//                            java.time.LocalDate.now().isAfter(cycle.getEndDate());
//
//        if (isExpired) {
//            log.warn("Access denied: Cycle '{}' is {}", cycle.getName(), 
//                     java.time.LocalDate.now().isAfter(cycle.getEndDate()) ? "expired" : "inactive");
//            return TokenValidationDTO.builder()
//                .valid(true)
//                .expired(true)
//                .revieweeName(reviewee != null ? reviewee.getStaffName() : null)
//                .cycleName(cycle.getName())
//                .build();
//        }
//        
//        // 4. Gather Reviewee metadata for the form
//        String staffNo = reviewee != null ? reviewee.getStaffNo() : null;
//        String positionName = (reviewee != null && reviewee.getPosition() != null) ? reviewee.getPosition().getName() : null;
//        String departmentName = (reviewee != null && reviewee.getDepartment() != null) ? reviewee.getDepartment().getName() : null;
//
//        // 5. Check if feedback has already been submitted
//        boolean alreadySubmitted = responseRepository.findByProviderRecordId(providerId).isPresent();
//        
//        if (alreadySubmitted) {
//            log.info("Feedback already submitted for providerId: {}", providerId);
//            return TokenValidationDTO.builder()
//                .valid(true)
//                .alreadySubmitted(true)
//                .expired(false)
//                .revieweeName(reviewee != null ? reviewee.getStaffName() : null)
//                .revieweeStaffNo(staffNo)
//                .revieweePosition(positionName)
//                .revieweeDepartment(departmentName)
//                .cycleName(cycle.getName())
//                .providerRole(provider.getProviderRole())
//                .build();
//        }
//        
//        // 6. Build Metadata Map for the frontend
//        Map<String, Object> metadata = new HashMap<>();
//        metadata.put("providerRole", provider.getProviderRole());
//        metadata.put("cycleId", cycle.getId());
//        metadata.put("providerId", provider.getId());
//        metadata.put("revieweeId", reviewee != null ? reviewee.getId() : null);
//        metadata.put("revieweeName", reviewee != null ? reviewee.getStaffName() : null);
//        metadata.put("revieweeStaffNo", staffNo);
//        metadata.put("revieweePosition", positionName);
//        metadata.put("revieweeDepartment", departmentName);
//        metadata.put("cycleName", cycle.getName());
//        metadata.put("formId", cycle.getFormTemplate().getId());
//        
//        log.info("Token valid and active for providerId: {}", providerId);
//        
//        return TokenValidationDTO.builder()
//            .valid(true)
//            .alreadySubmitted(false)
//            .expired(false)
//            .revieweeName(reviewee != null ? reviewee.getStaffName() : null)
//            .revieweeStaffNo(staffNo)
//            .revieweePosition(positionName)
//            .revieweeDepartment(departmentName)
//            .cycleName(cycle.getName())
//            .formId(cycle.getFormTemplate().getId())
//            .providerRole(provider.getProviderRole())
//            .metadata(metadata)
//            .build();
//    }
//
//    @Transactional
//    public void submitFeedback(Long providerId, String token, SubmitFeedbackDTO submitDTO, HttpServletRequest request) {
//        log.info("Submitting feedback for providerId: {}", providerId);
//        
//        // Validate token
//        Long validatedProviderId = tokenService.validateInvitationToken(token);
//        if (validatedProviderId == null || !validatedProviderId.equals(providerId)) {
//            throw new RuntimeException("Invalid or expired token");
//        }
//        
//        // Check if provider exists
//        Feedback360ProviderEntity provider = providerRepository.findById(providerId)
//            .orElseThrow(() -> new RuntimeException("Provider not found"));
//        
//        // Check if already submitted
//        if (responseRepository.findByProviderRecordId(providerId).isPresent()) {
//            throw new RuntimeException("Feedback already submitted");
//        }
//        
//        try {
//            // Save response - matching your entity fields
//            Feedback360ResponseEntity response = new Feedback360ResponseEntity();
//            response.setProviderRecord(provider);
//            
//            // Convert ratings Map to JSON string for 'ratings' column
//            if (submitDTO.getRatings() != null && !submitDTO.getRatings().isEmpty()) {
//                String ratingsJson = objectMapper.writeValueAsString(submitDTO.getRatings());
//                response.setRatings(ratingsJson);
//                log.info("Ratings saved: {}", ratingsJson);
//            }
//            
//            // Convert comments Map to JSON string for 'comments' column
//            if (submitDTO.getComments() != null && !submitDTO.getComments().isEmpty()) {
//                String commentsJson = objectMapper.writeValueAsString(submitDTO.getComments());
//                response.setComments(commentsJson);
//                log.info("Comments saved: {}", commentsJson);
//            }
//            
//            // Set additional comments
//            response.setAdditionalComments(submitDTO.getAdditionalComments());
//            
//            // Set IP address for security tracking
//            if (request != null) {
//                String clientIp = getClientIp(request);
//                response.setIpAddress(clientIp);
//                log.info("Client IP recorded: {}", clientIp);
//            }
//            
//            response.setSubmittedAt(LocalDateTime.now());
//            
//            responseRepository.save(response);
//            
//            // Update provider status
//            provider.setStatus("SUBMITTED");
//            provider.setSubmittedAt(LocalDateTime.now());
//            providerRepository.save(provider);
//            
//            try {
//                Feedback360ProviderEntity feedbackProvider = providerRepository.findById(providerId)
//                    .orElseThrow(() -> new RuntimeException("Provider not found"));
//                
//                UserEntity reviewee = feedbackProvider.getReviewee();
//                Feedback360CycleEntity cycle = feedbackProvider.getCycle();
//                
//                // Calculate resultId (cycleId * 1000000 + employeeId)
//                Long resultId = cycle.getId() * 1000000 + reviewee.getId();
//                
//                // Send anonymous system notification (NO role mentioned)
//                notificationService.notifyFeedbackSubmitted(
//                    reviewee,
//                    cycle.getId(),
//                    resultId,
//                    cycle.getName()
//                );
//                
//                log.info("📢 Anonymous notification sent to reviewee: {} for cycle: {}", 
//                    reviewee.getStaffName(), cycle.getName());
//            } catch (Exception e) {
//                // Don't fail the submission if notification fails
//                log.error("Failed to send anonymous notification to reviewee", e);
//            }
//            
//            log.info("✅ Feedback submitted successfully for providerId: {}", providerId);
//            
//        } catch (Exception e) {
//            log.error("Failed to submit feedback", e);
//            throw new RuntimeException("Failed to submit feedback: " + e.getMessage());
//        }
//    }
//    
//    private String getClientIp(HttpServletRequest request) {
//        String ipAddress = request.getHeader("X-Forwarded-For");
//        if (ipAddress == null || ipAddress.isEmpty() || "unknown".equalsIgnoreCase(ipAddress)) {
//            ipAddress = request.getHeader("Proxy-Client-IP");
//        }
//        if (ipAddress == null || ipAddress.isEmpty() || "unknown".equalsIgnoreCase(ipAddress)) {
//            ipAddress = request.getHeader("WL-Proxy-Client-IP");
//        }
//        if (ipAddress == null || ipAddress.isEmpty() || "unknown".equalsIgnoreCase(ipAddress)) {
//            ipAddress = request.getRemoteAddr();
//        }
//        return ipAddress;
//    }
//}


package com.spring.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring.dto.SubmitFeedbackDTO;
import com.spring.dto.TokenValidationDTO;
import com.spring.model.Feedback360CycleEntity;
import com.spring.model.Feedback360FormEntity;
import com.spring.model.Feedback360FormVersionEntity;
import com.spring.model.Feedback360ProviderEntity;
import com.spring.model.Feedback360ResponseEntity;
import com.spring.model.FormulaConfigEntity;
import com.spring.model.RatingScaleEntity;
import com.spring.model.UserEntity;
import com.spring.repository.Feedback360FormVersionRepository;
import com.spring.repository.Feedback360ProviderRepository;
import com.spring.repository.Feedback360ResponseRepository;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.objecthunter.exp4j.Expression;
import net.objecthunter.exp4j.ExpressionBuilder;

@Slf4j
@Service
@RequiredArgsConstructor
public class Feedback360ResponseService {

    private final Feedback360ProviderRepository providerRepository;
    private final Feedback360ResponseRepository responseRepository;
    private final Feedback360FormVersionRepository formVersionRepository;
    private final TokenService tokenService;
    private final ObjectMapper objectMapper;
    private final NotificationService notificationService;
    

    @Transactional(readOnly = true)
    public TokenValidationDTO validateToken(Long providerId, String token) {
        log.info("Validating token for providerId: {}", providerId);
        
        // 1. Validate the token format and association with providerId
        Long validatedProviderId = tokenService.validateInvitationToken(token);
        
        if (validatedProviderId == null || !validatedProviderId.equals(providerId)) {
            log.warn("Invalid token for providerId: {}", providerId);
            return TokenValidationDTO.builder()
                .valid(false)
                .alreadySubmitted(false)
                .expired(false)
                .build();
        }
        
        // 2. Fetch the Provider and Cycle information
        Feedback360ProviderEntity provider = providerRepository.findById(providerId).orElse(null);
        if (provider == null) {
            log.warn("Provider not found: {}", providerId);
            return TokenValidationDTO.builder()
                .valid(false)
                .build();
        }

        // 3. Extract Cycle and Reviewee details
        var cycle = provider.getCycle();
        UserEntity reviewee = provider.getReviewee();
        
        // Check if the cycle is no longer active or has passed the end date
        boolean isExpired = !"ACTIVE".equalsIgnoreCase(cycle.getStatus()) || 
                            java.time.LocalDate.now().isAfter(cycle.getEndDate());

        if (isExpired) {
            log.warn("Access denied: Cycle '{}' is {}", cycle.getName(), 
                     java.time.LocalDate.now().isAfter(cycle.getEndDate()) ? "expired" : "inactive");
            return TokenValidationDTO.builder()
                .valid(true)
                .expired(true)
                .revieweeName(reviewee != null ? reviewee.getStaffName() : null)
                .cycleName(cycle.getName())
                .build();
        }
        
        // 4. Gather Reviewee metadata for the form
        String staffNo = reviewee != null ? reviewee.getStaffNo() : null;
        String positionName = (reviewee != null && reviewee.getPosition() != null) ? reviewee.getPosition().getName() : null;
        String departmentName = (reviewee != null && reviewee.getDepartment() != null) ? reviewee.getDepartment().getName() : null;

        // 5. Check if feedback has already been submitted
        boolean alreadySubmitted = responseRepository.findByProviderRecordId(providerId).isPresent();
        
        if (alreadySubmitted) {
            log.info("Feedback already submitted for providerId: {}", providerId);
            return TokenValidationDTO.builder()
                .valid(true)
                .alreadySubmitted(true)
                .expired(false)
                .revieweeName(reviewee != null ? reviewee.getStaffName() : null)
                .revieweeStaffNo(staffNo)
                .revieweePosition(positionName)
                .revieweeDepartment(departmentName)
                .cycleName(cycle.getName())
                .providerRole(provider.getProviderRole())
                .build();
        }
        
        // 6. Build Metadata Map for the frontend
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("providerRole", provider.getProviderRole());
        metadata.put("cycleId", cycle.getId());
        metadata.put("providerId", provider.getId());
        metadata.put("revieweeId", reviewee != null ? reviewee.getId() : null);
        metadata.put("revieweeName", reviewee != null ? reviewee.getStaffName() : null);
        metadata.put("revieweeStaffNo", staffNo);
        metadata.put("revieweePosition", positionName);
        metadata.put("revieweeDepartment", departmentName);
        metadata.put("cycleName", cycle.getName());
        metadata.put("formId", cycle.getFormTemplate().getId());
        
        log.info("Token valid and active for providerId: {}", providerId);
        
        return TokenValidationDTO.builder()
            .valid(true)
            .alreadySubmitted(false)
            .expired(false)
            .revieweeName(reviewee != null ? reviewee.getStaffName() : null)
            .revieweeStaffNo(staffNo)
            .revieweePosition(positionName)
            .revieweeDepartment(departmentName)
            .cycleName(cycle.getName())
            .formId(cycle.getFormTemplate().getId())
            .providerRole(provider.getProviderRole())
            .metadata(metadata)
            .build();
    }
    
    private String getClientIp(HttpServletRequest request) {
        String ipAddress = request.getHeader("X-Forwarded-For");
        if (ipAddress == null || ipAddress.isEmpty() || "unknown".equalsIgnoreCase(ipAddress)) {
            ipAddress = request.getHeader("Proxy-Client-IP");
        }
        if (ipAddress == null || ipAddress.isEmpty() || "unknown".equalsIgnoreCase(ipAddress)) {
            ipAddress = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ipAddress == null || ipAddress.isEmpty() || "unknown".equalsIgnoreCase(ipAddress)) {
            ipAddress = request.getRemoteAddr();
        }
        return ipAddress;
    }
    
    @Transactional
    public void submitFeedback(Long providerId, String token, SubmitFeedbackDTO submitDTO, HttpServletRequest request) {
        log.info("Submitting feedback for providerId: {}", providerId);
        
        // Validate token
        Long validatedProviderId = tokenService.validateInvitationToken(token);
        if (validatedProviderId == null || !validatedProviderId.equals(providerId)) {
            throw new RuntimeException("Invalid or expired token");
        }
        
        // Check if provider exists
        Feedback360ProviderEntity provider = providerRepository.findById(providerId)
            .orElseThrow(() -> new RuntimeException("Provider not found"));
        
        // Check if already submitted
        if (responseRepository.findByProviderRecordId(providerId).isPresent()) {
            throw new RuntimeException("Feedback already submitted");
        }
        
        try {
            // ✅ CALCULATE SCORE FIRST (using the DTO ratings, not from DB)
            Double calculatedScore = calculateProviderScoreFromRatings(provider, submitDTO.getRatings());
            
            // Save response - matching your entity fields
            Feedback360ResponseEntity response = new Feedback360ResponseEntity();
            response.setProviderRecord(provider);
            
            // Convert ratings Map to JSON string for 'ratings' column
            if (submitDTO.getRatings() != null && !submitDTO.getRatings().isEmpty()) {
                String ratingsJson = objectMapper.writeValueAsString(submitDTO.getRatings());
                response.setRatings(ratingsJson);
                log.info("Ratings saved: {}", ratingsJson);
            }
            
            // Convert comments Map to JSON string for 'comments' column
            if (submitDTO.getComments() != null && !submitDTO.getComments().isEmpty()) {
                String commentsJson = objectMapper.writeValueAsString(submitDTO.getComments());
                response.setComments(commentsJson);
                log.info("Comments saved: {}", commentsJson);
            }
            
            // Set additional comments
            response.setAdditionalComments(submitDTO.getAdditionalComments());
            
            // Set IP address for security tracking
            if (request != null) {
                String clientIp = getClientIp(request);
                response.setIpAddress(clientIp);
                log.info("Client IP recorded: {}", clientIp);
            }
            
            response.setSubmittedAt(LocalDateTime.now());
            
            // ✅ Store calculated score in response entity
            if (calculatedScore != null) {
                response.setCalculatedScore(calculatedScore);
                log.info("Calculated score stored in response for provider {}: {}%", 
                    providerId, calculatedScore);
            }
            
            responseRepository.save(response);
            
            // Update provider status
            provider.setStatus("SUBMITTED");
            provider.setSubmittedAt(LocalDateTime.now());
            providerRepository.save(provider);
            
            try {
                Feedback360ProviderEntity feedbackProvider = providerRepository.findById(providerId)
                    .orElseThrow(() -> new RuntimeException("Provider not found"));
                
                UserEntity reviewee = feedbackProvider.getReviewee();
                Feedback360CycleEntity cycle = feedbackProvider.getCycle();
                
                // Calculate resultId (cycleId * 1000000 + employeeId)
                Long resultId = cycle.getId() * 1000000 + reviewee.getId();
                
                // Send anonymous system notification (NO role mentioned)
                notificationService.notifyFeedbackSubmitted(
                    reviewee,
                    cycle.getId(),
                    resultId,
                    cycle.getName()
                );
                
                log.info("📢 Anonymous notification sent to reviewee: {} for cycle: {}", 
                    reviewee.getStaffName(), cycle.getName());
            } catch (Exception e) {
                // Don't fail the submission if notification fails
                log.error("Failed to send anonymous notification to reviewee", e);
            }
            
            log.info("✅ Feedback submitted successfully for providerId: {}", providerId);
            
        } catch (Exception e) {
            log.error("Failed to submit feedback", e);
            throw new RuntimeException("Failed to submit feedback: " + e.getMessage());
        }
    }

    /**
     * Calculate provider score directly from the submitted ratings (not from database)
     */
    private Double calculateProviderScoreFromRatings(Feedback360ProviderEntity provider, Map<String, Integer> ratings) {
        try {
            Feedback360CycleEntity cycle = provider.getCycle();
            if (cycle == null) {
                log.warn("Cycle is null for provider {}", provider.getId());
                return null;
            }
            
            Feedback360FormEntity formTemplate = cycle.getFormTemplate();
            if (formTemplate == null) {
                log.warn("Form template is null for cycle {}", cycle.getId());
                return null;
            }
            
            // ✅ IMPORTANT: Use version history - same as result service
            Feedback360FormVersionEntity currentVersion = formVersionRepository
                .findByFormIdAndVersion(formTemplate.getId(), formTemplate.getVersion())
                .orElse(null);
            
            if (currentVersion == null) {
                log.warn("No form version found for template {} version {}", 
                    formTemplate.getId(), formTemplate.getVersion());
                return null;
            }
            
            // Get formula from the version (could be null)
            FormulaConfigEntity formulaUsed = currentVersion.getFormula();
            
            // Calculate sum and count from the ratings DTO (not from database)
            if (ratings == null || ratings.isEmpty()) {
                log.warn("No ratings provided for provider {}", provider.getId());
                return null;
            }
            
            double sum = 0;
            int count = 0;
            for (Integer value : ratings.values()) {
                if (value != null && value > 0) {
                    sum += value;
                    count++;
                }
            }
            
            if (count == 0) {
                log.warn("No valid ratings found for provider {}", provider.getId());
                return null;
            }
            
            // ✅ Get max rating from the version's rating scale
            double maxRating = getMaxRatingFromVersion(currentVersion, formTemplate);
            
            double score;
            
            if (formulaUsed != null) {
                // Use formula from version
                Map<String, Object> variables = new HashMap<>();
                variables.put("totalPoints", sum);
                variables.put("totalQuestions", (double) count);
                variables.put("maxRating", maxRating);
                variables.put("providerCount", 1.0);
                variables.put("avgRating", sum / count);
                
                score = evaluateFormulaExactMatch(formulaUsed, variables);
                
                // Apply clamping from formula config
                if (formulaUsed.getClampMin() != null && score < formulaUsed.getClampMin()) {
                    score = formulaUsed.getClampMin();
                }
                if (formulaUsed.getClampMax() != null && score > formulaUsed.getClampMax()) {
                    score = formulaUsed.getClampMax();
                }
                if (formulaUsed.getDecimalPlaces() != null) {
                    double multiplier = Math.pow(10, formulaUsed.getDecimalPlaces());
                    score = Math.round(score * multiplier) / multiplier;
                }
            } else {
                // Default calculation: (avgRating / maxRating) * 100
                score = (sum / count / maxRating) * 100;
            }
            
            // Cap at 100
            score = Math.min(score, 100.0);
            
            log.info("Provider score calculated - version: {}, formula: {}, sum: {}, count: {}, maxRating: {}, score: {}%", 
                currentVersion.getVersion(), 
                formulaUsed != null ? formulaUsed.getName() : "default",
                sum, count, maxRating, score);
            
            return score;
            
        } catch (Exception e) {
            log.error("Failed to calculate provider score for provider {}", provider.getId(), e);
            return null;
        }
    }

    /**
     * Get max rating from version (either from RatingScaleEntity or from JSON)
     */
    private double getMaxRatingFromVersion(Feedback360FormVersionEntity version, Feedback360FormEntity formTemplate) {
        // First try to get from RatingScaleEntity
        if (version.getRatingScaleEntity() != null) {
            RatingScaleEntity ratingScale = version.getRatingScaleEntity();
            if (ratingScale.getScaleDefinition() != null) {
                try {
                    Map<String, String> scaleMap = objectMapper.readValue(
                        ratingScale.getScaleDefinition(), 
                        new TypeReference<Map<String, String>>() {}
                    );
                    int size = scaleMap.keySet().size();
                    log.debug("Max rating from RatingScaleEntity: {}", size);
                    return size;
                } catch (Exception e) {
                    log.warn("Failed to parse rating scale definition", e);
                }
            }
        }
        
        // Fallback to form template's rating scale JSON
        if (formTemplate != null && formTemplate.getRatingScale() != null) {
            try {
                Map<String, String> scaleMap = objectMapper.readValue(
                    formTemplate.getRatingScale(), 
                    new TypeReference<Map<String, String>>() {}
                );
                int size = scaleMap.keySet().size();
                log.debug("Max rating from form template: {}", size);
                return size;
            } catch (Exception e) {
                log.warn("Failed to parse form template rating scale", e);
            }
        }
        
        log.debug("Using default max rating: 5.0");
        return 5.0; // Default fallback
    }

    /**
     * EXACT MATCH of evaluateFormula from Feedback360ResultService
     */
    private double evaluateFormulaExactMatch(FormulaConfigEntity formula, Map<String, Object> variables) {
        try {
            ExpressionBuilder builder = new ExpressionBuilder(formula.getFormula());
            for (String varName : variables.keySet()) {
                builder.variable(varName);
            }
            Expression exp = builder.build();
            for (Map.Entry<String, Object> entry : variables.entrySet()) {
                if (entry.getValue() instanceof Number) {
                    exp.setVariable(entry.getKey(), ((Number) entry.getValue()).doubleValue());
                }
            }
            return exp.evaluate();
        } catch (Exception e) {
            log.error("Failed to evaluate formula: {}", formula.getFormula(), e);
            throw new RuntimeException("Formula evaluation failed", e);
        }
    }
}