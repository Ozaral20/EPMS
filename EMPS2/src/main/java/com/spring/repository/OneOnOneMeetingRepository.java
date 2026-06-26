////// OneOnOneMeetingRepository.java
////
////package com.spring.repository;
////
////import com.spring.model.OneOnOneMeetingEntity;
////import org.springframework.data.domain.Page;
////import org.springframework.data.domain.Pageable;
////import org.springframework.data.jpa.repository.JpaRepository;
////import org.springframework.data.jpa.repository.Query;
////import org.springframework.data.repository.query.Param;
////
////import java.time.LocalDateTime;
////import java.util.List;
////import java.util.Optional;
////
////public interface OneOnOneMeetingRepository extends JpaRepository<OneOnOneMeetingEntity, Long> {
////
////    // JpaRepository က ပါတဲ့ method တွေ (ပြန်မရေးပါနဲ့):
////    // - Optional<OneOnOneMeetingEntity> findById(Long id)
////    // - OneOnOneMeetingEntity save(OneOnOneMeetingEntity entity)
////    // - void deleteById(Long id)
////    // - List<OneOnOneMeetingEntity> findAll()
////    // - Page<OneOnOneMeetingEntity> findAll(Pageable pageable)
////
////    // ==================== CUSTOM QUERIES ====================
////    
////    // Manager sees all their own meeting notes
////    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.manager.id = :managerId AND m.isDeleted = false ORDER BY m.meetingDate DESC")
////    Page<OneOnOneMeetingEntity> findByManagerId(@Param("managerId") Long managerId, Pageable pageable);
////
////    // Employee sees only shared meeting notes
////    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id = :employeeId AND m.isShared = true AND m.isDeleted = false ORDER BY m.meetingDate DESC")
////    Page<OneOnOneMeetingEntity> findSharedByEmployeeId(@Param("employeeId") Long employeeId, Pageable pageable);
////
////    // Manager retrieves a single note by id and managerId
////    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.id = :id AND m.manager.id = :managerId AND m.isDeleted = false")
////    OneOnOneMeetingEntity findByIdAndManagerId(@Param("id") Long id, @Param("managerId") Long managerId);
////
////    // Employee retrieves a shared note by id and employeeId
////    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.id = :id AND m.employee.id = :employeeId AND m.isShared = true AND m.isDeleted = false")
////    OneOnOneMeetingEntity findSharedByIdAndEmployeeId(@Param("id") Long id, @Param("employeeId") Long employeeId);
////    
////    // For Performance History
////    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id = :employeeId AND m.isDeleted = false AND m.isShared = true ORDER BY m.meetingDate DESC")
////    List<OneOnOneMeetingEntity> findSharedByEmployeeIdForHistory(@Param("employeeId") Long employeeId);
////    
////    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id = :employeeId AND m.isDeleted = false AND m.isShared = true")
////    List<OneOnOneMeetingEntity> findAllByEmployeeIdAndIsDeletedFalse(@Param("employeeId") Long employeeId);
////    
////    // Meeting frequency report
////    @Query("SELECT m.manager.id, m.manager.staffName, COUNT(m) as total, SUM(CASE WHEN m.isShared = true THEN 1 ELSE 0 END) as shared " +
////           "FROM OneOnOneMeetingEntity m WHERE m.meetingDate BETWEEN :startDate AND :endDate AND m.isDeleted = false " +
////           "GROUP BY m.manager.id, m.manager.staffName ORDER BY total DESC")
////    List<Object[]> getMeetingFrequencyByManager(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
////    
////    // ==================== OPTIONAL METHODS WITH SPECIFIC CONDITIONS ====================
////    
////    // For attendance update (manager can find active meeting)
////    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.id = :id AND m.manager.id = :managerId AND m.isDeleted = false")
////    Optional<OneOnOneMeetingEntity> findActiveByIdAndManagerId(@Param("id") Long id, @Param("managerId") Long managerId);
////    
////    // For employee acknowledge (employee can find shared active meeting)
////    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.id = :id AND m.employee.id = :employeeId AND m.isShared = true AND m.isDeleted = false")
////    Optional<OneOnOneMeetingEntity> findActiveSharedByIdAndEmployeeId(@Param("id") Long id, @Param("employeeId") Long employeeId);
//// // OneOnOneMeetingRepository.java
////    
//// // OneOnOneMeetingRepository.java
////
//// // For ALL scope - manager can see all meetings
//// @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false ORDER BY m.meetingDate DESC")
//// Page<OneOnOneMeetingEntity> findAllNotDeleted(Pageable pageable);
////
//// // For TEAM scope - manager can see team meetings
//// @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id IN :employeeIds AND m.isDeleted = false ORDER BY m.meetingDate DESC")
//// Page<OneOnOneMeetingEntity> findByEmployeeIdsAndIsDeletedFalse(@Param("employeeIds") List<Long> employeeIds, Pageable pageable);
////
//// // For OWN scope (manager or employee)
//// @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE (m.manager.id = :userId OR m.employee.id = :userId) AND m.isDeleted = false ORDER BY m.meetingDate DESC")
//// Page<OneOnOneMeetingEntity> findByManagerIdOrEmployeeId(@Param("userId") Long userId, @Param("userId2") Long userId2, Pageable pageable);
////
//// // For ALL scope - employee shared meetings
//// @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isShared = true AND m.isDeleted = false ORDER BY m.meetingDate DESC")
//// Page<OneOnOneMeetingEntity> findAllSharedNotDeleted(Pageable pageable);
////
//// // For TEAM scope - employee shared meetings
//// @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id IN :employeeIds AND m.isShared = true AND m.isDeleted = false ORDER BY m.meetingDate DESC")
//// Page<OneOnOneMeetingEntity> findSharedByEmployeeIds(@Param("employeeIds") List<Long> employeeIds, Pageable pageable);
//// 
//////In OneOnOneMeetingRepository.java
////  
////  // Existing methods...
////  
////  // Add these methods:
////
////  
////  @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND " +
////         "(LOWER(m.employee.staffName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
////         "LOWER(m.manager.staffName) LIKE LOWER(CONCAT('%', :search, '%')))")
////  Page<OneOnOneMeetingEntity> findByEmployeeNameContainingIgnoreCaseOrManagerNameContainingIgnoreCaseAndIsDeletedFalse(
////      String search, String search2, Pageable pageable);
////  
////  @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND m.status = :status")
////  Page<OneOnOneMeetingEntity> findByStatusAndIsDeletedFalse(String status, Pageable pageable);
////  
////  @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND m.meetingDate BETWEEN :start AND :end")
////  Page<OneOnOneMeetingEntity> findByMeetingDateBetweenAndIsDeletedFalse(LocalDateTime start, LocalDateTime end, Pageable pageable);
////  
////  
//////Add this single method to your existing OneOnOneMeetingRepository.java
////
////@Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND " +
////      "(LOWER(m.employee.staffName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
////      "LOWER(m.manager.staffName) LIKE LOWER(CONCAT('%', :search, '%')))")
////Page<OneOnOneMeetingEntity> findByEmployeeNameOrManagerNameContainingIgnoreCaseAndIsDeletedFalse(
////       @Param("search") String search, Pageable pageable);
////}
//// 
//
//
//package com.spring.repository;
//
//import com.spring.model.OneOnOneMeetingEntity;
//import org.springframework.data.domain.Page;
//import org.springframework.data.domain.Pageable;
//import org.springframework.data.jpa.repository.JpaRepository;
//import org.springframework.data.jpa.repository.Query;
//import org.springframework.data.repository.query.Param;
//
//import java.time.LocalDateTime;
//import java.util.List;
//import java.util.Optional;
//
//public interface OneOnOneMeetingRepository extends JpaRepository<OneOnOneMeetingEntity, Long> {
//
//    // ==================== BASIC FIND METHODS ====================
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.id = :id AND m.manager.id = :managerId AND m.isDeleted = false")
//    OneOnOneMeetingEntity findByIdAndManagerId(@Param("id") Long id, @Param("managerId") Long managerId);
//
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.id = :id AND m.employee.id = :employeeId AND m.isShared = true AND m.isDeleted = false")
//    OneOnOneMeetingEntity findSharedByIdAndEmployeeId(@Param("id") Long id, @Param("employeeId") Long employeeId);
//
//    // ==================== PAGEABLE QUERIES ====================
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false ORDER BY m.meetingDate DESC")
//    Page<OneOnOneMeetingEntity> findAllNotDeleted(Pageable pageable);
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isShared = true AND m.isDeleted = false ORDER BY m.meetingDate DESC")
//    Page<OneOnOneMeetingEntity> findAllSharedNotDeletesd(Pageable pageable);
////    
////    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id = :employeeId AND m.isShared = true AND m.isDeleted = false ORDER BY m.meetingDate DESC")
////    Page<OneOnOneMeetingEntity> findSharedByEmployeeId(@Param("employeeId") Long employeeId, Pageable pageable);
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id IN :employeeIds AND m.isShared = true AND m.isDeleted = false ORDER BY m.meetingDate DESC")
//    Page<OneOnOneMeetingEntity> findSharedByEmployeeIds(@Param("employeeIds") List<Long> employeeIds, Pageable pageable);
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND m.status = :status ORDER BY m.meetingDate DESC")
//    Page<OneOnOneMeetingEntity> findByStatusAndIsDeletedFalse(@Param("status") String status, Pageable pageable);
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id IN :employeeIds AND m.isDeleted = false ORDER BY m.meetingDate DESC")
//    Page<OneOnOneMeetingEntity> findByEmployeeIdsAndIsDeletedFalse(@Param("employeeIds") List<Long> employeeIds, Pageable pageable);
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE (m.manager.id = :userId OR m.employee.id = :userId) AND m.isDeleted = false ORDER BY m.meetingDate DESC")
//    Page<OneOnOneMeetingEntity> findByManagerIdOrEmployeeId(@Param("userId") Long userId, @Param("userId2") Long userId2, Pageable pageable);
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND " +
//           "(m.manager.id = :managerId OR m.employee.id IN :employeeIds) ORDER BY m.meetingDate DESC")
//    Page<OneOnOneMeetingEntity> findByManagerIdOrEmployeeIds(@Param("managerId") Long managerId, 
//                                                             @Param("employeeIds") List<Long> employeeIds, 
//                                                             Pageable pageable);
//    
//    // ==================== SEARCH METHODS ====================
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND " +
//           "(LOWER(m.employee.staffName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
//           "LOWER(m.manager.staffName) LIKE LOWER(CONCAT('%', :search, '%'))) ORDER BY m.meetingDate DESC")
//    Page<OneOnOneMeetingEntity> findByEmployeeNameOrManagerNameContainingIgnoreCaseAndIsDeletedFalse(
//            @Param("search") String search, Pageable pageable);
//    
//    // Alternative search with two parameters
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND " +
//           "(LOWER(m.employee.staffName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
//           "LOWER(m.manager.staffName) LIKE LOWER(CONCAT('%', :search2, '%'))) ORDER BY m.meetingDate DESC")
//    Page<OneOnOneMeetingEntity> findByEmployeeNameContainingIgnoreCaseOrManagerNameContainingIgnoreCaseAndIsDeletedFalse(
//            @Param("search") String search, 
//            @Param("search2") String search2, 
//            Pageable pageable);
//    
//    // ==================== DATE RANGE METHODS ====================
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND " +
//           "m.meetingDate BETWEEN :start AND :end ORDER BY m.meetingDate DESC")
//    Page<OneOnOneMeetingEntity> findByMeetingDateBetweenAndIsDeletedFalse(
//            @Param("start") LocalDateTime start, 
//            @Param("end") LocalDateTime end, 
//            Pageable pageable);
//    
//    // ==================== LIST METHODS (FOR REPORTS/HISTORY) ====================
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id = :employeeId AND m.isDeleted = false AND m.isShared = true ORDER BY m.meetingDate DESC")
//    List<OneOnOneMeetingEntity> findSharedByEmployeeIdForHistory(@Param("employeeId") Long employeeId);
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id = :employeeId AND m.isDeleted = false AND m.isShared = true")
//    List<OneOnOneMeetingEntity> findAllByEmployeeIdAndIsDeletedFalse(@Param("employeeId") Long employeeId);
//    
//    // ==================== OPTIONAL METHODS ====================
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.id = :id AND m.manager.id = :managerId AND m.isDeleted = false")
//    Optional<OneOnOneMeetingEntity> findActiveByIdAndManagerId(@Param("id") Long id, @Param("managerId") Long managerId);
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.id = :id AND m.employee.id = :employeeId AND m.isShared = true AND m.isDeleted = false")
//    Optional<OneOnOneMeetingEntity> findActiveSharedByIdAndEmployeeId(@Param("id") Long id, @Param("employeeId") Long employeeId);
//    
//    // ==================== REPORTING METHODS ====================
//    
//    @Query("SELECT m.manager.id, m.manager.staffName, COUNT(m) as total, SUM(CASE WHEN m.isShared = true THEN 1 ELSE 0 END) as shared " +
//           "FROM OneOnOneMeetingEntity m WHERE m.meetingDate BETWEEN :startDate AND :endDate AND m.isDeleted = false " +
//           "GROUP BY m.manager.id, m.manager.staffName ORDER BY total DESC")
//    List<Object[]> getMeetingFrequencyByManager(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
//    
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id = :employeeId AND m.isShared = true AND m.isDeleted = false ORDER BY m.meetingDate DESC")
//    Page<OneOnOneMeetingEntity> findSharedByEmployeeId(@Param("employeeId") Long employeeId, Pageable pageable);
//
////    
////    @Query(value = "SELECT * FROM one_on_one_meetings WHERE employee_id = :employeeId AND is_shared = 1 AND is_deleted = 0 ORDER BY meeting_date DESC", 
////    	       nativeQuery = true)
////    	Page<OneOnOneMeetingEntity> findSharedByEmployeeIdNative(@Param("employeeId") Long employeeId, Pageable pageable);
////    @Query(value = "SELECT * FROM one_on_one_meetings WHERE employee_id = :employeeId AND is_shared = 1 AND is_deleted = 0 ORDER BY meeting_date DESC",
////    	       nativeQuery = true)
////    	Page<OneOnOneMeetingEntity> findSharedByEmployeeId(@Param("employeeId") Long employeeId, Pageable pageable);
//}


