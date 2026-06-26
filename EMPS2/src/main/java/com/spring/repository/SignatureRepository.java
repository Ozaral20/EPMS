package com.spring.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.SignatureEntity;

import jakarta.transaction.Transactional;

@Repository
public interface SignatureRepository extends JpaRepository<SignatureEntity, Long> {
    
    Optional<SignatureEntity> findByResponseIdAndSignerType(Long responseId, SignatureEntity.SignerType signerType);
    
    List<SignatureEntity> findByResponseId(Long responseId);
    
    List<SignatureEntity> findBySignerId(Long signerId);
    
    List<SignatureEntity> findByResponseIdOrderBySignedAtDesc(Long responseId);
    
    void deleteByResponseId(Long responseId);
    
    boolean existsByResponseIdAndSignerType(Long responseId, SignatureEntity.SignerType signerType);
    List<SignatureEntity> findBySelfAssessmentResponseId(Long selfAssessmentResponseId);
    
    
    @Modifying
    @Transactional
    @Query("DELETE FROM SignatureEntity s WHERE s.selfAssessmentResponseId = :responseId")
    void deleteBySelfAssessmentResponseId(@Param("responseId") Long responseId);
}