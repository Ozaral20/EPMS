package com.spring.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.spring.model.Feedback360ProviderEntity;

@Repository
public interface Feedback360ProviderRepository extends JpaRepository<Feedback360ProviderEntity, Long> {

    List<Feedback360ProviderEntity> findByCycleId(Long cycleId);
    
    List<Feedback360ProviderEntity> findByRevieweeIdAndCycleId(Long revieweeId, Long cycleId);
    
    List<Feedback360ProviderEntity> findByProviderIdAndCycleId(Long providerId, Long cycleId);
    
    Optional<Feedback360ProviderEntity> findByRevieweeIdAndProviderIdAndCycleId(Long revieweeId, Long providerId, Long cycleId);
    
    @Query("SELECT p FROM Feedback360ProviderEntity p " +
    	       "LEFT JOIN FETCH p.provider " +
    	       "WHERE p.reviewee.id = :revieweeId AND p.cycle.id = :cycleId")
    	List<Feedback360ProviderEntity> findByRevieweeIdAndCycleIdWithProvider(
    	    @Param("revieweeId") Long revieweeId, 
    	    @Param("cycleId") Long cycleId
    	);
    @Query("SELECT COUNT(p) FROM Feedback360ProviderEntity p WHERE p.cycle.id = :cycleId AND p.status = 'SUBMITTED'")
    long countSubmittedByCycle(@Param("cycleId") Long cycleId);
    
    @Query("SELECT p FROM Feedback360ProviderEntity p WHERE p.cycle.id = :cycleId AND p.status = 'PENDING'")
    List<Feedback360ProviderEntity> findPendingByCycle(@Param("cycleId") Long cycleId);
    
    @Modifying
    @Transactional
    @Query("UPDATE Feedback360ProviderEntity p SET p.status = 'EXPIRED' WHERE p.cycle.id = :cycleId AND p.status = 'PENDING' AND p.invitationSentAt < :expiryDate")
    int expireOldInvitations(@Param("cycleId") Long cycleId, @Param("expiryDate") LocalDateTime expiryDate);
    
 // Feedback360ProviderRepository.java - Add these methods

    @Modifying
    @Transactional
    @Query("DELETE FROM Feedback360ProviderEntity p WHERE p.cycle.id = :cycleId")
    void deleteByCycleId(@Param("cycleId") Long cycleId);
    
    boolean existsByCycleIdAndRevieweeIdAndProviderId(Long cycleId, Long revieweeId, Long providerId);
    
    @Query("SELECT CASE WHEN COUNT(p) > 0 THEN true ELSE false END FROM Feedback360ProviderEntity p WHERE p.cycle.id = :cycleId")
    boolean existsByCycleId(@Param("cycleId") Long cycleId);
    
 // Add these methods
    List<Feedback360ProviderEntity> findByCycleIdAndStatus(Long cycleId, String status);

    @Modifying
    @Transactional
    @Query("UPDATE Feedback360ProviderEntity p SET p.status = :status WHERE p.cycle.id = :cycleId AND p.status = 'GENERATED'")
    int updateStatusByCycleId(@Param("cycleId") Long cycleId, @Param("status") String status);
    
    @Query("""
    	    SELECT COUNT(p) 
    	    FROM Feedback360ProviderEntity p
    	    WHERE p.cycle.id = :cycleId
    	    AND p.status != 'SUBMITTED'
    	""")
    	long countPendingProviders(@Param("cycleId") Long cycleId);
    
}