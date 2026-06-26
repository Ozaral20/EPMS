package com.spring.service;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.spring.dto.DeleteValidationResponseDTO;
import com.spring.dto.PositionDto;
import com.spring.dto.PositionRequestDTO;
import com.spring.model.LevelCode;
import com.spring.model.PositionEntity;
import com.spring.model.UserEntity;
import com.spring.repository.PositionRepository;
import com.spring.repository.UserRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class PositionService {

	 
    @Autowired
    private PositionRepository positionRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private AuditLogService auditLogService;
    
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    
    // Get all active positions
    public List<PositionDto> getAllPositions() {
        return positionRepository.findAllActive().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    // Get all positions including deleted (for trash)
    public List<PositionDto> getAllPositionsIncludingDeleted() {
        return positionRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    // Get only deleted positions
    public List<PositionDto> getDeletedPositions() {
        return positionRepository.findAllDeleted().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    // Get position by ID
    public PositionDto getPositionById(Long id) {
        PositionEntity position = positionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Position not found with id: " + id));
        return convertToDTO(position);
    }
    
    // Check if position can be deleted
    public DeleteValidationResponseDTO checkCanDelete(Long id) {
        PositionEntity position = positionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Position not found with id: " + id));
        
        long employeeCount = positionRepository.countEmployeesInPosition(id);
        boolean canDelete = employeeCount == 0 && !Boolean.TRUE.equals(position.getIsSystem());
        
        String message;
        if (Boolean.TRUE.equals(position.getIsSystem())) {
            message = "Cannot delete system position '" + position.getName() + "'. System positions are protected.";
        } else if (employeeCount > 0) {
            message = "Cannot delete position '" + position.getName() + "' because it has " + employeeCount + " employee(s) assigned.";
        } else {
            message = "Position '" + position.getName() + "' can be safely deleted.";
        }
        
        DeleteValidationResponseDTO result = new DeleteValidationResponseDTO();
        result.setCanDelete(canDelete);
        result.setEmployeeCount((int) employeeCount);
        result.setMessage(message);
        result.setIsInUse(employeeCount > 0);
        return result;
    }
    
    // Create position
    @Transactional
    public PositionDto createPosition(PositionRequestDTO request, Long currentUserId) {
        if (positionRepository.existsByName(request.getName())) {
            throw new RuntimeException("Position name already exists: " + request.getName());
        }
        
        PositionEntity position = new PositionEntity();
        position.setName(request.getName());
        position.setDescription(request.getDescription());
        position.setLevelCode(LevelCode.valueOf(request.getLevelCode()));
        position.setIsSystem(false);
        position.setIsActive(true); // ✅ Set as active
        
        PositionEntity saved = positionRepository.save(position);
        
        if (currentUserId != null) {
            UserEntity currentUser = userRepository.findById(currentUserId).orElse(null);
            if (currentUser != null && auditLogService != null) {
                auditLogService.logSuccess(
                        currentUser,
                        "POSITION",
                        "CREATE_POSITION",
                        "Created position: " + saved.getName() + " (Level: " + saved.getLevelCode() + ")"
                );
            }
        }
        
        return convertToDTO(saved);
    }
    
    // Update position
    @Transactional
    public PositionDto updatePosition(Long id, PositionRequestDTO request, Long currentUserId) {
        PositionEntity position = positionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Position not found with id: " + id));
        
        String oldName = position.getName();
        LevelCode oldLevel = position.getLevelCode();
        
        if (!position.getName().equals(request.getName()) && 
            positionRepository.existsByName(request.getName())) {
            throw new RuntimeException("Position name already exists: " + request.getName());
        }
        
        position.setName(request.getName());
        position.setDescription(request.getDescription());
        position.setLevelCode(LevelCode.valueOf(request.getLevelCode()));
        
        // ✅ Update isActive if provided (for restore)
        if (request.getIsActive() != null) {
            position.setIsActive(request.getIsActive());
        }
        
        PositionEntity saved = positionRepository.save(position);
        
        if (currentUserId != null) {
            UserEntity currentUser = userRepository.findById(currentUserId).orElse(null);
            if (currentUser != null && auditLogService != null) {
                auditLogService.logSuccess(
                        currentUser,
                        "POSITION",
                        "UPDATE_POSITION",
                        "Updated position: " + saved.getName() + " | Old Level: " + oldLevel + " -> New Level: " + saved.getLevelCode()
                );
            }
        }
        
        return convertToDTO(saved);
    }
    
    // ✅ Soft delete (move to trash)
    @Transactional
    public void softDeletePosition(Long id, Long currentUserId) {
        PositionEntity position = positionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Position not found with id: " + id));
        
        long employeeCount = positionRepository.countEmployeesInPosition(id);
        
        if (Boolean.TRUE.equals(position.getIsSystem())) {
            throw new RuntimeException("Cannot delete system position '" + position.getName() + "'. System positions are protected.");
        }
        
        if (employeeCount > 0) {
            throw new RuntimeException("Cannot delete position '" + position.getName() + "' because it has " + employeeCount + " employee(s) assigned.");
        }
        
        positionRepository.softDeleteById(id);
        
        if (currentUserId != null) {
            UserEntity currentUser = userRepository.findById(currentUserId).orElse(null);
            if (currentUser != null && auditLogService != null) {
                auditLogService.logSuccess(
                        currentUser,
                        "POSITION",
                        "SOFT_DELETE_POSITION",
                        "Moved position to trash: " + position.getName()
                );
            }
        }
    }
    
    // ✅ Restore position from trash
    @Transactional
    public void restorePosition(Long id, Long currentUserId) {
        PositionEntity position = positionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Position not found with id: " + id));
        
        positionRepository.restoreById(id);
        
        if (currentUserId != null) {
            UserEntity currentUser = userRepository.findById(currentUserId).orElse(null);
            if (currentUser != null && auditLogService != null) {
                auditLogService.logSuccess(
                        currentUser,
                        "POSITION",
                        "RESTORE_POSITION",
                        "Restored position from trash: " + position.getName()
                );
            }
        }
    }
    
    // Helper method to convert Entity to DTO
    private PositionDto convertToDTO(PositionEntity entity) {
        long employeeCount = 0;
        try {
            employeeCount = positionRepository.countEmployeesInPosition(entity.getId());
        } catch (Exception e) {
            // Query might fail if relationship doesn't exist
        }
        
        PositionDto dto = new PositionDto();
        dto.setId(entity.getId());
        dto.setName(entity.getName());
        dto.setDescription(entity.getDescription());
        dto.setLevelCode(entity.getLevelCode() != null ? entity.getLevelCode().name() : null);
        dto.setIsSystem(entity.getIsSystem());
        dto.setIsActive(entity.getIsActive()); // ✅ Add isActive to DTO
        dto.setEmployeeCount((int) employeeCount);
        dto.setIsInUse(employeeCount > 0);
        dto.setCreatedAt(entity.getCreatedAt() != null ? entity.getCreatedAt().format(FORMATTER) : null);
        dto.setUpdatedAt(entity.getUpdatedAt() != null ? entity.getUpdatedAt().format(FORMATTER) : null);
        
        return dto;
    }
//    @Transactional
//    public List<PositionDto> getAllPositions() {
//        List<PositionEntity> positions = positionRepository.findAllByOrderByNameAsc();
//        log.info("Found {} positions in database", positions.size());
//        
//        // Debug log to see what's in the database
//        positions.forEach(p -> log.info("Position: id={}, name={}", p.getId(), p.getName()));
//        
//        return positions.stream()
//                .map(this::convertToDto)
//                .collect(Collectors.toList());
//    }

   

    private PositionDto convertToDto(PositionEntity entity) {
        return PositionDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .levelCode(entity.getLevelCode() != null ? entity.getLevelCode().name() : null)
                .description(entity.getDescription())
                .isSystem(entity.getIsSystem())
                .build();
    }
}