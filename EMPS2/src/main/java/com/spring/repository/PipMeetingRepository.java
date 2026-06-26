package com.spring.repository;

import com.spring.model.PipMeetingEntity;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface PipMeetingRepository extends JpaRepository<PipMeetingEntity, Long> {
	 List<PipMeetingEntity> findByPipIdOrderByMeetingDateAsc(Long pipId);
	 Optional<PipMeetingEntity> findByIdAndPipId(Long id, Long pipId);
	  List<PipMeetingEntity> findByPipId(Long pipId);
	 
	 @Query("SELECT m FROM PipMeetingEntity m WHERE m.pip.employee.id = :userId OR m.pip.manager.id = :userId ORDER BY m.meetingDate ASC")
	 List<PipMeetingEntity> findByUserId(@Param("userId") Long userId);

	 @Query("SELECT m FROM PipMeetingEntity m WHERE (m.pip.employee.id = :userId OR m.pip.manager.id = :userId) AND m.meetingDate > CURRENT_TIMESTAMP ORDER BY m.meetingDate ASC")
	 List<PipMeetingEntity> findUpcomingByUserId(@Param("userId") Long userId);
	 
	 @Query("SELECT m FROM PipMeetingEntity m WHERE m.pip.employee.id = :userId OR m.pip.manager.id = :userId ORDER BY m.meetingDate ASC")
	 List<PipMeetingEntity> findAllByUserId(@Param("userId") Long userId);
}
