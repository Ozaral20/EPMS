

package com.spring.service;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.xhtmlrenderer.pdf.ITextRenderer;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring.dto.Feedback360ResultDTO;
import com.spring.dto.Feedback360ResultDetailDTO;
import com.spring.model.Feedback360CycleEntity;
import com.spring.model.Feedback360FormEntity;
import com.spring.model.Feedback360FormVersionEntity;
import com.spring.model.Feedback360ProviderEntity;
import com.spring.model.Feedback360ResponseEntity;
import com.spring.model.FormulaConfigEntity;
import com.spring.model.RatingScaleEntity;
import com.spring.model.ReportingLineEntity;
import com.spring.model.UserEntity;
import com.spring.repository.Feedback360CycleRepository;
import com.spring.repository.Feedback360FormVersionRepository;
import com.spring.repository.Feedback360ProviderRepository;
import com.spring.repository.Feedback360ResponseRepository;
import com.spring.repository.ReportingLineRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.objecthunter.exp4j.Expression;
import net.objecthunter.exp4j.ExpressionBuilder;

@Slf4j
@Service
@RequiredArgsConstructor
public class Feedback360ResultService {

    private final Feedback360ProviderRepository providerRepository;
    private final Feedback360CycleRepository cycleRepository;
    private final Feedback360ResponseRepository responseRepository;
    private final Feedback360FormVersionRepository formVersionRepository;
    private final UserRepository userRepository;
    private final ReportingLineRepository reportingLineRepository;
    private final AuditLogService auditLogService;
    private final RatingScaleService ratingScaleService;
    private final ObjectMapper objectMapper;

    //org
//    @Transactional(readOnly = true)
//    public Page<Feedback360ResultDTO> getResults(Pageable pageable, String search, Long cycleId, Long departmentId) {
//        log.info("=== GET RESULTS STARTED ===");
//        
//        UserEntity currentUser = getCurrentUser();
//        boolean isAdmin = checkIsAdmin(currentUser);
//        
//        // ✅ Permission checks
//        boolean canViewAll = isAdmin || hasPermission(currentUser, "360Feedback:VIEW_ALL_SUMMARY");
//        boolean canViewDepartment = hasPermission(currentUser, "360Feedback:VIEW_DEPARTMENT_SUMMARY");
//        boolean canViewTeam = hasPermission(currentUser, "360Feedback:VIEW_TEAM_SUMMARY");
//        
//        List<Feedback360ProviderEntity> allProviders = providerRepository.findAll();
//        List<Feedback360ProviderEntity> submittedProviders = allProviders.stream()
//            .filter(p -> "SUBMITTED".equals(p.getStatus()))
//            .collect(Collectors.toList());
//        
//        log.info("Total submitted providers: {}", submittedProviders.size());
//        
//        if (submittedProviders.isEmpty()) {
//            log.warn("No submitted providers found!");
//            return new PageImpl<>(new ArrayList<>(), pageable, 0);
//        }
//        
//        // ✅ PERMISSION-BASED FILTERING
//        if (!canViewAll) {
//            Set<Long> allowedRevieweeIds = new HashSet<>();
//            
//            // Always include self
//            allowedRevieweeIds.add(currentUser.getId());
//            
//            // ✅ Department level access
//            if (canViewDepartment && currentUser.getDepartment() != null) {
//                List<UserEntity> departmentMembers = userRepository
//                    .findByDepartmentIdAndIsActiveTrue(currentUser.getDepartment().getId());
//                allowedRevieweeIds.addAll(departmentMembers.stream()
//                    .map(UserEntity::getId)
//                    .collect(Collectors.toSet()));
//                log.info("User has DEPARTMENT permission - added {} department members", 
//                    departmentMembers.size());
//            }
//            
//            // ✅ Team level access (direct reports only)
//            if (canViewTeam) {
//                List<UserEntity> teamMembers = getDirectTeamMembers(currentUser.getId());
//                allowedRevieweeIds.addAll(teamMembers.stream()
//                    .map(UserEntity::getId)
//                    .collect(Collectors.toSet()));
//                log.info("User has TEAM permission - added {} team members", teamMembers.size());
//            }
//            
//            // Filter providers by allowed reviewee IDs
//            submittedProviders = submittedProviders.stream()
//                .filter(p -> allowedRevieweeIds.contains(p.getReviewee().getId()))
//                .collect(Collectors.toList());
//            
//            log.info("After permission filter: {} providers for user {}", 
//                submittedProviders.size(), currentUser.getStaffName());
//            
//            // ✅ Only show users who have active reporting line (team validation)
//            // This ensures department managers only see active department members
//            if (canViewDepartment && !canViewAll) {
//                submittedProviders = submittedProviders.stream()
//                    .filter(p -> {
//                        // For department view, check if employee is active in department
//                        return p.getReviewee().getIsActive() != null && p.getReviewee().getIsActive();
//                    })
//                    .collect(Collectors.toList());
//                log.info("After department active validation: {} providers", submittedProviders.size());
//            }
//        } else {
//            log.info("User '{}' has VIEW_ALL permission - showing ALL results", 
//                currentUser.getStaffName());
//        }
//        
//        // Cycle filter
//        if (cycleId != null) {
//            submittedProviders = submittedProviders.stream()
//                .filter(p -> p.getCycle().getId().equals(cycleId))
//                .collect(Collectors.toList());
//            log.info("After cycle filter: {}", submittedProviders.size());
//        }
//        
//        // Group by reviewee and cycle
//        Map<String, List<Feedback360ProviderEntity>> groupedByRevieweeAndCycle = new HashMap<>();
//        for (Feedback360ProviderEntity provider : submittedProviders) {
//            String key = provider.getReviewee().getId() + "_" + provider.getCycle().getId();
//            groupedByRevieweeAndCycle.computeIfAbsent(key, k -> new ArrayList<>()).add(provider);
//        }
//        
//        log.info("Grouped into {} reviewee-cycle combinations", groupedByRevieweeAndCycle.size());
//        
//        List<Feedback360ResultDTO> results = new ArrayList<>();
//        
//        for (Map.Entry<String, List<Feedback360ProviderEntity>> entry : groupedByRevieweeAndCycle.entrySet()) {
//            List<Feedback360ProviderEntity> providers = entry.getValue();
//            if (providers.isEmpty()) continue;
//            
//            Feedback360ProviderEntity firstProvider = providers.get(0);
//            UserEntity reviewee = firstProvider.getReviewee();
//            Feedback360CycleEntity cycle = firstProvider.getCycle();
//            Feedback360FormEntity formTemplate = cycle.getFormTemplate();
//            
//            // Department filter (if specified in request)
//            if (departmentId != null) {
//                if (reviewee.getDepartment() == null || !reviewee.getDepartment().getId().equals(departmentId)) {
//                    continue;
//                }
//            }
//            
//            // Search filter
//            if (search != null && !search.isEmpty()) {
//                String searchLower = search.toLowerCase();
//                boolean nameMatch = reviewee.getStaffName() != null && reviewee.getStaffName().toLowerCase().contains(searchLower);
//                boolean staffNoMatch = reviewee.getStaffNo() != null && reviewee.getStaffNo().toLowerCase().contains(searchLower);
//                if (!nameMatch && !staffNoMatch) continue;
//            }
//            
//            double totalScore = calculateTotalScore(providers, formTemplate);
//            String rating = ratingScaleService.getRatingByScore(totalScore);
//            String recommendation = ratingScaleService.getRecommendationByScore(totalScore);
//            
//            Long compositeId = cycle.getId() * 1000000 + reviewee.getId();
//            
//            Feedback360ResultDTO dto = Feedback360ResultDTO.builder()
//                .id(compositeId)
//                .employeeId(reviewee.getId())
//                .employeeName(reviewee.getStaffName())
//                .employeeStaffNo(reviewee.getStaffNo())
//                .employeeDepartment(reviewee.getDepartment() != null ? reviewee.getDepartment().getName() : null)
//                .employeePosition(reviewee.getPosition() != null ? reviewee.getPosition().getName() : null)
//                .cycleId(cycle.getId())
//                .cycleName(cycle.getName())
//                .cyclePeriod(cycle.getStartDate() + " to " + cycle.getEndDate())
//                .totalScore(totalScore)
//                .rating(rating)
//                .recommendation(recommendation)
//                .submittedAt(getLatestSubmissionDate(providers))
//                .providerCount(providers.size())
//                .submittedCount(providers.size())
//                .build();
//            
//            results.add(dto);
//            log.info("Added result: {} - {} - Score: {}", reviewee.getStaffName(), cycle.getName(), totalScore);
//        }
//        
//        // Sort by submitted date (newest first)
//        results.sort((a, b) -> {
//            if (a.getSubmittedAt() == null) return 1;
//            if (b.getSubmittedAt() == null) return -1;
//            return b.getSubmittedAt().compareTo(a.getSubmittedAt());
//        });
//        
//        int start = (int) pageable.getOffset();
//        int end = Math.min(start + pageable.getPageSize(), results.size());
//        List<Feedback360ResultDTO> pagedResults = start < results.size() ? 
//            results.subList(start, end) : new ArrayList<>();
//        
//        log.info("Final: {} total results, {} paged results", results.size(), pagedResults.size());
//        
//        return new PageImpl<>(pagedResults, pageable, results.size());
//    }
    
