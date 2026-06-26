package com.spring.controller;

import com.spring.dto.PerformanceHistoryItemDTO;
import com.spring.service.PerformanceHistoryService;
import com.spring.model.UserEntity;
import com.spring.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/performance-history")
@RequiredArgsConstructor
public class PerformanceHistoryController {

    private final PerformanceHistoryService historyService;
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

    // Get combined history for current employee
    @GetMapping
    public ResponseEntity<Page<PerformanceHistoryItemDTO>> getMyHistory(
            @RequestParam(required = false) String dateFrom,
            @RequestParam(required = false) String dateTo,
            @RequestParam(required = false) String giverName,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        Long employeeId = getCurrentUserId();
        Page<PerformanceHistoryItemDTO> history = historyService.getEmployeeHistory(employeeId, dateFrom, dateTo, giverName, page, size);
        return ResponseEntity.ok(history);
    }

    // Add or update personal reflection (AC #6)
    @PostMapping("/reflect")
    public ResponseEntity<Void> addReflection(@RequestBody Map<String, String> payload) {
        Long employeeId = getCurrentUserId();
        Long itemId = Long.parseLong(payload.get("itemId"));
        String type = payload.get("type");      // "FEEDBACK" or "MEETING_NOTE"
        String reflection = payload.get("reflection");
        historyService.addPersonalReflection(employeeId, itemId, type, reflection);
        return ResponseEntity.noContent().build();
    }
}