package com.spring.service;

import com.spring.dto.SignatureDto;
import com.spring.model.SignatureEntity;
import com.spring.model.UserEntity;
import com.spring.repository.SignatureRepository;
import com.spring.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class SignatureService {
    
    private final SignatureRepository signatureRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    
    /**
     * Save signature
     */
    @Transactional
    public SignatureDto saveSignature(Long responseId, Long signerId, 
                                      String signerType, String signatureType,
                                      String signatureData, String signatureText,
                                      String fontFamily, String ipAddress, 
                                      String userAgent) {
        
        // Check if signature already exists for this response and signer type
        SignatureEntity.SignerType signerTypeEnum = SignatureEntity.SignerType.valueOf(signerType);
        SignatureEntity existingSignature = signatureRepository
            .findByResponseIdAndSignerType(responseId, signerTypeEnum)
            .orElse(null);
        
        if (existingSignature != null) {
            // Update existing signature
            existingSignature.setSignatureType(SignatureEntity.SignatureType.valueOf(signatureType));
            existingSignature.setSignatureData(signatureData);
            existingSignature.setSignatureText(signatureText);
            existingSignature.setFontFamily(fontFamily);
            existingSignature.setIpAddress(ipAddress);
            existingSignature.setUserAgent(userAgent);
            existingSignature.setSignedAt(LocalDateTime.now());
            
            SignatureEntity saved = signatureRepository.save(existingSignature);
            log.info("✅ Updated signature for responseId: {}, signerType: {}", responseId, signerType);
            return convertToDto(saved);
        } else {
            // Create new signature
            SignatureEntity entity = SignatureEntity.builder()
                .responseId(responseId)
                .signerId(signerId)
                .signerType(SignatureEntity.SignerType.valueOf(signerType))
                .signatureType(SignatureEntity.SignatureType.valueOf(signatureType))
                .signatureData(signatureData)
                .signatureText(signatureText)
                .fontFamily(fontFamily)
                .ipAddress(ipAddress)
                .userAgent(userAgent)
                .signedAt(LocalDateTime.now())
                .build();
            
            SignatureEntity saved = signatureRepository.save(entity);
            log.info("✅ Created new signature for responseId: {}, signerType: {}", responseId, signerType);
            return convertToDto(saved);
        }
    }
    
    /**
     * Get signature by response ID and signer type
     */
    @Transactional(readOnly = true)
    public SignatureDto getSignatureByResponseAndType(Long responseId, String signerType) {
        SignatureEntity entity = signatureRepository
            .findByResponseIdAndSignerType(responseId, SignatureEntity.SignerType.valueOf(signerType))
            .orElse(null);
        return entity != null ? convertToDto(entity) : null;
    }
    
    /**
     * Get all signatures by response ID
     */
    @Transactional(readOnly = true)
    public List<SignatureDto> getAllSignaturesByResponse(Long responseId) {
        return signatureRepository.findByResponseIdOrderBySignedAtDesc(responseId)
            .stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    /**
     * Get signatures by signer ID
     */
    @Transactional(readOnly = true)
    public List<SignatureDto> getSignaturesBySigner(Long signerId) {
        return signatureRepository.findBySignerId(signerId)
            .stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    /**
     * Verify signature
     */
    @Transactional
    public SignatureDto verifySignature(Long signatureId, Long verifiedBy) {
        SignatureEntity entity = signatureRepository.findById(signatureId)
            .orElseThrow(() -> new RuntimeException("Signature not found with id: " + signatureId));
        
        entity.setVerifiedAt(LocalDateTime.now());
        entity.setVerifiedBy(verifiedBy);
        
        SignatureEntity saved = signatureRepository.save(entity);
        log.info("✅ Verified signature id: {} by user id: {}", signatureId, verifiedBy);
        
        return convertToDto(saved);
    }
    
    /**
     * Delete signature by response ID
     */
    @Transactional
    public void deleteSignaturesByResponse(Long responseId) {
        signatureRepository.deleteByResponseId(responseId);
        log.info("✅ Deleted all signatures for responseId: {}", responseId);
    }
    
    /**
     * Delete single signature
     */
    @Transactional
    public void deleteSignature(Long signatureId) {
        signatureRepository.deleteById(signatureId);
        log.info("✅ Deleted signature id: {}", signatureId);
    }
    
    /**
     * Check if signature exists
     */
    @Transactional(readOnly = true)
    public boolean signatureExists(Long responseId, String signerType) {
        return signatureRepository.existsByResponseIdAndSignerType(
            responseId, SignatureEntity.SignerType.valueOf(signerType));
    }
    
    /**
     * Convert Entity to DTO using ModelMapper
     */
    private SignatureDto convertToDto(SignatureEntity entity) {
        SignatureDto dto = modelMapper.map(entity, SignatureDto.class);
        
        // Set signer name
        userRepository.findById(entity.getSignerId()).ifPresent(user -> 
            dto.setSignerName(user.getStaffName()));
        
        // Set verified by name
        if (entity.getVerifiedBy() != null) {
            userRepository.findById(entity.getVerifiedBy()).ifPresent(user -> 
                dto.setVerifiedByName(user.getStaffName()));
        }
        
        return dto;
    }
}