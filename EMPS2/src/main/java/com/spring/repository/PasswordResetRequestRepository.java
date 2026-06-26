package com.spring.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.spring.model.PasswordResetRequestEntity;
import com.spring.model.UserEntity;

@Repository
public interface PasswordResetRequestRepository extends JpaRepository<PasswordResetRequestEntity, Long> {
    
    List<PasswordResetRequestEntity> findByStatusOrderByRequestedAtDesc(String status);
    
    List<PasswordResetRequestEntity> findByUserOrderByRequestedAtDesc(UserEntity user);
    
    Optional<PasswordResetRequestEntity> findTopByUserAndStatusOrderByRequestedAtDesc(UserEntity user, String status);
    
//    @Query("SELECT p FROM PasswordResetRequestEntity p WHERE p.status = 'PENDING' ORDER BY p.requestedAt ASC")
//    List<PasswordResetRequestEntity> findAllPendingRequests();
 // PasswordResetRequestRepository.java
    @Query("SELECT r FROM PasswordResetRequestEntity r " +
           "LEFT JOIN FETCH r.user " +
           "WHERE r.status = 'PENDING' " +
           "ORDER BY r.requestedAt DESC")
    List<PasswordResetRequestEntity> findAllPendingRequests();
    
    long countByUserAndStatusAndRequestedAtAfter(UserEntity user, String status, LocalDateTime since);
}