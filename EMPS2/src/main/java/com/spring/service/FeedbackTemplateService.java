package com.spring.service;

import com.spring.dto.FeedbackTemplateRequestDTO;
import com.spring.dto.FeedbackTemplateResponseDTO;
import com.spring.dto.FeedbackTemplateUsageDTO;
import com.spring.model.FeedbackTemplateEntity;
import com.spring.model.UserEntity;
import com.spring.repository.FeedbackTemplateRepository;
import com.spring.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class FeedbackTemplateService {

    private final FeedbackTemplateRepository templateRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    // ==================== CREATE TEMPLATE ====================
    @Transactional
    public FeedbackTemplateResponseDTO createTemplate(Long adminId, FeedbackTemplateRequestDTO request) {
        UserEntity admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        FeedbackTemplateEntity template = new FeedbackTemplateEntity();
        template.setTitle(request.getTitle());
        template.setSuggestedContent(request.getSuggestedContent());
        template.setType(request.getType());
        template.setUsageCount(0);
        template.setCreatedByAdmin(admin);
        template.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);
        template.setIsDeleted(false);

        FeedbackTemplateEntity saved = templateRepository.save(template);
        log.info("📝 Template created: {} by admin {}", saved.getTitle(), admin.getStaffName());

        // Audit log
        auditLogService.logMeetingAudit(
            adminId,
            "FEEDBACK_TEMPLATE",
            "CREATE",
            saved.getId(),
            null,
            saved.getTitle(),
            "Admin created feedback template: " + saved.getTitle()
        );

        return convertToDTO(saved);
    }

    // ==================== GET ALL TEMPLATES (Admin) ====================
    public Page<FeedbackTemplateResponseDTO> getAllTemplates(int page, int size, String type, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        
        if (search != null && !search.isEmpty()) {
            return templateRepository.searchTemplates(search, pageable).map(this::convertToDTO);
        }
        if (type != null && !type.isEmpty()) {
            return templateRepository.findByType(type, pageable).map(this::convertToDTO);
        }
        return templateRepository.findAllActive(pageable).map(this::convertToDTO);
    }

    // ==================== GET ACTIVE TEMPLATES (for Manager dropdown) ====================
    public List<FeedbackTemplateResponseDTO> getActiveTemplates() {
        return templateRepository.findActiveTemplates().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // ==================== GET SINGLE TEMPLATE ====================
    public FeedbackTemplateResponseDTO getTemplateById(Long id) {
        FeedbackTemplateEntity template = templateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Template not found"));
        if (template.getIsDeleted()) {
            throw new RuntimeException("Template has been deleted");
        }
        return convertToDTO(template);
    }

    // ==================== UPDATE TEMPLATE ====================
    @Transactional
    public FeedbackTemplateResponseDTO updateTemplate(Long adminId, Long templateId, FeedbackTemplateRequestDTO request) {
        FeedbackTemplateEntity template = templateRepository.findById(templateId)
                .orElseThrow(() -> new RuntimeException("Template not found"));

        template.setTitle(request.getTitle());
        template.setSuggestedContent(request.getSuggestedContent());
        template.setType(request.getType());
        template.setIsActive(request.getIsActive() != null ? request.getIsActive() : template.getIsActive());

        FeedbackTemplateEntity updated = templateRepository.save(template);
        log.info("✏️ Template updated: {} by admin {}", updated.getTitle(), adminId);

        auditLogService.logMeetingAudit(
            adminId,
            "FEEDBACK_TEMPLATE",
            "UPDATE",
            templateId,
            null,
            updated.getTitle(),
            "Admin updated feedback template"
        );

        return convertToDTO(updated);
    }

    // ==================== DUPLICATE TEMPLATE ====================
    @Transactional
    public FeedbackTemplateResponseDTO duplicateTemplate(Long adminId, Long templateId) {
        FeedbackTemplateEntity original = templateRepository.findById(templateId)
                .orElseThrow(() -> new RuntimeException("Template not found"));

        UserEntity admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        FeedbackTemplateEntity duplicate = new FeedbackTemplateEntity();
        duplicate.setTitle(original.getTitle() + " (Copy)");
        duplicate.setSuggestedContent(original.getSuggestedContent());
        duplicate.setType(original.getType());
        duplicate.setUsageCount(0);
        duplicate.setCreatedByAdmin(admin);
        duplicate.setIsActive(true);
        duplicate.setIsDeleted(false);

        FeedbackTemplateEntity saved = templateRepository.save(duplicate);
        log.info("📋 Template duplicated: {} -> {}", original.getTitle(), saved.getTitle());

        auditLogService.logMeetingAudit(
            adminId,
            "FEEDBACK_TEMPLATE",
            "DUPLICATE",
            saved.getId(),
            original.getTitle(),
            saved.getTitle(),
            "Admin duplicated template from: " + original.getTitle()
        );

        return convertToDTO(saved);
    }

    // ==================== SOFT DELETE TEMPLATE ====================
    @Transactional
    public void deleteTemplate(Long adminId, Long templateId) {
        FeedbackTemplateEntity template = templateRepository.findById(templateId)
                .orElseThrow(() -> new RuntimeException("Template not found"));

        template.setIsDeleted(true);
        template.setIsActive(false);
        template.setDeletedAt(java.time.LocalDateTime.now());
        templateRepository.save(template);

        auditLogService.logMeetingAudit(
            adminId,
            "FEEDBACK_TEMPLATE",
            "DELETE",
            templateId,
            template.getTitle(),
            null,
            "Admin soft deleted feedback template"
        );

        log.info("🗑️ Template soft deleted: {}", template.getTitle());
    }

    // ==================== TRACK USAGE (called when feedback is created) ====================
    @Transactional
    public void trackTemplateUsage(Long templateId) {
        if (templateId != null) {
            templateRepository.incrementUsageCount(templateId);
            log.info("📊 Template usage count incremented for template id: {}", templateId);
        }
    }

    // ==================== GET USAGE STATISTICS ====================
    public List<FeedbackTemplateUsageDTO> getTemplateUsageStats() {
        List<FeedbackTemplateEntity> templates = templateRepository.findActiveTemplates();
        long totalUsages = templates.stream().mapToLong(FeedbackTemplateEntity::getUsageCount).sum();
        
        return templates.stream()
                .map(t -> FeedbackTemplateUsageDTO.builder()
                        .templateId(t.getId())
                        .templateTitle(t.getTitle())
                        .usageCount((long) t.getUsageCount())
                        .usagePercentage(totalUsages > 0 ? (t.getUsageCount() * 100.0 / totalUsages) : 0)
                        .build())
                .collect(Collectors.toList());
    }

    // ==================== HELPER METHOD ====================
    private FeedbackTemplateResponseDTO convertToDTO(FeedbackTemplateEntity entity) {
        String adminName = entity.getCreatedByAdmin() != null ? entity.getCreatedByAdmin().getStaffName() : "Unknown";
        
        return FeedbackTemplateResponseDTO.builder()
                .id(entity.getId())
                .title(entity.getTitle())
                .suggestedContent(entity.getSuggestedContent())
                .type(entity.getType())
                .usageCount(entity.getUsageCount())
                .createdByAdminId(entity.getCreatedByAdmin() != null ? entity.getCreatedByAdmin().getId() : null)
                .createdByAdminName(adminName)
                .isActive(entity.getIsActive())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}