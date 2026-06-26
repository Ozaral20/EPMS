package com.spring.repository;

import com.spring.model.MeetingNoteEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MeetingNoteRepository extends JpaRepository<MeetingNoteEntity, Long> {
    List<MeetingNoteEntity> findByMeetingIdOrderByCreatedAtAsc(Long meetingId);
    List<MeetingNoteEntity> findByMeetingIdAndParentNoteIdIsNullOrderByCreatedAtAsc(Long meetingId);
    List<MeetingNoteEntity> findByMeetingIdAndParentNoteIdOrderByCreatedAtAsc(Long meetingId, Long parentNoteId);
    List<MeetingNoteEntity> findByMeetingId(Long meetingId);
    // Add this method to count all notes including replies
    @Query("SELECT COUNT(n) FROM MeetingNoteEntity n WHERE n.meeting.id = :meetingId")
    long countAllNotesByMeetingId(@Param("meetingId") Long meetingId);
}