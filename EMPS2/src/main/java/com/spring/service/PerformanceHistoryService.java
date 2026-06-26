package com.spring.service;

import com.spring.dto.PerformanceHistoryItemDTO;
import com.spring.model.ContinuousFeedbackEntity;
import com.spring.model.OneOnOneMeetingEntity;
import com.spring.repository.ContinuousFeedbackRepository;
import com.spring.repository.FeedbackReplyRepository;
import com.spring.repository.OneOnOneMeetingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PerformanceHistoryService {

    private final ContinuousFeedbackRepository feedbackRepository;
    private final OneOnOneMeetingRepository meetingRepository;
    private final FeedbackReplyRepository replyRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public Page<PerformanceHistoryItemDTO> getEmployeeHistory(Long employeeId, 
                                                              String dateFrom, 
                                                              String dateTo,
                                                              String giverName,
                                                              int page, int size) {
        
        // 1. Fetch feedback where employee is receiver, not deleted, and shared
        List<ContinuousFeedbackEntity> feedbacks = feedbackRepository
                .findAllByReceiverIdAndIsDeletedFalse(employeeId)
                .stream()
                .filter(f -> Boolean.TRUE.equals(f.getIsShared()))
                .collect(Collectors.toList());

        // 2. Fetch meeting notes for this employee, not deleted, and shared
        List<OneOnOneMeetingEntity> meetings = meetingRepository
                .findAllByEmployeeIdAndIsDeletedFalse(employeeId)
                .stream()
                .filter(m -> Boolean.TRUE.equals(m.getIsShared()))
                .collect(Collectors.toList());

        // 3. Convert to DTOs (date as LocalDate)
        List<PerformanceHistoryItemDTO> items = new ArrayList<>();
        
        for (ContinuousFeedbackEntity fb : feedbacks) {
            int replyCount = (int) replyRepository.countActiveRepliesByFeedbackId(fb.getId());
            items.add(PerformanceHistoryItemDTO.builder()
                    .id(fb.getId())
                    .type("FEEDBACK")
                    .date(fb.getGivenAt().toLocalDate())   // ✅ LocalDateTime → LocalDate
                    .giverName(fb.getGiver().getStaffName())
                    .title(fb.getTitle())
                    .content(fb.getContent())
                    .replyCount(replyCount)
                    .isRead(false)
                    .personalReflection(fb.getPersonalReflection())
                    .reflectionUpdatedAt(fb.getReflectionUpdatedAt())
                    .build());
        }
        
        for (OneOnOneMeetingEntity meeting : meetings) {
            items.add(PerformanceHistoryItemDTO.builder()
                    .id(meeting.getId())
                    .type("MEETING_NOTE")
//                    .date(meeting.getMeetingDate()) 
                    .date(meeting.getMeetingDate().toLocalDate())  // meeting// ✅ LocalDate directly
                    .giverName(meeting.getManager().getStaffName())
                    // ✅ Fixed: no .toLocalDate() because meetingDate is already LocalDate
                    .title("1:1 Meeting on " + meeting.getMeetingDate().toString())  
                    .content(meeting.getDiscussionTopics() != null ? meeting.getDiscussionTopics() : "No topics")
                    .replyCount(0)
                    .isRead(false)
                    .personalReflection(meeting.getPersonalReflection())
                    .reflectionUpdatedAt(meeting.getReflectionUpdatedAt())
                    .build());
        }

        // 4. Apply filters (date range as LocalDate, giver name)
        LocalDate fromDate = null;
        LocalDate toDate = null;
        try {
            if (dateFrom != null && !dateFrom.isEmpty()) {
                fromDate = LocalDate.parse(dateFrom);   // ✅ yyyy-MM-dd
            }
            if (dateTo != null && !dateTo.isEmpty()) {
                toDate = LocalDate.parse(dateTo);
            }
        } catch (DateTimeParseException e) {
            log.warn("Invalid date format: {}", e.getMessage());
        }

        final LocalDate from = fromDate;
        final LocalDate to = toDate;
        
        items = items.stream()
                .filter(item -> {
                    if (from != null && item.getDate().isBefore(from)) return false;
                    if (to != null && item.getDate().isAfter(to)) return false;
                    return true;
                })
                .collect(Collectors.toList());

        if (giverName != null && !giverName.isEmpty()) {
            items = items.stream()
                    .filter(i -> i.getGiverName().toLowerCase().contains(giverName.toLowerCase()))
                    .collect(Collectors.toList());
        }

        // 5. Sort by date descending (most recent first)
        items.sort(Comparator.comparing(PerformanceHistoryItemDTO::getDate).reversed());

        // 6. Paginate
        int start = page * size;
        int end = Math.min(start + size, items.size());
        List<PerformanceHistoryItemDTO> pagedList = items.subList(start, end);
        
        // 7. Audit log
        try {
            auditLogService.logMeetingAudit(
                employeeId,
                "PERFORMANCE_HISTORY",
                "VIEW",
                null,
                null,
                null,
                "Employee viewed their performance history dashboard"
            );
        } catch (Exception e) {
            log.warn("Failed to log VIEW audit: {}", e.getMessage());
        }
        
        return new PageImpl<>(pagedList, PageRequest.of(page, size), items.size());
    }

    @Transactional
    public void addPersonalReflection(Long employeeId, Long itemId, String type, String reflection) {
        if ("FEEDBACK".equals(type)) {
            ContinuousFeedbackEntity feedback = feedbackRepository.findById(itemId)
                    .orElseThrow(() -> new RuntimeException("Feedback not found"));
            if (!feedback.getReceiver().getId().equals(employeeId)) {
                throw new RuntimeException("You can only reflect on your own feedback");
            }
            feedback.setPersonalReflection(reflection);
            feedback.setReflectionUpdatedAt(LocalDateTime.now());
            feedbackRepository.save(feedback);
        } else if ("MEETING_NOTE".equals(type)) {
            OneOnOneMeetingEntity meeting = meetingRepository.findById(itemId)
                    .orElseThrow(() -> new RuntimeException("Meeting note not found"));
            if (!meeting.getEmployee().getId().equals(employeeId)) {
                throw new RuntimeException("You can only reflect on your own meeting notes");
            }
            meeting.setPersonalReflection(reflection);
            meeting.setReflectionUpdatedAt(LocalDateTime.now());
            meetingRepository.save(meeting);
        } else {
            throw new RuntimeException("Invalid type");
        }
        
        try {
            String action = "REFLECTION_" + ("FEEDBACK".equals(type) ? "FEEDBACK" : "MEETING_NOTE");
            auditLogService.logMeetingAudit(
                employeeId,
                "PERFORMANCE_HISTORY",
                action,
                itemId,
                null,
                reflection,
                "Employee added/updated personal reflection"
            );
        } catch (Exception e) {
            log.warn("Failed to log REFLECTION audit: {}", e.getMessage());
        }
        
        log.info("Personal reflection added for {} id={} by employee {}", type, itemId, employeeId);
    }
}