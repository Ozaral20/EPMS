//package com.spring.service;
//
//import com.spring.model.UserEntity;
//import com.spring.model.UserPrincipal;
//import com.spring.repository.UserRepository;
//import io.jsonwebtoken.Claims;
//import io.jsonwebtoken.Jwts;
//import io.jsonwebtoken.io.Decoders;
//import io.jsonwebtoken.security.Keys;
//import lombok.RequiredArgsConstructor;
//import org.springframework.beans.factory.annotation.Value;
//import org.springframework.security.core.GrantedAuthority;
//import org.springframework.security.core.userdetails.UserDetails;
//import org.springframework.stereotype.Service;
//
//import javax.crypto.SecretKey;
//import java.security.Key;
//import java.util.Date;
//import java.util.HashMap;
//import java.util.List;
//import java.util.Map;
//import java.util.function.Function;
//import java.util.stream.Collectors;
//
//@Service
//@RequiredArgsConstructor
//public class JwtService {
//
//    @Value("${jwt.secret}")
//    private String jwtSecret;
//    
//    private final UserRepository userRepository;
//
//    private Key getSignKey() {
//        byte[] keyBytes = Decoders.BASE64.decode(jwtSecret);
//        return Keys.hmacShaKeyFor(keyBytes);
//    }
//
//    private Claims extractAllClaims(String token) {
//        return Jwts.parser()
//                .verifyWith((SecretKey) getSignKey())
//                .build()
//                .parseSignedClaims(token)
//                .getPayload();
//    }
//
//    private <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
//        final Claims claims = extractAllClaims(token);
//        return claimsResolver.apply(claims);
//    }
//
//    public String extractUsername(String token) {
//        return extractClaim(token, Claims::getSubject);
//    }
//
//    private String generateToken(Map<String, Object> extraClaims, UserDetails userDetails, long expirationMills) {
//        return Jwts.builder()
//                .claims()
//                .add(extraClaims)
//                .subject(userDetails.getUsername())
//                .issuedAt(new Date())
//                .expiration(new Date(System.currentTimeMillis() + expirationMills))
//                .and()
//                .signWith(getSignKey())
//                .compact();
//    }
//
//    public String generateAccessToken(UserDetails userDetails) {
//        Map<String, Object> claims = new HashMap<>();
//        
//        // Add roles to token
//        claims.put("roles", userDetails.getAuthorities().stream()
//                .map(GrantedAuthority::getAuthority)
//                .collect(Collectors.toList()));
//        
//        // Get UserEntity to fetch permissions
//        UserEntity user = userRepository.findByEmail(userDetails.getUsername()).orElse(null);
//        
//        if (user != null) {
//            // Add user basic info
//            claims.put("userId", user.getId());
//            claims.put("staffNo", user.getStaffNo());
//            claims.put("staffName", user.getStaffName());
//            claims.put("role", user.getRole() != null ? user.getRole().getName() : "USER");
//            claims.put("positionId", user.getPosition() != null ? user.getPosition().getId() : null);
//            claims.put("positionName", user.getPosition() != null ? user.getPosition().getName() : null);
//            claims.put("departmentId", user.getDepartment() != null ? user.getDepartment().getId() : null);
//            claims.put("departmentName", user.getDepartment() != null ? user.getDepartment().getName() : null);
//            
//            // Add permissions from UserPrincipal
//            if (userDetails instanceof UserPrincipal) {
//                UserPrincipal userPrincipal = (UserPrincipal) userDetails;
//                claims.put("permissions", userPrincipal.getPermissions());
//                claims.put("dataScope", userPrincipal.getDataScopes());
//            }
//        }
//        
//        claims.put("email", userDetails.getUsername());
//        
//        return generateToken(claims, userDetails, 1000 * 60 * 60); // 1 hour
//    }
//
//    public String generateRefreshToken(UserDetails userDetails) {
//        Map<String, Object> claims = new HashMap<>();
//        claims.put("email", userDetails.getUsername());
//        return generateToken(claims, userDetails, 1000 * 60 * 60 * 24 * 7); // 7 days
//    }
//
//    public boolean isTokenValid(String token, UserDetails userDetails) {
//        final String username = extractUsername(token);
//        return username.equals(userDetails.getUsername()) && !isTokenExpired(token);
//    }
//
//    private boolean isTokenExpired(String token) {
//        return extractExpiration(token).before(new Date());
//    }
//
//    private Date extractExpiration(String token) {
//        return extractClaim(token, Claims::getExpiration);
//    }
//    
//    // Extract permissions from token
//    public List<String> extractPermissions(String token) {
//        Claims claims = extractAllClaims(token);
//        return (List<String>) claims.get("permissions");
//    }
//    
//    // Extract data scope from token
//    public Map<String, String> extractDataScopes(String token) {
//        Claims claims = extractAllClaims(token);
//        return (Map<String, String>) claims.get("dataScope");
//    }
//    
//    // Extract user role from token
//    public String extractUserRole(String token) {
//        Claims claims = extractAllClaims(token);
//        return (String) claims.get("role");
//    }
//}