    @Transactional(readOnly = true)
    public Page<Feedback360ResultDTO> getResults(Pageable pageable, String search, Long cycleId, Long departmentId) {
        log.info("=== GET RESULTS STARTED ===");
        
        UserEntity currentUser = getCurrentUser();
        boolean isAdmin = checkIsAdmin(currentUser);
        
        // ✅ Permission checks
        boolean canViewAll = isAdmin || hasPermission(currentUser, "360Feedback:VIEW_ALL_SUMMARY");
        boolean canViewDepartment = hasPermission(currentUser, "360Feedback:VIEW_DEPARTMENT_SUMMARY");
        boolean canViewTeam = hasPermission(currentUser, "360Feedback:VIEW_TEAM_SUMMARY");
        
        List<Feedback360ProviderEntity> allProviders = providerRepository.findAll();
        List<Feedback360ProviderEntity> submittedProviders = allProviders.stream()
            .filter(p -> "SUBMITTED".equals(p.getStatus()))
            .collect(Collectors.toList());
        
        log.info("Total submitted providers: {}", submittedProviders.size());
        
        if (submittedProviders.isEmpty()) {
            log.warn("No submitted providers found!");
            return new PageImpl<>(new ArrayList<>(), pageable, 0);
        }
        
        // ✅ PERMISSION-BASED FILTERING
        if (!canViewAll) {
            Set<Long> allowedRevieweeIds = new HashSet<>();
            
            // Always include self
            allowedRevieweeIds.add(currentUser.getId());
            
            // ✅ Department level access
            if (canViewDepartment && currentUser.getDepartment() != null) {
                List<UserEntity> departmentMembers = userRepository
                    .findByDepartmentIdAndIsActiveTrue(currentUser.getDepartment().getId());
                allowedRevieweeIds.addAll(departmentMembers.stream()
                    .map(UserEntity::getId)
                    .collect(Collectors.toSet()));
                log.info("User has DEPARTMENT permission - added {} department members", 
                    departmentMembers.size());
            }
            
            // ✅ Team level access (direct reports only)
            if (canViewTeam) {
                List<UserEntity> teamMembers = getDirectTeamMembers(currentUser.getId());
                allowedRevieweeIds.addAll(teamMembers.stream()
                    .map(UserEntity::getId)
                    .collect(Collectors.toSet()));
                log.info("User has TEAM permission - added {} team members", teamMembers.size());
            }
            
            // Filter providers by allowed reviewee IDs
            submittedProviders = submittedProviders.stream()
                .filter(p -> allowedRevieweeIds.contains(p.getReviewee().getId()))
                .collect(Collectors.toList());
            
            log.info("After permission filter: {} providers for user {}", 
                submittedProviders.size(), currentUser.getStaffName());
            
            // ✅ Only show users who have active reporting line (team validation)
            if (canViewDepartment && !canViewAll) {
                submittedProviders = submittedProviders.stream()
                    .filter(p -> {
                        return p.getReviewee().getIsActive() != null && p.getReviewee().getIsActive();
                    })
                    .collect(Collectors.toList());
                log.info("After department active validation: {} providers", submittedProviders.size());
            }
        } else {
            log.info("User '{}' has VIEW_ALL permission - showing ALL results", 
                currentUser.getStaffName());
        }
        
        // Cycle filter
        if (cycleId != null) {
            submittedProviders = submittedProviders.stream()
                .filter(p -> p.getCycle().getId().equals(cycleId))
                .collect(Collectors.toList());
            log.info("After cycle filter: {}", submittedProviders.size());
        }
        
        // Group by reviewee and cycle
        Map<String, List<Feedback360ProviderEntity>> groupedByRevieweeAndCycle = new HashMap<>();
        for (Feedback360ProviderEntity provider : submittedProviders) {
            String key = provider.getReviewee().getId() + "_" + provider.getCycle().getId();
            groupedByRevieweeAndCycle.computeIfAbsent(key, k -> new ArrayList<>()).add(provider);
        }
        
        log.info("Grouped into {} reviewee-cycle combinations", groupedByRevieweeAndCycle.size());
        
        List<Feedback360ResultDTO> results = new ArrayList<>();
        
        for (Map.Entry<String, List<Feedback360ProviderEntity>> entry : groupedByRevieweeAndCycle.entrySet()) {
            List<Feedback360ProviderEntity> providers = entry.getValue();
            if (providers.isEmpty()) continue;
            
            Feedback360ProviderEntity firstProvider = providers.get(0);
            UserEntity reviewee = firstProvider.getReviewee();
            Feedback360CycleEntity cycle = firstProvider.getCycle();
            Feedback360FormEntity formTemplate = cycle.getFormTemplate();
            
            // Department filter (if specified in request)
            if (departmentId != null) {
                if (reviewee.getDepartment() == null || !reviewee.getDepartment().getId().equals(departmentId)) {
                    continue;
                }
            }
            
            // Search filter
            if (search != null && !search.isEmpty()) {
                String searchLower = search.toLowerCase();
                boolean nameMatch = reviewee.getStaffName() != null && reviewee.getStaffName().toLowerCase().contains(searchLower);
                boolean staffNoMatch = reviewee.getStaffNo() != null && reviewee.getStaffNo().toLowerCase().contains(searchLower);
                if (!nameMatch && !staffNoMatch) continue;
            }
            
            double totalScore = calculateTotalScore(providers, formTemplate);
            
            // ✅ FIXED: Get rating scale from the FORM VERSION, not from the form directly
            String rating = null;
            String recommendation = null;
            
            if (formTemplate != null) {
                // Get the current version to access rating scale
                Feedback360FormVersionEntity currentVersion = formVersionRepository
                    .findByFormIdAndVersion(formTemplate.getId(), formTemplate.getVersion())
                    .orElse(null);
                
                if (currentVersion != null) {
                    // Use the rating scale entity from the version
                    RatingScaleEntity ratingScaleUsed = currentVersion.getRatingScaleEntity();
                    if (ratingScaleUsed != null) {
                        rating = getRatingFromScale(totalScore, ratingScaleUsed);
                        recommendation = getRecommendationFromScale(totalScore, ratingScaleUsed);
                        log.info("Using rating scale from version: {}", ratingScaleUsed.getName());
                    } else if (currentVersion.getRatingScale() != null) {
                        // Fallback to inline rating scale JSON
                        try {
                            Map<String, Object> scaleDefinition = objectMapper.readValue(
                                currentVersion.getRatingScale(), 
                                new TypeReference<Map<String, Object>>() {}
                            );
                            rating = getRatingFromScaleDefinition(totalScore, scaleDefinition);
                            recommendation = getRecommendationFromScaleDefinition(totalScore, scaleDefinition);
                            log.info("Using inline rating scale from version");
                        } catch (Exception e) {
                            log.warn("Failed to parse inline rating scale", e);
                            rating = "Not Rated";
                            recommendation = "No Recommendation";
                        }
                    } else {
                        rating = "Not Rated";
                        recommendation = "No Recommendation";
                    }
                } else {
                    // No version found - use default
                    rating = "Not Rated";
                    recommendation = "No Recommendation";
                }
            } else {
                rating = "Not Rated";
                recommendation = "No Recommendation";
            }
            
            Long compositeId = cycle.getId() * 1000000 + reviewee.getId();
            
            Feedback360ResultDTO dto = Feedback360ResultDTO.builder()
                .id(compositeId)
                .employeeId(reviewee.getId())
                .employeeName(reviewee.getStaffName())
                .employeeStaffNo(reviewee.getStaffNo())
                .employeeDepartment(reviewee.getDepartment() != null ? reviewee.getDepartment().getName() : null)
                .employeePosition(reviewee.getPosition() != null ? reviewee.getPosition().getName() : null)
                .cycleId(cycle.getId())
                .cycleName(cycle.getName())
                .cyclePeriod(cycle.getStartDate() + " to " + cycle.getEndDate())
                .totalScore(totalScore)
                .rating(rating)
                .recommendation(recommendation)
                .submittedAt(getLatestSubmissionDate(providers))
                .providerCount(providers.size())
                .submittedCount(providers.size())
                .build();
            
            results.add(dto);
            log.info("Added result: {} - {} - Score: {}, Rating: {}", 
                reviewee.getStaffName(), cycle.getName(), totalScore, rating);
        }
        
        // Sort by submitted date (newest first)
        results.sort((a, b) -> {
            if (a.getSubmittedAt() == null) return 1;
            if (b.getSubmittedAt() == null) return -1;
            return b.getSubmittedAt().compareTo(a.getSubmittedAt());
        });
        
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), results.size());
        List<Feedback360ResultDTO> pagedResults = start < results.size() ? 
            results.subList(start, end) : new ArrayList<>();
        
        log.info("Final: {} total results, {} paged results", results.size(), pagedResults.size());
        
        return new PageImpl<>(pagedResults, pageable, results.size());
    }

 // Helper method to get direct team members (primary reporting line only)
    private List<UserEntity> getDirectTeamMembers(Long managerId) {
        List<ReportingLineEntity> subordinates = reportingLineRepository
            .findPrimarySubordinatesByManagerId(managerId);
        return subordinates.stream()
            .map(ReportingLineEntity::getSubordinate)
            .collect(Collectors.toList());
    }
    
 // Replace the hasPermission method with this:
    private boolean hasPermission(UserEntity user, String permission) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals(permission));
    }
    public Page<Feedback360ResultDTO> getResults(Pageable pageable, String search, Long cycleId, Long departmentId, String scope) {
        if ("OWN".equalsIgnoreCase(scope)) {
            return getMyResultsWithPagination(pageable, search);
        } else if ("TEAM".equalsIgnoreCase(scope)) {
            return getTeamResults(pageable, search, cycleId);
        } else {
            return getResults(pageable, search, cycleId, departmentId);
        }
    }

    private List<Feedback360ResultDetailDTO.Comment> extractAllComments(
            List<Feedback360ProviderEntity> providers, Feedback360FormEntity formTemplate, FormulaConfigEntity formulaUsed) {
        
        List<Feedback360ResultDetailDTO.Comment> allComments = new ArrayList<>();
        List<String> criteriaList = parseCriteriaList(formTemplate);
        
        log.info("=== EXTRACT ALL COMMENTS ===");
        log.info("criteriaList: {}", criteriaList);
        
        for (Feedback360ProviderEntity provider : providers) {
            if (!"SUBMITTED".equals(provider.getStatus())) {
                continue;
            }
            
            UserEntity providerUser = provider.getProvider();
            
            Optional<Feedback360ResponseEntity> responseOpt = responseRepository
                .findByProviderRecordId(provider.getId());
            
            if (responseOpt.isPresent()) {
                Feedback360ResponseEntity response = responseOpt.get();
                
                Map<String, Object> ratingsMap = new HashMap<>();
                String ratingsJson = response.getRatings();
                if (ratingsJson != null && !ratingsJson.trim().isEmpty()) {
                    try {
                        ratingsMap = objectMapper.readValue(ratingsJson, new TypeReference<Map<String, Object>>() {});
                    } catch (Exception e) {
                        log.error("Failed to parse ratings for provider {}", provider.getId(), e);
                    }
                }
                
                Map<String, String> commentMap = new HashMap<>();
                String commentsJson = response.getComments();
                if (commentsJson != null && !commentsJson.trim().isEmpty() && !commentsJson.equals("{}")) {
                    try {
                        commentMap = objectMapper.readValue(commentsJson, new TypeReference<Map<String, String>>() {});
                    } catch (Exception e) {
                        log.error("Failed to parse comments for provider {}", provider.getId(), e);
                    }
                }
                
                // ✅ Calculate provider score once
                Double providerScore = null;
                if (formulaUsed != null) {
                    providerScore = calculateProviderScore(provider, formulaUsed);
                    log.info("Provider score for {}: {}%", provider.getProviderRole(), providerScore);
                }
                
                for (int i = 0; i < criteriaList.size(); i++) {
                    String indexKey = String.valueOf(i);
                    String criteriaName = criteriaList.get(i);
                    
                    Object ratingObj = ratingsMap.get(indexKey);
                    Double rating = null;
                    if (ratingObj instanceof Number) {
                        rating = ((Number) ratingObj).doubleValue();
                    }
                    
                    String commentText = commentMap.get(indexKey);
                    
                    if (rating == null && (commentText == null || commentText.trim().isEmpty())) {
                        continue;
                    }
                    
                    Feedback360ResultDetailDTO.Comment comment = 
                        Feedback360ResultDetailDTO.Comment.builder()
                            .role(provider.getProviderRole())
                            .comment(commentText != null ? commentText.trim() : "")
                            .criteriaName(criteriaName)
                            .commentType("CRITERIA")
                            .isAnonymous(provider.getIsAnonymous() != null ? provider.getIsAnonymous() : true)
                            .rating(rating)
                            .build();
                    
                    // ✅ Set provider score on ALL criteria comments (not just first)
                    if (providerScore != null) {
                        comment.setProviderScore(providerScore);
                    }
                    
                    if (providerUser != null) {
                        comment.setProviderName(providerUser.getStaffName());
                        comment.setProviderStaffNo(providerUser.getStaffNo());
                        comment.setProviderPosition(providerUser.getPosition() != null ? 
                            providerUser.getPosition().getName() : null);
                        comment.setProviderDepartment(providerUser.getDepartment() != null ? 
                            providerUser.getDepartment().getName() : null);
                    }
                    
                    allComments.add(comment);
                }
                
                String additionalCommentsText = response.getAdditionalComments();
                if (additionalCommentsText != null && !additionalCommentsText.trim().isEmpty()) {
                    Feedback360ResultDetailDTO.Comment comment = 
                        Feedback360ResultDetailDTO.Comment.builder()
                            .role(provider.getProviderRole())
                            .comment(additionalCommentsText.trim())
                            .commentType("ADDITIONAL")
                            .isAnonymous(provider.getIsAnonymous() != null ? provider.getIsAnonymous() : true)
                            .build();
                    
                    // ✅ Also set provider score on additional comments
                    if (providerScore != null) {
                        comment.setProviderScore(providerScore);
                    }
                    
                    if (providerUser != null) {
                        comment.setProviderName(providerUser.getStaffName());
                        comment.setProviderStaffNo(providerUser.getStaffNo());
                        comment.setProviderPosition(providerUser.getPosition() != null ? 
                            providerUser.getPosition().getName() : null);
                        comment.setProviderDepartment(providerUser.getDepartment() != null ? 
                            providerUser.getDepartment().getName() : null);
                    }
                    
                    allComments.add(comment);
                }
            }
        }
        
        log.info("Total comments extracted: {} (CRITERIA: {}, ADDITIONAL: {})", 
            allComments.size(),
            allComments.stream().filter(c -> "CRITERIA".equals(c.getCommentType())).count(),
            allComments.stream().filter(c -> "ADDITIONAL".equals(c.getCommentType())).count());
        
        return allComments;
    }
    
    private List<Feedback360ResultDetailDTO.CriteriaScore> calculateCriteriaScores(
            List<Feedback360ProviderEntity> providers, Feedback360FormEntity formTemplate) {
        
        List<Feedback360ProviderEntity> submittedProviders = providers.stream()
            .filter(p -> "SUBMITTED".equals(p.getStatus()))
            .collect(Collectors.toList());
        
        if (submittedProviders.isEmpty()) return new ArrayList<>();
        
        List<String> criteriaList = parseCriteriaList(formTemplate);
        if (criteriaList.isEmpty()) {
            log.warn("No criteria found in form template");
            return new ArrayList<>();
        }
        
        List<Feedback360ResultDetailDTO.CriteriaScore> criteriaScores = new ArrayList<>();
        
        for (int criteriaIndex = 0; criteriaIndex < criteriaList.size(); criteriaIndex++) {
            String criteriaName = criteriaList.get(criteriaIndex);
            String indexKey = String.valueOf(criteriaIndex);
            
            List<Double> allRatings = new ArrayList<>();
            List<Double> managerRatings = new ArrayList<>();
            List<Double> peerRatings = new ArrayList<>();
            List<Double> subordinateRatings = new ArrayList<>();
            List<Double> selfRatings = new ArrayList<>();
            
            for (Feedback360ProviderEntity provider : submittedProviders) {
                Optional<Feedback360ResponseEntity> responseOpt = responseRepository
                    .findByProviderRecordId(provider.getId());
                
                if (responseOpt.isPresent()) {
                    String ratingsJson = responseOpt.get().getRatings();
                    if (ratingsJson != null && !ratingsJson.trim().isEmpty()) {
                        try {
                            Map<String, Object> ratingsMap = objectMapper.readValue(ratingsJson, new TypeReference<Map<String, Object>>() {});
                            Object ratingObj = ratingsMap.get(indexKey);
                            if (ratingObj instanceof Number) {
                                double rating = ((Number) ratingObj).doubleValue();
                                if (rating > 0) {
                                    allRatings.add(rating);
                                    String role = provider.getProviderRole();
                                    if (role != null) {
                                        switch (role.toUpperCase().trim()) {
                                            case "MANAGER": managerRatings.add(rating); break;
                                            case "PEER": peerRatings.add(rating); break;
                                            case "SUBORDINATE": subordinateRatings.add(rating); break;
                                            case "SELF": selfRatings.add(rating); break;
                                        }
                                    }
                                }
                            }
                        } catch (Exception e) {
                            log.error("Failed to parse ratings for provider {}", provider.getId(), e);
                        }
                    }
                }
            }
            
            Double avgAll = allRatings.isEmpty() ? 0.0 : allRatings.stream().mapToDouble(d -> d).average().orElse(0.0);
            
            Feedback360ResultDetailDTO.CriteriaScore score = Feedback360ResultDetailDTO.CriteriaScore.builder()
                .criteria(criteriaName)
                .averageRating(avgAll)
                .managerRating(managerRatings.isEmpty() ? null : managerRatings.stream().mapToDouble(d -> d).average().orElse(0.0))
                .peerRating(peerRatings.isEmpty() ? null : peerRatings.stream().mapToDouble(d -> d).average().orElse(0.0))
                .subordinateRating(subordinateRatings.isEmpty() ? null : subordinateRatings.stream().mapToDouble(d -> d).average().orElse(0.0))
                .selfRating(selfRatings.isEmpty() ? null : selfRatings.stream().mapToDouble(d -> d).average().orElse(0.0))
                .build();
            
            criteriaScores.add(score);
        }
        
        return criteriaScores;
    }
  
