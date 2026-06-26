//
//package com.spring.service;
//
//import com.spring.model.*;
//import com.spring.repository.RoleRepository;
//import com.spring.repository.UserRepository;
//import com.spring.model.AuthRequest;
//import com.spring.model.AuthResponse;
//import com.spring.model.RefreshTokenRequest;
//import com.spring.model.UserPrincipal;
//import lombok.RequiredArgsConstructor;
//import org.springframework.security.authentication.AuthenticationManager;
//import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
//import org.springframework.security.core.Authentication;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.security.core.userdetails.UserDetails;
//import org.springframework.security.crypto.password.PasswordEncoder;
//import org.springframework.stereotype.Service;
//import org.springframework.web.context.request.RequestContextHolder;
//import org.springframework.web.context.request.ServletRequestAttributes;
//import jakarta.servlet.http.HttpServletRequest;
//import java.time.LocalDateTime;
//
//@Service
//@RequiredArgsConstructor
//public class AuthService {
//    private final UserRepository userRepository;
//    private final PasswordEncoder passwordEncoder;
//    private final JwtService jwtService;
//    private final AuthenticationManager authenticationManager;
//    private final CustomUserDetailsService customUserDetailsService;
//    private final RoleRepository roleRepository;
//    private final AuditLogService auditLogService;
//
//    public AuthResponse login(AuthRequest request) {
//        String email = request.getEmail();
//        UserEntity userEntity = null;
//        String userAgent = getUserAgent();
//
//        try {
//            // 1. Find User
//            userEntity = userRepository.findByEmail(email)
//                    .orElseThrow(() -> new RuntimeException("Invalid email or password"));
//
//            // 2. Check if account is currently locked
//            if (userEntity.getLockedUntil() != null &&
//                    userEntity.getLockedUntil().isAfter(LocalDateTime.now())) {
//                // Return specific string for Frontend Timer Logic
//                throw new RuntimeException("LOCKED:" + userEntity.getLockedUntil());
//            }
//
//            // 3. Attempt Authentication (Spring Security)
//            authenticationManager.authenticate(
//                    new UsernamePasswordAuthenticationToken(
//                            request.getEmail(),
//                            request.getPassword()
//                    )
//            );
//
//            // 4. LOGIN SUCCESS Logic
//            userEntity.setFailedLoginAttempts(0);
//            userEntity.setLockedUntil(null);
//            userEntity.setLastLogin(LocalDateTime.now());
//            userRepository.save(userEntity);
//
//            // Audit Log Success
//            auditLogService.logSuccess(
//                    userEntity,
//                    "AUTH",
//                    "LOGIN_SUCCESS",
//                    "User logged in successfully. User-Agent: " + userAgent
//            );
//
//            UserDetails userDetails = customUserDetailsService.loadUserByUsername(request.getEmail());
//            String accessToken = jwtService.generateAccessToken(userDetails);
//            String refreshToken = jwtService.generateRefreshToken(userDetails);
//
//            // Build User Info for Frontend
//            AuthResponse.UserInfo userInfo = new AuthResponse.UserInfo();
//            userInfo.setId(userEntity.getId());
//            userInfo.setStaffNo(userEntity.getStaffNo());
//            userInfo.setStaffName(userEntity.getStaffName());
//            userInfo.setEmail(userEntity.getEmail());
//            userInfo.setRole(userEntity.getRole() != null ? userEntity.getRole().getName() : "USER");
//            userInfo.setPositionName(userEntity.getPosition() != null ? userEntity.getPosition().getName() : null);
//            userInfo.setDepartmentName(userEntity.getDepartment() != null ? userEntity.getDepartment().getName() : null);
//
//            if (userDetails instanceof UserPrincipal) {
//                UserPrincipal userPrincipal = (UserPrincipal) userDetails;
//                userInfo.setPermissions(userPrincipal.getPermissions());
//                userInfo.setDataScopes(userPrincipal.getDataScopes());
//            }
//
//            return new AuthResponse(accessToken, refreshToken, "Login success", userInfo);
//
//        } catch (Exception e) {
//            String errorMessage = e.getMessage();
//
//            // 5. LOGIN FAILURE Handling
//            if (userEntity != null) {
//                // Only increment attempts if the account isn't already locked
//                if (userEntity.getLockedUntil() == null || userEntity.getLockedUntil().isBefore(LocalDateTime.now())) {
//                    
//                    int failedAttempts = userEntity.getFailedLoginAttempts() + 1;
//                    userEntity.setFailedLoginAttempts(failedAttempts);
//
//                    // Lock account after 5 failed attempts for 1 hour
//                    if (failedAttempts >= 5) {
//                        userEntity.setLockedUntil(LocalDateTime.now().plusHours(1));
//                        errorMessage = "LOCKED:" + userEntity.getLockedUntil();
//                    }
//                    userRepository.save(userEntity);
//                }
//
//                // Log failed attempt in Audit Logs
//                auditLogService.logSuccess(
//                        userEntity,
//                        "AUTH",
//                        "LOGIN_FAILED",
//                        "Login failed: " + errorMessage + ". User-Agent: " + userAgent
//                );
//            } else {
//                // Audit Log for non-existent user
//                auditLogService.logFailure(
//                        email,
//                        "AUTH",
//                        "LOGIN_FAILED",
//                        "Login failed: User not found"
//                );
//            }
//
//            // Return specific LOCK message so React knows to show the Admin Contact UI
//            if (errorMessage != null && errorMessage.startsWith("LOCKED:")) {
//                throw new RuntimeException(errorMessage);
//            }
//            
//            throw new RuntimeException("Invalid email or password");
//        }
//    }
//
//    public AuthResponse refreshToken(RefreshTokenRequest refreshRequest) {
//        String refreshToken = refreshRequest.getRefreshToken();
//        String username = jwtService.extractUsername(refreshToken);
//        UserDetails userDetails = customUserDetailsService.loadUserByUsername(username);
//
//        if (!jwtService.isTokenValid(refreshToken, userDetails)) {
//            throw new RuntimeException("Invalid Refresh Token");
//        }
//        String newAccessToken = jwtService.generateAccessToken(userDetails);
//        return new AuthResponse(newAccessToken, refreshToken, "Token refreshed successfully");
//    }
//
//    public UserEntity getCurrentUser() {
//        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
//        String username = authentication.getName();
//        return userRepository.findByEmail(username)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//    }
//
//    private String getUserAgent() {
//        try {
//            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
//            if (attributes != null) {
//                HttpServletRequest request = attributes.getRequest();
//                return request.getHeader("User-Agent");
//            }
//        } catch (Exception e) {
//            return "unknown";
//        }
//        return "unknown";
//    }
//}