//
//package com.spring.service;
//
//import com.spring.model.UserEntity;
//import com.spring.model.UserPrincipal;
//import com.spring.repository.UserRepository;
//import io.jsonwebtoken.Claims;
//import io.jsonwebtoken.Jwts;
//import io.jsonwebtoken.io.Decoders;
//import io.jsonwebtoken.security.Keys;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//import org.springframework.beans.factory.annotation.Value;
//import org.springframework.security.core.GrantedAuthority;
//import org.springframework.security.core.userdetails.UserDetails;
//import org.springframework.stereotype.Service;
//
//import javax.crypto.SecretKey;
//import java.security.Key;
//import java.util.Date;
//import java.util.HashMap;
//import java.util.List;
//import java.util.Map;
//import java.util.function.Function;
//import java.util.stream.Collectors;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class JwtService {
//
//    @Value("${jwt.secret}")
//    private String jwtSecret;
//    
//    private final UserRepository userRepository;
//
//    private Key getSignKey() {
//        byte[] keyBytes = Decoders.BASE64.decode(jwtSecret);
//        return Keys.hmacShaKeyFor(keyBytes);
//    }
//
//    private Claims extractAllClaims(String token) {
//        try {
//            return Jwts.parser()
//                    .verifyWith((SecretKey) getSignKey())
//                    .build()
//                    .parseSignedClaims(token)
//                    .getPayload();
//        } catch (io.jsonwebtoken.ExpiredJwtException e) {
//            log.warn("⏰ Token expired at: {}", e.getClaims().getExpiration());
//            throw e;
//        } catch (Exception e) {
//            log.error("❌ Failed to extract claims from token: {}", e.getMessage());
//            throw e;
//        }
//    }
//
//    private <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
//        final Claims claims = extractAllClaims(token);
//        return claimsResolver.apply(claims);
//    }
//
//    public String extractUsername(String token) {
//        String username = extractClaim(token, Claims::getSubject);
//        log.debug("📧 Extracted username from token: {}", username);
//        return username;
//    }
//
//    private String generateToken(Map<String, Object> extraClaims, UserDetails userDetails, long expirationMills) {
//        Date issuedAt = new Date();
//        Date expirationDate = new Date(System.currentTimeMillis() + expirationMills);
//        
//        log.info("🔐 Generating token for user: {}", userDetails.getUsername());
//        log.info("   Issued at: {}", issuedAt);
//        log.info("   Expires at: {}", expirationDate);
//        log.info("   Valid for: {} milliseconds ({} minutes)", expirationMills, expirationMills / 60000);
//        
//        return Jwts.builder()
//                .claims()
//                .add(extraClaims)
//                .subject(userDetails.getUsername())
//                .issuedAt(issuedAt)
//                .expiration(expirationDate)
//                .and()
//                .signWith(getSignKey())
//                .compact();
//    }
//
//    public String generateAccessToken(UserDetails userDetails) {
//        log.info("🎫 Generating ACCESS TOKEN for user: {}", userDetails.getUsername());
//        
//        Map<String, Object> claims = new HashMap<>();
//        
//        // Add roles to token
//        claims.put("roles", userDetails.getAuthorities().stream()
//                .map(GrantedAuthority::getAuthority)
//                .collect(Collectors.toList()));
//        
//        // Get UserEntity to fetch permissions
//        UserEntity user = userRepository.findByEmail(userDetails.getUsername()).orElse(null);
//        
//        if (user != null) {
//            // Add user basic info
//            claims.put("userId", user.getId());
//            claims.put("staffNo", user.getStaffNo());
//            claims.put("staffName", user.getStaffName());
//            claims.put("role", user.getRole() != null ? user.getRole().getName() : "USER");
//            claims.put("positionId", user.getPosition() != null ? user.getPosition().getId() : null);
//            claims.put("positionName", user.getPosition() != null ? user.getPosition().getName() : null);
//            claims.put("departmentId", user.getDepartment() != null ? user.getDepartment().getId() : null);
//            claims.put("departmentName", user.getDepartment() != null ? user.getDepartment().getName() : null);
//            
//            log.debug("   User ID: {}", user.getId());
//            log.debug("   Staff No: {}", user.getStaffNo());
//            log.debug("   Role: {}", user.getRole() != null ? user.getRole().getName() : "USER");
//            
//            // Add permissions from UserPrincipal
//            if (userDetails instanceof UserPrincipal) {
//                UserPrincipal userPrincipal = (UserPrincipal) userDetails;
//                claims.put("permissions", userPrincipal.getPermissions());
//                claims.put("dataScope", userPrincipal.getDataScopes());
//                log.debug("   Permissions count: {}", userPrincipal.getPermissions() != null ? userPrincipal.getPermissions().size() : 0);
//            }
//        }
//        
//        claims.put("email", userDetails.getUsername());
//        
//        long expirationMs = 1000 * 60 * 15; // 15mins
//        //long expirationMs = 500 * 60 ;//30s
//        log.info("⏱️ Access token will expire in 15mins");
//        
//        return generateToken(claims, userDetails, expirationMs);
//    }
//
//    public String generateRefreshToken(UserDetails userDetails) {
//        log.info("🔄 Generating REFRESH TOKEN for user: {}", userDetails.getUsername());
//        
//        Map<String, Object> claims = new HashMap<>();
//        claims.put("email", userDetails.getUsername());
//        
//       // long expirationMs = 1000 * 60 * 60 * 24 * 7; // 7 days
//        long expirationMs = 1000 * 60 * 60*2; // 1hr
//       // log.info("⏱️ Refresh token will expire in 7 days");
//        log.info("⏱️ Refresh token will expire in {} minutes", expirationMs / 60000);
//        return generateToken(claims, userDetails, expirationMs);
//    }
//
//    public boolean isTokenValid(String token, UserDetails userDetails) {
//        try {
//            final String username = extractUsername(token);
//            boolean isExpired = isTokenExpired(token);
//            boolean isValid = username.equals(userDetails.getUsername()) && !isExpired;
//            
//            if (isValid) {
//                log.debug("✅ Token is valid for user: {}", username);
//            } else {
//                if (isExpired) {
//                    log.warn("⚠️ Token is EXPIRED for user: {}", username);
//                }
//                if (!username.equals(userDetails.getUsername())) {
//                    log.warn("⚠️ Token username mismatch: {} vs {}", username, userDetails.getUsername());
//                }
//            }
//            
//            return isValid;
//        } catch (io.jsonwebtoken.ExpiredJwtException e) {
//            log.warn("⚠️ Token validation failed - Token expired: {}", e.getMessage());
//            return false;
//        } catch (Exception e) {
//            log.error("❌ Token validation error: {}", e.getMessage());
//            return false;
//        }
//    }
//
//    private boolean isTokenExpired(String token) {
//        Date expiration = extractExpiration(token);
//        boolean isExpired = expiration.before(new Date());
//        
//        if (isExpired) {
//            log.debug("⏰ Token expired at: {}", expiration);
//        } else {
//            long remaining = expiration.getTime() - new Date().getTime();
//            log.debug("⏰ Token valid for another {} milliseconds ({} minutes)", remaining, remaining / 60000);
//        }
//        
//        return isExpired;
//    }
//
//    private Date extractExpiration(String token) {
//        return extractClaim(token, Claims::getExpiration);
//    }
//    
//    // Extract permissions from token
//    public List<String> extractPermissions(String token) {
//        try {
//            Claims claims = extractAllClaims(token);
//            @SuppressWarnings("unchecked")
//            List<String> permissions = (List<String>) claims.get("permissions");
//            log.debug("📋 Extracted {} permissions from token", permissions != null ? permissions.size() : 0);
//            return permissions;
//        } catch (Exception e) {
//            log.error("❌ Failed to extract permissions: {}", e.getMessage());
//            return List.of();
//        }
//    }
//    
//    // Extract data scope from token
//    public Map<String, String> extractDataScopes(String token) {
//        try {
//            Claims claims = extractAllClaims(token);
//            @SuppressWarnings("unchecked")
//            Map<String, String> dataScopes = (Map<String, String>) claims.get("dataScope");
//            return dataScopes;
//        } catch (Exception e) {
//            log.error("❌ Failed to extract data scopes: {}", e.getMessage());
//            return new HashMap<>();
//        }
//    }
//    
//    // Extract user role from token
//    public String extractUserRole(String token) {
//        try {
//            Claims claims = extractAllClaims(token);
//            String role = (String) claims.get("role");
//            log.debug("👤 Extracted role from token: {}", role);
//            return role;
//        } catch (Exception e) {
//            log.error("❌ Failed to extract role: {}", e.getMessage());
//            return null;
//        }
//    }
//}