//    @Transactional(readOnly = true)
//    public Feedback360ResultDetailDTO getResultDetail(Long resultId) {
//        try {
//            Long cycleId = resultId / 1000000;
//            Long employeeId = resultId % 1000000;
//            
//            log.info("Getting detail for cycleId: {}, employeeId: {}", cycleId, employeeId);
//            
//            UserEntity reviewee = userRepository.findById(employeeId)
//                .orElseThrow(() -> new RuntimeException("Employee not found: " + employeeId));
//            Feedback360CycleEntity cycle = cycleRepository.findById(cycleId)
//                .orElseThrow(() -> new RuntimeException("Cycle not found: " + cycleId));
//            
//            Feedback360FormEntity formTemplate = cycle.getFormTemplate();
//            log.info("Form template: {}", formTemplate != null ? formTemplate.getName() : "NULL");
//            
//            Feedback360FormVersionEntity currentVersion = null;
//            FormulaConfigEntity formulaUsed = null;
//            RatingScaleEntity ratingScaleUsed = null;
//            
//            if (formTemplate != null) {
//                currentVersion = formVersionRepository
//                    .findByFormIdAndVersion(formTemplate.getId(), formTemplate.getVersion())
//                    .orElse(null);
//                
//                log.info("Current version found: {}", currentVersion != null ? currentVersion.getVersion() : "NULL");
//                
//                if (currentVersion != null) {
//                    formulaUsed = currentVersion.getFormula();
//                    ratingScaleUsed = currentVersion.getRatingScaleEntity();
//                    log.info("Formula: {}, RatingScale: {}", 
//                        formulaUsed != null ? formulaUsed.getName() : "NULL",
//                        ratingScaleUsed != null ? ratingScaleUsed.getName() : "NULL");
//                }
//            }
//            
//            List<Feedback360ProviderEntity> providers = providerRepository
//                .findByRevieweeIdAndCycleIdWithProvider(employeeId, cycleId);
//            
//            log.info("Found {} providers", providers.size());
//            
//            if (providers.isEmpty()) {
//                throw new RuntimeException("No feedback found for employee: " + employeeId + " in cycle: " + cycleId);
//            }
//            
//            List<Feedback360ProviderEntity> submittedProviders = providers.stream()
//                .filter(p -> "SUBMITTED".equals(p.getStatus()))
//                .collect(Collectors.toList());
//            
//            log.info("Found {} submitted providers", submittedProviders.size());
//            
//            if (submittedProviders.isEmpty()) {
//                throw new RuntimeException("No submitted feedback found");
//            }
//            
//            double totalScore;
//            if (formulaUsed != null) {
//                totalScore = calculateTotalScoreWithFormula(submittedProviders, formulaUsed);
//            } else {
//                totalScore = calculateTotalScore(submittedProviders, formTemplate);
//            }
//            
//            log.info("Total score calculated: {}", totalScore);
//            
//            String rating = ratingScaleService.getRatingByScore(totalScore);
//            String recommendation = ratingScaleService.getRecommendationByScore(totalScore);
//            
//            Map<String, Object> providerBreakdown = getProviderBreakdown(providers);
//            
//            List<Feedback360ResultDetailDTO.CriteriaScore> criteriaScores = calculateCriteriaScores(submittedProviders, formTemplate);
//            List<Feedback360ResultDetailDTO.Comment> comments = extractAllComments(submittedProviders, formTemplate, formulaUsed);
//            
//            log.info("Criteria scores: {}, Comments: {}", criteriaScores.size(), comments.size());
//            
//            // ✅ FIXED: Use version's rating_scale (simple 1-5) instead of ratingScaleUsed's scaleDefinition (ranges)
//            String ratingScaleDefinition = null;
//            if (currentVersion != null && currentVersion.getRatingScale() != null) {
//                ratingScaleDefinition = currentVersion.getRatingScale();
//                log.info("Using rating scale from version record");
//            } else if (formTemplate != null && formTemplate.getRatingScale() != null) {
//                ratingScaleDefinition = formTemplate.getRatingScale();
//                log.info("Fallback: Using rating scale from form template");
//            } else {
//                log.warn("No rating scale definition available!");
//                ratingScaleDefinition = "{}";
//            }
//            
//            Map<Long, Double> providerScores = new HashMap<>();
//            for (Feedback360ProviderEntity provider : submittedProviders) {
//                double score = calculateProviderScore(provider, formulaUsed);
//                providerScores.put(provider.getId(), score);
//            }
//            
//            String formulaName = null, formulaExpression = null, formulaDescription = null;
//            Integer formulaMaxRating = null, formulaMinScore = null, formulaMaxScore = null;
//            Integer formulaClampMin = null, formulaClampMax = null, formulaDecimalPlaces = null;
//            
//            if (formulaUsed != null) {
//                formulaName = formulaUsed.getName();
//                formulaExpression = formulaUsed.getFormula();
//                formulaDescription = formulaUsed.getDescription();
//                formulaMaxRating = formulaUsed.getMaxRating();
//                formulaMinScore = formulaUsed.getMinScore();
//                formulaMaxScore = formulaUsed.getMaxScore();
//                formulaClampMin = formulaUsed.getClampMin();
//                formulaClampMax = formulaUsed.getClampMax();
//                formulaDecimalPlaces = formulaUsed.getDecimalPlaces();
//            }
//        
//            Feedback360ResultDetailDTO result = Feedback360ResultDetailDTO.builder()
//                .id(resultId)
//                .employeeId(reviewee.getId())
//                .employeeName(reviewee.getStaffName())
//                .employeeStaffNo(reviewee.getStaffNo())
//                .employeeDepartment(reviewee.getDepartment() != null ? reviewee.getDepartment().getName() : null)
//                .employeePosition(reviewee.getPosition() != null ? reviewee.getPosition().getName() : null)
//                .cycleId(cycle.getId())
//                .cycleName(cycle.getName())
//                .cyclePeriod(cycle.getStartDate() + " to " + cycle.getEndDate())
//                .totalScore(totalScore)
//                .rating(rating)
//                .recommendation(recommendation)
//                .submittedAt(getLatestSubmissionDate(providers))
//                .providerBreakdown(providerBreakdown)
//                .providerScores(providerScores)
//                .criteriaScores(criteriaScores)
//                .comments(comments)
//                .formTemplateId(formTemplate != null ? formTemplate.getId() : null)
//                .formTemplateName(formTemplate != null ? formTemplate.getName() : null)
//                .formVersion(formTemplate != null ? formTemplate.getVersion() : null)
//                .ratingScaleDefinition(ratingScaleDefinition)
//                .ratingScaleId(ratingScaleUsed != null ? ratingScaleUsed.getId() : null)
//                .ratingScaleName(ratingScaleUsed != null ? ratingScaleUsed.getName() : null)
//                .formulaId(formulaUsed != null ? formulaUsed.getId() : null)
//                .formulaName(formulaName)
//                .formulaExpression(formulaExpression)
//                .formulaDescription(formulaDescription)
//                .maxRating(formulaMaxRating)
//                .minScore(formulaMinScore)
//                .maxScore(formulaMaxScore)
//                .clampMin(formulaClampMin)
//                .clampMax(formulaClampMax)
//                .decimalPlaces(formulaDecimalPlaces)
//                .build();
//            
//            log.info("✅ Result detail built successfully for: {}", reviewee.getStaffName());
//            return result;
//            
//        } catch (Exception e) {
//            log.error("❌ Error getting result detail for resultId: {}", resultId, e);
//            throw new RuntimeException("Failed to get result detail: " + e.getMessage(), e);
//        }
//    }
    @Transactional(readOnly = true)
    public Feedback360ResultDetailDTO getResultDetail(Long resultId) {
        try {
            Long cycleId = resultId / 1000000;
            Long employeeId = resultId % 1000000;
            
            log.info("Getting detail for cycleId: {}, employeeId: {}", cycleId, employeeId);
            
            UserEntity reviewee = userRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found: " + employeeId));
            Feedback360CycleEntity cycle = cycleRepository.findById(cycleId)
                .orElseThrow(() -> new RuntimeException("Cycle not found: " + cycleId));
            
            Feedback360FormEntity formTemplate = cycle.getFormTemplate();
            log.info("Form template: {}", formTemplate != null ? formTemplate.getName() : "NULL");
            
            Feedback360FormVersionEntity currentVersion = null;
            FormulaConfigEntity formulaUsed = null;
            RatingScaleEntity ratingScaleUsed = null;
            
            if (formTemplate != null) {
                currentVersion = formVersionRepository
                    .findByFormIdAndVersion(formTemplate.getId(), formTemplate.getVersion())
                    .orElse(null);
                
                log.info("Current version found: {}", currentVersion != null ? currentVersion.getVersion() : "NULL");
                
                if (currentVersion != null) {
                    formulaUsed = currentVersion.getFormula();
                    ratingScaleUsed = currentVersion.getRatingScaleEntity();
                    log.info("Formula: {}, RatingScale: {}", 
                        formulaUsed != null ? formulaUsed.getName() : "NULL",
                        ratingScaleUsed != null ? ratingScaleUsed.getName() : "NULL");
                }
            }
            
            List<Feedback360ProviderEntity> providers = providerRepository
                .findByRevieweeIdAndCycleIdWithProvider(employeeId, cycleId);
            
            log.info("Found {} providers", providers.size());
            
            if (providers.isEmpty()) {
                throw new RuntimeException("No feedback found for employee: " + employeeId + " in cycle: " + cycleId);
            }
            
            List<Feedback360ProviderEntity> submittedProviders = providers.stream()
                .filter(p -> "SUBMITTED".equals(p.getStatus()))
                .collect(Collectors.toList());
            
            log.info("Found {} submitted providers", submittedProviders.size());
            
            if (submittedProviders.isEmpty()) {
                throw new RuntimeException("No submitted feedback found");
            }
            
            double totalScore;
            if (formulaUsed != null) {
                totalScore = calculateTotalScoreWithFormula(submittedProviders, formulaUsed);
            } else {
                totalScore = calculateTotalScore(submittedProviders, formTemplate);
            }
            
            log.info("Total score calculated: {}", totalScore);
            
            // ✅ FIXED: Get rating and recommendation from the form's rating scale, not default
            String rating = null;
            String recommendation = null;
            
            if (ratingScaleUsed != null) {
                // Use the rating scale from the form version
                rating = getRatingFromScale(totalScore, ratingScaleUsed);
                recommendation = getRecommendationFromScale(totalScore, ratingScaleUsed);
                log.info("Using rating scale '{}' - Rating: {}, Recommendation: {}", 
                    ratingScaleUsed.getName(), rating, recommendation);
            } else if (currentVersion != null && currentVersion.getRatingScale() != null) {
                // Fallback: Use inline rating scale definition from version
                try {
                    Map<String, Object> ratingScaleDef = objectMapper.readValue(
                        currentVersion.getRatingScale(), 
                        new TypeReference<Map<String, Object>>() {}
                    );
                    rating = getRatingFromScaleDefinition(totalScore, ratingScaleDef);
                    recommendation = getRecommendationFromScaleDefinition(totalScore, ratingScaleDef);
                    log.info("Using inline rating scale from version - Rating: {}, Recommendation: {}", rating, recommendation);
                } catch (Exception e) {
                    log.warn("Failed to parse inline rating scale: {}", e.getMessage());
                    rating = "Not Rated";
                    recommendation = "No Recommendation";
                }
            } else {
                log.warn("No rating scale found for this form");
                rating = "Not Rated";
                recommendation = "No Recommendation";
            }
            
            Map<String, Object> providerBreakdown = getProviderBreakdown(providers);
            
            List<Feedback360ResultDetailDTO.CriteriaScore> criteriaScores = calculateCriteriaScores(submittedProviders, formTemplate);
            List<Feedback360ResultDetailDTO.Comment> comments = extractAllComments(submittedProviders, formTemplate, formulaUsed);
            
            log.info("Criteria scores: {}, Comments: {}", criteriaScores.size(), comments.size());
            
            // ✅ FIXED: Use version's rating_scale (simple 1-5) instead of ratingScaleUsed's scaleDefinition (ranges)
            String ratingScaleDefinition = null;
            if (currentVersion != null && currentVersion.getRatingScale() != null) {
                ratingScaleDefinition = currentVersion.getRatingScale();
                log.info("Using rating scale from version record");
            } else if (formTemplate != null && formTemplate.getRatingScale() != null) {
                ratingScaleDefinition = formTemplate.getRatingScale();
                log.info("Fallback: Using rating scale from form template");
            } else {
                log.warn("No rating scale definition available!");
                ratingScaleDefinition = "{}";
            }
            
            Map<Long, Double> providerScores = new HashMap<>();
            for (Feedback360ProviderEntity provider : submittedProviders) {
                double score = calculateProviderScore(provider, formulaUsed);
                providerScores.put(provider.getId(), score);
            }
            
            String formulaName = null, formulaExpression = null, formulaDescription = null;
            Integer formulaMaxRating = null, formulaMinScore = null, formulaMaxScore = null;
            Integer formulaClampMin = null, formulaClampMax = null, formulaDecimalPlaces = null;
            
            if (formulaUsed != null) {
                formulaName = formulaUsed.getName();
                formulaExpression = formulaUsed.getFormula();
                formulaDescription = formulaUsed.getDescription();
                formulaMaxRating = formulaUsed.getMaxRating();
                formulaMinScore = formulaUsed.getMinScore();
                formulaMaxScore = formulaUsed.getMaxScore();
                formulaClampMin = formulaUsed.getClampMin();
                formulaClampMax = formulaUsed.getClampMax();
                formulaDecimalPlaces = formulaUsed.getDecimalPlaces();
            }
        
            Feedback360ResultDetailDTO result = Feedback360ResultDetailDTO.builder()
                .id(resultId)
                .employeeId(reviewee.getId())
                .employeeName(reviewee.getStaffName())
                .employeeStaffNo(reviewee.getStaffNo())
                .employeeDepartment(reviewee.getDepartment() != null ? reviewee.getDepartment().getName() : null)
                .employeePosition(reviewee.getPosition() != null ? reviewee.getPosition().getName() : null)
                .cycleId(cycle.getId())
                .cycleName(cycle.getName())
                .cyclePeriod(cycle.getStartDate() + " to " + cycle.getEndDate())
                .totalScore(totalScore)
                .rating(rating)
                .recommendation(recommendation)
                .submittedAt(getLatestSubmissionDate(providers))
                .providerBreakdown(providerBreakdown)
                .providerScores(providerScores)
                .criteriaScores(criteriaScores)
                .comments(comments)
                .formTemplateId(formTemplate != null ? formTemplate.getId() : null)
                .formTemplateName(formTemplate != null ? formTemplate.getName() : null)
                .formVersion(formTemplate != null ? formTemplate.getVersion() : null)
                .ratingScaleDefinition(ratingScaleDefinition)
                .ratingScaleId(ratingScaleUsed != null ? ratingScaleUsed.getId() : null)
                .ratingScaleName(ratingScaleUsed != null ? ratingScaleUsed.getName() : null)
                .formulaId(formulaUsed != null ? formulaUsed.getId() : null)
                .formulaName(formulaName)
                .formulaExpression(formulaExpression)
                .formulaDescription(formulaDescription)
                .maxRating(formulaMaxRating)
                .minScore(formulaMinScore)
                .maxScore(formulaMaxScore)
                .clampMin(formulaClampMin)
                .clampMax(formulaClampMax)
                .decimalPlaces(formulaDecimalPlaces)
                .build();
            
            log.info("✅ Result detail built successfully for: {}", reviewee.getStaffName());
            return result;
            
        } catch (Exception e) {
            log.error("❌ Error getting result detail for resultId: {}", resultId, e);
            throw new RuntimeException("Failed to get result detail: " + e.getMessage(), e);
        }
    }

    /**
     * Get rating label from RatingScaleEntity
     */
    private String getRatingFromScale(double score, RatingScaleEntity ratingScale) {
        try {
            Map<String, Object> scaleDefinition = objectMapper.readValue(
                ratingScale.getScaleDefinition(), 
                new TypeReference<Map<String, Object>>() {}
            );
            return getRatingFromScaleDefinition(score, scaleDefinition);
        } catch (Exception e) {
            log.error("Failed to parse rating scale definition for scale: {}", ratingScale.getName(), e);
            return "Not Rated";
        }
    }

    /**
     * Get recommendation from RatingScaleEntity (for FINAL_REPORT type)
     */
    private String getRecommendationFromScale(double score, RatingScaleEntity ratingScale) {
        try {
            Map<String, Object> scaleDefinition = objectMapper.readValue(
                ratingScale.getScaleDefinition(), 
                new TypeReference<Map<String, Object>>() {}
            );
            return getRecommendationFromScaleDefinition(score, scaleDefinition);
        } catch (Exception e) {
            log.error("Failed to parse rating scale definition for scale: {}", ratingScale.getName(), e);
            return "No Recommendation";
        }
    }

    /**
     * Get rating label from scale definition map
     */
    private String getRatingFromScaleDefinition(double score, Map<String, Object> scaleDefinition) {
        Object ranges = scaleDefinition.get("ranges");
        if (ranges instanceof List) {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> rangeList = (List<Map<String, Object>>) ranges;
            for (Map<String, Object> range : rangeList) {
                double min = ((Number) range.get("min")).doubleValue();
                double max = ((Number) range.get("max")).doubleValue();
                if (score >= min && score <= max) {
                    return (String) range.get("label");
                }
            }
        }
        return "Not Rated";
    }

    /**
     * Get recommendation from scale definition map (for FINAL_REPORT type)
     */
    private String getRecommendationFromScaleDefinition(double score, Map<String, Object> scaleDefinition) {
        Object ranges = scaleDefinition.get("ranges");
        if (ranges instanceof List) {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> rangeList = (List<Map<String, Object>>) ranges;
            for (Map<String, Object> range : rangeList) {
                double min = ((Number) range.get("min")).doubleValue();
                double max = ((Number) range.get("max")).doubleValue();
                if (score >= min && score <= max) {
                    // For FINAL_REPORT, return the promotion/recommendation
                    Object promotion = range.get("promotion");
                    if (promotion != null) {
                        return promotion.toString();
                    }
                    // Fallback to label
                    return (String) range.get("label");
                }
            }
        }
        return "No Recommendation";
    }

//    private double calculateTotalScoreWithFormula(List<Feedback360ProviderEntity> providers, FormulaConfigEntity formula) {
//        List<Feedback360ProviderEntity> submittedProviders = providers.stream()
//            .filter(p -> "SUBMITTED".equals(p.getStatus()))
//            .collect(Collectors.toList());
//        
//        if (submittedProviders.isEmpty()) return 0;
//        
//        double totalPoints = 0;
//        int totalQuestions = 0;
//        int providerCount = 0;
//        
//        for (Feedback360ProviderEntity provider : submittedProviders) {
//            Optional<Feedback360ResponseEntity> responseOpt = responseRepository.findByProviderRecordId(provider.getId());
//            if (responseOpt.isPresent()) {
//                String ratingsJson = responseOpt.get().getRatings();
//                if (ratingsJson != null && !ratingsJson.isEmpty()) {
//                    try {
//                        Map<String, Object> ratings = objectMapper.readValue(ratingsJson, new TypeReference<Map<String, Object>>() {});
//                        double sum = 0;
//                        int count = 0;
//                        for (Object value : ratings.values()) {
//                            if (value instanceof Number) {
//                                double v = ((Number) value).doubleValue();
//                                if (v > 0) { sum += v; count++; }
//                            }
//                        }
//                        if (count > 0) { totalPoints += sum; totalQuestions += count; providerCount++; }
//                    } catch (Exception e) {
//                        log.error("Failed to parse ratings for provider {}", provider.getId(), e);
//                    }
//                }
//            }
//        }
//        
//        if (totalQuestions == 0 || providerCount == 0) return 0;
//        
//        Map<String, Object> variables = new HashMap<>();
//        variables.put("totalPoints", totalPoints);
//        variables.put("totalQuestions", (double) totalQuestions);
//        variables.put("maxRating", formula.getMaxRating() != null ? formula.getMaxRating().doubleValue() : 5.0);
//        variables.put("providerCount", (double) providerCount);
//        
//        try {
//            double score = evaluateFormula(formula, variables);
//            if (formula.getClampMin() != null && score < formula.getClampMin()) score = formula.getClampMin();
//            if (formula.getClampMax() != null && score > formula.getClampMax()) score = formula.getClampMax();
//            if (formula.getDecimalPlaces() != null) {
//                double multiplier = Math.pow(10, formula.getDecimalPlaces());
//                score = Math.round(score * multiplier) / multiplier;
//            }
//            return Math.min(score, 100.0);
//        } catch (Exception e) {
//            log.error("Formula evaluation failed", e);
//            double maxRating = formula.getMaxRating() != null ? formula.getMaxRating() : 5.0;
//            double avgRating = totalPoints / totalQuestions;
//            return Math.min((avgRating / maxRating) * 100, 100.0);
//        }
//    }

    private double evaluateFormula(FormulaConfigEntity formula, Map<String, Object> variables) {
        try {
            ExpressionBuilder builder = new ExpressionBuilder(formula.getFormula());
            for (String varName : variables.keySet()) builder.variable(varName);
            Expression exp = builder.build();
            for (Map.Entry<String, Object> entry : variables.entrySet()) {
                if (entry.getValue() instanceof Number) exp.setVariable(entry.getKey(), ((Number) entry.getValue()).doubleValue());
            }
            return exp.evaluate();
        } catch (Exception e) {
            log.error("Failed to evaluate formula: {}", formula.getFormula(), e);
            throw new RuntimeException("Formula evaluation failed", e);
        }
    }
    