//
//package com.spring.service;
//
//import com.spring.model.*;
//import com.spring.repository.RoleRepository;
//import com.spring.repository.UserRepository;
//import com.spring.model.AuthRequest;
//import com.spring.model.AuthResponse;
//import com.spring.model.RefreshTokenRequest;
//import com.spring.model.UserPrincipal;
//import lombok.RequiredArgsConstructor;
//import org.springframework.security.authentication.AuthenticationManager;
//import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
//import org.springframework.security.core.Authentication;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.security.core.userdetails.UserDetails;
//import org.springframework.security.crypto.password.PasswordEncoder;
//import org.springframework.stereotype.Service;
//import org.springframework.web.context.request.RequestContextHolder;
//import org.springframework.web.context.request.ServletRequestAttributes;
//import jakarta.servlet.http.HttpServletRequest;
//import java.time.LocalDateTime;
//
//@Service
//@RequiredArgsConstructor
//public class AuthService {
//    private final UserRepository userRepository;
//    private final PasswordEncoder passwordEncoder;
//    private final JwtService jwtService;
//    private final AuthenticationManager authenticationManager;
//    private final CustomUserDetailsService customUserDetailsService;
//    private final RoleRepository roleRepository;
//    private final AuditLogService auditLogService;
//
//    public AuthResponse login(AuthRequest request) {
//        String email = request.getEmail();
//        UserEntity userEntity = null;
//        String userAgent = getUserAgent();
//
//        try {
//            userEntity = userRepository.findByEmail(email)
//                    .orElseThrow(() -> new RuntimeException("Invalid email or password"));
//
//            if (userEntity.getLockedUntil() != null &&
//                    userEntity.getLockedUntil().isAfter(LocalDateTime.now())) {
//                throw new RuntimeException("LOCKED:" + userEntity.getLockedUntil());
//            }
//
//            authenticationManager.authenticate(
//                    new UsernamePasswordAuthenticationToken(
//                            request.getEmail(),
//                            request.getPassword()
//                    )
//            );
//
//            userEntity.setFailedLoginAttempts(0);
//            userEntity.setLockedUntil(null);
//            userEntity.setLastLogin(LocalDateTime.now());
//            userRepository.save(userEntity);
//
//            auditLogService.logSuccess(
//                    userEntity,
//                    "AUTH",
//                    "LOGIN_SUCCESS",
//                    "User logged in successfully. User-Agent: " + userAgent
//            );
//
//            UserDetails userDetails = customUserDetailsService.loadUserByUsername(request.getEmail());
//            String accessToken = jwtService.generateAccessToken(userDetails);
//            String refreshToken = jwtService.generateRefreshToken(userDetails);
//
//            AuthResponse.UserInfo userInfo = new AuthResponse.UserInfo();
//            userInfo.setId(userEntity.getId());
//            userInfo.setStaffNo(userEntity.getStaffNo());
//            userInfo.setStaffName(userEntity.getStaffName());
//            userInfo.setEmail(userEntity.getEmail());
//            userInfo.setRole(userEntity.getRole() != null ? userEntity.getRole().getName() : "USER");
//            userInfo.setPositionName(userEntity.getPosition() != null ? userEntity.getPosition().getName() : null);
//            userInfo.setDepartmentName(userEntity.getDepartment() != null ? userEntity.getDepartment().getName() : null);
//
//            if (userDetails instanceof UserPrincipal) {
//                UserPrincipal userPrincipal = (UserPrincipal) userDetails;
//                userInfo.setPermissions(userPrincipal.getPermissions());
//                userInfo.setDataScopes(userPrincipal.getDataScopes());
//            }
//
//            return new AuthResponse(accessToken, refreshToken, "Login success", userInfo);
//
//        } catch (Exception e) {
//            String errorMessage = e.getMessage();
//
//            if (userEntity != null) {
//                if (userEntity.getLockedUntil() == null || userEntity.getLockedUntil().isBefore(LocalDateTime.now())) {
//                    
//                    int failedAttempts = userEntity.getFailedLoginAttempts() + 1;
//                    userEntity.setFailedLoginAttempts(failedAttempts);
//
//                    if (failedAttempts >= 5) {
//                        userEntity.setLockedUntil(LocalDateTime.now().plusHours(1));
//                        errorMessage = "LOCKED:" + userEntity.getLockedUntil();
//                    }
//                    userRepository.save(userEntity);
//                }
//
//                auditLogService.logSuccess(
//                        userEntity,
//                        "AUTH",
//                        "LOGIN_FAILED",
//                        "Login failed: " + errorMessage + ". User-Agent: " + userAgent
//                );
//            } else {
//                auditLogService.logFailure(
//                        email,
//                        "AUTH",
//                        "LOGIN_FAILED",
//                        "Login failed: User not found"
//                );
//            }
//
//            if (errorMessage != null && errorMessage.startsWith("LOCKED:")) {
//                throw new RuntimeException(errorMessage);
//            }
//            
//            throw new RuntimeException("Invalid email or password");
//        }
//    }
//
//    // ✅ FIXED: Refresh token method - generates NEW tokens
//    public AuthResponse refreshToken(RefreshTokenRequest refreshRequest) {
//        String refreshToken = refreshRequest.getRefreshToken();
//        
//        if (refreshToken == null || refreshToken.isEmpty()) {
//            throw new RuntimeException("Refresh token is required");
//        }
//        
//        try {
//            String username = jwtService.extractUsername(refreshToken);
//            
//            if (username == null) {
//                throw new RuntimeException("Invalid refresh token");
//            }
//            
//            UserDetails userDetails = customUserDetailsService.loadUserByUsername(username);
//
//            if (!jwtService.isTokenValid(refreshToken, userDetails)) {
//                throw new RuntimeException("Invalid or expired refresh token");
//            }
//            
//            // ✅ Generate NEW access token
//            String newAccessToken = jwtService.generateAccessToken(userDetails);
//            
//            // ✅ Generate NEW refresh token
//            String newRefreshToken = jwtService.generateRefreshToken(userDetails);
//            
//            return new AuthResponse(newAccessToken, newRefreshToken, "Token refreshed successfully", null);
//            
//        } catch (Exception e) {
//            throw new RuntimeException("Refresh token expired. Please login again.");
//        }
//    }
//
//    public UserEntity getCurrentUser() {
//        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
//        String username = authentication.getName();
//        return userRepository.findByEmail(username)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//    }
//
//    private String getUserAgent() {
//        try {
//            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
//            if (attributes != null) {
//                HttpServletRequest request = attributes.getRequest();
//                return request.getHeader("User-Agent");
//            }
//        } catch (Exception e) {
//            return "unknown";
//        }
//        return "unknown";
//    }
//}



