package com.spring.controller;

import com.spring.dto.ReplyRequestDTO;
import com.spring.dto.ReplyResponseDTO;
import com.spring.model.ContinuousFeedbackEntity;
import com.spring.model.UserEntity;
import com.spring.repository.ContinuousFeedbackRepository;
import com.spring.repository.UserRepository;
import com.spring.service.FeedbackReplyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/feedback/replies")
@RequiredArgsConstructor
public class FeedbackReplyController {

    private final FeedbackReplyService replyService;
    private final UserRepository userRepository;
    private final ContinuousFeedbackRepository feedbackRepository;

    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new RuntimeException("User not authenticated");
        }
        Object principal = auth.getPrincipal();
        String username;
        if (principal instanceof UserDetails) {
            username = ((UserDetails) principal).getUsername();
        } else {
            username = principal.toString();
        }
        UserEntity user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getId();
    }

    @PostMapping
    public ResponseEntity<ReplyResponseDTO> addReply(@Valid @RequestBody ReplyRequestDTO request) {
        Long userId = getCurrentUserId();
        ReplyResponseDTO response = replyService.addReply(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{feedbackId}")
    public ResponseEntity<List<ReplyResponseDTO>> getReplies(@PathVariable Long feedbackId) {
        Long userId = getCurrentUserId();   // ✅ Get current user ID
        List<ReplyResponseDTO> replies = replyService.getRepliesByFeedbackId(feedbackId, userId); // ✅ Pass both arguments
        return ResponseEntity.ok(replies);
    }

    @PutMapping("/{replyId}")
    public ResponseEntity<ReplyResponseDTO> editReply(@PathVariable Long replyId,
                                                      @RequestBody Map<String, String> payload) {
        Long userId = getCurrentUserId();
        String newContent = payload.get("content");
        if (newContent == null || newContent.trim().isEmpty()) {
            throw new RuntimeException("Content cannot be empty");
        }
        ReplyResponseDTO updated = replyService.editReply(userId, replyId, newContent);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{replyId}")
    public ResponseEntity<Map<String, String>> deleteReply(@PathVariable Long replyId) {
        Long userId = getCurrentUserId();
        replyService.deleteReply(userId, replyId);
        return ResponseEntity.ok(Map.of("message", "Reply deleted successfully"));
    }
}