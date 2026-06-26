
package com.spring.controller;

import com.spring.dto.MyInfoResponseDTO;
import com.spring.dto.ProfileEditRequestDTO;
import com.spring.service.ProfileService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/v1/my-info")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    // Get current authenticated user ID
    private Long getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof com.spring.model.UserPrincipal) {
            com.spring.model.UserPrincipal userPrincipal = (com.spring.model.UserPrincipal) authentication.getPrincipal();
            return userPrincipal.getId();
        }
        throw new RuntimeException("User not authenticated");
    }

    @GetMapping
    public ResponseEntity<MyInfoResponseDTO> getMyInfo() {
        Long userId = getCurrentUserId();
        log.info("Getting profile info for user ID: {}", userId);
        MyInfoResponseDTO userInfo = profileService.getMyInfo(userId);
        return ResponseEntity.ok(userInfo);
    }

    @PutMapping
    public ResponseEntity<?> updateProfile(@RequestBody ProfileEditRequestDTO request,
                                           HttpServletRequest httpRequest) {
        Long userId = getCurrentUserId();
        String userAgent = httpRequest.getHeader("User-Agent");
        profileService.updateProfile(userId, request, userAgent);
        return ResponseEntity.ok(Map.of("message", "Profile updated successfully"));
    }

    @PostMapping("/profile-image")
    public ResponseEntity<?> uploadProfileImage(@RequestParam("file") MultipartFile file,
                                                HttpServletRequest httpRequest) {
        Long userId = getCurrentUserId();
        String userAgent = httpRequest.getHeader("User-Agent");
        String imageUrl = profileService.uploadProfileImage(userId, file, userAgent);
        return ResponseEntity.ok(Map.of("profileImageUrl", imageUrl));
    }

    @DeleteMapping("/profile-image")
    public ResponseEntity<?> deleteProfileImage(HttpServletRequest httpRequest) {
        Long userId = getCurrentUserId();
        String userAgent = httpRequest.getHeader("User-Agent");
        profileService.deleteProfileImage(userId, userAgent);
        return ResponseEntity.ok(Map.of("message", "Profile image deleted successfully"));
    }
}