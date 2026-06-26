
package com.spring.controller;

import com.spring.dto.PositionDto;
import com.spring.dto.PositionRequestDTO;
import com.spring.dto.DeleteValidationResponseDTO;
import com.spring.model.UserEntity;
import com.spring.repository.UserRepository;
import com.spring.service.PositionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/positions")
public class PositionController {
    
    @Autowired
    private PositionService positionService;
    
    @Autowired
    private UserRepository userRepository;
    
    private Long getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            String email = authentication.getName();
            UserEntity user = userRepository.findByEmail(email).orElse(null);
            if (user != null) {
                return user.getId();
            }
        }
        return null;
    }
    
    // Get all active positions
    @GetMapping
    public ResponseEntity<List<PositionDto>> getAllPositions() {
        List<PositionDto> positions = positionService.getAllPositions();
        return ResponseEntity.ok(positions);
    }
    
    // ✅ Get all positions including deleted (for trash)
    @GetMapping("/all-including-deleted")
    public ResponseEntity<List<PositionDto>> getAllPositionsIncludingDeleted() {
        List<PositionDto> positions = positionService.getAllPositionsIncludingDeleted();
        return ResponseEntity.ok(positions);
    }
    
    // Get position by ID
    @GetMapping("/{id}")
    public ResponseEntity<PositionDto> getPositionById(@PathVariable Long id) {
        PositionDto position = positionService.getPositionById(id);
        return ResponseEntity.ok(position);
    }
    
    // Check if position can be deleted
    @GetMapping("/{id}/can-delete")
    public ResponseEntity<DeleteValidationResponseDTO> checkCanDelete(@PathVariable Long id) {
        DeleteValidationResponseDTO result = positionService.checkCanDelete(id);
        return ResponseEntity.ok(result);
    }
    
    // Create position
    @PostMapping
    public ResponseEntity<?> createPosition(@RequestBody PositionRequestDTO request) {
        try {
            Long currentUserId = getCurrentUserId();
            PositionDto position = positionService.createPosition(request, currentUserId);
            return ResponseEntity.status(HttpStatus.CREATED).body(position);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
    
    // Update position
    @PutMapping("/{id}")
    public ResponseEntity<?> updatePosition(
            @PathVariable Long id,
            @RequestBody PositionRequestDTO request) {
        try {
            Long currentUserId = getCurrentUserId();
            PositionDto position = positionService.updatePosition(id, request, currentUserId);
            return ResponseEntity.ok(position);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
    
    // ✅ Soft delete (move to trash)
    @DeleteMapping("/{id}")
    public ResponseEntity<?> softDeletePosition(@PathVariable Long id) {
        try {
            Long currentUserId = getCurrentUserId();
            positionService.softDeletePosition(id, currentUserId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Position moved to trash successfully");
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
    
    // ✅ Restore position from trash
    @PutMapping("/{id}/restore")
    public ResponseEntity<?> restorePosition(@PathVariable Long id) {
        try {
            Long currentUserId = getCurrentUserId();
            positionService.restorePosition(id, currentUserId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Position restored successfully");
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
}