package com.spring.service;

import com.spring.model.*;
import com.spring.repository.RoleRepository;
import com.spring.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService customUserDetailsService;
    private final AuditLogService auditLogService;

    public AuthResponse login(AuthRequest request) {
        String email = request.getEmail();
        UserEntity userEntity = null;
        String userAgent = getUserAgent();

        try {
            userEntity = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Invalid email or password"));

            if (userEntity.getLockedUntil() != null &&
                    userEntity.getLockedUntil().isAfter(LocalDateTime.now())) {
                throw new RuntimeException("LOCKED:" + userEntity.getLockedUntil());
            }

            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail(),
                            request.getPassword()
                    )
            );

            userEntity.setFailedLoginAttempts(0);
            userEntity.setLockedUntil(null);
            userEntity.setLastLogin(LocalDateTime.now());
            userRepository.save(userEntity);

            auditLogService.logSuccess(
                    userEntity,
                    "AUTH",
                    "LOGIN_SUCCESS",
                    "User logged in successfully. User-Agent: " + userAgent
            );

            UserDetails userDetails = customUserDetailsService.loadUserByUsername(request.getEmail());
            String accessToken = jwtService.generateAccessToken(userDetails);
            String refreshToken = jwtService.generateRefreshToken(userDetails);

            AuthResponse.UserInfo userInfo = new AuthResponse.UserInfo();
            userInfo.setId(userEntity.getId());
            userInfo.setStaffNo(userEntity.getStaffNo());
            userInfo.setStaffName(userEntity.getStaffName());
            userInfo.setEmail(userEntity.getEmail());
            userInfo.setRole(userEntity.getRole() != null ? userEntity.getRole().getName() : "USER");
            userInfo.setPositionName(userEntity.getPosition() != null ? userEntity.getPosition().getName() : null);
            userInfo.setDepartmentName(userEntity.getDepartment() != null ? userEntity.getDepartment().getName() : null);
            userInfo.setDepartmentId(userEntity.getDepartment().getId());
            if (userDetails instanceof UserPrincipal) {
                UserPrincipal userPrincipal = (UserPrincipal) userDetails;
                userInfo.setPermissions(userPrincipal.getPermissions());
                userInfo.setDataScopes(userPrincipal.getDataScopes());
            }

            return new AuthResponse(accessToken, refreshToken, "Login success", userInfo);

        } catch (Exception e) {
            String errorMessage = e.getMessage();

            if (userEntity != null) {
                if (userEntity.getLockedUntil() == null || userEntity.getLockedUntil().isBefore(LocalDateTime.now())) {
                    
                    int failedAttempts = userEntity.getFailedLoginAttempts() + 1;
                    userEntity.setFailedLoginAttempts(failedAttempts);

                    if (failedAttempts >= 5) {
                        userEntity.setLockedUntil(LocalDateTime.now().plusHours(1));
                        errorMessage = "LOCKED:" + userEntity.getLockedUntil();
                    }
                    userRepository.save(userEntity);
                }

                auditLogService.logSuccess(
                        userEntity,
                        "AUTH",
                        "LOGIN_FAILED",
                        "Login failed: " + errorMessage + ". User-Agent: " + userAgent
                );
            } else {
                auditLogService.logFailure(
                        email,
                        "AUTH",
                        "LOGIN_FAILED",
                        "Login failed: User not found"
                );
            }

            if (errorMessage != null && errorMessage.startsWith("LOCKED:")) {
                throw new RuntimeException(errorMessage);
            }
            
            throw new RuntimeException("Invalid email or password");
        }
    }

    // ✅ Fixed refresh token method
    public AuthResponse refreshToken(RefreshTokenRequest refreshRequest) {
        String refreshToken = refreshRequest.getRefreshToken();
        
        if (refreshToken == null || refreshToken.isEmpty()) {
            throw new RuntimeException("Refresh token is required");
        }
        
        try {
            // Validate refresh token
            if (!jwtService.isRefreshTokenValid(refreshToken)) {
                throw new RuntimeException("Refresh token expired or invalid");
            }
            
            String username = jwtService.extractUsername(refreshToken);
            
            if (username == null) {
                throw new RuntimeException("Invalid refresh token");
            }
            
            UserDetails userDetails = customUserDetailsService.loadUserByUsername(username);
            
            // Generate new tokens
            String newAccessToken = jwtService.generateAccessToken(userDetails);
            String newRefreshToken = jwtService.generateRefreshToken(userDetails);
            
            log.info("🔄 Tokens refreshed successfully for user: {}", username);
            
            return new AuthResponse(newAccessToken, newRefreshToken, "Token refreshed successfully", null);
            
        } catch (Exception e) {
            log.error("❌ Refresh token failed: {}", e.getMessage());
            throw new RuntimeException("Refresh token expired. Please login again.");
        }
    }

    public UserEntity getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        return userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private String getUserAgent() {
        try {
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();
                return request.getHeader("User-Agent");
            }
        } catch (Exception e) {
            return "unknown";
        }
        return "unknown";
    }
}