package com.spring.controller;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring.dto.ChangePasswordDTO;
import com.spring.dto.CreateUserDto;
import com.spring.dto.UpdateUserDto;
import com.spring.dto.UserListDTO;
import com.spring.dto.UserResponseDto;
import com.spring.model.UserEntity;
import com.spring.repository.UserRepository;
import com.spring.service.AuthService;
import com.spring.service.UserService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/user")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;
    private final AuthService authService;
    private final UserRepository userRepository;
    
    @GetMapping("/users")
    public ResponseEntity<List<UserEntity>> getAllUsers(){
        List<UserEntity> users = userService.getAllUsers();
        return ResponseEntity.ok(users);
    }

    @GetMapping("/me")
    public ResponseEntity<UserEntity> getCurrentUser() {
        return ResponseEntity.ok(authService.getCurrentUser());
    }

    @PutMapping("/{userId}")
    public ResponseEntity<UpdateUserDto> updateUser(@PathVariable Long userId, @RequestBody UpdateUserDto userDto){
        return ResponseEntity.ok(userService.updateUser(userId, userDto));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<UserEntity> getUserById(@PathVariable Long userId){
        return ResponseEntity.ok(userService.getUserById(userId));
    }
    
    //MT
    
    // ✅ UPDATED: User account creation endpoint with Mapper + Email
       @PostMapping("/create")
       public ResponseEntity<UserResponseDto> createUser(@RequestBody CreateUserDto createUserDto) {
           UserResponseDto createdUser = userService.createUser(createUserDto);
           return ResponseEntity.status(HttpStatus.CREATED).body(createdUser);
       }
    // ✅ NEW: Check if user exists by staff number (using Service)
       @GetMapping("/exists-by-staff-no/{staffNo}")
       @PreAuthorize("hasRole('ADMIN')")
       public ResponseEntity<UserExistsResponse> checkUserExistsByStaffNo(@PathVariable String staffNo) {
           boolean exists = userService.existsByStaffNo(staffNo);
           return ResponseEntity.ok(new UserExistsResponse(exists, staffNo));
       }
       
       @lombok.Data
       @lombok.AllArgsConstructor
       @lombok.NoArgsConstructor
       public static class UserExistsResponse {
           private boolean exists;
           private String staffNo;
       }
       
       //KKPT
//       @GetMapping("/employees")
//       @PreAuthorize("hasAuthority('UserManagement:READ')")
//       public ResponseEntity<Page<UserListDTO>> getEmployeeList(
//               @RequestParam(defaultValue = "0") int page,
//               @RequestParam(defaultValue = "10") int size,
//               @RequestParam(required = false) String search
//       ) {
//           Pageable pageable = PageRequest.of(page, size, Sort.by("staffName").ascending());
//           return ResponseEntity.ok(userService.getEmployeeList(pageable, search));
//       }
    // UserController.java - Replace the existing getEmployeeList method

//       @GetMapping("/employees")
//       @PreAuthorize("hasAuthority('UserManagement:READ')")
//       public ResponseEntity<Page<UserListDTO>> getEmployeeList(
//               @RequestParam(defaultValue = "0") int page,
//               @RequestParam(defaultValue = "10") int size,
//               @RequestParam(required = false) String search,
//               @RequestParam(required = false) String department,
//               @RequestParam(required = false) String position,
//               @RequestParam(required = false) Boolean isActive,      // Changed from 'status' to 'isActive' boolean
//               @RequestParam(required = false) String employmentType
//       ) {
//           Pageable pageable = PageRequest.of(page, size, Sort.by("staffName").ascending());
//           return ResponseEntity.ok(userService.getEmployeeList(pageable, search, department, position, isActive, employmentType));
//       }
//       
//       
//       @GetMapping("/employees")
//       @PreAuthorize("hasAuthority('UserManagement:READ')")
//       public ResponseEntity<Page<UserListDTO>> getEmployeeList(
//               @RequestParam(defaultValue = "0") int page,
//               @RequestParam(defaultValue = "10") int size,
//               @RequestParam(required = false) String search,
//               @RequestParam(required = false) String department,
//               @RequestParam(required = false) String position,
//               @RequestParam(required = false) Boolean status,
//               @RequestParam(required = false) String employmentType
//       ) {
//           Pageable pageable = PageRequest.of(page, size, Sort.by("staffName").ascending());
//           return ResponseEntity.ok(userService.getEmployeeList(pageable, search, department, position, status, employmentType));
//       }
       
       @GetMapping("/employees")
       @PreAuthorize("hasRole('ADMIN') or hasAuthority('UserManagement:READ') or hasAuthority('UserManagement:DELETE') or hasAuthority('UserManagement:UPDATE') or hasAuthority('UserManagement:CREATE')")
       public ResponseEntity<Page<UserListDTO>> getEmployeeList(
               @RequestParam(defaultValue = "0") int page,
               @RequestParam(defaultValue = "10") int size,
               @RequestParam(required = false) String search,
               @RequestParam(required = false) String department,
               @RequestParam(required = false) String position,
               @RequestParam(required = false) Boolean status,
               @RequestParam(required = false) String employmentType,
               @RequestParam(required = false) String startDate,
               @RequestParam(required = false) String endDate,
               @RequestParam(defaultValue = "staffName") String sortBy,
               @RequestParam(defaultValue = "ASC") String sortDir
       ) {
           // ✅ Create Pageable with sorting
           Sort.Direction direction = Sort.Direction.fromString(sortDir.toUpperCase());
           Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
           
           LocalDate start = null;
           LocalDate end = null;
           
           if (startDate != null && !startDate.isEmpty()) {
               start = LocalDate.parse(startDate);
           }
           if (endDate != null && !endDate.isEmpty()) {
               end = LocalDate.parse(endDate);
           }
           
           // ✅ Pass sortBy and sortDir to service
           return ResponseEntity.ok(userService.getEmployeeList(
               pageable, search, department, position, status, employmentType, 
               start, end, sortBy, sortDir
           ));
       }
       
       //MinThant
       

       // UserController.java - Add this method if not exists
          @GetMapping("/users/locked")
          @PreAuthorize("hasRole('ADMIN')")
          public ResponseEntity<List<UserListDTO>> getLockedUsers() {
              List<UserListDTO> lockedUsers = userService.getLockedUsers();
              System.out.println("🔐 Locked users found: " + (lockedUsers != null ? lockedUsers.size() : 0));
              return ResponseEntity.ok(lockedUsers);
          }
          
       //AMMA
       // Add to UserController.java
          @PutMapping("/change-password")
          
          public ResponseEntity<Map<String, String>> changePassword(
                  @Valid @RequestBody ChangePasswordDTO changePasswordDTO,
                  HttpServletRequest request) {
              
              // Validate confirm password matches
              if (!changePasswordDTO.getNewPassword().equals(changePasswordDTO.getConfirmPassword())) {
                  Map<String, String> errorResponse = new HashMap<>();
                  errorResponse.put("error", "New password and confirm password do not match");
                  return ResponseEntity.badRequest().body(errorResponse);
              }
              
              try {
                  userService.changePassword(changePasswordDTO, request);
                  Map<String, String> response = new HashMap<>();
                  response.put("message", "Password changed successfully");
                  return ResponseEntity.ok(response);
              } catch (RuntimeException e) {
                  Map<String, String> errorResponse = new HashMap<>();
                  errorResponse.put("error", e.getMessage());
                  return ResponseEntity.badRequest().body(errorResponse);
              }
          }
          
          //AMMA
          @GetMapping("/check-password-exists")
          
          public ResponseEntity<Map<String, Boolean>> checkPasswordExists() {
              boolean hasPassword = userService.hasPasswordSet();
              Map<String, Boolean> response = new HashMap<>();
              response.put("hasPassword", hasPassword);
              return ResponseEntity.ok(response);
          }
          //AMMA
       // Add to UserController.java

          @GetMapping("/me/theme")
          @PreAuthorize("isAuthenticated()")
          public ResponseEntity<Map<String, Object>> getUserTheme() {
              UserEntity currentUser = authService.getCurrentUser();
              Map<String, Object> response = new HashMap<>();
              
              if (currentUser.getThemePreference() != null) {
                  try {
                      ObjectMapper mapper = new ObjectMapper();
                      Map<String, Object> theme = mapper.readValue(currentUser.getThemePreference(), Map.class);
                      response.put("mode", theme.getOrDefault("mode", "light"));
                      response.put("color", theme.getOrDefault("color", "blue"));
                  } catch (Exception e) {
                      response.put("mode", "light");
                      response.put("color", "blue");
                  }
              } else {
                  response.put("mode", "light");
                  response.put("color", "blue");
              }
              
              return ResponseEntity.ok(response);
          }

          @PutMapping("/me/theme")
          @PreAuthorize("isAuthenticated()")
          public ResponseEntity<Void> updateUserTheme(@RequestBody Map<String, Object> themeRequest) {
              UserEntity currentUser = authService.getCurrentUser();
              
              try {
                  ObjectMapper mapper = new ObjectMapper();
                  String themeJson = mapper.writeValueAsString(themeRequest);
                  currentUser.setThemePreference(themeJson);
                  userRepository.save(currentUser);
                 
                  return ResponseEntity.ok().build();
              } catch (Exception e) {
                 
                  return ResponseEntity.internalServerError().build();
              }
          }
}