//    private double calculateProviderScore(Feedback360ProviderEntity provider, FormulaConfigEntity formula) {
//        Optional<Feedback360ResponseEntity> responseOpt = responseRepository.findByProviderRecordId(provider.getId());
//        if (responseOpt.isEmpty() || formula == null) return 0;
//        
//        String ratingsJson = responseOpt.get().getRatings();
//        if (ratingsJson == null || ratingsJson.trim().isEmpty()) return 0;
//        
//        try {
//            Map<String, Object> ratings = objectMapper.readValue(ratingsJson, new TypeReference<Map<String, Object>>() {});
//            double sum = 0;
//            int count = 0;
//            for (Object value : ratings.values()) {
//                if (value instanceof Number) { double v = ((Number) value).doubleValue(); if (v > 0) { sum += v; count++; } }
//            }
//            
//            if (count == 0) return 0;
//            
//            Map<String, Object> variables = new HashMap<>();
//            variables.put("totalPoints", sum);
//            variables.put("totalQuestions", (double) count);
//            variables.put("maxRating", formula.getMaxRating() != null ? formula.getMaxRating().doubleValue() : 5.0);
//            variables.put("providerCount", 1.0);
//            
//            double score = evaluateFormula(formula, variables);
//            if (formula.getClampMin() != null && score < formula.getClampMin()) score = formula.getClampMin();
//            if (formula.getClampMax() != null && score > formula.getClampMax()) score = formula.getClampMax();
//            if (formula.getDecimalPlaces() != null) {
//                double multiplier = Math.pow(10, formula.getDecimalPlaces());
//                score = Math.round(score * multiplier) / multiplier;
//            }
//            return score;
//        } catch (Exception e) {
//            log.error("Failed to calculate provider score for provider {}", provider.getId(), e);
//            return 0;
//        }
//    }
    private double calculateProviderScore(Feedback360ProviderEntity provider, FormulaConfigEntity formula) {
        Optional<Feedback360ResponseEntity> responseOpt = responseRepository.findByProviderRecordId(provider.getId());
        if (responseOpt.isEmpty() || formula == null) return 0;
        
        String ratingsJson = responseOpt.get().getRatings();
        if (ratingsJson == null || ratingsJson.trim().isEmpty()) return 0;
        
        try {
            Map<String, Object> ratings = objectMapper.readValue(ratingsJson, new TypeReference<Map<String, Object>>() {});
            
            double sum = 0;
            int count = 0;
            for (Object value : ratings.values()) {
                if (value instanceof Number) {
                    double v = ((Number) value).doubleValue();
                    if (v > 0) {
                        sum += v;
                        count++;
                    }
                }
            }
            
            if (count == 0) return 0;
            
            // ✅ Get maxRating from the rating scale (number of rating options)
            double maxRating = getMaxRatingFromScale(provider.getCycle());
            
            Map<String, Object> variables = new HashMap<>();
            variables.put("totalPoints", sum);
            variables.put("totalQuestions", (double) count);
            variables.put("maxRating", maxRating);  // ✅ Dynamic, not hardcoded
            variables.put("providerCount", 1.0);
            
            double score = evaluateFormula(formula, variables);
            
            if (formula.getClampMin() != null && score < formula.getClampMin()) 
                score = formula.getClampMin();
            if (formula.getClampMax() != null && score > formula.getClampMax()) 
                score = formula.getClampMax();
            if (formula.getDecimalPlaces() != null) {
                double multiplier = Math.pow(10, formula.getDecimalPlaces());
                score = Math.round(score * multiplier) / multiplier;
            }
            
            return score;
        } catch (Exception e) {
            log.error("Failed to calculate provider score for provider {}", provider.getId(), e);
            return 0;
        }
    }

    // ✅ Helper method to get max rating from the actual rating scale
    private double getMaxRatingFromScale(Feedback360CycleEntity cycle) {
        try {
            Feedback360FormEntity formTemplate = cycle.getFormTemplate();
            if (formTemplate != null && formTemplate.getRatingScale() != null) {
                Map<String, String> scaleMap = objectMapper.readValue(
                    formTemplate.getRatingScale(), 
                    new TypeReference<Map<String, String>>() {}
                );
                
                // ✅ Return the MAXIMUM rating value from the scale
                // For 1-8 scale, this returns 8
                // For 1-5 scale, this returns 5
                double maxRating = scaleMap.keySet().stream()
                    .mapToDouble(Double::parseDouble)
                    .max()
                    .orElse(5.0);
                
                log.info("Rating scale max value: {} for cycle: {}", maxRating, cycle.getName());
                return maxRating;
            }
        } catch (Exception e) {
            log.warn("Failed to get max rating from scale", e);
        }
        return 5.0;
    }

    private double calculateTotalScore(List<Feedback360ProviderEntity> providers, Feedback360FormEntity formTemplate) {
        List<Feedback360ProviderEntity> submittedProviders = providers.stream()
            .filter(p -> "SUBMITTED".equals(p.getStatus())).collect(Collectors.toList());
        if (submittedProviders.isEmpty()) return 0;
        
        double maxRating = getMaxRatingFromForm(formTemplate);
        double totalPoints = 0;
        int totalRatings = 0;
        
        for (Feedback360ProviderEntity provider : submittedProviders) {
            Optional<Feedback360ResponseEntity> responseOpt = responseRepository.findByProviderRecordId(provider.getId());
            if (responseOpt.isPresent()) {
                String ratingsJson = responseOpt.get().getRatings();
                if (ratingsJson != null && !ratingsJson.isEmpty()) {
                    try {
                        Map<String, Object> ratings = objectMapper.readValue(ratingsJson, new TypeReference<Map<String, Object>>() {});
                        double sum = 0; int count = 0;
                        for (Object value : ratings.values()) {
                            if (value instanceof Number) { double v = ((Number) value).doubleValue(); if (v > 0) { sum += v; count++; } }
                        }
                        if (count > 0) { totalPoints += (sum / count); totalRatings++; }
                    } catch (Exception e) { log.error("Failed to parse ratings for provider {}", provider.getId(), e); }
                }
            }
        }
        if (totalRatings == 0) return 0;
        return Math.min((totalPoints / totalRatings / maxRating) * 100, 100.0);
    }
    
    private double calculateTotalScore(List<Feedback360ProviderEntity> providers) { return calculateTotalScore(providers, null); }

//    private double getMaxRatingFromForm(Feedback360FormEntity formTemplate) {
//        if (formTemplate != null && formTemplate.getRatingScale() != null) {
//            try {
//                Map<String, String> scaleMap = objectMapper.readValue(formTemplate.getRatingScale(), new TypeReference<Map<String, String>>() {});
//                return scaleMap.keySet().stream().mapToDouble(Double::parseDouble).max().orElse(5.0);
//            } catch (Exception e) { log.warn("Failed to parse rating scale"); }
//        }
//        return 5.0;
//    }
    private double getMaxRatingFromForm(Feedback360FormEntity formTemplate) {
        if (formTemplate != null && formTemplate.getRatingScale() != null) {
            try {
                Map<String, String> scaleMap = objectMapper.readValue(
                    formTemplate.getRatingScale(), 
                    new TypeReference<Map<String, String>>() {}
                );
                // ✅ Use the count of rating options
                int ratingOptionCount = scaleMap.keySet().size();
                log.info("Rating scale has {} options: {}", ratingOptionCount, scaleMap.keySet());
                return ratingOptionCount;
            } catch (Exception e) {
                log.warn("Failed to parse rating scale", e);
            }
        }
        return 5.0;
    }
    
 // Add this helper method to get max rating value from the actual rating scale
//    private double getMaxRatingFromScale(Feedback360CycleEntity cycle) {
//        try {
//            Feedback360FormEntity formTemplate = cycle.getFormTemplate();
//            if (formTemplate != null && formTemplate.getRatingScale() != null) {
//                Map<String, String> scaleMap = objectMapper.readValue(
//                    formTemplate.getRatingScale(), 
//                    new TypeReference<Map<String, String>>() {}
//                );
//                // ✅ Return the MAXIMUM RATING VALUE (e.g., 5 for 1-5, 7 for 1-7)
//                return scaleMap.keySet().stream()
//                    .mapToDouble(Double::parseDouble)
//                    .max()
//                    .orElse(5.0);
//            }
//        } catch (Exception e) {
//            log.warn("Failed to get max rating from scale", e);
//        }
//        return 5.0;
//    }

    // In calculateTotalScoreWithFormula method:
    private double calculateTotalScoreWithFormula(List<Feedback360ProviderEntity> providers, FormulaConfigEntity formula) {
        List<Feedback360ProviderEntity> submittedProviders = providers.stream()
            .filter(p -> "SUBMITTED".equals(p.getStatus()))
            .collect(Collectors.toList());
        
        if (submittedProviders.isEmpty()) return 0;
        
        // ✅ Get max rating from the actual scale
        double maxRating = getMaxRatingFromScale(submittedProviders.get(0).getCycle());
        
        double totalPoints = 0;
        int totalQuestions = 0;
        int providerCount = 0;
        
        for (Feedback360ProviderEntity provider : submittedProviders) {
            Optional<Feedback360ResponseEntity> responseOpt = responseRepository.findByProviderRecordId(provider.getId());
            if (responseOpt.isPresent()) {
                String ratingsJson = responseOpt.get().getRatings();
                if (ratingsJson != null && !ratingsJson.isEmpty()) {
                    try {
                        Map<String, Object> ratings = objectMapper.readValue(ratingsJson, new TypeReference<Map<String, Object>>() {});
                        double sum = 0;
                        int count = 0;
                        for (Object value : ratings.values()) {
                            if (value instanceof Number) {
                                double v = ((Number) value).doubleValue();
                                if (v > 0) {
                                    sum += v;
                                    count++;
                                }
                            }
                        }
                        if (count > 0) {
                            totalPoints += sum;
                            totalQuestions += count;
                            providerCount++;
                        }
                    } catch (Exception e) {
                        log.error("Failed to parse ratings for provider {}", provider.getId(), e);
                    }
                }
            }
        }
        
        if (totalQuestions == 0 || providerCount == 0) return 0;
        
        // ✅ Build variables with CORRECT maxRating value
        Map<String, Object> variables = new HashMap<>();
        variables.put("totalPoints", totalPoints);
        variables.put("totalQuestions", (double) totalQuestions);
        variables.put("maxRating", maxRating);  // Now this is correct (e.g., 5)
        variables.put("providerCount", (double) providerCount);
        variables.put("avgRating", totalPoints / totalQuestions);
        
        try {
            double score = evaluateFormula(formula, variables);
            
            if (formula.getClampMin() != null && score < formula.getClampMin()) 
                score = formula.getClampMin();
            if (formula.getClampMax() != null && score > formula.getClampMax()) 
                score = formula.getClampMax();
            if (formula.getDecimalPlaces() != null) {
                double multiplier = Math.pow(10, formula.getDecimalPlaces());
                score = Math.round(score * multiplier) / multiplier;
            }
            
            return Math.min(score, 100.0);
        } catch (Exception e) {
            log.error("Formula evaluation failed", e);
            return 0;
        }
    }

    private List<String> parseCriteriaList(Feedback360FormEntity formTemplate) {
        if (formTemplate != null && formTemplate.getCriteria() != null) {
            try {
                String criteriaJson = formTemplate.getCriteria();
                if (criteriaJson.trim().startsWith("[")) return objectMapper.readValue(criteriaJson, new TypeReference<List<String>>() {});
            } catch (Exception e) { log.error("Failed to parse criteria", e); }
        }
        return new ArrayList<>();
    }

    private boolean checkIsAdmin(UserEntity user) {
        if (user.getRole() != null && "ADMIN".equals(user.getRole())) return true;
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null) return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ADMIN"));
        return false;
    }

    public List<Feedback360ResultDTO> getMyResults() {
        UserEntity currentUser = getCurrentUser();
        List<Feedback360ProviderEntity> mySubmittedProviders = providerRepository.findAll().stream()
            .filter(p -> "SUBMITTED".equals(p.getStatus())).filter(p -> p.getReviewee().getId().equals(currentUser.getId())).collect(Collectors.toList());
        Map<Long, List<Feedback360ProviderEntity>> groupedByCycle = mySubmittedProviders.stream().collect(Collectors.groupingBy(p -> p.getCycle().getId()));
        List<Feedback360ResultDTO> results = new ArrayList<>();
        for (Map.Entry<Long, List<Feedback360ProviderEntity>> entry : groupedByCycle.entrySet()) {
            List<Feedback360ProviderEntity> providers = entry.getValue();
            if (providers.isEmpty()) continue;
            Feedback360CycleEntity cycle = providers.get(0).getCycle();
            double totalScore = calculateTotalScore(providers);
            results.add(Feedback360ResultDTO.builder()
                .id(cycle.getId() * 1000000 + currentUser.getId()).employeeId(currentUser.getId()).employeeName(currentUser.getStaffName())
                .employeeStaffNo(currentUser.getStaffNo()).employeeDepartment(currentUser.getDepartment() != null ? currentUser.getDepartment().getName() : null)
                .employeePosition(currentUser.getPosition() != null ? currentUser.getPosition().getName() : null).cycleId(cycle.getId())
                .cycleName(cycle.getName()).cyclePeriod(cycle.getStartDate() + " to " + cycle.getEndDate()).totalScore(totalScore)
                .rating(ratingScaleService.getRatingByScore(totalScore)).submittedAt(getLatestSubmissionDate(providers))
                .providerCount(providers.size()).submittedCount(providers.size()).build());
        }
        return results;
    }
    
    public Page<Feedback360ResultDTO> getTeamResults(Pageable pageable, String search) {
        UserEntity currentUser = getCurrentUser();
        List<UserEntity> teamMembers = getTeamMembers(currentUser.getId());
        //List<UserEntity> teamMembers = getDirectTeamMembers(currentUser.getId());

        Set<Long> teamMemberIds = teamMembers.stream().map(UserEntity::getId).collect(Collectors.toSet());
        List<Feedback360ProviderEntity> teamSubmittedProviders = providerRepository.findAll().stream()
            .filter(p -> "SUBMITTED".equals(p.getStatus())).filter(p -> teamMemberIds.contains(p.getReviewee().getId())).collect(Collectors.toList());
        Map<String, List<Feedback360ProviderEntity>> grouped = new HashMap<>();
        for (Feedback360ProviderEntity provider : teamSubmittedProviders) {
            String key = provider.getReviewee().getId() + "_" + provider.getCycle().getId();
            grouped.computeIfAbsent(key, k -> new ArrayList<>()).add(provider);
        }
        List<Feedback360ResultDTO> results = new ArrayList<>();
        for (Map.Entry<String, List<Feedback360ProviderEntity>> entry : grouped.entrySet()) {
            List<Feedback360ProviderEntity> providers = entry.getValue();
            if (providers.isEmpty()) continue;
            Feedback360ProviderEntity firstProvider = providers.get(0);
            UserEntity reviewee = firstProvider.getReviewee();
            Feedback360CycleEntity cycle = firstProvider.getCycle();
            if (search != null && !search.isEmpty() && !reviewee.getStaffName().toLowerCase().contains(search.toLowerCase())) continue;
            double totalScore = calculateTotalScore(providers);
            results.add(Feedback360ResultDTO.builder()
                .id(cycle.getId() * 1000000 + reviewee.getId()).employeeId(reviewee.getId()).employeeName(reviewee.getStaffName())
                .employeeStaffNo(reviewee.getStaffNo()).employeeDepartment(reviewee.getDepartment() != null ? reviewee.getDepartment().getName() : null)
                .employeePosition(reviewee.getPosition() != null ? reviewee.getPosition().getName() : null).cycleId(cycle.getId())
                .cycleName(cycle.getName()).cyclePeriod(cycle.getStartDate() + " to " + cycle.getEndDate()).totalScore(totalScore)
                .rating(ratingScaleService.getRatingByScore(totalScore)).submittedAt(getLatestSubmissionDate(providers))
                .providerCount(providers.size()).submittedCount(providers.size()).build());
        }
        results.sort((a, b) -> { if (a.getSubmittedAt() == null) return 1; if (b.getSubmittedAt() == null) return -1; return b.getSubmittedAt().compareTo(a.getSubmittedAt()); });
        int start = (int) pageable.getOffset(); int end = Math.min(start + pageable.getPageSize(), results.size());
        return new PageImpl<>(start < results.size() ? results.subList(start, end) : new ArrayList<>(), pageable, results.size());
    }
    
    //org