package com.spring.service;

import com.spring.model.UserEntity;
import com.spring.model.UserPrincipal;
import com.spring.repository.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class JwtService {

    @Value("${jwt.secret}")
    private String jwtSecret;
    
    private final UserRepository userRepository;

    // ✅ Token expiration constants
    private static final long ACCESS_TOKEN_EXPIRATION_MS = 1000 * 60 * 60;      // 15 minutes
    private static final long REFRESH_TOKEN_EXPIRATION_MS = 1000 * 60 * 60 * 2; // 2 hours

    private Key getSignKey() {
        byte[] keyBytes = Decoders.BASE64.decode(jwtSecret);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    private Claims extractAllClaims(String token) {
        try {
            return Jwts.parser()
                    .verifyWith((SecretKey) getSignKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (io.jsonwebtoken.ExpiredJwtException e) {
            log.warn("⏰ Token expired at: {}", e.getClaims().getExpiration());
            throw e;
        } catch (Exception e) {
            log.error("❌ Failed to extract claims from token: {}", e.getMessage());
            throw e;
        }
    }

    private <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    public String extractUsername(String token) {
        String username = extractClaim(token, Claims::getSubject);
        log.debug("📧 Extracted username from token: {}", username);
        return username;
    }

    private String generateToken(Map<String, Object> extraClaims, UserDetails userDetails, long expirationMills) {
        Date issuedAt = new Date();
        Date expirationDate = new Date(System.currentTimeMillis() + expirationMills);
        
        log.debug("🔐 Generating token for user: {}", userDetails.getUsername());
        log.debug("   Expires at: {}", expirationDate);
        
        return Jwts.builder()
                .claims()
                .add(extraClaims)
                .subject(userDetails.getUsername())
                .issuedAt(issuedAt)
                .expiration(expirationDate)
                .and()
                .signWith(getSignKey())
                .compact();
    }

    public String generateAccessToken(UserDetails userDetails) {
        log.info("🎫 Generating ACCESS TOKEN for user: {}", userDetails.getUsername());
        
        Map<String, Object> claims = new HashMap<>();
        
        // Add roles to token
        claims.put("roles", userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList()));
        
        // Get UserEntity to fetch permissions
        UserEntity user = userRepository.findByEmail(userDetails.getUsername()).orElse(null);
        
        if (user != null) {
            claims.put("userId", user.getId());
            claims.put("staffNo", user.getStaffNo());
            claims.put("staffName", user.getStaffName());
            claims.put("role", user.getRole() != null ? user.getRole().getName() : "USER");
            claims.put("positionId", user.getPosition() != null ? user.getPosition().getId() : null);
            claims.put("positionName", user.getPosition() != null ? user.getPosition().getName() : null);
            claims.put("departmentId", user.getDepartment() != null ? user.getDepartment().getId() : null);
            claims.put("departmentName", user.getDepartment() != null ? user.getDepartment().getName() : null);
            
            if (userDetails instanceof UserPrincipal) {
                UserPrincipal userPrincipal = (UserPrincipal) userDetails;
                claims.put("permissions", userPrincipal.getPermissions());
                claims.put("dataScope", userPrincipal.getDataScopes());
            }
        }
        
        claims.put("email", userDetails.getUsername());
        
        log.info("⏱️ Access token will expire in 15 minutes");
        return generateToken(claims, userDetails, ACCESS_TOKEN_EXPIRATION_MS);
    }

    public String generateRefreshToken(UserDetails userDetails) {
        log.info("🔄 Generating REFRESH TOKEN for user: {}", userDetails.getUsername());
        
        Map<String, Object> claims = new HashMap<>();
        claims.put("email", userDetails.getUsername());
        
        log.info("⏱️ Refresh token will expire in 2 hours");
        return generateToken(claims, userDetails, REFRESH_TOKEN_EXPIRATION_MS);
    }

    public boolean isTokenValid(String token, UserDetails userDetails) {
        try {
            final String username = extractUsername(token);
            boolean isExpired = isTokenExpired(token);
            boolean isValid = username.equals(userDetails.getUsername()) && !isExpired;
            
            if (isValid) {
                log.debug("✅ Token is valid for user: {}", username);
            } else {
                if (isExpired) {
                    log.warn("⚠️ Token is EXPIRED for user: {}", username);
                }
                if (!username.equals(userDetails.getUsername())) {
                    log.warn("⚠️ Token username mismatch: {} vs {}", username, userDetails.getUsername());
                }
            }
            return isValid;
        } catch (io.jsonwebtoken.ExpiredJwtException e) {
            log.warn("⚠️ Token validation failed - Token expired");
            return false;
        } catch (Exception e) {
            log.error("❌ Token validation error: {}", e.getMessage());
            return false;
        }
    }
    
    // ✅ Add this method for refresh token validation
    public boolean isRefreshTokenValid(String token) {
        try {
            Date expiration = extractExpiration(token);
            boolean isExpired = expiration.before(new Date());
            
            if (isExpired) {
                log.warn("⚠️ Refresh token expired at: {}", expiration);
                return false;
            }
            log.debug("✅ Refresh token is valid");
            return true;
        } catch (Exception e) {
            log.error("❌ Refresh token validation failed: {}", e.getMessage());
            return false;
        }
    }

    private boolean isTokenExpired(String token) {
        Date expiration = extractExpiration(token);
        boolean isExpired = expiration.before(new Date());
        
        if (isExpired) {
            log.debug("⏰ Token expired at: {}", expiration);
        }
        return isExpired;
    }

    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }
    
    public List<String> extractPermissions(String token) {
        try {
            Claims claims = extractAllClaims(token);
            @SuppressWarnings("unchecked")
            List<String> permissions = (List<String>) claims.get("permissions");
            return permissions != null ? permissions : List.of();
        } catch (Exception e) {
            log.error("❌ Failed to extract permissions: {}", e.getMessage());
            return List.of();
        }
    }
    
    public Map<String, String> extractDataScopes(String token) {
        try {
            Claims claims = extractAllClaims(token);
            @SuppressWarnings("unchecked")
            Map<String, String> dataScopes = (Map<String, String>) claims.get("dataScope");
            return dataScopes != null ? dataScopes : new HashMap<>();
        } catch (Exception e) {
            log.error("❌ Failed to extract data scopes: {}", e.getMessage());
            return new HashMap<>();
        }
    }
    
    public String extractUserRole(String token) {
        try {
            Claims claims = extractAllClaims(token);
            return (String) claims.get("role");
        } catch (Exception e) {
            log.error("❌ Failed to extract role: {}", e.getMessage());
            return null;
        }
    }
}