//// OneOnOneMeetingRepository.java
//
//package com.spring.repository;
//
//import com.spring.model.OneOnOneMeetingEntity;
//import org.springframework.data.domain.Page;
//import org.springframework.data.domain.Pageable;
//import org.springframework.data.jpa.repository.JpaRepository;
//import org.springframework.data.jpa.repository.Query;
//import org.springframework.data.repository.query.Param;
//
//import java.time.LocalDateTime;
//import java.util.List;
//import java.util.Optional;
//
//public interface OneOnOneMeetingRepository extends JpaRepository<OneOnOneMeetingEntity, Long> {
//
//    // JpaRepository က ပါတဲ့ method တွေ (ပြန်မရေးပါနဲ့):
//    // - Optional<OneOnOneMeetingEntity> findById(Long id)
//    // - OneOnOneMeetingEntity save(OneOnOneMeetingEntity entity)
//    // - void deleteById(Long id)
//    // - List<OneOnOneMeetingEntity> findAll()
//    // - Page<OneOnOneMeetingEntity> findAll(Pageable pageable)
//
//    // ==================== CUSTOM QUERIES ====================
//    
//    // Manager sees all their own meeting notes
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.manager.id = :managerId AND m.isDeleted = false ORDER BY m.meetingDate DESC")
//    Page<OneOnOneMeetingEntity> findByManagerId(@Param("managerId") Long managerId, Pageable pageable);
//
//    // Employee sees only shared meeting notes
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id = :employeeId AND m.isShared = true AND m.isDeleted = false ORDER BY m.meetingDate DESC")
//    Page<OneOnOneMeetingEntity> findSharedByEmployeeId(@Param("employeeId") Long employeeId, Pageable pageable);
//
//    // Manager retrieves a single note by id and managerId
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.id = :id AND m.manager.id = :managerId AND m.isDeleted = false")
//    OneOnOneMeetingEntity findByIdAndManagerId(@Param("id") Long id, @Param("managerId") Long managerId);
//
//    // Employee retrieves a shared note by id and employeeId
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.id = :id AND m.employee.id = :employeeId AND m.isShared = true AND m.isDeleted = false")
//    OneOnOneMeetingEntity findSharedByIdAndEmployeeId(@Param("id") Long id, @Param("employeeId") Long employeeId);
//    
//    // For Performance History
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id = :employeeId AND m.isDeleted = false AND m.isShared = true ORDER BY m.meetingDate DESC")
//    List<OneOnOneMeetingEntity> findSharedByEmployeeIdForHistory(@Param("employeeId") Long employeeId);
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id = :employeeId AND m.isDeleted = false AND m.isShared = true")
//    List<OneOnOneMeetingEntity> findAllByEmployeeIdAndIsDeletedFalse(@Param("employeeId") Long employeeId);
//    
//    // Meeting frequency report
//    @Query("SELECT m.manager.id, m.manager.staffName, COUNT(m) as total, SUM(CASE WHEN m.isShared = true THEN 1 ELSE 0 END) as shared " +
//           "FROM OneOnOneMeetingEntity m WHERE m.meetingDate BETWEEN :startDate AND :endDate AND m.isDeleted = false " +
//           "GROUP BY m.manager.id, m.manager.staffName ORDER BY total DESC")
//    List<Object[]> getMeetingFrequencyByManager(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
//    
//    // ==================== OPTIONAL METHODS WITH SPECIFIC CONDITIONS ====================
//    
//    // For attendance update (manager can find active meeting)
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.id = :id AND m.manager.id = :managerId AND m.isDeleted = false")
//    Optional<OneOnOneMeetingEntity> findActiveByIdAndManagerId(@Param("id") Long id, @Param("managerId") Long managerId);
//    
//    // For employee acknowledge (employee can find shared active meeting)
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.id = :id AND m.employee.id = :employeeId AND m.isShared = true AND m.isDeleted = false")
//    Optional<OneOnOneMeetingEntity> findActiveSharedByIdAndEmployeeId(@Param("id") Long id, @Param("employeeId") Long employeeId);
// // OneOnOneMeetingRepository.java
//    
// // OneOnOneMeetingRepository.java
//
// // For ALL scope - manager can see all meetings
// @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false ORDER BY m.meetingDate DESC")
// Page<OneOnOneMeetingEntity> findAllNotDeleted(Pageable pageable);
//
// // For TEAM scope - manager can see team meetings
// @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id IN :employeeIds AND m.isDeleted = false ORDER BY m.meetingDate DESC")
// Page<OneOnOneMeetingEntity> findByEmployeeIdsAndIsDeletedFalse(@Param("employeeIds") List<Long> employeeIds, Pageable pageable);
//
// // For OWN scope (manager or employee)
// @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE (m.manager.id = :userId OR m.employee.id = :userId) AND m.isDeleted = false ORDER BY m.meetingDate DESC")
// Page<OneOnOneMeetingEntity> findByManagerIdOrEmployeeId(@Param("userId") Long userId, @Param("userId2") Long userId2, Pageable pageable);
//
// // For ALL scope - employee shared meetings
// @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isShared = true AND m.isDeleted = false ORDER BY m.meetingDate DESC")
// Page<OneOnOneMeetingEntity> findAllSharedNotDeleted(Pageable pageable);
//
// // For TEAM scope - employee shared meetings
// @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id IN :employeeIds AND m.isShared = true AND m.isDeleted = false ORDER BY m.meetingDate DESC")
// Page<OneOnOneMeetingEntity> findSharedByEmployeeIds(@Param("employeeIds") List<Long> employeeIds, Pageable pageable);
// 
////In OneOnOneMeetingRepository.java
//  
//  // Existing methods...
//  
//  // Add these methods:
//
//  
//  @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND " +
//         "(LOWER(m.employee.staffName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
//         "LOWER(m.manager.staffName) LIKE LOWER(CONCAT('%', :search, '%')))")
//  Page<OneOnOneMeetingEntity> findByEmployeeNameContainingIgnoreCaseOrManagerNameContainingIgnoreCaseAndIsDeletedFalse(
//      String search, String search2, Pageable pageable);
//  
//  @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND m.status = :status")
//  Page<OneOnOneMeetingEntity> findByStatusAndIsDeletedFalse(String status, Pageable pageable);
//  
//  @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND m.meetingDate BETWEEN :start AND :end")
//  Page<OneOnOneMeetingEntity> findByMeetingDateBetweenAndIsDeletedFalse(LocalDateTime start, LocalDateTime end, Pageable pageable);
//  
//  
////Add this single method to your existing OneOnOneMeetingRepository.java
//
//@Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND " +
//      "(LOWER(m.employee.staffName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
//      "LOWER(m.manager.staffName) LIKE LOWER(CONCAT('%', :search, '%')))")
//Page<OneOnOneMeetingEntity> findByEmployeeNameOrManagerNameContainingIgnoreCaseAndIsDeletedFalse(
//       @Param("search") String search, Pageable pageable);
//}
// 