//    public Page<Feedback360ResultDTO> getMyResultsWithPagination(Pageable pageable, String search) {
//        UserEntity currentUser = getCurrentUser();
//        List<Feedback360ProviderEntity> myProviders = providerRepository.findAll().stream()
//            .filter(p -> "SUBMITTED".equals(p.getStatus())).filter(p -> p.getReviewee().getId().equals(currentUser.getId())).collect(Collectors.toList());
//        Map<Long, List<Feedback360ProviderEntity>> groupedByCycle = myProviders.stream().collect(Collectors.groupingBy(p -> p.getCycle().getId()));
//        List<Feedback360ResultDTO> results = new ArrayList<>();
//        for (Map.Entry<Long, List<Feedback360ProviderEntity>> entry : groupedByCycle.entrySet()) {
//            List<Feedback360ProviderEntity> providers = entry.getValue();
//            if (providers.isEmpty()) continue;
//            Feedback360CycleEntity cycle = providers.get(0).getCycle();
//            if (search != null && !search.isEmpty() && !cycle.getName().toLowerCase().contains(search.toLowerCase())) continue;
//            double totalScore = calculateTotalScore(providers);
//            results.add(Feedback360ResultDTO.builder()
//                .id(cycle.getId() * 1000000 + currentUser.getId()).employeeId(currentUser.getId()).employeeName(currentUser.getStaffName())
//                .employeeStaffNo(currentUser.getStaffNo()).employeeDepartment(currentUser.getDepartment() != null ? currentUser.getDepartment().getName() : null)
//                .employeePosition(currentUser.getPosition() != null ? currentUser.getPosition().getName() : null).cycleId(cycle.getId())
//                .cycleName(cycle.getName()).cyclePeriod(cycle.getStartDate() + " to " + cycle.getEndDate()).totalScore(totalScore)
//                .rating(ratingScaleService.getRatingByScore(totalScore)).recommendation(ratingScaleService.getRecommendationByScore(totalScore))
//                .submittedAt(getLatestSubmissionDate(providers)).providerCount(providers.size()).submittedCount(providers.size()).build());
//        }
//        results.sort((a, b) -> { if (a.getSubmittedAt() == null) return 1; if (b.getSubmittedAt() == null) return -1; return b.getSubmittedAt().compareTo(a.getSubmittedAt()); });
//        int start = (int) pageable.getOffset(); int end = Math.min(start + pageable.getPageSize(), results.size());
//        return new PageImpl<>(start < results.size() ? results.subList(start, end) : new ArrayList<>(), pageable, results.size());
//    }
    
    //org
//    public Page<Feedback360ResultDTO> getTeamResults(Pageable pageable, String search, Long cycleId) {
//        UserEntity currentUser = getCurrentUser();
//        List<UserEntity> teamMembers = getTeamMembers(currentUser.getId());
//        Set<Long> teamMemberIds = teamMembers.stream().map(UserEntity::getId).collect(Collectors.toSet());
//        List<Feedback360ProviderEntity> teamProviders = providerRepository.findAll().stream()
//            .filter(p -> "SUBMITTED".equals(p.getStatus())).filter(p -> teamMemberIds.contains(p.getReviewee().getId())).collect(Collectors.toList());
//        if (cycleId != null) teamProviders = teamProviders.stream().filter(p -> p.getCycle().getId().equals(cycleId)).collect(Collectors.toList());
//        Map<String, List<Feedback360ProviderEntity>> grouped = new HashMap<>();
//        for (Feedback360ProviderEntity provider : teamProviders) {
//            String key = provider.getReviewee().getId() + "_" + provider.getCycle().getId();
//            grouped.computeIfAbsent(key, k -> new ArrayList<>()).add(provider);
//        }
//        List<Feedback360ResultDTO> results = new ArrayList<>();
//        for (Map.Entry<String, List<Feedback360ProviderEntity>> entry : grouped.entrySet()) {
//            List<Feedback360ProviderEntity> providers = entry.getValue();
//            if (providers.isEmpty()) continue;
//            Feedback360ProviderEntity firstProvider = providers.get(0);
//            UserEntity reviewee = firstProvider.getReviewee();
//            Feedback360CycleEntity cycle = firstProvider.getCycle();
//            if (search != null && !search.isEmpty() && !reviewee.getStaffName().toLowerCase().contains(search.toLowerCase()) && !reviewee.getStaffNo().toLowerCase().contains(search.toLowerCase())) continue;
//            double totalScore = calculateTotalScore(providers);
//            results.add(Feedback360ResultDTO.builder()
//                .id(cycle.getId() * 1000000 + reviewee.getId()).employeeId(reviewee.getId()).employeeName(reviewee.getStaffName())
//                .employeeStaffNo(reviewee.getStaffNo()).employeeDepartment(reviewee.getDepartment() != null ? reviewee.getDepartment().getName() : null)
//                .employeePosition(reviewee.getPosition() != null ? reviewee.getPosition().getName() : null).cycleId(cycle.getId())
//                .cycleName(cycle.getName()).cyclePeriod(cycle.getStartDate() + " to " + cycle.getEndDate()).totalScore(totalScore)
//                .rating(ratingScaleService.getRatingByScore(totalScore)).recommendation(ratingScaleService.getRecommendationByScore(totalScore))
//                .submittedAt(getLatestSubmissionDate(providers)).providerCount(providers.size()).submittedCount(providers.size()).build());
//        }
//        results.sort((a, b) -> { if (a.getSubmittedAt() == null) return 1; if (b.getSubmittedAt() == null) return -1; return b.getSubmittedAt().compareTo(a.getSubmittedAt()); });
//        int start = (int) pageable.getOffset(); int end = Math.min(start + pageable.getPageSize(), results.size());
//        return new PageImpl<>(start < results.size() ? results.subList(start, end) : new ArrayList<>(), pageable, results.size());
//    }
//    public Page<Feedback360ResultDTO> getTeamResults(Pageable pageable, String search, Long cycleId) {
//        log.info("=== getTeamResults called with cycleId: {}, search: {} ===", cycleId, search);
//        
//        UserEntity currentUser = getCurrentUser();
//        
//        // ✅ Use getDirectTeamMembers (primary reporting line only)
//        List<UserEntity> teamMembers = getDirectTeamMembers(currentUser.getId());
//        
//        log.info("Found {} direct team members for manager {}", teamMembers.size(), currentUser.getStaffName());
//        
//        Set<Long> teamMemberIds = teamMembers.stream()
//            .map(UserEntity::getId)
//            .collect(Collectors.toSet());
//        
//        // Also include self
//        teamMemberIds.add(currentUser.getId());
//        
//        // Get all providers
//        List<Feedback360ProviderEntity> teamProviders = providerRepository.findAll().stream()
//            .filter(p -> "SUBMITTED".equals(p.getStatus()))
//            .filter(p -> teamMemberIds.contains(p.getReviewee().getId()))
//            .collect(Collectors.toList());
//        
//        log.info("Found {} team providers before cycle filter", teamProviders.size());
//        
//        // ✅ Apply cycle filter
//        if (cycleId != null) {
//            teamProviders = teamProviders.stream()
//                .filter(p -> p.getCycle().getId().equals(cycleId))
//                .collect(Collectors.toList());
//            log.info("After cycle {} filter: {} providers", cycleId, teamProviders.size());
//        }
//        
//        if (teamProviders.isEmpty()) {
//            log.warn("No team providers found for manager {}", currentUser.getStaffName());
//            return new PageImpl<>(new ArrayList<>(), pageable, 0);
//        }
//        
//        // Group by reviewee and cycle
//        Map<String, List<Feedback360ProviderEntity>> grouped = new HashMap<>();
//        for (Feedback360ProviderEntity provider : teamProviders) {
//            String key = provider.getReviewee().getId() + "_" + provider.getCycle().getId();
//            grouped.computeIfAbsent(key, k -> new ArrayList<>()).add(provider);
//        }
//        
//        List<Feedback360ResultDTO> results = new ArrayList<>();
//        
//        for (Map.Entry<String, List<Feedback360ProviderEntity>> entry : grouped.entrySet()) {
//            List<Feedback360ProviderEntity> providers = entry.getValue();
//            if (providers.isEmpty()) continue;
//            
//            Feedback360ProviderEntity firstProvider = providers.get(0);
//            UserEntity reviewee = firstProvider.getReviewee();
//            Feedback360CycleEntity cycle = firstProvider.getCycle();
//            
//            // Search filter
//            if (search != null && !search.isEmpty()) {
//                String searchLower = search.toLowerCase();
//                boolean nameMatch = reviewee.getStaffName() != null && reviewee.getStaffName().toLowerCase().contains(searchLower);
//                boolean staffNoMatch = reviewee.getStaffNo() != null && reviewee.getStaffNo().toLowerCase().contains(searchLower);
//                if (!nameMatch && !staffNoMatch) continue;
//            }
//            
//            double totalScore = calculateTotalScore(providers);
//            String rating = ratingScaleService.getRatingByScore(totalScore);
//            String recommendation = ratingScaleService.getRecommendationByScore(totalScore);
//            
//            Long compositeId = cycle.getId() * 1000000 + reviewee.getId();
//            
//            Feedback360ResultDTO dto = Feedback360ResultDTO.builder()
//                .id(compositeId)
//                .employeeId(reviewee.getId())
//                .employeeName(reviewee.getStaffName())
//                .employeeStaffNo(reviewee.getStaffNo())
//                .employeeDepartment(reviewee.getDepartment() != null ? reviewee.getDepartment().getName() : null)
//                .employeePosition(reviewee.getPosition() != null ? reviewee.getPosition().getName() : null)
//                .cycleId(cycle.getId())
//                .cycleName(cycle.getName())
//                .cyclePeriod(cycle.getStartDate() + " to " + cycle.getEndDate())
//                .totalScore(totalScore)
//                .rating(rating)
//                .recommendation(recommendation)
//                .submittedAt(getLatestSubmissionDate(providers))
//                .providerCount(providers.size())
//                .submittedCount(providers.size())
//                .build();
//            
//            results.add(dto);
//            log.info("Added result: {} - {} - Score: {}", reviewee.getStaffName(), cycle.getName(), totalScore);
//        }
//        
//        // Sort by submitted date
//        results.sort((a, b) -> {
//            if (a.getSubmittedAt() == null) return 1;
//            if (b.getSubmittedAt() == null) return -1;
//            return b.getSubmittedAt().compareTo(a.getSubmittedAt());
//        });
//        
//        int start = (int) pageable.getOffset();
//        int end = Math.min(start + pageable.getPageSize(), results.size());
//        List<Feedback360ResultDTO> pagedResults = start < results.size() ? 
//            results.subList(start, end) : new ArrayList<>();
//        
//        log.info("Final: {} total results, {} paged results", results.size(), pagedResults.size());
//        
//        return new PageImpl<>(pagedResults, pageable, results.size());
//    }
    
    public Page<Feedback360ResultDTO> getMyResultsWithPagination(Pageable pageable, String search) {
        UserEntity currentUser = getCurrentUser();
        
        List<Feedback360ProviderEntity> myProviders = providerRepository.findAll().stream()
            .filter(p -> "SUBMITTED".equals(p.getStatus()))
            .filter(p -> p.getReviewee().getId().equals(currentUser.getId()))
            .collect(Collectors.toList());
        
        Map<Long, List<Feedback360ProviderEntity>> groupedByCycle = myProviders.stream()
            .collect(Collectors.groupingBy(p -> p.getCycle().getId()));
        
        List<Feedback360ResultDTO> results = new ArrayList<>();
        
        for (Map.Entry<Long, List<Feedback360ProviderEntity>> entry : groupedByCycle.entrySet()) {
            List<Feedback360ProviderEntity> providers = entry.getValue();
            if (providers.isEmpty()) continue;
            
            Feedback360CycleEntity cycle = providers.get(0).getCycle();
            
            // Search filter
            if (search != null && !search.isEmpty() && !cycle.getName().toLowerCase().contains(search.toLowerCase())) continue;
            
            double totalScore = calculateTotalScore(providers);
            
            // ✅ Get rating and recommendation from the form's rating scale
         // Inside getMyResultsWithPagination
            Feedback360FormEntity formTemplate = cycle.getFormTemplate();
            String rating = null;
            String recommendation = null;

            if (formTemplate != null) {
                Feedback360FormVersionEntity currentVersion = formVersionRepository
                    .findByFormIdAndVersion(formTemplate.getId(), formTemplate.getVersion())
                    .orElse(null);
                
                if (currentVersion != null) {
                    RatingScaleEntity ratingScaleUsed = currentVersion.getRatingScaleEntity();
                    if (ratingScaleUsed != null) {
                        rating = getRatingFromScale(totalScore, ratingScaleUsed);
                        recommendation = getRecommendationFromScale(totalScore, ratingScaleUsed);
                    } else if (currentVersion.getRatingScale() != null) {
                        try {
                            Map<String, Object> scaleDefinition = objectMapper.readValue(
                                currentVersion.getRatingScale(), 
                                new TypeReference<Map<String, Object>>() {}
                            );
                            rating = getRatingFromScaleDefinition(totalScore, scaleDefinition);
                            recommendation = getRecommendationFromScaleDefinition(totalScore, scaleDefinition);
                        } catch (Exception e) {
                            rating = "Not Rated";
                            recommendation = "No Recommendation";
                        }
                    } else {
                        rating = "Not Rated";
                        recommendation = "No Recommendation";
                    }
                } else {
                    rating = "Not Rated";
                    recommendation = "No Recommendation";
                }
            } else {
                rating = "Not Rated";
                recommendation = "No Recommendation";
            }
            
            results.add(Feedback360ResultDTO.builder()
                .id(cycle.getId() * 1000000 + currentUser.getId())
                .employeeId(currentUser.getId())
                .employeeName(currentUser.getStaffName())
                .employeeStaffNo(currentUser.getStaffNo())
                .employeeDepartment(currentUser.getDepartment() != null ? currentUser.getDepartment().getName() : null)
                .employeePosition(currentUser.getPosition() != null ? currentUser.getPosition().getName() : null)
                .cycleId(cycle.getId())
                .cycleName(cycle.getName())
                .cyclePeriod(cycle.getStartDate() + " to " + cycle.getEndDate())
                .totalScore(totalScore)
                .rating(rating)
                .recommendation(recommendation)
                .submittedAt(getLatestSubmissionDate(providers))
                .providerCount(providers.size())
                .submittedCount(providers.size())
                .build());
        }
        
        // Sort by submitted date descending
        results.sort((a, b) -> { 
            if (a.getSubmittedAt() == null) return 1; 
            if (b.getSubmittedAt() == null) return -1; 
            return b.getSubmittedAt().compareTo(a.getSubmittedAt()); 
        });
        
        int start = (int) pageable.getOffset(); 
        int end = Math.min(start + pageable.getPageSize(), results.size());
        
        return new PageImpl<>(
            start < results.size() ? results.subList(start, end) : new ArrayList<>(), 
            pageable, 
            results.size()
        );
    }
    public Page<Feedback360ResultDTO> getTeamResults(Pageable pageable, String search, Long cycleId) {
        log.info("=== getTeamResults called with cycleId: {}, search: {} ===", cycleId, search);
        
        UserEntity currentUser = getCurrentUser();
        
        // ✅ Use getDirectTeamMembers (primary reporting line only)
        List<UserEntity> teamMembers = getDirectTeamMembers(currentUser.getId());
        
        log.info("Found {} direct team members for manager {}", teamMembers.size(), currentUser.getStaffName());
        
        Set<Long> teamMemberIds = teamMembers.stream()
            .map(UserEntity::getId)
            .collect(Collectors.toSet());
        
        // Also include self
        teamMemberIds.add(currentUser.getId());
        
        // Get all providers
        List<Feedback360ProviderEntity> teamProviders = providerRepository.findAll().stream()
            .filter(p -> "SUBMITTED".equals(p.getStatus()))
            .filter(p -> teamMemberIds.contains(p.getReviewee().getId()))
            .collect(Collectors.toList());
        
        log.info("Found {} team providers before cycle filter", teamProviders.size());
        
        // ✅ Apply cycle filter
        if (cycleId != null) {
            teamProviders = teamProviders.stream()
                .filter(p -> p.getCycle().getId().equals(cycleId))
                .collect(Collectors.toList());
            log.info("After cycle {} filter: {} providers", cycleId, teamProviders.size());
        }
        
        if (teamProviders.isEmpty()) {
            log.warn("No team providers found for manager {}", currentUser.getStaffName());
            return new PageImpl<>(new ArrayList<>(), pageable, 0);
        }
        
        // Group by reviewee and cycle
        Map<String, List<Feedback360ProviderEntity>> grouped = new HashMap<>();
        for (Feedback360ProviderEntity provider : teamProviders) {
            String key = provider.getReviewee().getId() + "_" + provider.getCycle().getId();
            grouped.computeIfAbsent(key, k -> new ArrayList<>()).add(provider);
        }
        
        List<Feedback360ResultDTO> results = new ArrayList<>();
        
        for (Map.Entry<String, List<Feedback360ProviderEntity>> entry : grouped.entrySet()) {
            List<Feedback360ProviderEntity> providers = entry.getValue();
            if (providers.isEmpty()) continue;
            
            Feedback360ProviderEntity firstProvider = providers.get(0);
            UserEntity reviewee = firstProvider.getReviewee();
            Feedback360CycleEntity cycle = firstProvider.getCycle();
            
            // Search filter
            if (search != null && !search.isEmpty()) {
                String searchLower = search.toLowerCase();
                boolean nameMatch = reviewee.getStaffName() != null && reviewee.getStaffName().toLowerCase().contains(searchLower);
                boolean staffNoMatch = reviewee.getStaffNo() != null && reviewee.getStaffNo().toLowerCase().contains(searchLower);
                if (!nameMatch && !staffNoMatch) continue;
            }
            
            double totalScore = calculateTotalScore(providers);
            
            // ✅ Get rating and recommendation from the form's rating scale
         // Inside getTeamResults where you calculate rating
            Feedback360FormEntity formTemplate = cycle.getFormTemplate();
            String rating = null;
            String recommendation = null;

            if (formTemplate != null) {
                // Get the current version to access rating scale
                Feedback360FormVersionEntity currentVersion = formVersionRepository
                    .findByFormIdAndVersion(formTemplate.getId(), formTemplate.getVersion())
                    .orElse(null);
                
                if (currentVersion != null) {
                    RatingScaleEntity ratingScaleUsed = currentVersion.getRatingScaleEntity();
                    if (ratingScaleUsed != null) {
                        rating = getRatingFromScale(totalScore, ratingScaleUsed);
                        recommendation = getRecommendationFromScale(totalScore, ratingScaleUsed);
                    } else if (currentVersion.getRatingScale() != null) {
                        try {
                            Map<String, Object> scaleDefinition = objectMapper.readValue(
                                currentVersion.getRatingScale(), 
                                new TypeReference<Map<String, Object>>() {}
                            );
                            rating = getRatingFromScaleDefinition(totalScore, scaleDefinition);
                            recommendation = getRecommendationFromScaleDefinition(totalScore, scaleDefinition);
                        } catch (Exception e) {
                            log.warn("Failed to parse rating scale from version: {}", e.getMessage());
                            rating = "Not Rated";
                            recommendation = "No Recommendation";
                        }
                    } else {
                        rating = "Not Rated";
                        recommendation = "No Recommendation";
                    }
                } else {
                    log.warn("No version found for form: {}", formTemplate.getName());
                    rating = "Not Rated";
                    recommendation = "No Recommendation";
                }
            } else {
                log.warn("No form template found for cycle");
                rating = "Not Rated";
                recommendation = "No Recommendation";
            }
            
            Long compositeId = cycle.getId() * 1000000 + reviewee.getId();
            
            Feedback360ResultDTO dto = Feedback360ResultDTO.builder()
                .id(compositeId)
                .employeeId(reviewee.getId())
                .employeeName(reviewee.getStaffName())
                .employeeStaffNo(reviewee.getStaffNo())
                .employeeDepartment(reviewee.getDepartment() != null ? reviewee.getDepartment().getName() : null)
                .employeePosition(reviewee.getPosition() != null ? reviewee.getPosition().getName() : null)
                .cycleId(cycle.getId())
                .cycleName(cycle.getName())
                .cyclePeriod(cycle.getStartDate() + " to " + cycle.getEndDate())
                .totalScore(totalScore)
                .rating(rating)
                .recommendation(recommendation)
                .submittedAt(getLatestSubmissionDate(providers))
                .providerCount(providers.size())
                .submittedCount(providers.size())
                .build();
            
            results.add(dto);
            log.info("Added result: {} - {} - Score: {}, Rating: {}, Recommendation: {}", 
                reviewee.getStaffName(), cycle.getName(), totalScore, rating, recommendation);
        }
        
        // Sort by submitted date
        results.sort((a, b) -> {
            if (a.getSubmittedAt() == null) return 1;
            if (b.getSubmittedAt() == null) return -1;
            return b.getSubmittedAt().compareTo(a.getSubmittedAt());
        });
        
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), results.size());
        List<Feedback360ResultDTO> pagedResults = start < results.size() ? 
            results.subList(start, end) : new ArrayList<>();
        
        log.info("Final: {} total results, {} paged results", results.size(), pagedResults.size());
        
        return new PageImpl<>(pagedResults, pageable, results.size());
    }
    
    public List<Map<String, Object>> getResultCycles() {
        // ✅ Get ALL cycles - NO filter for submitted results
        List<Feedback360CycleEntity> allCycles = cycleRepository.findAll();
        
        // Sort: ACTIVE first, then COMPLETED, then DRAFT, then ARCHIVED
        allCycles.sort((a, b) -> {
            int priorityA = getStatusPriority(a.getStatus());
            int priorityB = getStatusPriority(b.getStatus());
            if (priorityA != priorityB) return Integer.compare(priorityA, priorityB);
            return b.getStartDate().compareTo(a.getStartDate());
        });
        
        log.info("Returning ALL {} cycles", allCycles.size());
        
        return allCycles.stream().map(cycle -> {
            Map<String, Object> cycleInfo = new HashMap<>();
            cycleInfo.put("id", cycle.getId());
            cycleInfo.put("name", cycle.getName());
            cycleInfo.put("period", cycle.getStartDate() + " to " + cycle.getEndDate());
            cycleInfo.put("status", cycle.getStatus());
            return cycleInfo;
        }).collect(Collectors.toList());
    }

    private int getStatusPriority(String status) {
        if (status == null) return 99;
        switch (status.toUpperCase()) {
            case "ACTIVE": return 1;
            case "COMPLETED": return 2;
            case "DRAFT": return 3;
            case "ARCHIVED": return 4;
            default: return 99;
        }
    }

    
   
    public Map<String, Object> getResultSummary(Long cycleId) {
        Map<String, Object> summary = new HashMap<>();
        List<Feedback360ProviderEntity> submittedProviders = providerRepository.findAll().stream()
            .filter(p -> "SUBMITTED".equals(p.getStatus())).collect(Collectors.toList());
        if (cycleId != null) submittedProviders = submittedProviders.stream().filter(p -> p.getCycle().getId().equals(cycleId)).collect(Collectors.toList());
        Map<Long, List<Feedback360ProviderEntity>> groupedByReviewee = new HashMap<>();
        for (Feedback360ProviderEntity provider : submittedProviders) groupedByReviewee.computeIfAbsent(provider.getReviewee().getId(), k -> new ArrayList<>()).add(provider);
        int totalParticipants = groupedByReviewee.size();
        double totalScoreSum = 0;
        Map<String, Integer> ratingDistribution = new LinkedHashMap<>();
        ratingDistribution.put("Outstanding", 0); ratingDistribution.put("Good", 0); ratingDistribution.put("Meet Requirement", 0);
        ratingDistribution.put("Need Improvement", 0); ratingDistribution.put("Unsatisfactory", 0);
        for (List<Feedback360ProviderEntity> revieweeProviders : groupedByReviewee.values()) {
            double score = calculateTotalScore(revieweeProviders);
            String rating = ratingScaleService.getRatingByScore(score);
            if (rating == null || rating.isEmpty()) {
                if (score >= 86) rating = "Outstanding"; else if (score >= 71) rating = "Good";
                else if (score >= 60) rating = "Meet Requirement"; else if (score >= 40) rating = "Need Improvement"; else rating = "Unsatisfactory";
            }
            totalScoreSum += score; ratingDistribution.merge(rating, 1, Integer::sum);
        }
        summary.put("totalParticipants", totalParticipants); summary.put("averageScore", totalParticipants > 0 ? totalScoreSum / totalParticipants : 0);
        summary.put("ratingDistribution", ratingDistribution);
        return summary;
    }
    
    public Map<String, Object> getMyResultSummary() { return getResultSummary(null); }
    public Map<String, Object> getTeamResultSummary(Long cycleId) { return getResultSummary(cycleId); }
    
    public byte[] exportResults(Long cycleId, Long departmentId) { return exportResults(cycleId, departmentId, null); }
    
    public byte[] exportResults(Long cycleId, Long departmentId, String scope) {
        try {
            Workbook workbook = new XSSFWorkbook(); Sheet sheet = workbook.createSheet("360 Feedback Results");
            CellStyle headerStyle = workbook.createCellStyle(); Font headerFont = workbook.createFont();
            headerFont.setBold(true); headerFont.setColor(IndexedColors.WHITE.getIndex()); headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex()); headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            Row headerRow = sheet.createRow(0);
            String[] headers = {"Employee Name","Staff No","Department","Position","Cycle","Total Score","Rating","Recommendation","Submitted Date","Providers Count","Submitted Count"};
            for (int i=0;i<headers.length;i++) { Cell cell = headerRow.createCell(i); cell.setCellValue(headers[i]); cell.setCellStyle(headerStyle); }
            List<Feedback360ResultDTO> results;
            if ("OWN".equalsIgnoreCase(scope)) results = getMyResults();
            else if ("TEAM".equalsIgnoreCase(scope)) { Pageable pageable = PageRequest.of(0,10000); results = getTeamResults(pageable,null,cycleId).getContent(); }
            else { Pageable pageable = PageRequest.of(0,10000); results = getResults(pageable,null,cycleId,departmentId).getContent(); }
            int rowNum=1;
            for (Feedback360ResultDTO result : results) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(result.getEmployeeName()!=null?result.getEmployeeName():"");
                row.createCell(1).setCellValue(result.getEmployeeStaffNo()!=null?result.getEmployeeStaffNo():"");
                row.createCell(2).setCellValue(result.getEmployeeDepartment()!=null?result.getEmployeeDepartment():"");
                row.createCell(3).setCellValue(result.getEmployeePosition()!=null?result.getEmployeePosition():"");
                row.createCell(4).setCellValue(result.getCycleName()!=null?result.getCycleName():"");
                row.createCell(5).setCellValue(result.getTotalScore());
                row.createCell(6).setCellValue(result.getRating()!=null?result.getRating():"");
                row.createCell(7).setCellValue(result.getRecommendation()!=null?result.getRecommendation():"");
                row.createCell(8).setCellValue(result.getSubmittedAt()!=null?formatDate(result.getSubmittedAt()):"");
                row.createCell(9).setCellValue(result.getProviderCount()); row.createCell(10).setCellValue(result.getSubmittedCount());
            }
            for (int i=0;i<headers.length;i++) sheet.autoSizeColumn(i);
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream(); workbook.write(outputStream); workbook.close();
            return outputStream.toByteArray();
        } catch (Exception e) { log.error("Failed to export results", e); throw new RuntimeException("Failed to export results: " + e.getMessage()); }
    }
    
    private String formatDate(Object dateObject) {
        if (dateObject == null) return "";
        
        if (dateObject instanceof LocalDateTime) {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MM/dd/yyyy");
            return ((LocalDateTime) dateObject).format(formatter);
        }
        return "";
    }
    
    
    public Feedback360ResultDetailDTO getResultByEmployeeAndCycle(Long employeeId, Long cycleId) { return getResultDetail(cycleId * 1000000 + employeeId); }
    
    private LocalDateTime getLatestSubmissionDate(List<Feedback360ProviderEntity> providers) {
        return providers.stream().filter(p -> p.getSubmittedAt() != null).map(Feedback360ProviderEntity::getSubmittedAt).max(LocalDateTime::compareTo).orElse(null);
    }
    
    private Map<String, Object> getProviderBreakdown(List<Feedback360ProviderEntity> providers) {
        Map<String, Object> breakdown = new HashMap<>();
        breakdown.put("total", providers.size());
        breakdown.put("submitted", (int) providers.stream().filter(p -> "SUBMITTED".equals(p.getStatus())).count());
        breakdown.put("pending", (int) providers.stream().filter(p -> !"SUBMITTED".equals(p.getStatus())).count());
        breakdown.put("manager", (int) providers.stream().filter(p -> "MANAGER".equals(p.getProviderRole())).count());
        breakdown.put("peers", (int) providers.stream().filter(p -> "PEER".equals(p.getProviderRole())).count());
        breakdown.put("subordinates", (int) providers.stream().filter(p -> "SUBORDINATE".equals(p.getProviderRole())).count());
        breakdown.put("self", (int) providers.stream().filter(p -> "SELF".equals(p.getProviderRole())).count());
        return breakdown;
    }
    
    private List<UserEntity> getTeamMembers(Long managerId) {
        // ✅ Only get direct team members (where this user is the PRIMARY manager)
        return reportingLineRepository.findPrimarySubordinatesByManagerId(managerId)
            .stream()
            .map(ReportingLineEntity::getSubordinate)
            .collect(Collectors.toList());
    }
    
    private UserEntity getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Current user not found: " + email));
    }
    
  
 // org
