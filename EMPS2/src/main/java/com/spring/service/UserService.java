package com.spring.service;

import static com.spring.utils.PasswordGenerator.generateTemporaryPassword;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.dto.ChangePasswordDTO;
import com.spring.dto.CreateUserDto;
import com.spring.dto.UpdateUserDto;
import com.spring.dto.UserListDTO;
import com.spring.dto.UserResponseDto;
import com.spring.model.DepartmentEntity;
import com.spring.model.EmployeeDetailEntity;
import com.spring.model.EmployeePermissionEntity;
import com.spring.model.PermissionEntity;
import com.spring.model.PositionEntity;
import com.spring.model.RoleEntity;
import com.spring.model.UserEntity;
import com.spring.repository.DepartmentRepository;
import com.spring.repository.EmployeeDetailRepository;
import com.spring.repository.EmployeePermissionRepository;
import com.spring.repository.PermissionRepository;
import com.spring.repository.PositionRepository;
import com.spring.repository.RoleRepository;
import com.spring.repository.UserRepository;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final RoleRepository roleRepository;
    private final PositionRepository positionRepository;
    private final DepartmentRepository departmentRepository;
    private final ModelMapper modelMapper;
    private final PermissionRepository permissionRepository;
    private final EmployeePermissionRepository employeePermissionRepository;
    private final EmployeeDetailService employeeDetailService;
    private final AuditLogService auditLogService;
    private final EmployeeDetailRepository employeeDetailRepository;
    private final EmailService emailService;
    
    // DateTimeFormatter for DD-MM-YYYY format
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd-MM-yyyy");
    
    // Robust date parser with multiple format support
    private LocalDate parseDate(String dateStr) {
        if (dateStr == null || dateStr.isEmpty()) return null;
        
        // Try DD-MM-YYYY format first
        try {
            return LocalDate.parse(dateStr, DATE_FORMATTER);
        } catch (DateTimeParseException e) {
            log.warn("Failed to parse date with DD-MM-YYYY: {}", dateStr);
        }
        
        // Try YYYY-MM-DD format as fallback
        try {
            return LocalDate.parse(dateStr);
        } catch (DateTimeParseException e) {
            log.warn("Failed to parse date with YYYY-MM-DD: {}", dateStr);
        }
        
        // Try DD/MM/YYYY format as fallback
        try {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
            return LocalDate.parse(dateStr, formatter);
        } catch (DateTimeParseException e) {
            log.warn("Failed to parse date with DD/MM/YYYY: {}", dateStr);
        }
        
        log.error("Could not parse date: {}", dateStr);
        return null;
    }

    // ==================== GET METHODS ====================
    
    public List<UserEntity> getAllUsers() {
        return userRepository.findAll();
    }

    public UserEntity getUserById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
    }
    
    public UserEntity getUserByStaffNo(String staffNo) {
        return userRepository.findByStaffNo(staffNo)
                .orElse(null);
    }
    
    // ==================== CREATE METHODS ====================

    @Transactional
    public UserResponseDto createUser(CreateUserDto dto) {
        // 1. Check if email already exists in users table
        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new RuntimeException("Email already exists: " + dto.getEmail());
        }
        
        // 2. Check if staff number already exists in users table
        if (userRepository.existsByStaffNo(dto.getStaffNo())) {
            throw new RuntimeException("Staff number already exists in users table: " + dto.getStaffNo());
        }
        if (userRepository.existsByNrcNo(dto.getNrcNo())) {
            throw new RuntimeException("NRC Number already exists in users table: " + dto.getNrcNo());
        }

        // 3. Convert DTO to Entity using ModelMapper
        UserEntity user = modelMapper.map(dto, UserEntity.class);

        // 4. Set position manually
        if (dto.getPositionId() != null) {
            PositionEntity position = positionRepository.findById(dto.getPositionId())
                .orElseThrow(() -> new RuntimeException("Position not found with id: " + dto.getPositionId()));
            user.setPosition(position);
            log.info("✅ Position set: {} for user", position.getName());
        }
        
        // 5. Set department manually
        if (dto.getDepartmentId() != null) {
            DepartmentEntity department = departmentRepository.findById(dto.getDepartmentId())
                .orElseThrow(() -> new RuntimeException("Department not found with id: " + dto.getDepartmentId()));
            user.setDepartment(department);
            log.info("✅ Department set: {} for user", department.getName());
        }
        
        // 6. Set NRC
        if (dto.getNrcNo() != null && !dto.getNrcNo().isEmpty()) {
            user.setNrcNo(dto.getNrcNo());
            log.info("✅ NRC set: {}", dto.getNrcNo());
        }
        
        // 7. Set dates
        log.info("📅 Received dates - Appointment: {}, Confirmation: {}", 
            dto.getDateOfAppointment(), dto.getDateOfConfirmation());
        
        if (dto.getDateOfAppointment() != null && !dto.getDateOfAppointment().isEmpty()) {
            LocalDate appointmentDate = parseDate(dto.getDateOfAppointment());
            if (appointmentDate != null) {
                user.setDateOfAppointment(appointmentDate);
                log.info("✅ Date of appointment set: {}", appointmentDate);
            } else {
                log.warn("⚠️ Could not parse appointment date: {}", dto.getDateOfAppointment());
            }
        }
        
        if (dto.getDateOfConfirmation() != null && !dto.getDateOfConfirmation().isEmpty()) {
            LocalDate confirmationDate = parseDate(dto.getDateOfConfirmation());
            if (confirmationDate != null) {
                user.setDateOfConfirmation(confirmationDate);
                log.info("✅ Date of confirmation set: {}", confirmationDate);
            } else {
                log.warn("⚠️ Could not parse confirmation date: {}", dto.getDateOfConfirmation());
            }
        }

        // 8. Set default role
        RoleEntity selectedRole;

        if (dto.getRoleId() != null) {
            selectedRole = roleRepository.findById(dto.getRoleId())
                .orElseThrow(() -> new RuntimeException("Role not found with id: " + dto.getRoleId()));
            log.info("✅ Role set from roleId: {} ({})", selectedRole.getName(), selectedRole.getId());
        } else {
            selectedRole = roleRepository.findByName("USER")
                .orElseThrow(() -> new RuntimeException("Default role 'USER' not found. Please ensure role exists."));
            log.info("✅ Using default role: USER");
        }

        user.setRole(selectedRole);

        // 9. Generate temporary password
        String tempPassword = generateTemporaryPassword();
        log.info("=========================================");
        log.info("Temporary password for {}: {}", dto.getEmail(), tempPassword);
        log.info("=========================================");
        user.setPasswordHash(passwordEncoder.encode(tempPassword));
        user.setIsActive(true);
        user.setFailedLoginAttempts(0);

        // 10. Save user FIRST to get the user ID
        UserEntity savedUser = userRepository.save(user);
        log.info("✅ User saved with ID: {}", savedUser.getId());
        
        // 11. Check if employee detail already exists by staff number
        boolean employeeDetailExists = employeeDetailRepository.existsByStaffNo(dto.getStaffNo());
        
        if (employeeDetailExists) {
            // ✅ Staff number exists in employee_details - UPDATE existing record with user_id
            log.info("📋 Employee detail already exists for staff number: {}", dto.getStaffNo());
            
            // Find existing employee detail
            EmployeeDetailEntity existingDetail = employeeDetailRepository.findByStaffNo(dto.getStaffNo())
                .orElseThrow(() -> new RuntimeException("Employee detail not found for staff number: " + dto.getStaffNo()));
            
            // ✅ UPDATE the existing detail with the new user_id
            existingDetail.setUser(savedUser);
            
            // Also update any missing information from DTO if needed
            if (dto.getEmail() != null) {
                existingDetail.setEmailAddress(dto.getEmail());
            }
            if (dto.getPhoneNo() != null) {
                existingDetail.setPhoneNo(dto.getPhoneNo());
            }
            if (dto.getContactAddress() != null) {
                existingDetail.setContactAddress(dto.getContactAddress());
            }
            
            EmployeeDetailEntity updatedDetail = employeeDetailRepository.save(existingDetail);
            log.info("✅ Updated existing employee detail (ID: {}) with user_id: {}", updatedDetail.getId(), savedUser.getId());
            
        } else {
            // ✅ Staff number doesn't exist - create new employee detail
            try {
                employeeDetailService.createEmployeeDetail(savedUser, dto);
                log.info("✅ Created new employee detail for user: {}", savedUser.getEmail());
            } catch (Exception e) {
                log.error("❌ Failed to create employee detail: {}", e.getMessage());
                throw new RuntimeException("Failed to create employee detail: " + e.getMessage());
            }
        }
        
        // 12. Assign permissions to employee
        if (dto.getPermissions() != null && !dto.getPermissions().isEmpty()) {
            assignPermissionsToUser(savedUser, dto.getPermissions());
        }
        
        // 13. Send welcome email
        emailService.sendWelcomeEmail(savedUser, tempPassword);
        
        log.info("✅ User created successfully: {} with email: {}", savedUser.getStaffNo(), savedUser.getEmail());

        // 14. Return Response DTO
        UserResponseDto responseDto = convertToResponseDto(savedUser);
        responseDto.setMessage("User created successfully. Temporary password has been sent to " + savedUser.getEmail());
        responseDto.setTemporaryPassword(tempPassword);
        
        return responseDto;
    }

    // ==================== UPDATE METHODS ====================

    @Transactional
    public UpdateUserDto updateUser(Long userId, UpdateUserDto updateUserDto) {
    	
        UserEntity user = getUserById(userId);
        if (userRepository.existsByEmailAndIdNot(updateUserDto.getEmail(),userId)) {
            throw new RuntimeException("Email already exists: " + updateUserDto.getEmail());
        }
        
        if (updateUserDto.getStaffName() != null) {
            user.setStaffName(updateUserDto.getStaffName());
        }
        if (updateUserDto.getEmail() != null) {
            user.setEmail(updateUserDto.getEmail());
        }
        if (updateUserDto.getPhoneNo() != null) {
            user.setPhoneNo(updateUserDto.getPhoneNo());
        }
        if (updateUserDto.getContactAddress() != null) {
            user.setContactAddress(updateUserDto.getContactAddress());
        }

        UserEntity updated = userRepository.save(user);
        
        // Audit log for user update
        auditLogService.logSuccess(
            updated,
            "USER_MANAGEMENT",
            "UPDATE",
            "User information updated for: " + updated.getStaffNo()
        );
        
        return new UpdateUserDto(
                updated.getStaffName(),
                updated.getEmail(),
                updated.getPhoneNo(),
                updated.getContactAddress()
        );
    }

    // ==================== UNLOCK METHODS ====================

    @Transactional
    public void unlockUser(Long userId) {
        // 1. Find the target user
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Error: User not found."));

        // 2. Check if the user is actually locked
        if (user.getLockedUntil() == null && user.getFailedLoginAttempts() < 5) {
            throw new RuntimeException("This account is not currently locked.");
        }

        // 3. Clear the lockout data
        user.setLockedUntil(null);
        user.setFailedLoginAttempts(0);
        userRepository.save(user);

        // 4. Log the action
        auditLogService.logSuccess(
            user, 
            "ADMIN_MODULE", 
            "MANUAL_UNLOCK", 
            "Account manually unlocked by Administrator."
        );
    }

    // ==================== CHECK METHODS ====================

    public boolean existsByStaffNo(String staffNo) {
        return userRepository.existsByStaffNo(staffNo);
    }
    
    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    // ==================== PRIVATE HELPER METHODS ====================

    private void assignPermissionsToUser(UserEntity user, List<CreateUserDto.PermissionAssignmentDto> permissions) {
        for (CreateUserDto.PermissionAssignmentDto permDto : permissions) {
            PermissionEntity permission = permissionRepository.findById(permDto.getPermissionId())
                .orElseThrow(() -> new RuntimeException("Permission not found with id: " + permDto.getPermissionId()));
            
            EmployeePermissionEntity employeePermission = EmployeePermissionEntity.builder()
                .user(user)
                .permission(permission)
                .action(permDto.getAction())
                .build();
            
            employeePermissionRepository.save(employeePermission);
        }
        log.info("Assigned {} permissions to user: {}", permissions.size(), user.getEmail());
    }

    private UserResponseDto convertToResponseDto(UserEntity entity) {
        UserResponseDto dto = modelMapper.map(entity, UserResponseDto.class);
        
        if (entity.getRole() != null) {
            dto.setRoleId(entity.getRole().getId());
            dto.setRoleName(entity.getRole().getName());
        }
        
        if (entity.getPosition() != null) {
            dto.setPositionId(entity.getPosition().getId());
            dto.setPositionName(entity.getPosition().getName());
            if (entity.getPosition().getLevelCode() != null) {
                dto.setPositionLevelCode(entity.getPosition().getLevelCode().name());
            }
        }
        
        if (entity.getDepartment() != null) {
            dto.setDepartmentId(entity.getDepartment().getId());
            dto.setDepartmentName(entity.getDepartment().getName());
            dto.setDepartmentCode(entity.getDepartment().getCode());
        }
        
        if (entity.getEmployeePermissions() != null && !entity.getEmployeePermissions().isEmpty()) {
            dto.setPermissions(entity.getEmployeePermissions().stream()
                .map(ep -> UserResponseDto.AssignedPermissionDto.builder()
                    .id(ep.getId())
                    .module(ep.getPermission().getModule())
                    .action(ep.getPermission().getAction())
                    .dataScope(ep.getPermission().getDataScope().toString())
                    .permissionAction(ep.getAction())
                    .build())
                .collect(Collectors.toList()));
        } else {
            dto.setPermissions(new ArrayList<>());
        }
        
        return dto;
    }
    
    // ✅ Get only locked users
    public List<UserListDTO> getLockedUsers() {
        List<UserEntity> allUsers = userRepository.findAllEmployeesWithPositionAndDepartment();
        
        return allUsers.stream()
            .filter(user -> {
                boolean isLocked = user.getLockedUntil() != null || 
                                   (user.getFailedLoginAttempts() != null && user.getFailedLoginAttempts() >= 5);
                return isLocked && !user.getRole().getName().equals("ADMIN"); // Exclude admin
            })
            .map(user -> {
                UserListDTO dto = modelMapper.map(user, UserListDTO.class);
                if (user.getDepartment() != null) {
                    dto.setDepartment(user.getDepartment().getName());
                }
                if (user.getPosition() != null) {
                    dto.setPosition(user.getPosition().getName());
                }
                return dto;
            })
            .collect(Collectors.toList());
    }

    // ✅ Get user by ID with details
    public UserListDTO getUserByIdForUnlock(Long userId) {
        UserEntity user = getUserById(userId);
        UserListDTO dto = modelMapper.map(user, UserListDTO.class);
        if (user.getDepartment() != null) {
            dto.setDepartment(user.getDepartment().getName());
        }
        if (user.getPosition() != null) {
            dto.setPosition(user.getPosition().getName());
        }
        return dto;
    }
    
    //Minthant
    public UserEntity getUserByEmail(String email) {
        return userRepository.findByEmail(email).orElse(null);
    }

    @Transactional
    public void updateUserPassword(UserEntity user) {
        userRepository.save(user);
        log.info("Password updated for user: {}", user.getEmail());
    }
    
    public List<UserEntity> getAllAdmins() {
        return userRepository.findAllAdmins();
    }
    
    //AMMA
    @Transactional
    public void changePassword(ChangePasswordDTO changePasswordDTO, HttpServletRequest request) {
        // Get current authenticated user
        UserEntity currentUser = getCurrentUser();
        
        // Verify current password
        if (!passwordEncoder.matches(changePasswordDTO.getCurrentPassword(), currentUser.getPasswordHash())) {
            throw new RuntimeException("Current password is incorrect");
        }
        
        // Check if new password is same as current
        if (passwordEncoder.matches(changePasswordDTO.getNewPassword(), currentUser.getPasswordHash())) {
            throw new RuntimeException("New password cannot be the same as current password");
        }
        
        // Validate password strength (already validated by DTO annotations, but double-check)
        validatePasswordStrength(changePasswordDTO.getNewPassword());
        
        // Encode and save new password
        currentUser.setPasswordHash(passwordEncoder.encode(changePasswordDTO.getNewPassword()));
        userRepository.save(currentUser);
        
        // Audit log
        auditLogService.logWithDetailsAndRequest(
            currentUser,
            "USER_MANAGEMENT",
            "CHANGE_PASSWORD",
            currentUser.getId(),
            null,
            null,
            "Password changed successfully",
            request
        );
        
        log.info("Password changed successfully for user: {}", currentUser.getEmail());
    }

    public boolean hasPasswordSet() {
        try {
            UserEntity currentUser = getCurrentUser();
            return currentUser.getPasswordHash() != null && !currentUser.getPasswordHash().isEmpty();
        } catch (Exception e) {
            return false;
        }
    }

    private UserEntity getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("Current user not found"));
    }

    private void validatePasswordStrength(String password) {
        if (password.length() < 8 || password.length() > 15) {
            throw new RuntimeException("Password must be between 8 and 15 characters");
        }
        if (!password.matches(".*[A-Z].*")) {
            throw new RuntimeException("Password must contain at least one uppercase letter");
        }
        if (!password.matches(".*[a-z].*")) {
            throw new RuntimeException("Password must contain at least one lowercase letter");
        }
        if (!password.matches(".*\\d.*")) {
            throw new RuntimeException("Password must contain at least one number");
        }
        if (!password.matches(".*[@$!%*?&].*")) {
            throw new RuntimeException("Password must contain at least one special character (@$!%*?&)");
        }
    }
    
    // ==================== USER STATUS MANAGEMENT (TDS) ====================
    
    @Transactional
    public UserEntity deactivateUser(Long userId) {
        UserEntity user = getUserById(userId);
        
        UserEntity currentUser = getCurrentUserForStatus();
        if (currentUser.getId().equals(userId)) {
            throw new RuntimeException("You cannot deactivate your own account");
        }
        
        if (!user.getIsActive()) {
            throw new RuntimeException("User is already inactive");
        }
        
        user.setIsActive(false);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
        
        log.info("🔴 User deactivated: {} ({})", user.getStaffName(), user.getEmail());
        
        auditLogService.logSuccess(
            currentUser,
            "USER_MANAGEMENT",
            "DEACTIVATE",
            "User deactivated: " + user.getStaffName() + " (" + user.getStaffNo() + ")"
        );
        
        return user;
    }
    
    @Transactional
    public UserEntity activateUser(Long userId) {
        UserEntity user = getUserById(userId);
        
        if (user.getIsActive()) {
            throw new RuntimeException("User is already active");
        }
        
        user.setIsActive(true);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
        
        log.info("🟢 User activated: {} ({})", user.getStaffName(), user.getEmail());
        
        UserEntity currentUser = getCurrentUserForStatus();
        auditLogService.logSuccess(
            currentUser,
            "USER_MANAGEMENT",
            "ACTIVATE",
            "User activated: " + user.getStaffName() + " (" + user.getStaffNo() + ")"
        );
        
        return user;
    }
    
    @Transactional
    public UserEntity toggleUserStatus(Long userId) {
        UserEntity user = getUserById(userId);
        
        UserEntity currentUser = getCurrentUserForStatus();
        if (currentUser.getId().equals(userId) && user.getIsActive()) {
            throw new RuntimeException("You cannot deactivate your own account");
        }
        
        user.setIsActive(!user.getIsActive());
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
        
        String status = user.getIsActive() ? "activated" : "deactivated";
        log.info("🔄 User {}: {} ({})", status, user.getStaffName(), user.getEmail());
        
        return user;
    }
    
    public List<UserListDTO> getActiveUsers() {
        return userRepository.findByIsActiveTrue().stream()
            .map(this::convertToUserListDTOForStatus)
            .collect(Collectors.toList());
    }
    
    public List<UserListDTO> getInactiveUsers() {
        return userRepository.findByIsActiveFalse().stream()
            .map(this::convertToUserListDTOForStatus)
            .collect(Collectors.toList());
    }
    
    private UserEntity getCurrentUserForStatus() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("Current user not found"));
    }
    
    private UserListDTO convertToUserListDTOForStatus(UserEntity user) {
        return UserListDTO.builder()
            .id(user.getId())
            .staffNo(user.getStaffNo())
            .staffName(user.getStaffName())
            .email(user.getEmail())
            .department(user.getDepartment() != null ? user.getDepartment().getName() : null)
            .position(user.getPosition() != null ? user.getPosition().getName() : null)
            .isActive(user.getIsActive())
            .build();
    }
    
    // ==================== TDS - EMPLOYEE LIST WITH SORTING ====================

    public Page<UserListDTO> getEmployeeList(Pageable pageable, String search, 
                                              String department, String position, 
                                              Boolean isActive, String employmentType,
                                              LocalDate startDate, LocalDate endDate,
                                              String sortBy, String sortDir) {
        
        // Create Pageable with sorting
        Sort.Direction direction = Sort.Direction.fromString(sortDir.toUpperCase());
        Pageable sortedPageable = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), 
                                                  Sort.by(direction, sortBy));
        
        // Get employees with filters and sorting
        Page<UserEntity> userPage = userRepository.findEmployeesWithFilters(
            search, department, position, isActive, employmentType, 
            startDate, endDate, sortedPageable
        );
        
        return userPage.map(user -> {
            String currentDepartment = null;
            
            EmployeeDetailEntity detail = employeeDetailRepository.findByUser_Id(user.getId()).orElse(null);
            
            if (detail != null && detail.getParentDepartment() != null && !detail.getParentDepartment().isEmpty()) {
                currentDepartment = user.getDepartment() != null ? user.getDepartment().getName() : null;
            } else {
                currentDepartment = user.getDepartment() != null ? user.getDepartment().getName() : null;
            }
            
            String joinDate = user.getDateOfAppointment() != null 
                ? user.getDateOfAppointment().toString() 
                : null;
            
            return UserListDTO.builder()
                    .id(user.getId())
                    .staffNo(user.getStaffNo())
                    .staffName(user.getStaffName())
                    .email(user.getEmail())
                    .department(currentDepartment)
                    .position(user.getPosition() != null ? user.getPosition().getName() : null)
                    .isActive(user.getIsActive())
                    .joinDate(joinDate)
                    .build();
        });
    }
}