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

import com.spring.model.Feedback360ResponseEntity;

@Repository
public interface Feedback360ResponseRepository extends JpaRepository<Feedback360ResponseEntity, Long> {

	Optional<Feedback360ResponseEntity> findByProviderRecordId(Long providerRecordId);

	@Query("SELECT r FROM Feedback360ResponseEntity r WHERE r.providerRecord.cycle.id = :cycleId")
	List<Feedback360ResponseEntity> findByCycleId(@Param("cycleId") Long cycleId);

	@Query("SELECT r FROM Feedback360ResponseEntity r WHERE r.providerRecord.reviewee.id = :revieweeId AND r.providerRecord.cycle.id = :cycleId")
	List<Feedback360ResponseEntity> findByRevieweeIdAndCycleId(@Param("revieweeId") Long revieweeId,
			@Param("cycleId") Long cycleId);

	@Query("SELECT COUNT(r) FROM Feedback360ResponseEntity r WHERE r.providerRecord.cycle.id = :cycleId")
	long countByCycleId(@Param("cycleId") Long cycleId);

	@Query("SELECT AVG(CAST(JSON_EXTRACT(r.ratings, '$.*') AS DOUBLE)) FROM Feedback360ResponseEntity r WHERE r.providerRecord.reviewee.id = :revieweeId AND r.providerRecord.cycle.id = :cycleId")
	Double getAverageRatingByRevieweeAndCycle(@Param("revieweeId") Long revieweeId, @Param("cycleId") Long cycleId);

	// ✅ ADD THIS METHOD
	@Modifying
	@Transactional
	@Query("DELETE FROM Feedback360ResponseEntity r WHERE r.providerRecord.id = :providerId")
	void deleteByProviderRecordId(@Param("providerId") Long providerId);

	// ========================= ///THH ============================================
	// ==================== REPORTING METHODS FOR 360 FEEDBACK ====================

	@Query("SELECT DISTINCT fp.reviewee.id FROM Feedback360ProviderEntity fp WHERE fp.cycle.id = :cycleId")
	List<Long> findEmployeeIdsByCycleId(@Param("cycleId") Long cycleId);

	@Query("SELECT DISTINCT fp.reviewee.id FROM Feedback360ProviderEntity fp WHERE fp.createdAt BETWEEN :startDate AND :endDate")
	List<Long> findEmployeeIdsByDateRange(@Param("startDate") LocalDateTime startDate,
			@Param("endDate") LocalDateTime endDate);

	/**
	 * Get 360 feedback response by employee and cycle
	 */
	@Query("SELECT f FROM Feedback360ResponseEntity f " + "LEFT JOIN FETCH f.providerRecord pr "
			+ "WHERE pr.reviewee.id = :employeeId " + "AND pr.cycle.id = :cycleId")
	Optional<Feedback360ResponseEntity> findByEmployeeIdAndCycleId(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);

	/**
	 * Check if employee has any 360 feedback submitted for a cycle
	 */
	@Query("SELECT CASE WHEN COUNT(f) > 0 THEN true ELSE false END FROM Feedback360ResponseEntity f "
			+ "LEFT JOIN f.providerRecord pr " + "WHERE pr.reviewee.id = :employeeId " + "AND pr.cycle.id = :cycleId "
			+ "AND pr.status = 'SUBMITTED'")
	boolean hasFeedbackForEmployeeAndCycle(@Param("employeeId") Long employeeId, @Param("cycleId") Long cycleId);

	/**
	 * Get count of providers who submitted feedback for employee in cycle
	 */
	@Query("SELECT COUNT(r) FROM Feedback360ResponseEntity r " + "LEFT JOIN r.providerRecord pr "
			+ "WHERE pr.reviewee.id = :employeeId " + "AND pr.cycle.id = :cycleId " + "AND pr.status = 'SUBMITTED'")
	Integer countProvidersByEmployeeAndCycle(@Param("employeeId") Long employeeId, @Param("cycleId") Long cycleId);

	/**
	 * Get average 360 score for specific cycle (using calculatedScore)
	 */
	@Query("SELECT ROUND(COALESCE(AVG(r.calculatedScore), 0), 2) FROM Feedback360ResponseEntity r "
			+ "WHERE r.providerRecord.reviewee.id = :employeeId " + "AND r.providerRecord.cycle.id = :cycleId "
			+ "AND r.providerRecord.status = 'SUBMITTED'")
	Double getAverageScoreByEmployeeAndCycle(@Param("employeeId") Long employeeId, @Param("cycleId") Long cycleId);

	/**
	 * Get average 360 score for date range (using calculatedScore)
	 */
	@Query("SELECT AVG(f.calculatedScore) FROM Feedback360ResponseEntity f " + "LEFT JOIN f.providerRecord pr "
			+ "WHERE pr.reviewee.id = :employeeId " + "AND f.submittedAt BETWEEN :startDate AND :endDate "
			+ "AND pr.status = 'SUBMITTED'")
	Double getAverageScoreByEmployeeAndDateRange(@Param("employeeId") Long employeeId,
			@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

	/**
	 * Get average 360 score across all cycles (using calculatedScore)
	 */
	@Query("SELECT ROUND(COALESCE(AVG(r.calculatedScore), 0), 2) FROM Feedback360ResponseEntity r "
			+ "WHERE r.providerRecord.reviewee.id = :employeeId " + "AND r.providerRecord.status = 'SUBMITTED'")
	Double getAverageScoreByEmployeeAllCycles(@Param("employeeId") Long employeeId);

	/**
	 * Count providers by employee across all cycles
	 */
	@Query("SELECT COUNT(DISTINCT fp.provider.id) FROM Feedback360ProviderEntity fp "
			+ "WHERE fp.reviewee.id = :employeeId AND fp.providerRole != 'SELF'")
	Integer countProvidersByEmployeeAllCycles(@Param("employeeId") Long employeeId);

	/**
	 * Count providers by employee and date range
	 */
	@Query("SELECT COUNT(DISTINCT fp.provider.id) FROM Feedback360ProviderEntity fp "
			+ "WHERE fp.reviewee.id = :employeeId AND fp.providerRole != 'SELF' "
			+ "AND fp.createdAt BETWEEN :startDate AND :endDate")
	Integer countProvidersByEmployeeAndDateRange(@Param("employeeId") Long employeeId,
			@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
	
	
}