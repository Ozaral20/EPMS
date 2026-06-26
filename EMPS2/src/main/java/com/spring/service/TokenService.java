// service/TokenService.java - Fixed to use cycle end date
package com.spring.service;

import com.spring.model.Feedback360CycleEntity;
import com.spring.model.Feedback360ProviderEntity;
import com.spring.repository.Feedback360ProviderRepository;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SecurityException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Date;

@Slf4j
@Service
@RequiredArgsConstructor
public class TokenService {

    @Value("${app.jwt.secret:yourSecretKeyForInvitationTokensAtLeast32CharsLong}")
    private String secret;
    
    private final Feedback360ProviderRepository providerRepository;

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    /**
     * Generate invitation token that expires at the cycle end date
     */
    public String generateInvitationToken(Long providerId) {
        Feedback360ProviderEntity provider = providerRepository.findById(providerId)
            .orElseThrow(() -> new RuntimeException("Provider not found: " + providerId));
        
        Feedback360CycleEntity cycle = provider.getCycle();
        
        // Token expires at the END of the cycle date (11:59:59 PM on end date)
        LocalDateTime expiryDateTime = cycle.getEndDate().atTime(23, 59, 59);
        Date expiryDate = Date.from(expiryDateTime.atZone(ZoneId.systemDefault()).toInstant());
        
        Date now = new Date();
        
        log.info("🔐 Generating token for provider {} that expires on: {}", providerId, expiryDateTime);
        
        return Jwts.builder()
            .subject(String.valueOf(providerId))
            .issuedAt(now)
            .expiration(expiryDate)
            .signWith(getSigningKey())
            .compact();
    }

    /**
     * Validate invitation token and check if cycle is still active/not expired
     */
    public Long validateInvitationToken(String token) {
        try {
            var claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token);
            
            Long providerId = Long.parseLong(claims.getPayload().getSubject());
            
            // Additional validation: Check if cycle is still active/not expired
            Feedback360ProviderEntity provider = providerRepository.findById(providerId).orElse(null);
            if (provider == null) {
                log.warn("Provider not found for token: {}", providerId);
                return null;
            }
            
            Feedback360CycleEntity cycle = provider.getCycle();
            LocalDate today = LocalDate.now();
            
            // Check if cycle has ended
            if (cycle.getEndDate().isBefore(today)) {
                log.warn("Cycle has ended on: {}, today: {}", cycle.getEndDate(), today);
                return null;
            }
            
            log.info("✅ Token validated for providerId: {}, cycle ends on: {}", providerId, cycle.getEndDate());
            return providerId;
            
        } catch (ExpiredJwtException e) {
            log.warn("Token expired: {}", e.getMessage());
            return null;
        } catch (SecurityException | MalformedJwtException e) {
            log.warn("Invalid token signature: {}", e.getMessage());
            return null;
        } catch (Exception e) {
            log.warn("Token validation failed: {}", e.getMessage());
            return null;
        }
    }
}