package com.spring.repository;

import com.spring.model.OneOnOneMeetingEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OneOnOneMeetingRepository extends JpaRepository<OneOnOneMeetingEntity, Long> {

    // ==================== BASIC FIND METHODS ====================
    
    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.id = :id AND m.manager.id = :managerId AND m.isDeleted = false")
    OneOnOneMeetingEntity findByIdAndManagerId(@Param("id") Long id, @Param("managerId") Long managerId);

    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.id = :id AND m.employee.id = :employeeId AND m.isShared = true AND m.isDeleted = false")
    OneOnOneMeetingEntity findSharedByIdAndEmployeeId(@Param("id") Long id, @Param("employeeId") Long employeeId);

    // ==================== PAGEABLE QUERIES ====================
    
    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false ORDER BY m.meetingDate DESC")
    Page<OneOnOneMeetingEntity> findAllNotDeleted(Pageable pageable);
    
    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isShared = true AND m.isDeleted = false ORDER BY m.meetingDate DESC")
    Page<OneOnOneMeetingEntity> findAllSharedNotDeletesd(Pageable pageable);
//    
//    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id = :employeeId AND m.isShared = true AND m.isDeleted = false ORDER BY m.meetingDate DESC")
//    Page<OneOnOneMeetingEntity> findSharedByEmployeeId(@Param("employeeId") Long employeeId, Pageable pageable);
    
    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id IN :employeeIds AND m.isShared = true AND m.isDeleted = false ORDER BY m.meetingDate DESC")
    Page<OneOnOneMeetingEntity> findSharedByEmployeeIds(@Param("employeeIds") List<Long> employeeIds, Pageable pageable);
    
    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND m.status = :status ORDER BY m.meetingDate DESC")
    Page<OneOnOneMeetingEntity> findByStatusAndIsDeletedFalse(@Param("status") String status, Pageable pageable);
    
    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id IN :employeeIds AND m.isDeleted = false ORDER BY m.meetingDate DESC")
    Page<OneOnOneMeetingEntity> findByEmployeeIdsAndIsDeletedFalse(@Param("employeeIds") List<Long> employeeIds, Pageable pageable);
    
    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE (m.manager.id = :userId OR m.employee.id = :userId) AND m.isDeleted = false ORDER BY m.meetingDate DESC")
    Page<OneOnOneMeetingEntity> findByManagerIdOrEmployeeId(@Param("userId") Long userId, @Param("userId2") Long userId2, Pageable pageable);
    
    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND " +
           "(m.manager.id = :managerId OR m.employee.id IN :employeeIds) ORDER BY m.meetingDate DESC")
    Page<OneOnOneMeetingEntity> findByManagerIdOrEmployeeIds(@Param("managerId") Long managerId, 
                                                             @Param("employeeIds") List<Long> employeeIds, 
                                                             Pageable pageable);
    
    // ==================== SEARCH METHODS ====================
    
    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND " +
           "(LOWER(m.employee.staffName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.manager.staffName) LIKE LOWER(CONCAT('%', :search, '%'))) ORDER BY m.meetingDate DESC")
    Page<OneOnOneMeetingEntity> findByEmployeeNameOrManagerNameContainingIgnoreCaseAndIsDeletedFalse(
            @Param("search") String search, Pageable pageable);
    
    // Alternative search with two parameters
    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND " +
           "(LOWER(m.employee.staffName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.manager.staffName) LIKE LOWER(CONCAT('%', :search2, '%'))) ORDER BY m.meetingDate DESC")
    Page<OneOnOneMeetingEntity> findByEmployeeNameContainingIgnoreCaseOrManagerNameContainingIgnoreCaseAndIsDeletedFalse(
            @Param("search") String search, 
            @Param("search2") String search2, 
            Pageable pageable);
    
    // ==================== DATE RANGE METHODS ====================
    
    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.isDeleted = false AND " +
           "m.meetingDate BETWEEN :start AND :end ORDER BY m.meetingDate DESC")
    Page<OneOnOneMeetingEntity> findByMeetingDateBetweenAndIsDeletedFalse(
            @Param("start") LocalDateTime start, 
            @Param("end") LocalDateTime end, 
            Pageable pageable);
    
    // ==================== LIST METHODS (FOR REPORTS/HISTORY) ====================
    
    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id = :employeeId AND m.isDeleted = false AND m.isShared = true ORDER BY m.meetingDate DESC")
    List<OneOnOneMeetingEntity> findSharedByEmployeeIdForHistory(@Param("employeeId") Long employeeId);
    
    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id = :employeeId AND m.isDeleted = false AND m.isShared = true")
    List<OneOnOneMeetingEntity> findAllByEmployeeIdAndIsDeletedFalse(@Param("employeeId") Long employeeId);
    
    // ==================== OPTIONAL METHODS ====================
    
    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.id = :id AND m.manager.id = :managerId AND m.isDeleted = false")
    Optional<OneOnOneMeetingEntity> findActiveByIdAndManagerId(@Param("id") Long id, @Param("managerId") Long managerId);
    
    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.id = :id AND m.employee.id = :employeeId AND m.isShared = true AND m.isDeleted = false")
    Optional<OneOnOneMeetingEntity> findActiveSharedByIdAndEmployeeId(@Param("id") Long id, @Param("employeeId") Long employeeId);
    
    // ==================== REPORTING METHODS ====================
    
    @Query("SELECT m.manager.id, m.manager.staffName, COUNT(m) as total, SUM(CASE WHEN m.isShared = true THEN 1 ELSE 0 END) as shared " +
           "FROM OneOnOneMeetingEntity m WHERE m.meetingDate BETWEEN :startDate AND :endDate AND m.isDeleted = false " +
           "GROUP BY m.manager.id, m.manager.staffName ORDER BY total DESC")
    List<Object[]> getMeetingFrequencyByManager(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
    
    
    @Query("SELECT m FROM OneOnOneMeetingEntity m WHERE m.employee.id = :employeeId AND m.isShared = true AND m.isDeleted = false ORDER BY m.meetingDate DESC")
    Page<OneOnOneMeetingEntity> findSharedByEmployeeId(@Param("employeeId") Long employeeId, Pageable pageable);


}
