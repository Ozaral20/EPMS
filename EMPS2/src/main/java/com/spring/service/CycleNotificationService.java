//// com.spring.service.CycleNotificationService.java
//package com.spring.service;
//
//import java.time.format.DateTimeFormatter;
//import java.util.ArrayList;
//import java.util.HashMap;
//import java.util.HashSet;
//import java.util.List;
//import java.util.Map;
//import java.util.Set;
//
//import org.springframework.scheduling.annotation.Async;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import com.spring.model.AppraisalAssignmentEntity;
//import com.spring.model.AppraisalCycleEntity;
//import com.spring.model.ReportingLineEntity;
//import com.spring.model.UserEntity;
//import com.spring.repository.AppraisalAssignmentRepository;
//import com.spring.repository.ReportingLineRepository;
//import com.spring.repository.UserRepository;
//
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class CycleNotificationService {
//
//    private final NotificationService notificationService;
//    private final EmailService emailService;
//    private final ReportingLineRepository reportingLineRepository;
//    private final AppraisalAssignmentRepository assignmentRepository;
//    private final UserRepository userRepository;
//
//    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
//    /**
//     * ✅ Cycle START ဖြစ်တဲ့အခါ ခေါ်မယ်
//     * Manager တွေကို Appraisal Form ပို့မယ် (Email + WebSocket)
//     * Employee တွေကို Self Assessment Form ပို့မယ် (Email + WebSocket)
//     * Generic Cycle Started Notifications မပို့တော့ပါ
//     */
//    @Async("emailTaskExecutor")
//    @Transactional(readOnly = true)
//    public void notifyCycleStarted(AppraisalCycleEntity cycle) {
//        log.info("📢 Sending cycle assignment notifications for: '{}' v{}", cycle.getName(), cycle.getVersion());
//        
//        // 1. Get all assignments for this cycle
//        List<AppraisalAssignmentEntity> assignments = assignmentRepository
//                .findByCycleIdWithDetails(cycle.getId());
//        
//        if (assignments.isEmpty()) {
//            log.warn("⚠️ No assignments found for cycle: {}", cycle.getName());
//            return;
//        }
//        
//        log.info("📋 Found {} assignments for cycle", assignments.size());
//        
//        // 2. Get all active users grouped by position
//        List<UserEntity> allActiveUsers = userRepository.findAllByIsActiveTrue();
//        Map<Long, List<UserEntity>> usersByPosition = new HashMap<>();
//        
//        for (UserEntity user : allActiveUsers) {
//            if (user.getPosition() != null && Boolean.TRUE.equals(user.getIsActive())) {
//                usersByPosition.computeIfAbsent(user.getPosition().getId(), k -> new ArrayList<>()).add(user);
//            }
//        }
//        
//        log.info("👥 Found {} active users across {} positions", allActiveUsers.size(), usersByPosition.size());
//        
//        // 3. Get all active reporting lines (manager-subordinate relationships)
//        List<ReportingLineEntity> allReportingLines = reportingLineRepository.findAll();
//        Map<Long, List<UserEntity>> subordinatesByManager = new HashMap<>();
//        
//        for (ReportingLineEntity rl : allReportingLines) {
//            // Only active reporting lines (no end date)
//            if (rl.getEffectiveTo() == null) {
//                Long managerId = rl.getManager().getId();
//                UserEntity subordinate = rl.getSubordinate();
//                subordinatesByManager.computeIfAbsent(managerId, k -> new ArrayList<>()).add(subordinate);
//            }
//        }
//        
//        log.info("👔 Found {} managers with subordinates", subordinatesByManager.size());
//        
//        // 4. Track sent notifications to avoid duplicates
//        Set<String> sentNotifications = new HashSet<>();
//        int selfAssessmentSent = 0;
//        int appraisalSent = 0;
//        
//        // 5. Process each assignment
//        for (AppraisalAssignmentEntity assignment : assignments) {
//            Long positionId = assignment.getPosition() != null ? assignment.getPosition().getId() : null;
//            if (positionId == null) {
//                log.warn("⚠️ Assignment {} has no position, skipping", assignment.getId());
//                continue;
//            }
//            
//            String formType = assignment.getFormType();
//            List<UserEntity> usersInPosition = usersByPosition.getOrDefault(positionId, new ArrayList<>());
//            
//            if (usersInPosition.isEmpty()) {
//                log.debug("No users found for position ID: {}", positionId);
//                continue;
//            }
//            
//            // Get template details for email content
//            String templateName = "";
//            Long templateId = null;
//            if ("APPRAISAL".equals(formType) && assignment.getTemplate() != null) {
//                templateName = assignment.getTemplate().getName();
//                templateId = assignment.getTemplate().getId();
//            } else if ("SELF_ASSESSMENT".equals(formType) && assignment.getSelfAssessmentTemplate() != null) {
//                templateName = assignment.getSelfAssessmentTemplate().getName();
//                templateId = assignment.getSelfAssessmentTemplate().getId();
//            }
//            
//            log.info("📝 Processing {} assignment for position: {} (template: {})", 
//                    formType, assignment.getPosition().getName(), templateName);
//            
//            for (UserEntity user : usersInPosition) {
//                String key = user.getId() + "_" + cycle.getId() + "_" + formType;
//                if (sentNotifications.contains(key)) {
//                    log.debug("Already sent notification to user {} for this cycle/form", user.getEmail());
//                    continue;
//                }
//                
//                boolean isManager = subordinatesByManager.containsKey(user.getId());
//                boolean hasSubordinates = isManager && !subordinatesByManager.get(user.getId()).isEmpty();
//                
//                // ✅ Employee: SELF_ASSESSMENT only (not a manager)
//                if ("SELF_ASSESSMENT".equals(formType) && !isManager) {
//                    sendSelfAssessmentNotification(user, cycle, templateName, templateId, assignment.getId());
//                    sentNotifications.add(key);
//                    selfAssessmentSent++;
//                    log.info("📝 Sent SELF_ASSESSMENT to employee: {} ({})", user.getStaffName(), user.getEmail());
//                } 
//                // ✅ Manager: APPRAISAL only (has subordinates to evaluate)
//                else if ("APPRAISAL".equals(formType) && isManager && hasSubordinates) {
//                    int subordinateCount = subordinatesByManager.get(user.getId()).size();
//                    List<UserEntity> subordinates = subordinatesByManager.get(user.getId());
//                    sendAppraisalNotification(user, cycle, templateName, templateId, assignment.getId(), subordinates, subordinateCount);
//                    sentNotifications.add(key);
//                    appraisalSent++;
//                    log.info("📋 Sent APPRAISAL to manager: {} ({} subordinates) - {}", 
//                            user.getStaffName(), subordinateCount, user.getEmail());
//                } else {
//                    log.debug("Skipping notification for user: {} - formType: {}, isManager: {}, hasSubordinates: {}", 
//                            user.getEmail(), formType, isManager, hasSubordinates);
//                }
//            }
//        }
//        
//        log.info("✅ Cycle '{}' assignments completed: {} Self Assessment, {} Appraisal notifications sent", 
//                cycle.getName(), selfAssessmentSent, appraisalSent);
//    }
//
//    /**
//     * Send Self Assessment notification to employee (Email + WebSocket)
//     */
//    private void sendSelfAssessmentNotification(UserEntity user, AppraisalCycleEntity cycle,
//                                                 String templateName, Long templateId, Long assignmentId) {
//        try {
//            // 📱 In-App Notification (WebSocket)
//            Map<String, Object> metadata = new HashMap<>();
//            metadata.put("type", "SELF_ASSESSMENT_ASSIGNMENT");
//            metadata.put("cycleId", cycle.getId());
//            metadata.put("cycleName", cycle.getName());
//            metadata.put("templateId", templateId);
//            metadata.put("templateName", templateName);
//            metadata.put("assignmentId", assignmentId);
//            metadata.put("startDate", cycle.getStartDate().format(DATE_FORMATTER));
//            metadata.put("endDate", cycle.getEndDate().format(DATE_FORMATTER));
//            metadata.put("periodDays", cycle.getPeriodDays());
//            metadata.put("formType", "SELF_ASSESSMENT");
//            metadata.put("redirectUrl", "/dashboard/employee");
//
//            notificationService.createNotification(
//                user,
//                "📝 New Self Assessment Assigned",
//                "A self-assessment form '" + templateName + "' has been assigned to you for cycle '" + cycle.getName() + "'. " +
//                "Please complete your self-assessment before " + cycle.getEndDate().format(DATE_FORMATTER) + ".",
//                "SELF_ASSESSMENT_ASSIGNMENT",
//                metadata,
//                true
//            );
//            log.debug("✅ WebSocket notification sent to employee: {}", user.getEmail());
//            
//            // 📧 Email Notification
//            emailService.sendSelfAssessmentAssignmentEmail(
//                user,
//                cycle.getName(),
//                templateName,
//                cycle.getStartDate().format(DATE_FORMATTER),
//                cycle.getEndDate().format(DATE_FORMATTER),
//                cycle.getPeriodDays()
//            );
//            log.debug("✅ Email sent to employee: {}", user.getEmail());
//            
//        } catch (Exception e) {
//            log.error("❌ Failed to send Self Assessment notification to {}: {}", user.getEmail(), e.getMessage());
//        }
//    }
//
//    /**
//     * Send Appraisal notification to manager (Email + WebSocket)
//     */
//    private void sendAppraisalNotification(UserEntity user, AppraisalCycleEntity cycle,
//                                            String templateName, Long templateId, Long assignmentId,
//                                            List<UserEntity> subordinates, int subordinateCount) {
//        try {
//            // Build subordinate list for email
//            StringBuilder subordinateList = new StringBuilder();
//            subordinateList.append("<ul style='margin: 10px 0 0 20px; padding: 0;'>");
//            for (int i = 0; i < Math.min(subordinates.size(), 15); i++) {
//                UserEntity sub = subordinates.get(i);
//                subordinateList.append(String.format("<li><strong>%s</strong> (%s)", 
//                    sub.getStaffName(), sub.getStaffNo()));
//                if (sub.getPosition() != null) {
//                    subordinateList.append(" - ").append(sub.getPosition().getName());
//                }
//                subordinateList.append("</li>");
//            }
//            if (subordinates.size() > 15) {
//                subordinateList.append("<li>... and ").append(subordinates.size() - 15).append(" more</li>");
//            }
//            subordinateList.append("</ul>");
//            
//            // 📱 In-App Notification (WebSocket)
//            Map<String, Object> metadata = new HashMap<>();
//            metadata.put("type", "APPRAISAL_ASSIGNMENT");
//            metadata.put("cycleId", cycle.getId());
//            metadata.put("cycleName", cycle.getName());
//            metadata.put("templateId", templateId);
//            metadata.put("templateName", templateName);
//            metadata.put("assignmentId", assignmentId);
//            metadata.put("startDate", cycle.getStartDate().format(DATE_FORMATTER));
//            metadata.put("endDate", cycle.getEndDate().format(DATE_FORMATTER));
//            metadata.put("periodDays", cycle.getPeriodDays());
//            metadata.put("formType", "APPRAISAL");
//            metadata.put("subordinateCount", subordinateCount);
//            metadata.put("redirectUrl", "/dashboard/manager");
//
//            String notificationContent = String.format(
//                "You have been assigned to evaluate your %d team member(s) for cycle '%s'. " +
//                "Form: '%s'. Please complete evaluations before %s.",
//                subordinateCount, cycle.getName(), templateName, cycle.getEndDate().format(DATE_FORMATTER)
//            );
//
//            notificationService.createNotification(
//                user,
//                "📋 New Manager Evaluation Assigned",
//                notificationContent,
//                "APPRAISAL_ASSIGNMENT",
//                metadata,
//                true
//            );
//            log.debug("✅ WebSocket notification sent to manager: {}", user.getEmail());
//            
//            // 📧 Email Notification
//            emailService.sendAppraisalAssignmentEmail(
//                user,
//                cycle.getName(),
//                templateName,
//                cycle.getStartDate().format(DATE_FORMATTER),
//                cycle.getEndDate().format(DATE_FORMATTER),
//                cycle.getPeriodDays(),
//                subordinateCount,
//                subordinateList.toString()
//            );
//            log.debug("✅ Email sent to manager: {}", user.getEmail());
//            
//        } catch (Exception e) {
//            log.error("❌ Failed to send Appraisal notification to {}: {}", user.getEmail(), e.getMessage());
//        }
//    }
//
//    /**
//     * ✅ Cycle CLOSE ဖြစ်တဲ့အခါ ခေါ်မယ်
//     * Manager တွေနဲ့ Employee တွေကို App Notification + Email ပို့မယ်
//     */
//    @Async("emailTaskExecutor")
//    @Transactional(readOnly = true)
//    public void notifyCycleClosed(AppraisalCycleEntity cycle) {
//        log.info("📢 Sending cycle close notifications for: '{}' v{}", cycle.getName(), cycle.getVersion());
//        
//        // ဒီ Cycle ရဲ့ Assignments အားလုံးကို ရယူ
//        List<AppraisalAssignmentEntity> assignments = assignmentRepository
//                .findByCycleIdWithDetails(cycle.getId());
//
//        // Assignments ထဲက Position တွေကို စုစည်း
//        Set<Long> positionIds = new HashSet<>();
//        for (AppraisalAssignmentEntity assignment : assignments) {
//            if (assignment.getPosition() != null) {
//                positionIds.add(assignment.getPosition().getId());
//            }
//        }
//
//        // Position တစ်ခုချင်းစီအတွက် Users တွေကို ရှာပြီး Notification ပို့
//        Set<Long> notifiedUserIds = new HashSet<>();
//        
//        for (Long positionId : positionIds) {
//            List<UserEntity> usersInPosition = userRepository.findByPositionId(positionId);
//            
//            for (UserEntity user : usersInPosition) {
//                if (notifiedUserIds.contains(user.getId())) continue;
//                notifiedUserIds.add(user.getId());
//
//                // 📱 App Notification (WebSocket)
//                Map<String, Object> metadata = new HashMap<>();
//                metadata.put("cycleId", cycle.getId());
//                metadata.put("cycleName", cycle.getName());
//                metadata.put("endDate", cycle.getEndDate().format(DATE_FORMATTER));
//
//                notificationService.createNotification(
//                    user,
//                    "🔒 Appraisal Cycle Closed",
//                    "Appraisal cycle '" + cycle.getName() + "' has been closed. " +
//                    "You can view your results in the performance report.",
//                    "CYCLE_CLOSED",
//                    metadata,
//                    false  // isCritical = false
//                );
//
//                // 📧 Email Notification
//                // ✅ FIXED: EmailService ရဲ့ Public Method ကို ခေါ်မယ်
//                emailService.sendCycleClosedEmail(
//                    user,
//                    cycle.getName(),
//                    cycle.getEndDate().format(DATE_FORMATTER)
//                );
//            }
//        }
//
//        log.info("✅ Cycle close notifications sent to {} users for cycle: '{}'", 
//                notifiedUserIds.size(), cycle.getName());
//    }
//}
//// com.spring.service.CycleNotificationService.java
//package com.spring.service;
//
//import java.time.format.DateTimeFormatter;
//import java.util.ArrayList;
//import java.util.HashMap;
//import java.util.HashSet;
//import java.util.List;
//import java.util.Map;
//import java.util.Set;
//
//import org.springframework.scheduling.annotation.Async;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import com.spring.model.AppraisalAssignmentEntity;
//import com.spring.model.AppraisalCycleEntity;
//import com.spring.model.ReportingLineEntity;
//import com.spring.model.UserEntity;
//import com.spring.repository.AppraisalAssignmentRepository;
//import com.spring.repository.ReportingLineRepository;
//import com.spring.repository.UserRepository;
//
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class CycleNotificationService {
//
//    private final NotificationService notificationService;
//    private final EmailService emailService;
//    private final ReportingLineRepository reportingLineRepository;
//    private final AppraisalAssignmentRepository assignmentRepository;
//    private final UserRepository userRepository;
//
//    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
//
//    /**
//     * ✅ Cycle START ဖြစ်တဲ့အခါ ခေါ်မယ်
//     * Manager တွေကို Appraisal Form ပို့မယ် (Email + WebSocket)
//     * Employee တွေကို Self Assessment Form ပို့မယ် (Email + WebSocket)
//     */
//    @Async("emailTaskExecutor")
//    @Transactional(readOnly = true)
//    public void notifyCycleStarted(AppraisalCycleEntity cycle) {
//        log.info("📢 Sending cycle assignment notifications for: '{}' v{}", cycle.getName(), cycle.getVersion());
//
//        // 1. Get all assignments for this cycle
//        List<AppraisalAssignmentEntity> assignments = assignmentRepository
//                .findByCycleIdWithDetails(cycle.getId());
//
//        if (assignments.isEmpty()) {
//            log.warn("⚠️ No assignments found for cycle: {}", cycle.getName());
//            return;
//        }
//
//        log.info("📋 Found {} assignments for cycle", assignments.size());
//
//        // 2. Get all active users grouped by position
//        List<UserEntity> allActiveUsers = userRepository.findAllByIsActiveTrue();
//        Map<Long, List<UserEntity>> usersByPosition = new HashMap<>();
//
//        for (UserEntity user : allActiveUsers) {
//            if (user.getPosition() != null && Boolean.TRUE.equals(user.getIsActive())) {
//                usersByPosition.computeIfAbsent(user.getPosition().getId(), k -> new ArrayList<>()).add(user);
//            }
//        }
//
//        log.info("👥 Found {} active users across {} positions", allActiveUsers.size(), usersByPosition.size());
//
//        // 3. Get all active reporting lines (manager-subordinate relationships)
//        List<ReportingLineEntity> allReportingLines = reportingLineRepository.findAll();
//        Map<Long, List<UserEntity>> subordinatesByManager = new HashMap<>();
//
//        for (ReportingLineEntity rl : allReportingLines) {
//            if (rl.getEffectiveTo() == null) {
//                Long managerId = rl.getManager().getId();
//                UserEntity subordinate = rl.getSubordinate();
//                subordinatesByManager.computeIfAbsent(managerId, k -> new ArrayList<>()).add(subordinate);
//            }
//        }
//
//        log.info("👔 Found {} managers with subordinates", subordinatesByManager.size());
//
//        // 4. Track sent notifications to avoid duplicates
//        Set<String> sentNotifications = new HashSet<>();
//        int selfAssessmentSent = 0;
//        int appraisalSent = 0;
//
//        // 5. Process each assignment
//        for (AppraisalAssignmentEntity assignment : assignments) {
//            Long positionId = assignment.getPosition() != null ? assignment.getPosition().getId() : null;
//            if (positionId == null) {
//                log.warn("⚠️ Assignment {} has no position, skipping", assignment.getId());
//                continue;
//            }
//
//            String formType = assignment.getFormType();
//            List<UserEntity> usersInPosition = usersByPosition.getOrDefault(positionId, new ArrayList<>());
//
//            if (usersInPosition.isEmpty()) {
//                log.debug("No users found for position ID: {}", positionId);
//                continue;
//            }
//
//            // Get template details for email content
//            String templateName = "";
//            Long templateId = null;
//            if ("APPRAISAL".equals(formType) && assignment.getTemplate() != null) {
//                templateName = assignment.getTemplate().getName();
//                templateId = assignment.getTemplate().getId();
//            } else if ("SELF_ASSESSMENT".equals(formType) && assignment.getSelfAssessmentTemplate() != null) {
//                templateName = assignment.getSelfAssessmentTemplate().getName();
//                templateId = assignment.getSelfAssessmentTemplate().getId();
//            }
//
//            log.info("📝 Processing {} assignment for position: {} (template: {})",
//                    formType, assignment.getPosition().getName(), templateName);
//
//            for (UserEntity user : usersInPosition) {
//                String key = user.getId() + "_" + cycle.getId() + "_" + formType;
//                if (sentNotifications.contains(key)) {
//                    log.debug("Already sent notification to user {} for this cycle/form", user.getEmail());
//                    continue;
//                }
//
//                boolean isManager = subordinatesByManager.containsKey(user.getId());
//                boolean hasSubordinates = isManager && !subordinatesByManager.get(user.getId()).isEmpty();
//
//                // ✅ Employee: SELF_ASSESSMENT only (not a manager)
//                if ("SELF_ASSESSMENT".equals(formType) && !isManager) {
//                    sendSelfAssessmentNotification(user, cycle, templateName, templateId, assignment.getId());
//                    sentNotifications.add(key);
//                    selfAssessmentSent++;
//                    log.info("📝 Sent SELF_ASSESSMENT to employee: {} ({})", user.getStaffName(), user.getEmail());
//                }
//                // ✅ Manager: APPRAISAL - send one notification per subordinate
//                else if ("APPRAISAL".equals(formType) && isManager && hasSubordinates) {
//                    List<UserEntity> subordinates = subordinatesByManager.get(user.getId());
//                    for (UserEntity subordinate : subordinates) {
//                        sendAppraisalNotificationForEmployee(
//                                user, subordinate, cycle, templateName, templateId, assignment.getId());
//                        appraisalSent++;
//                    }
//                    sentNotifications.add(key);
//                    log.info("📋 Sent APPRAISAL to manager: {} for {} subordinates - {}",
//                            user.getStaffName(), subordinates.size(), user.getEmail());
//                } else {
//                    log.debug("Skipping notification for user: {} - formType: {}, isManager: {}, hasSubordinates: {}",
//                            user.getEmail(), formType, isManager, hasSubordinates);
//                }
//            }
//        }
//
//        log.info("✅ Cycle '{}' assignments completed: {} Self Assessment, {} Appraisal notifications sent",
//                cycle.getName(), selfAssessmentSent, appraisalSent);
//    }
//
//    /**
//     * Send Self Assessment notification to employee (Email + WebSocket)
//     */
//    private void sendSelfAssessmentNotification(UserEntity user, AppraisalCycleEntity cycle,
//                                                 String templateName, Long templateId, Long assignmentId) {
//        try {
//            Map<String, Object> metadata = new HashMap<>();
//            metadata.put("type", "SELF_ASSESSMENT_ASSIGNMENT");
//            metadata.put("cycleId", cycle.getId());
//            metadata.put("cycleName", cycle.getName());
//            metadata.put("templateId", templateId);
//            metadata.put("templateName", templateName);
//            metadata.put("assignmentId", assignmentId);
//            metadata.put("startDate", cycle.getStartDate().format(DATE_FORMATTER));
//            metadata.put("endDate", cycle.getEndDate().format(DATE_FORMATTER));
//            metadata.put("periodDays", cycle.getPeriodDays());
//            metadata.put("formType", "SELF_ASSESSMENT");
//            metadata.put("redirectUrl", "/dashboard/employee");
//
//            notificationService.createNotification(
//                user,
//                "📝 New Self Assessment Assigned",
//                "A self-assessment form '" + templateName + "' has been assigned to you for cycle '" + cycle.getName() + "'. " +
//                "Please complete your self-assessment before " + cycle.getEndDate().format(DATE_FORMATTER) + ".",
//                "SELF_ASSESSMENT_ASSIGNMENT",
//                metadata,
//                true
//            );
//            log.debug("✅ WebSocket notification sent to employee: {}", user.getEmail());
//
//            emailService.sendSelfAssessmentAssignmentEmail(
//                user,
//                cycle.getName(),
//                templateName,
//                cycle.getStartDate().format(DATE_FORMATTER),
//                cycle.getEndDate().format(DATE_FORMATTER),
//                cycle.getPeriodDays()
//            );
//            log.debug("✅ Email sent to employee: {}", user.getEmail());
//
//        } catch (Exception e) {
//            log.error("❌ Failed to send Self Assessment notification to {}: {}", user.getEmail(), e.getMessage());
//        }
//    }
//
//    /**
//     * ✅ NEW: Send Appraisal notification to manager for a SPECIFIC employee
//     * Manager က Employee တစ်ယောက်ချင်းစီအတွက် သီးသန့် Notification ရမယ်
//     */
//    private void sendAppraisalNotificationForEmployee(
//            UserEntity manager, UserEntity employee, AppraisalCycleEntity cycle,
//            String templateName, Long templateId, Long assignmentId) {
//        try {
//            Map<String, Object> metadata = new HashMap<>();
//            metadata.put("type", "APPRAISAL_ASSIGNMENT");
//            metadata.put("cycleId", cycle.getId());
//            metadata.put("cycleName", cycle.getName());
//            metadata.put("templateId", templateId);
//            metadata.put("templateName", templateName);
//            metadata.put("assignmentId", assignmentId);
//            metadata.put("startDate", cycle.getStartDate().format(DATE_FORMATTER));
//            metadata.put("endDate", cycle.getEndDate().format(DATE_FORMATTER));
//            metadata.put("periodDays", cycle.getPeriodDays());
//            metadata.put("formType", "APPRAISAL");
//            metadata.put("employeeId", employee.getId());
//            metadata.put("employeeName", employee.getStaffName());
//            metadata.put("employeeStaffNo", employee.getStaffNo());
//            metadata.put("redirectUrl", "/dashboard/manager");
//
//            String notificationContent = String.format(
//                "Please evaluate %s (%s) for cycle '%s'. Form: '%s'. Due: %s.",
//                employee.getStaffName(), employee.getStaffNo(),
//                cycle.getName(), templateName,
//                cycle.getEndDate().format(DATE_FORMATTER)
//            );
//
//            notificationService.createNotification(
//                manager,
//                "📋 Evaluate: " + employee.getStaffName(),
//                notificationContent,
//                "APPRAISAL_ASSIGNMENT",
//                metadata,
//                true
//            );
//            log.debug("✅ WebSocket notification sent to manager: {} for employee: {}",
//                    manager.getEmail(), employee.getStaffName());
//
//        } catch (Exception e) {
//            log.error("❌ Failed to send Appraisal notification to {}: {}", manager.getEmail(), e.getMessage());
//        }
//    }
//
//    /**
//     * ✅ NEW: Send Appraisal notification to manager with subordinate list (Email)
//     * Email အတွက် subordinate list ပါတဲ့ summary email တစ်ခုထဲ ပို့မယ်
//     */
//    private void sendAppraisalSummaryEmail(
//            UserEntity manager, AppraisalCycleEntity cycle,
//            String templateName, Long templateId, Long assignmentId,
//            List<UserEntity> subordinates) {
//        try {
//            StringBuilder subordinateList = new StringBuilder();
//            subordinateList.append("<ul style='margin: 10px 0 0 20px; padding: 0;'>");
//            for (int i = 0; i < Math.min(subordinates.size(), 15); i++) {
//                UserEntity sub = subordinates.get(i);
//                subordinateList.append(String.format("<li><strong>%s</strong> (%s)",
//                    sub.getStaffName(), sub.getStaffNo()));
//                if (sub.getPosition() != null) {
//                    subordinateList.append(" - ").append(sub.getPosition().getName());
//                }
//                subordinateList.append("</li>");
//            }
//            if (subordinates.size() > 15) {
//                subordinateList.append("<li>... and ").append(subordinates.size() - 15).append(" more</li>");
//            }
//            subordinateList.append("</ul>");
//
//            emailService.sendAppraisalAssignmentEmail(
//                manager,
//                cycle.getName(),
//                templateName,
//                cycle.getStartDate().format(DATE_FORMATTER),
//                cycle.getEndDate().format(DATE_FORMATTER),
//                cycle.getPeriodDays(),
//                subordinates.size(),
//                subordinateList.toString()
//            );
//            log.debug("✅ Summary email sent to manager: {}", manager.getEmail());
//
//        } catch (Exception e) {
//            log.error("❌ Failed to send Appraisal summary email to {}: {}", manager.getEmail(), e.getMessage());
//        }
//    }
//
//    /**
//     * ✅ Cycle CLOSE ဖြစ်တဲ့အခါ ခေါ်မယ်
//     */
//    @Async("emailTaskExecutor")
//    @Transactional(readOnly = true)
//    public void notifyCycleClosed(AppraisalCycleEntity cycle) {
//        log.info("📢 Sending cycle close notifications for: '{}' v{}", cycle.getName(), cycle.getVersion());
//
//        List<AppraisalAssignmentEntity> assignments = assignmentRepository
//                .findByCycleIdWithDetails(cycle.getId());
//
//        Set<Long> positionIds = new HashSet<>();
//        for (AppraisalAssignmentEntity assignment : assignments) {
//            if (assignment.getPosition() != null) {
//                positionIds.add(assignment.getPosition().getId());
//            }
//        }
//
//        Set<Long> notifiedUserIds = new HashSet<>();
//
//        for (Long positionId : positionIds) {
//            List<UserEntity> usersInPosition = userRepository.findByPositionId(positionId);
//
//            for (UserEntity user : usersInPosition) {
//                if (notifiedUserIds.contains(user.getId())) continue;
//                notifiedUserIds.add(user.getId());
//
//                Map<String, Object> metadata = new HashMap<>();
//                metadata.put("cycleId", cycle.getId());
//                metadata.put("cycleName", cycle.getName());
//                metadata.put("endDate", cycle.getEndDate().format(DATE_FORMATTER));
//
//                notificationService.createNotification(
//                    user,
//                    "🔒 Appraisal Cycle Closed",
//                    "Appraisal cycle '" + cycle.getName() + "' has been closed. " +
//                    "You can view your results in the performance report.",
//                    "CYCLE_CLOSED",
//                    metadata,
//                    false
//                );
//
//                emailService.sendCycleClosedEmail(
//                    user,
//                    cycle.getName(),
//                    cycle.getEndDate().format(DATE_FORMATTER)
//                );
//            }
//        }
//
//        log.info("✅ Cycle close notifications sent to {} users for cycle: '{}'",
//                notifiedUserIds.size(), cycle.getName());
//    }
//}
// com.spring.service.CycleNotificationService.java
package com.spring.service;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.model.AppraisalAssignmentEntity;
import com.spring.model.AppraisalCycleEntity;
import com.spring.model.ReportingLineEntity;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalAssignmentRepository;
import com.spring.repository.ReportingLineRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class CycleNotificationService {

    private final NotificationService notificationService;
    private final EmailService emailService;
    private final ReportingLineRepository reportingLineRepository;
    private final AppraisalAssignmentRepository assignmentRepository;
    private final UserRepository userRepository;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    /**
     * ✅ Cycle START ဖြစ်တဲ့အခါ ခေါ်မယ်
     * Manager တွေကို Appraisal Form ပို့မယ် (Email + WebSocket)
     * Employee တွေကို Self Assessment Form ပို့မယ် (Email + WebSocket)
     */
    @Async("emailTaskExecutor")
    @Transactional(readOnly = true)
    public void notifyCycleStarted(AppraisalCycleEntity cycle) {
        log.info("📢 Sending cycle assignment notifications for: '{}' v{}", cycle.getName(), cycle.getVersion());

        // 1. Get all assignments for this cycle
        List<AppraisalAssignmentEntity> assignments = assignmentRepository
                .findByCycleIdWithDetails(cycle.getId());

        if (assignments.isEmpty()) {
            log.warn("⚠️ No assignments found for cycle: {}", cycle.getName());
            return;
        }

        log.info("📋 Found {} assignments for cycle", assignments.size());

        // 2. Get all active users grouped by position
        List<UserEntity> allActiveUsers = userRepository.findAllByIsActiveTrue();
        Map<Long, List<UserEntity>> usersByPosition = new HashMap<>();

        for (UserEntity user : allActiveUsers) {
            if (user.getPosition() != null && Boolean.TRUE.equals(user.getIsActive())) {
                usersByPosition.computeIfAbsent(user.getPosition().getId(), k -> new ArrayList<>()).add(user);
            }
        }

        log.info("👥 Found {} active users across {} positions", allActiveUsers.size(), usersByPosition.size());

        // 3. Get all active reporting lines (manager-subordinate relationships)
        List<ReportingLineEntity> allReportingLines = reportingLineRepository.findAll();
        Map<Long, List<UserEntity>> subordinatesByManager = new HashMap<>();

        for (ReportingLineEntity rl : allReportingLines) {
            if (rl.getEffectiveTo() == null) {
                Long managerId = rl.getManager().getId();
                UserEntity subordinate = rl.getSubordinate();
                subordinatesByManager.computeIfAbsent(managerId, k -> new ArrayList<>()).add(subordinate);
            }
        }

        log.info("👔 Found {} managers with subordinates", subordinatesByManager.size());

        // 4. Track sent notifications to avoid duplicates
        Set<String> sentNotifications = new HashSet<>();
        int selfAssessmentSent = 0;
        int appraisalSent = 0;

        // 5. Process each assignment
        for (AppraisalAssignmentEntity assignment : assignments) {
            Long positionId = assignment.getPosition() != null ? assignment.getPosition().getId() : null;
            if (positionId == null) {
                log.warn("⚠️ Assignment {} has no position, skipping", assignment.getId());
                continue;
            }

            String formType = assignment.getFormType();
            List<UserEntity> usersInPosition = usersByPosition.getOrDefault(positionId, new ArrayList<>());

            if (usersInPosition.isEmpty()) {
                log.debug("No users found for position ID: {}", positionId);
                continue;
            }

            // Get template details for email content
            String templateName = "";
            Long templateId = null;
            if ("APPRAISAL".equals(formType) && assignment.getTemplate() != null) {
                templateName = assignment.getTemplate().getName();
                templateId = assignment.getTemplate().getId();
            } else if ("SELF_ASSESSMENT".equals(formType) && assignment.getSelfAssessmentTemplate() != null) {
                templateName = assignment.getSelfAssessmentTemplate().getName();
                templateId = assignment.getSelfAssessmentTemplate().getId();
            }

            log.info("📝 Processing {} assignment for position: {} (template: {})",
                    formType, assignment.getPosition().getName(), templateName);

            for (UserEntity user : usersInPosition) {
                String key = user.getId() + "_" + cycle.getId() + "_" + formType;
                if (sentNotifications.contains(key)) {
                    log.debug("Already sent notification to user {} for this cycle/form", user.getEmail());
                    continue;
                }

                boolean isManager = subordinatesByManager.containsKey(user.getId());
                boolean hasSubordinates = isManager && !subordinatesByManager.get(user.getId()).isEmpty();

                // ✅ Employee: SELF_ASSESSMENT only (not a manager)
                if ("SELF_ASSESSMENT".equals(formType) && !isManager) {
                    sendSelfAssessmentNotification(user, cycle, templateName, templateId, assignment.getId());
                    sentNotifications.add(key);
                    selfAssessmentSent++;
                    log.info("📝 Sent SELF_ASSESSMENT to employee: {} ({})", user.getStaffName(), user.getEmail());
                }
                // ✅ Manager: APPRAISAL - send individual notifications + summary email
                else if ("APPRAISAL".equals(formType) && isManager && hasSubordinates) {
                    List<UserEntity> subordinates = subordinatesByManager.get(user.getId());
                    
                    // Send individual App notifications for each subordinate
                    for (UserEntity subordinate : subordinates) {
                        sendAppraisalNotificationForEmployee(
                                user, subordinate, cycle, templateName, templateId, assignment.getId());
                        appraisalSent++;
                    }
                    
                    // Send ONE summary email with all subordinates
                    sendAppraisalSummaryEmail(
                            user, cycle, templateName, templateId, assignment.getId(), subordinates);
                    
                    sentNotifications.add(key);
                    log.info("📋 Sent APPRAISAL to manager: {} for {} subordinates - {}",
                            user.getStaffName(), subordinates.size(), user.getEmail());
                } else {
                    log.debug("Skipping notification for user: {} - formType: {}, isManager: {}, hasSubordinates: {}",
                            user.getEmail(), formType, isManager, hasSubordinates);
                }
            }
        }

        log.info("✅ Cycle '{}' assignments completed: {} Self Assessment, {} Appraisal notifications sent",
                cycle.getName(), selfAssessmentSent, appraisalSent);
    }

    /**
     * Send Self Assessment notification to employee (Email + WebSocket)
     */
    private void sendSelfAssessmentNotification(UserEntity user, AppraisalCycleEntity cycle,
                                                 String templateName, Long templateId, Long assignmentId) {
        try {
            Map<String, Object> metadata = new HashMap<>();
            metadata.put("type", "SELF_ASSESSMENT_ASSIGNMENT");
            metadata.put("cycleId", cycle.getId());
            metadata.put("cycleName", cycle.getName());
            metadata.put("templateId", templateId);
            metadata.put("templateName", templateName);
            metadata.put("assignmentId", assignmentId);
            metadata.put("startDate", cycle.getStartDate().format(DATE_FORMATTER));
            metadata.put("endDate", cycle.getEndDate().format(DATE_FORMATTER));
            metadata.put("periodDays", cycle.getPeriodDays());
            metadata.put("formType", "SELF_ASSESSMENT");
            metadata.put("redirectUrl", "/dashboard/employee");

            notificationService.createNotification(
                user,
                "📝 New Self Assessment Assigned",
                "A self-assessment form '" + templateName + "' has been assigned to you for cycle '" + cycle.getName() + "'. " +
                "Please complete your self-assessment before " + cycle.getEndDate().format(DATE_FORMATTER) + ".",
                "SELF_ASSESSMENT_ASSIGNMENT",
                metadata,
                true
            );
            log.debug("✅ WebSocket notification sent to employee: {}", user.getEmail());

            emailService.sendSelfAssessmentAssignmentEmail(
                user,
                cycle.getName(),
                templateName,
                cycle.getStartDate().format(DATE_FORMATTER),
                cycle.getEndDate().format(DATE_FORMATTER),
                cycle.getPeriodDays()
            );
            log.debug("✅ Email sent to employee: {}", user.getEmail());

        } catch (Exception e) {
            log.error("❌ Failed to send Self Assessment notification to {}: {}", user.getEmail(), e.getMessage());
        }
    }

    /**
     * ✅ Send Appraisal notification to manager for a SPECIFIC employee
     * Manager က Employee တစ်ယောက်ချင်းစီအတွက် သီးသန့် Notification ရမယ်
     */
    private void sendAppraisalNotificationForEmployee(
            UserEntity manager, UserEntity employee, AppraisalCycleEntity cycle,
            String templateName, Long templateId, Long assignmentId) {
        try {
            Map<String, Object> metadata = new HashMap<>();
            metadata.put("type", "APPRAISAL_ASSIGNMENT");
            metadata.put("cycleId", cycle.getId());
            metadata.put("cycleName", cycle.getName());
            metadata.put("templateId", templateId);
            metadata.put("templateName", templateName);
            metadata.put("assignmentId", assignmentId);
            metadata.put("startDate", cycle.getStartDate().format(DATE_FORMATTER));
            metadata.put("endDate", cycle.getEndDate().format(DATE_FORMATTER));
            metadata.put("periodDays", cycle.getPeriodDays());
            metadata.put("formType", "APPRAISAL");
            metadata.put("employeeId", employee.getId());
            metadata.put("employeeName", employee.getStaffName());
            metadata.put("employeeStaffNo", employee.getStaffNo());
            metadata.put("redirectUrl", "/dashboard/manager");

            String notificationContent = String.format(
                "Please evaluate %s (%s) for cycle '%s'. Form: '%s'. Due: %s.",
                employee.getStaffName(), employee.getStaffNo(),
                cycle.getName(), templateName,
                cycle.getEndDate().format(DATE_FORMATTER)
            );

            notificationService.createNotification(
                manager,
                "📋 Evaluate: " + employee.getStaffName(),
                notificationContent,
                "APPRAISAL_ASSIGNMENT",
                metadata,
                true
            );
            log.debug("✅ WebSocket notification sent to manager: {} for employee: {}",
                    manager.getEmail(), employee.getStaffName());

        } catch (Exception e) {
            log.error("❌ Failed to send Appraisal notification to {}: {}", manager.getEmail(), e.getMessage());
        }
    }

    /**
     * ✅ Send Appraisal summary email to manager with subordinate list
     * Email အတွက် subordinate list ပါတဲ့ summary email တစ်ခုထဲ ပို့မယ်
     */
    private void sendAppraisalSummaryEmail(
            UserEntity manager, AppraisalCycleEntity cycle,
            String templateName, Long templateId, Long assignmentId,
            List<UserEntity> subordinates) {
        try {
            StringBuilder subordinateList = new StringBuilder();
            subordinateList.append("<ul style='margin: 10px 0 0 20px; padding: 0;'>");
            for (int i = 0; i < Math.min(subordinates.size(), 15); i++) {
                UserEntity sub = subordinates.get(i);
                subordinateList.append(String.format("<li><strong>%s</strong> (%s)",
                    sub.getStaffName(), sub.getStaffNo()));
                if (sub.getPosition() != null) {
                    subordinateList.append(" - ").append(sub.getPosition().getName());
                }
                subordinateList.append("</li>");
            }
            if (subordinates.size() > 15) {
                subordinateList.append("<li>... and ").append(subordinates.size() - 15).append(" more</li>");
            }
            subordinateList.append("</ul>");

            emailService.sendAppraisalAssignmentEmail(
                manager,
                cycle.getName(),
                templateName,
                cycle.getStartDate().format(DATE_FORMATTER),
                cycle.getEndDate().format(DATE_FORMATTER),
                cycle.getPeriodDays(),
                subordinates.size(),
                subordinateList.toString()
            );
            log.debug("✅ Summary email sent to manager: {}", manager.getEmail());

        } catch (Exception e) {
            log.error("❌ Failed to send Appraisal summary email to {}: {}", manager.getEmail(), e.getMessage());
        }
    }

    /**
     * ✅ Cycle CLOSE ဖြစ်တဲ့အခါ ခေါ်မယ်
     */
    @Async("emailTaskExecutor")
    @Transactional(readOnly = true)
    public void notifyCycleClosed(AppraisalCycleEntity cycle) {
        log.info("📢 Sending cycle close notifications for: '{}' v{}", cycle.getName(), cycle.getVersion());

        List<AppraisalAssignmentEntity> assignments = assignmentRepository
                .findByCycleIdWithDetails(cycle.getId());

        Set<Long> positionIds = new HashSet<>();
        for (AppraisalAssignmentEntity assignment : assignments) {
            if (assignment.getPosition() != null) {
                positionIds.add(assignment.getPosition().getId());
            }
        }

        Set<Long> notifiedUserIds = new HashSet<>();

        for (Long positionId : positionIds) {
            List<UserEntity> usersInPosition = userRepository.findByPositionId(positionId);

            for (UserEntity user : usersInPosition) {
                if (notifiedUserIds.contains(user.getId())) continue;
                notifiedUserIds.add(user.getId());

                Map<String, Object> metadata = new HashMap<>();
                metadata.put("cycleId", cycle.getId());
                metadata.put("cycleName", cycle.getName());
                metadata.put("endDate", cycle.getEndDate().format(DATE_FORMATTER));

                notificationService.createNotification(
                    user,
                    "🔒 Appraisal Cycle Closed",
                    "Appraisal cycle '" + cycle.getName() + "' has been closed. " +
                    "You can view your results in the performance report.",
                    "CYCLE_CLOSED",
                    metadata,
                    false
                );

                emailService.sendCycleClosedEmail(
                    user,
                    cycle.getName(),
                    cycle.getEndDate().format(DATE_FORMATTER)
                );
            }
        }

        log.info("✅ Cycle close notifications sent to {} users for cycle: '{}'",
                notifiedUserIds.size(), cycle.getName());
    }
}