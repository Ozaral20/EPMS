package com.spring.scheduler;

import com.spring.model.TeamAssignmentStatus;
import com.spring.repository.TeamAssignmentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Slf4j
@Component
@RequiredArgsConstructor
public class TeamAssignmentScheduler {

    private final TeamAssignmentRepository teamAssignmentRepository;

    /**
     * Run every hour at minute 0 - Deactivate expired team assignments
     * Cron: 0 0 * * * *
     */
    @Scheduled(cron = "0 0 * * * *")
    @Transactional
    public void deactivateExpiredTeamAssignments() {
        log.info("🕐 Running scheduled task: Deactivate expired team assignments");
        
        LocalDateTime now = LocalDateTime.now();
        
        // Count expired assignments before deactivation
        long expiredCount = teamAssignmentRepository.countByStatusAndEffectiveToBeforeAndIsDeletedFalse(
            TeamAssignmentStatus.ACTIVE, now);
        
        if (expiredCount == 0) {
            log.info("✅ No expired team assignments found");
            return;
        }
        
        log.info("📋 Found {} expired team assignments to deactivate", expiredCount);
        
        // Deactivate expired assignments
        int deactivatedCount = teamAssignmentRepository.deactivateExpiredAssignments(now);
        
        log.info("✅ Successfully deactivated {} expired team assignments", deactivatedCount);
    }
    
    /**
     * Run every 30 minutes - Alternative schedule
     */
    @Scheduled(cron = "0 */30 * * * *")
    @Transactional
    public void checkAndDeactivateExpiredAssignments() {
        deactivateExpiredTeamAssignments();
    }
    
    /**
     * Run every day at midnight - Full check
     */
    @Scheduled(cron = "0 0 0 * * *")
    @Transactional
    public void dailyExpiredCheck() {
        log.info("📅 Running daily expired team assignments check");
        deactivateExpiredTeamAssignments();
    }
}