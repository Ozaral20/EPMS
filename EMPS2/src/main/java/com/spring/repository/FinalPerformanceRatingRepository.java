package com.spring.repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.spring.model.FinalPerformanceRatingEntity;

@Repository
public interface FinalPerformanceRatingRepository extends JpaRepository<FinalPerformanceRatingEntity, Long> {
	// MT
	Optional<FinalPerformanceRatingEntity> findByEmployeeIdAndAppraisalCycleId(Long employeeId, Long cycleId);

	// ==================== REPORTING METHODS by THH====================
	List<FinalPerformanceRatingEntity> findByAppraisalCycleId(Long appraisalCycleId);

	@Query("SELECT f FROM FinalPerformanceRatingEntity f "
			+ "WHERE f.employee.id = :employeeId AND f.appraisalCycle.id = :cycleId")
	Optional<FinalPerformanceRatingEntity> findByEmployeeIdAndCycleId(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);

	/**
	 * Get final score by employee and cycle
	 */
	@Query("SELECT f.finalScore FROM FinalPerformanceRatingEntity f "
			+ "WHERE f.employee.id = :employeeId AND f.appraisalCycle.id = :cycleId")
	Optional<BigDecimal> findFinalScoreByEmployeeIdAndCycleId(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);

	/**
	 * Get performance level by employee and cycle
	 */
	@Query("SELECT f.performanceLevel FROM FinalPerformanceRatingEntity f "
			+ "WHERE f.employee.id = :employeeId AND f.appraisalCycle.id = :cycleId")
	Optional<String> findPerformanceLevelByEmployeeIdAndCycleId(@Param("employeeId") Long employeeId,
			@Param("cycleId") Long cycleId);
}