//    public byte[] generateReport(Long employeeId, Long cycleId) {
//        try {
//            UserEntity employee = userRepository.findById(employeeId)
//                .orElseThrow(() -> new RuntimeException("Employee not found"));
//            Feedback360CycleEntity cycle = cycleRepository.findById(cycleId)
//                .orElseThrow(() -> new RuntimeException("Cycle not found"));
//            Feedback360FormEntity formTemplate = cycle.getFormTemplate();
//            
//            boolean isAdminUser = false;
//            try { UserEntity cu = getCurrentUser(); isAdminUser = checkIsAdmin(cu); } catch (Exception e) {}
//            
//            Feedback360FormVersionEntity currentVersion = null;
//            FormulaConfigEntity formulaUsed = null;
//            if (formTemplate != null) {
//                currentVersion = formVersionRepository.findLatestVersion(formTemplate.getId()).orElse(null);
//                if (currentVersion != null) {
//                    formulaUsed = currentVersion.getFormula();
//                }
//            }
//            
//            List<Feedback360ProviderEntity> providers = providerRepository.findByRevieweeIdAndCycleId(employeeId, cycleId);
//            List<Feedback360ProviderEntity> submittedProviders = providers.stream()
//                .filter(p -> "SUBMITTED".equals(p.getStatus())).collect(Collectors.toList());
//            
//            double totalScore = formulaUsed != null ? 
//                calculateTotalScoreWithFormula(submittedProviders, formulaUsed) : 
//                calculateTotalScore(submittedProviders, formTemplate);
//            
//            String ratingLabel = ratingScaleService.getRatingByScore(totalScore);
//            String recommendation = ratingScaleService.getRecommendationByScore(totalScore);
//            List<String> criteriaList = parseCriteriaList(formTemplate);
//            
//            Map<String, String> ratingScaleMap = new LinkedHashMap<>();
//            if (formTemplate != null && formTemplate.getRatingScale() != null) {
//                try { ratingScaleMap = objectMapper.readValue(formTemplate.getRatingScale(), new TypeReference<Map<String, String>>() {}); } catch (Exception e) {}
//            }
//            
//            //List<Map<String, Object>> scoreRanges = ratingScaleService.getRangesByType("FEEDBACK_360");
//            List<String> ratingValues = new ArrayList<>(ratingScaleMap.keySet());
//            
//            // DYNAMIC UI CALCULATIONS (Keeps your column logic but improves UX)
//            int ratingCount = Math.max(ratingValues.size(), 1);
//            int cbWidth = ratingCount > 6 ? 22 : 26; // Smaller boxes if scale is 7-10
//            int ratingColWidth = (cbWidth * ratingCount) + 20;
//            int criteriaColWidth = 555 - 25 - ratingColWidth - 180;
//            
//            double totalPoints = 0; int totalQuestions = 0;
//            for (Feedback360ProviderEntity p : submittedProviders) {
//                Optional<Feedback360ResponseEntity> rOpt = responseRepository.findByProviderRecordId(p.getId());
//                if (rOpt.isPresent() && rOpt.get().getRatings() != null) {
//                    try {
//                        Map<String, Object> ratings = objectMapper.readValue(rOpt.get().getRatings(), new TypeReference<Map<String, Object>>() {});
//                        for (Object v : ratings.values()) {
//                            if (v instanceof Number && ((Number)v).doubleValue() > 0) { totalPoints += ((Number)v).doubleValue(); totalQuestions++; }
//                        }
//                    } catch (Exception e) {}
//                }
//            }
//            double avgRating = totalQuestions > 0 ? totalPoints / totalQuestions : 0;
//            int maxRating = Math.max(ratingValues.size(), 5);
//            
//            java.time.format.DateTimeFormatter df = java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy");
//            String startDate = cycle.getStartDate() != null ? cycle.getStartDate().format(df) : "N/A";
//            String endDate = cycle.getEndDate() != null ? cycle.getEndDate().format(df) : "N/A";
//            String genDate = java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"));
//            
//            StringBuilder html = new StringBuilder();
//            html.append("<!DOCTYPE html><html xmlns=\"http://www.w3.org/1999/xhtml\"><head><meta charset=\"UTF-8\"/><title>360 Feedback Report</title>");
//            html.append("<style>");
//            html.append("*{margin:0;padding:0;}");
//            // Improved Base Typography
//            html.append("body{font-family:'Helvetica',Arial,sans-serif;margin:30px;color:#2d3748;font-size:13px;line-height:1.5;}");
//            
//            // Header Upgrade
//            html.append(".rpt-header{background:#044f76;color:white;padding:30px;text-align:center;margin-bottom:25px;border-radius:10px;}");
//            html.append(".rpt-header h1{margin:0;font-size:26px;font-weight:700;letter-spacing:0.5px;}");
//            html.append(".rpt-header .sub{font-size:14px;opacity:0.8;margin-top:5px;}");
//            html.append(".conf-badge{display:inline-block;background:rgba(255,255,255,0.15);padding:4px 18px;border-radius:20px;font-size:10px;margin-top:10px;text-transform:uppercase;letter-spacing:1px;border:1px solid rgba(255,255,255,0.3);}");
//            
//            // Card Upgrade
//            html.append(".card{background:#fff;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:20px;overflow:hidden;page-break-inside:avoid;box-shadow:0 2px 4px rgba(0,0,0,0.02);}");
//            html.append(".card-hdr{background:#f8fafc;padding:14px 20px;border-bottom:2px solid #044f76;}");
//            html.append(".card-hdr h3{font-size:15px;color:#044f76;font-weight:700;margin:0;}");
//            html.append(".card-body{padding:20px;}");
//            
//            // Info Grid
//            html.append(".info-grid{width:100%;border-collapse:collapse;border:none;}");
//            html.append(".info-grid td{width:33%;padding:6px 10px;border:none;vertical-align:top;}");
//            html.append(".info-lbl{font-size:10px;color:#718096;text-transform:uppercase;letter-spacing:0.5px;font-weight:700;}");
//            html.append(".info-val{font-size:13px;color:#1a202c;font-weight:600;margin-top:2px;}");
//            
//            // Score Section
//            html.append(".score-section{text-align:center;padding:25px 0;background:#fdfdfd;}");
//            html.append(".score-big{font-size:62px;font-weight:800;line-height:1;letter-spacing:-2px;}");
//            html.append(".score-label{font-size:20px;font-weight:700;margin-top:10px;}");
//            html.append(".score-rec{font-size:12px;color:#4a5568;margin-top:6px;max-width:80%;margin-left:auto;margin-right:auto;}");
//            
//            // Calculation Box
//            html.append(".formula-box{background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:15px 20px;margin:0 20px 20px 20px;}");
//            html.append(".f-title{font-size:11px;font-weight:700;color:#0369a1;margin-bottom:6px;}");
//            html.append(".f-text{font-size:11px;color:#0c4a6e;line-height:1.6;}");
//            
//            // Data Tables
//            html.append("table.data-table{width:100%;border-collapse:collapse;font-size:11px;}");
//            html.append("table.data-table th{background:#334155;color:white;padding:12px;text-align:left;font-weight:600;}");
//            html.append("table.data-table td{padding:12px;border-bottom:1px solid #edf2f7;vertical-align:middle;}");
//            html.append("table.data-table tr.z-row td{background:#f8fafc;}");
//            
//            // Rating Checkboxes (Improved for 8+ ratings)
//            html.append(".cb-wrap{display:inline-table;border-collapse:separate;border-spacing:3px;margin:0;vertical-align:middle;}");
//            html.append(".cb-wrap td{width:").append(cbWidth).append("px;height:").append(cbWidth).append("px;text-align:center;font-size:11px;font-weight:bold;padding:0;border:1px solid #cbd5e0;border-radius:4px;}");
//            html.append(".cb-on{border-color:#044f76!important;background:#044f76!important;color:white!important;}");
//            html.append(".cb-off{border-color:#e2e8f0!important;background:white!important;color:#a0aec0!important;}");
//            
//            // Comments UI
//            html.append(".comment-box{background:#fff;border-left:4px solid #044f76;padding:10px 15px;margin:5px 0;font-size:11px;color:#4a5568;border-radius:0 6px 6px 0;box-shadow:inset 0 0 5px rgba(0,0,0,0.02);font-style:italic;}");
//            html.append(".footer-section{text-align:center;padding:25px;font-size:10px;color:#a0aec0;border-top:1px solid #edf2f7;margin-top:30px;}");
//            
//            // Colors
//            html.append(".c-green{color:#10b981;}.c-blue{color:#3b82f6;}.c-yellow{color:#f59e0b;}.c-orange{color:#f97316;}.c-red{color:#ef4444;}");
//            html.append(".badge-anon{background:#fef3c7;color:#92400e;padding:2px 8px;border-radius:10px;font-size:9px;}");
//            html.append("</style></head><body>");
//            
//            // --- HEADER ---
//            html.append("<div class='rpt-header'>");
//            html.append("<h1>").append(escapeHtml(formTemplate != null ? formTemplate.getName() : "360° Feedback Assessment")).append("</h1>");
//            html.append("<div class='sub'>ACE Data Systems Ltd.</div>");
//            html.append("<div class='conf-badge'>Confidential Report</div>");
//            html.append("</div>");
//            
//            // --- EMPLOYEE INFO ---
//            html.append("<div class='card'>");
//            html.append("<div class='card-hdr'><h3>Employee Information</h3></div>");
//            html.append("<div class='card-body'>");
//            html.append("<table class='info-grid'><tr>");
//            html.append("<td><div class='info-lbl'>Name</div><div class='info-val'>").append(escapeHtml(employee.getStaffName())).append("</div></td>");
//            html.append("<td><div class='info-lbl'>Employee ID</div><div class='info-val'>").append(escapeHtml(employee.getStaffNo())).append("</div></td>");
//            html.append("<td><div class='info-lbl'>Position</div><div class='info-val'>").append(employee.getPosition() != null ? escapeHtml(employee.getPosition().getName()) : "—").append("</div></td>");
//            html.append("</tr><tr>");
//            html.append("<td><div class='info-lbl'>Department</div><div class='info-val'>").append(employee.getDepartment() != null ? escapeHtml(employee.getDepartment().getName()) : "—").append("</div></td>");
//            html.append("<td><div class='info-lbl'>Cycle</div><div class='info-val'>").append(escapeHtml(cycle.getName())).append("</div></td>");
//            html.append("<td><div class='info-lbl'>Period</div><div class='info-val'>").append(startDate).append(" - ").append(endDate).append("</div></td>");
//            html.append("</tr></table>");
//            html.append("</div></div>");
//            
//            // --- OVERALL SCORE ---
//            String sc = totalScore>=86?"c-green":totalScore>=71?"c-blue":totalScore>=60?"c-yellow":totalScore>=40?"c-orange":"c-red";
//            html.append("<div class='card'>");
//            html.append("<div class='card-hdr'><h3>Overall Performance Score</h3></div>");
//            html.append("<div class='score-section'>");
//            html.append("<div class='score-big ").append(sc).append("'>").append(String.format("%.1f%%", totalScore)).append("</div>");
//            html.append("<div class='score-label'>").append(ratingLabel != null ? escapeHtml(ratingLabel) : "Not Rated").append("</div>");
//            if (recommendation != null && !recommendation.isEmpty())
//                html.append("<div class='score-rec'>").append(escapeHtml(recommendation)).append("</div>");
//            html.append("</div>");
//            html.append("<div class='formula-box'>");
//            html.append("<div class='f-title'>Calculation Summary</div>");
//            html.append("<div class='f-text'>");
//            html.append("Average Rating: <b>").append(String.format("%.2f", avgRating)).append(" / ").append(maxRating).append("</b> (Points: ").append(String.format("%.0f", totalPoints)).append(")<br/>");
//            html.append("Final Calculated Score: (").append(String.format("%.2f", avgRating)).append(" / ").append(maxRating).append(") x 100 = <b>").append(String.format("%.1f%%", totalScore)).append("</b>");
//            html.append("</div></div></div>");
//            
//            // --- FEEDBACK LOOP ---
//            List<Feedback360ResultDetailDTO.Comment> allComments = extractAllComments(submittedProviders, formTemplate, formulaUsed);
//            Map<String, List<Feedback360ResultDetailDTO.Comment>> groups = new LinkedHashMap<>();
//            for (Feedback360ResultDetailDTO.Comment c : allComments) {
//                String key = c.getRole() + "|" + (c.getProviderStaffNo() != null ? c.getProviderStaffNo() : "unknown");
//                groups.computeIfAbsent(key, k -> new ArrayList<>()).add(c);
//            }
//            
//            int pi = 0;
//            for (Map.Entry<String, List<Feedback360ResultDetailDTO.Comment>> entry : groups.entrySet()) {
//                pi++;
//                List<Feedback360ResultDetailDTO.Comment> pcs = entry.getValue();
//                if (pcs.isEmpty()) continue;
//                Feedback360ResultDetailDTO.Comment fc = pcs.get(0);
//                boolean isSelf = "SELF".equalsIgnoreCase(fc.getRole());
//                boolean anon = !isAdminUser && !isSelf;
//                Double ps = fc.getProviderScore();
//                
//                html.append("<div class='card'>");
//                html.append("<div class='card-hdr'><h3>Source #").append(pi);
//                if (isSelf || (!anon && isAdminUser)) html.append(" - ").append(escapeHtml(fc.getProviderName()));
//                else html.append(" <span class='badge-anon'>Anonymous Provider</span>");
//                html.append("</h3></div>");
//                
//                html.append("<div class='card-body' style='padding:0;'>"); // No padding to let table hit edges
//                
//                if (ps != null) {
//                    String psc = ps>=86?"c-green":ps>=71?"c-blue":ps>=60?"c-yellow":ps>=40?"c-orange":"c-red";
//                    html.append("<div style='padding:15px; text-align:right; font-size:16px; font-weight:700;' class='").append(psc).append("'>Respondent Score: ").append(String.format("%.1f%%", ps)).append("</div>");
//                }
//                
//                html.append("<table class='data-table'>");
//                html.append("<tr><th style='width:30px; text-align:center;'>#</th><th style='width:").append(criteriaColWidth).append("px;'>Criteria</th><th style='width:").append(ratingColWidth).append("px;text-align:center;'>Rating</th><th>Remarks</th></tr>");
//                
//                for (int i = 0; i < criteriaList.size(); i++) {
//                    String cn = criteriaList.get(i);
//                    Feedback360ResultDetailDTO.Comment cc = pcs.stream()
//                        .filter(c -> "CRITERIA".equals(c.getCommentType()) && cn.equals(c.getCriteriaName()))
//                        .findFirst().orElse(null);
//                    
//                    html.append("<tr class='").append(i%2==1?"z-row":"").append("'>");
//                    html.append("<td style='text-align:center;'>").append(i+1).append("</td>");
//                    html.append("<td><b>").append(escapeHtml(cn)).append("</b></td>");
//                    html.append("<td style='text-align:center;'>");
//                    
//                    html.append("<table class='cb-wrap'><tr>");
//                    for (String rv : ratingValues) {
//                        boolean checked = cc != null && cc.getRating() != null && Math.round(cc.getRating()) == Integer.parseInt(rv);
//                        html.append("<td class='").append(checked?"cb-on":"cb-off").append("'>").append(rv).append("</td>");
//                    }
//                    html.append("</tr></table></td>");
//                    
//                    html.append("<td>");
//                    if (cc != null && cc.getComment() != null && !cc.getComment().isEmpty())
//                        html.append("<div class='comment-box'>").append(escapeHtml(cc.getComment())).append("</div>");
//                    else html.append("<span style='color:#cbd5e0;'>—</span>");
//                    html.append("</td></tr>");
//                }
//                html.append("</table>");
//                
//                // Additional Comments
//                Feedback360ResultDetailDTO.Comment ac = pcs.stream().filter(c -> "ADDITIONAL".equals(c.getCommentType())).findFirst().orElse(null);
//                if (ac != null && ac.getComment() != null && !ac.getComment().isEmpty()) {
//                    html.append("<div style='padding:15px 20px; border-top:1px solid #edf2f7;'>");
//                    html.append("<div style='font-size:11px; font-weight:700; color:#334155; margin-bottom:5px;'>Overall Remarks:</div>");
//                    html.append("<div class='comment-box'>").append(escapeHtml(ac.getComment())).append("</div></div>");
//                }
//                html.append("</div></div>");
//            }
//            
//            // --- REFERENCE SCALES ---
//            html.append("<div class='card'>");
//            html.append("<div class='card-hdr'><h3>Rating Scale Definitions</h3></div>");
//            html.append("<table class='data-table'>");
//            html.append("<tr><th style='width:80px; text-align:center;'>Rating</th><th>Definition</th></tr>");
//            for (Map.Entry<String, String> e : ratingScaleMap.entrySet())
//                html.append("<tr><td style='text-align:center; font-weight:bold;'>").append(e.getKey()).append("</td><td>").append(escapeHtml(e.getValue())).append("</td></tr>");
//            html.append("</table></div>");
//            
//            html.append("<div class='footer-section'><p>Report Generated on ").append(genDate).append("</p><p>ACE Data Systems - Performance Management System</p><p>Internal Use Only - Highly Confidential</p></div>");
//            html.append("</body></html>");
//         // Audit log the report generation
//            try {
//                UserEntity currentUser = getCurrentUser();
//                auditLogService.logWithDetails(
//                    currentUser,
//                    "FEEDBACK_360_RESULT",
//                    "GENERATE_REPORT",
//                    employeeId,
//                    null,
//                    "Report generated for employee: " + employee.getStaffName() + 
//                    " | Cycle: " + cycle.getName() + 
//                    " | Score: " + String.format("%.1f%%", totalScore),
//                    "360° Feedback Report generated"
//                );
//            } catch (Exception auditEx) {
//                log.warn("Failed to log report generation audit: {}", auditEx.getMessage());
//            }
//            return convertHtmlToPdf(html.toString());
//        } catch (Exception e) {
//            log.error("Report Failure", e);
//            throw new RuntimeException("Failed to generate report: " + e.getMessage());
//        }
//    }
    
    
    public byte[] generateReport(Long employeeId, Long cycleId) {
        try {
            UserEntity employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
            Feedback360CycleEntity cycle = cycleRepository.findById(cycleId)
                .orElseThrow(() -> new RuntimeException("Cycle not found"));
            Feedback360FormEntity formTemplate = cycle.getFormTemplate();
            
            boolean isAdminUser = false;
            try { UserEntity cu = getCurrentUser(); isAdminUser = checkIsAdmin(cu); } catch (Exception e) {}
            
            
            Feedback360FormVersionEntity currentVersion = null;
            FormulaConfigEntity formulaUsed = null;
            RatingScaleEntity ratingScaleUsed = null;
            
            if (formTemplate != null) {
                currentVersion = formVersionRepository.findLatestVersion(formTemplate.getId()).orElse(null);
                if (currentVersion != null) {
                    formulaUsed = currentVersion.getFormula();
                    ratingScaleUsed = currentVersion.getRatingScaleEntity();
                }
            }
            List<Feedback360ProviderEntity> providers = providerRepository.findByRevieweeIdAndCycleId(employeeId, cycleId);
            List<Feedback360ProviderEntity> submittedProviders = providers.stream()
                .filter(p -> "SUBMITTED".equals(p.getStatus())).collect(Collectors.toList());
            
            double totalScore = formulaUsed != null ? 
                calculateTotalScoreWithFormula(submittedProviders, formulaUsed) : 
                calculateTotalScore(submittedProviders, formTemplate);
            
            // ✅ Get rating and recommendation from the form's rating scale
            String ratingLabel = null;
            String recommendation = null;
            
            if (ratingScaleUsed != null) {
                ratingLabel = getRatingFromScale(totalScore, ratingScaleUsed);
                recommendation = getRecommendationFromScale(totalScore, ratingScaleUsed);
            } else if (formTemplate != null && formTemplate.getRatingScale() != null) {
                try {
                    Map<String, Object> scaleDefinition = objectMapper.readValue(
                        formTemplate.getRatingScale(), 
                        new TypeReference<Map<String, Object>>() {}
                    );
                    ratingLabel = getRatingFromScaleDefinition(totalScore, scaleDefinition);
                    recommendation = getRecommendationFromScaleDefinition(totalScore, scaleDefinition);
                } catch (Exception e) {
                    log.warn("Failed to parse inline rating scale", e);
                    ratingLabel = "Not Rated";
                    recommendation = "No Recommendation";
                }
            } else {
                ratingLabel = "Not Rated";
                recommendation = "No Recommendation";
            }
            
            List<String> criteriaList = parseCriteriaList(formTemplate);
            
            Map<String, String> ratingScaleMap = new LinkedHashMap<>();
            if (formTemplate != null && formTemplate.getRatingScale() != null) {
                try { 
                    ratingScaleMap = objectMapper.readValue(formTemplate.getRatingScale(), new TypeReference<Map<String, String>>() {}); 
                } catch (Exception e) {}
            }
            
            List<String> ratingValues = new ArrayList<>(ratingScaleMap.keySet());
            
            // DYNAMIC UI CALCULATIONS
            int ratingCount = Math.max(ratingValues.size(), 1);
            int cbWidth = ratingCount > 6 ? 22 : 26;
            int ratingColWidth = (cbWidth * ratingCount) + 20;
            int criteriaColWidth = 555 - 25 - ratingColWidth - 180;
            
            double totalPoints = 0; 
            int totalQuestions = 0;
            for (Feedback360ProviderEntity p : submittedProviders) {
                Optional<Feedback360ResponseEntity> rOpt = responseRepository.findByProviderRecordId(p.getId());
                if (rOpt.isPresent() && rOpt.get().getRatings() != null) {
                    try {
                        Map<String, Object> ratings = objectMapper.readValue(rOpt.get().getRatings(), new TypeReference<Map<String, Object>>() {});
                        for (Object v : ratings.values()) {
                            if (v instanceof Number && ((Number)v).doubleValue() > 0) { 
                                totalPoints += ((Number)v).doubleValue(); 
                                totalQuestions++; 
                            }
                        }
                    } catch (Exception e) {}
                }
            }
            double avgRating = totalQuestions > 0 ? totalPoints / totalQuestions : 0;
            int maxRating = Math.max(ratingValues.size(), 5);
            
            java.time.format.DateTimeFormatter df = java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy");
            String startDate = cycle.getStartDate() != null ? cycle.getStartDate().format(df) : "N/A";
            String endDate = cycle.getEndDate() != null ? cycle.getEndDate().format(df) : "N/A";
            String genDate = java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"));
            
            StringBuilder html = new StringBuilder();
            html.append("<!DOCTYPE html><html xmlns=\"http://www.w3.org/1999/xhtml\"><head><meta charset=\"UTF-8\"/><title>360 Feedback Report</title>");
            html.append("<style>");
            html.append("*{margin:0;padding:0;}");
            html.append("body{font-family:'Helvetica',Arial,sans-serif;margin:30px;color:#2d3748;font-size:13px;line-height:1.5;}");
            html.append(".rpt-header{background:#044f76;color:white;padding:30px;text-align:center;margin-bottom:25px;border-radius:10px;}");
            html.append(".rpt-header h1{margin:0;font-size:26px;font-weight:700;letter-spacing:0.5px;}");
            html.append(".rpt-header .sub{font-size:14px;opacity:0.8;margin-top:5px;}");
            html.append(".conf-badge{display:inline-block;background:rgba(255,255,255,0.15);padding:4px 18px;border-radius:20px;font-size:10px;margin-top:10px;text-transform:uppercase;letter-spacing:1px;border:1px solid rgba(255,255,255,0.3);}");
            html.append(".card{background:#fff;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:20px;overflow:hidden;page-break-inside:avoid;box-shadow:0 2px 4px rgba(0,0,0,0.02);}");
            html.append(".card-hdr{background:#f8fafc;padding:14px 20px;border-bottom:2px solid #044f76;}");
            html.append(".card-hdr h3{font-size:15px;color:#044f76;font-weight:700;margin:0;}");
            html.append(".card-body{padding:20px;}");
            html.append(".info-grid{width:100%;border-collapse:collapse;border:none;}");
            html.append(".info-grid td{width:33%;padding:6px 10px;border:none;vertical-align:top;}");
            html.append(".info-lbl{font-size:10px;color:#718096;text-transform:uppercase;letter-spacing:0.5px;font-weight:700;}");
            html.append(".info-val{font-size:13px;color:#1a202c;font-weight:600;margin-top:2px;}");
            html.append(".score-section{text-align:center;padding:25px 0;background:#fdfdfd;}");
            html.append(".score-big{font-size:62px;font-weight:800;line-height:1;letter-spacing:-2px;}");
            html.append(".score-label{font-size:20px;font-weight:700;margin-top:10px;}");
            html.append(".score-rec{font-size:12px;color:#4a5568;margin-top:6px;max-width:80%;margin-left:auto;margin-right:auto;}");
            html.append(".formula-box{background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:15px 20px;margin:0 20px 20px 20px;}");
            html.append(".f-title{font-size:11px;font-weight:700;color:#0369a1;margin-bottom:6px;}");
            html.append(".f-text{font-size:11px;color:#0c4a6e;line-height:1.6;}");
            html.append("table.data-table{width:100%;border-collapse:collapse;font-size:11px;}");
            html.append("table.data-table th{background:#334155;color:white;padding:12px;text-align:left;font-weight:600;}");
            html.append("table.data-table td{padding:12px;border-bottom:1px solid #edf2f7;vertical-align:middle;}");
            html.append("table.data-table tr.z-row td{background:#f8fafc;}");
            html.append(".cb-wrap{display:inline-table;border-collapse:separate;border-spacing:3px;margin:0;vertical-align:middle;}");
            html.append(".cb-wrap td{width:").append(cbWidth).append("px;height:").append(cbWidth).append("px;text-align:center;font-size:11px;font-weight:bold;padding:0;border:1px solid #cbd5e0;border-radius:4px;}");
            html.append(".cb-on{border-color:#044f76!important;background:#044f76!important;color:white!important;}");
            html.append(".cb-off{border-color:#e2e8f0!important;background:white!important;color:#a0aec0!important;}");
            html.append(".comment-box{background:#fff;border-left:4px solid #044f76;padding:10px 15px;margin:5px 0;font-size:11px;color:#4a5568;border-radius:0 6px 6px 0;box-shadow:inset 0 0 5px rgba(0,0,0,0.02);font-style:italic;}");
            html.append(".footer-section{text-align:center;padding:25px;font-size:10px;color:#a0aec0;border-top:1px solid #edf2f7;margin-top:30px;}");
            html.append(".c-green{color:#10b981;}.c-blue{color:#3b82f6;}.c-yellow{color:#f59e0b;}.c-orange{color:#f97316;}.c-red{color:#ef4444;}");
            html.append(".badge-anon{background:#fef3c7;color:#92400e;padding:2px 8px;border-radius:10px;font-size:9px;}");
            html.append("</style></head><body>");
            
            // --- HEADER ---
            html.append("<div class='rpt-header'>");
            html.append("<h1>").append(escapeHtml(formTemplate != null ? formTemplate.getName() : "360° Feedback Assessment")).append("</h1>");
            html.append("<div class='sub'>ACE Data Systems Ltd.</div>");
            html.append("<div class='conf-badge'>Confidential Report</div>");
            html.append("</div>");
            
            // --- EMPLOYEE INFO ---
            html.append("<div class='card'>");
            html.append("<div class='card-hdr'><h3>Employee Information</h3></div>");
            html.append("<div class='card-body'>");
            html.append("<table class='info-grid'><tr>");
            html.append("<td><div class='info-lbl'>Name</div><div class='info-val'>").append(escapeHtml(employee.getStaffName())).append("</div></td>");
            html.append("<td><div class='info-lbl'>Employee ID</div><div class='info-val'>").append(escapeHtml(employee.getStaffNo())).append("</div></td>");
            html.append("<td><div class='info-lbl'>Position</div><div class='info-val'>").append(employee.getPosition() != null ? escapeHtml(employee.getPosition().getName()) : "—").append("</div></td>");
            html.append("</tr>");
            html.append("<tr><td><div class='info-lbl'>Department</div><div class='info-val'>").append(employee.getDepartment() != null ? escapeHtml(employee.getDepartment().getName()) : "—").append("</div></td>");
            html.append("<td><div class='info-lbl'>Cycle</div><div class='info-val'>").append(escapeHtml(cycle.getName())).append("</div></td>");
            html.append("<td><div class='info-lbl'>Period</div><div class='info-val'>").append(startDate).append(" - ").append(endDate).append("</div></td>");
            html.append("</tr></table>");
            html.append("</div></div>");
            
            // --- OVERALL SCORE ---
            String sc = totalScore>=86?"c-green":totalScore>=71?"c-blue":totalScore>=60?"c-yellow":totalScore>=40?"c-orange":"c-red";
            html.append("<div class='card'>");
            html.append("<div class='card-hdr'><h3>Overall Performance Score</h3></div>");
            html.append("<div class='score-section'>");
            html.append("<div class='score-big ").append(sc).append("'>").append(String.format("%.1f%%", totalScore)).append("</div>");
            html.append("<div class='score-label'>").append(ratingLabel != null ? escapeHtml(ratingLabel) : "Not Rated").append("</div>");
            if (recommendation != null && !recommendation.isEmpty())
                html.append("<div class='score-rec'>").append(escapeHtml(recommendation)).append("</div>");
            html.append("</div>");
            html.append("<div class='formula-box'>");
            html.append("<div class='f-title'>Calculation Summary</div>");
            html.append("<div class='f-text'>");
            html.append("Average Rating: <b>").append(String.format("%.2f", avgRating)).append(" / ").append(maxRating).append("</b> (Points: ").append(String.format("%.0f", totalPoints)).append(")<br/>");
            html.append("Final Calculated Score: (").append(String.format("%.2f", avgRating)).append(" / ").append(maxRating).append(") x 100 = <b>").append(String.format("%.1f%%", totalScore)).append("</b>");
            html.append("</div></div></div>");
            
            // --- FEEDBACK LOOP ---
            List<Feedback360ResultDetailDTO.Comment> allComments = extractAllComments(submittedProviders, formTemplate, formulaUsed);
            Map<String, List<Feedback360ResultDetailDTO.Comment>> groups = new LinkedHashMap<>();
            for (Feedback360ResultDetailDTO.Comment c : allComments) {
                String key = c.getRole() + "|" + (c.getProviderStaffNo() != null ? c.getProviderStaffNo() : "unknown");
                groups.computeIfAbsent(key, k -> new ArrayList<>()).add(c);
            }
            
            int pi = 0;
            for (Map.Entry<String, List<Feedback360ResultDetailDTO.Comment>> entry : groups.entrySet()) {
                pi++;
                List<Feedback360ResultDetailDTO.Comment> pcs = entry.getValue();
                if (pcs.isEmpty()) continue;
                Feedback360ResultDetailDTO.Comment fc = pcs.get(0);
                boolean isSelf = "SELF".equalsIgnoreCase(fc.getRole());
                boolean anon = !isAdminUser && !isSelf;
                Double ps = fc.getProviderScore();
                
                html.append("<div class='card'>");
                html.append("<div class='card-hdr'><h3>Source #").append(pi);
                if (isSelf || (!anon && isAdminUser)) html.append(" - ").append(escapeHtml(fc.getProviderName()));
                else html.append(" <span class='badge-anon'>Anonymous Provider</span>");
                html.append("</h3></div>");
                
                html.append("<div class='card-body' style='padding:0;'>");
                
                if (ps != null) {
                    String psc = ps>=86?"c-green":ps>=71?"c-blue":ps>=60?"c-yellow":ps>=40?"c-orange":"c-red";
                    html.append("<div style='padding:15px; text-align:right; font-size:16px; font-weight:700;' class='").append(psc).append("'>Respondent Score: ").append(String.format("%.1f%%", ps)).append("</div>");
                }
                
                html.append("<table class='data-table'>");
                html.append("<tr><th style='width:30px; text-align:center;'>#</th><th style='width:").append(criteriaColWidth).append("px;'>Criteria</th><th style='width:").append(ratingColWidth).append("px;text-align:center;'>Rating</th><th>Remarks</th></tr>");
                
                for (int i = 0; i < criteriaList.size(); i++) {
                    String cn = criteriaList.get(i);
                    Feedback360ResultDetailDTO.Comment cc = pcs.stream()
                        .filter(c -> "CRITERIA".equals(c.getCommentType()) && cn.equals(c.getCriteriaName()))
                        .findFirst().orElse(null);
                    
                    html.append("<tr class='").append(i%2==1?"z-row":"").append("'>");
                    html.append("<td style='text-align:center;'>").append(i+1).append("</td>");
                    html.append("<td><b>").append(escapeHtml(cn)).append("</b></td>");
                    html.append("<td style='text-align:center;'>");
                    
                    html.append("<table class='cb-wrap'><tr>");
                    for (String rv : ratingValues) {
                        boolean checked = cc != null && cc.getRating() != null && Math.round(cc.getRating()) == Integer.parseInt(rv);
                        html.append("<td class='").append(checked?"cb-on":"cb-off").append("'>").append(rv).append("</td>");
                    }
                    html.append("</tr></table></td>");
                    
                    html.append("<td>");
                    if (cc != null && cc.getComment() != null && !cc.getComment().isEmpty())
                        html.append("<div class='comment-box'>").append(escapeHtml(cc.getComment())).append("</div>");
                    else html.append("<span style='color:#cbd5e0;'>—</span>");
                    html.append("</td></tr>");
                }
                html.append("</table>");
                
                // Additional Comments
                Feedback360ResultDetailDTO.Comment ac = pcs.stream().filter(c -> "ADDITIONAL".equals(c.getCommentType())).findFirst().orElse(null);
                if (ac != null && ac.getComment() != null && !ac.getComment().isEmpty()) {
                    html.append("<div style='padding:15px 20px; border-top:1px solid #edf2f7;'>");
                    html.append("<div style='font-size:11px; font-weight:700; color:#334155; margin-bottom:5px;'>Overall Remarks:</div>");
                    html.append("<div class='comment-box'>").append(escapeHtml(ac.getComment())).append("</div></div>");
                }
                html.append("</div></div>");
            }
            
            // --- REFERENCE SCALES ---
            html.append("<div class='card'>");
            html.append("<div class='card-hdr'><h3>Rating Scale Definitions</h3></div>");
            html.append("<table class='data-table'>");
            html.append("<tr><th style='width:80px; text-align:center;'>Rating</th><th>Definition</th></tr>");
            for (Map.Entry<String, String> e : ratingScaleMap.entrySet())
                html.append("<tr><td style='text-align:center; font-weight:bold;'>").append(e.getKey()).append("</td><td>").append(escapeHtml(e.getValue())).append("</td></tr>");
            html.append("</table></div>");
            
            html.append("<div class='footer-section'><p>Report Generated on ").append(genDate).append("</p><p>ACE Data Systems - Performance Management System</p><p>Internal Use Only - Highly Confidential</p></div>");
            html.append("</body></html>");
            
            // Audit log the report generation
            try {
                UserEntity currentUser = getCurrentUser();
                auditLogService.logWithDetails(
                    currentUser,
                    "FEEDBACK_360_RESULT",
                    "GENERATE_REPORT",
                    employeeId,
                    null,
                    "Report generated for employee: " + employee.getStaffName() + 
                    " | Cycle: " + cycle.getName() + 
                    " | Score: " + String.format("%.1f%%", totalScore) +
                    " | Rating: " + ratingLabel,
                    "360° Feedback Report generated"
                );
            } catch (Exception auditEx) {
                log.warn("Failed to log report generation audit: {}", auditEx.getMessage());
            }
            
            return convertHtmlToPdf(html.toString());
        } catch (Exception e) {
            log.error("Report Failure", e);
            throw new RuntimeException("Failed to generate report: " + e.getMessage());
        }
    }


    private String escapeHtml(String text) {
        if (text == null) return "";
        return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            .replace("\"", "&quot;").replace("'", "&#39;").replace("\n", "<br/>");
    }

    private byte[] convertHtmlToPdf(String html) {
        try {
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            ITextRenderer renderer = new ITextRenderer();
            renderer.setDocumentFromString(html);
            renderer.layout();
            renderer.createPDF(outputStream);
            byte[] pdfBytes = outputStream.toByteArray();
            log.info("PDF Size: {} bytes", pdfBytes.length);
            return pdfBytes;
        } catch (Exception e) {
            log.error("PDF failed: {}", e.getMessage());
            return html.getBytes(StandardCharsets.UTF_8);
        }
    }
}