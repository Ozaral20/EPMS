
// EmailService.java - Simplified version using the reusable template
package com.spring.service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;

import com.spring.model.Feedback360CycleEntity;
import com.spring.model.PasswordResetRequestEntity;
import com.spring.model.UserEntity;

import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final SpringTemplateEngine templateEngine;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;
    
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");
    private static final DateTimeFormatter DATE_FORMATTER_ONLY = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    // ==================== CORE EMAIL METHOD ====================
    
    private CompletableFuture<Boolean> sendEmail(String to, String subject, Map<String, Object> variables) {
        try {
            Context context = new Context();
            if (variables != null) {
                variables.forEach(context::setVariable);
            }
            
            String htmlContent = templateEngine.process("email-template", context);

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(new InternetAddress(fromEmail, "EPMS System"));
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            
            log.info("✅ Email sent successfully to: {}", to);
            return CompletableFuture.completedFuture(true);
            
        } catch (Exception e) {
            log.error("❌ Failed to send email to: {}", to, e);
            return CompletableFuture.completedFuture(false);
        }
    }
    //AMMA
    // ==================== 360 FEEDBACK METHODS ====================
    
    @Async("emailTaskExecutor")
    public CompletableFuture<Boolean> send360FeedbackInvitation(UserEntity provider, UserEntity reviewee, 
                                          Feedback360CycleEntity cycle, Long providerId, String token) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("emailType", "FEEDBACK_360_INVITATION");
        variables.put("headerTitle", "360° Feedback Request");
        variables.put("title", "You have been invited to provide 360° Feedback");
        variables.put("providerName", provider.getStaffName());
        variables.put("userName", provider.getStaffName());
        variables.put("revieweeName", reviewee.getStaffName());
        variables.put("cycleName", cycle.getName());
        variables.put("startDate", cycle.getStartDate().format(DATE_FORMATTER_ONLY));
        variables.put("endDate", cycle.getEndDate().format(DATE_FORMATTER_ONLY));
        variables.put("feedbackUrl", frontendUrl + "/360-feedback/submit/" + cycle.getId() + "/" + providerId + "?token=" + token);
        variables.put("loginUrl", frontendUrl);
        variables.put("supportEmail", "support@epms.com");
        variables.put("year", LocalDateTime.now().getYear());
        
        String subject = "360° Feedback Invitation - " + reviewee.getStaffName();
        return sendEmail(provider.getEmail(), subject, variables);
    }
    
    @Async("emailTaskExecutor")
    public CompletableFuture<Boolean> send360FeedbackReminder(UserEntity provider, UserEntity reviewee, 
                                        Feedback360CycleEntity cycle, Long providerId, String token) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("emailType", "FEEDBACK_360_REMINDER");
        variables.put("headerTitle", "⏰ 360° Feedback Reminder");
        variables.put("title", "Reminder: Pending 360° Feedback Request");
        variables.put("providerName", provider.getStaffName());
        variables.put("userName", provider.getStaffName());
        variables.put("revieweeName", reviewee.getStaffName());
        variables.put("cycleName", cycle.getName());
        variables.put("endDate", cycle.getEndDate().format(DATE_FORMATTER_ONLY));
        variables.put("feedbackUrl", frontendUrl + "/360-feedback/submit/" + cycle.getId() + "/" + providerId + "?token=" + token);
        variables.put("loginUrl", frontendUrl);
        variables.put("supportEmail", "support@epms.com");
        variables.put("year", LocalDateTime.now().getYear());
        
        String subject = "Reminder: 360° Feedback for " + reviewee.getStaffName();
        return sendEmail(provider.getEmail(), subject, variables);
    }
    
    /**
     * Send 360 feedback deadline reminder email
     */
    @Async("emailTaskExecutor")
    public CompletableFuture<Boolean> send360FeedbackDeadlineReminder(
            UserEntity provider, 
            UserEntity reviewee, 
            Feedback360CycleEntity cycle) {
        
        Map<String, Object> variables = new HashMap<>();
        variables.put("emailType", "FEEDBACK_360_DEADLINE");
        variables.put("headerTitle", "⏰ 360° Feedback Deadline Approaching");
        variables.put("title", "Deadline Reminder: 360° Feedback Request");
        variables.put("providerName", provider.getStaffName());
        variables.put("userName", provider.getStaffName());
        variables.put("revieweeName", reviewee.getStaffName());
        variables.put("cycleName", cycle.getName());
        variables.put("endDate", cycle.getEndDate().format(DATE_FORMATTER_ONLY));
        variables.put("loginUrl", frontendUrl);
        variables.put("supportEmail", "support@epms.com");
        variables.put("year", LocalDateTime.now().getYear());
        
        String subject = "⏰ Deadline: 360° Feedback for " + reviewee.getStaffName();
        return sendEmail(provider.getEmail(), subject, variables);
    }
    //MT
    // ==================== EXISTING METHODS (unchanged, just use the template) ====================
    
    @Async("emailTaskExecutor")
    public CompletableFuture<Boolean> sendWelcomeEmail(UserEntity user, String temporaryPassword) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("emailType", "WELCOME");
        variables.put("headerTitle", "Welcome to EPMS");
        variables.put("title", "Welcome to EPMS - Your Account Has Been Created");
        variables.put("userName", user.getStaffName());
        variables.put("email", user.getEmail());
        variables.put("temporaryPassword", temporaryPassword);
        variables.put("loginUrl", frontendUrl);
        variables.put("supportEmail", "support@epms.com");
        variables.put("year", LocalDateTime.now().getYear());
        
        return sendEmail(user.getEmail(), "Welcome to EPMS - Your Account Has Been Created", variables);
    }

    @Async("emailTaskExecutor")
    public CompletableFuture<Boolean> sendPasswordResetRequestConfirmation(UserEntity user, PasswordResetRequestEntity request) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("emailType", "PASSWORD_RESET_REQUEST");
        variables.put("headerTitle", "Password Reset Request Received");
        variables.put("title", "Password Reset Request Received");
        variables.put("userName", user.getStaffName());
        variables.put("email", user.getEmail());
        variables.put("requestId", request.getId());
        variables.put("requestedAt", request.getRequestedAt().format(DATE_FORMATTER));
        variables.put("supportEmail", "support@epms.com");
        variables.put("year", LocalDateTime.now().getYear());
        
        return sendEmail(user.getEmail(), "Password Reset Request Received", variables);
    }

    @Async("emailTaskExecutor")
    public CompletableFuture<Boolean> sendPasswordResetRequestToAdmin(UserEntity admin, UserEntity user, PasswordResetRequestEntity request) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("emailType", "ADMIN_PASSWORD_RESET_REQUEST");
        variables.put("headerTitle", "⚠️ Password Reset Request - Action Required");
        variables.put("title", "Password Reset Request");
        variables.put("adminName", admin.getStaffName());
        variables.put("userName", user.getStaffName());
        variables.put("userEmail", user.getEmail());
        variables.put("userStaffNo", user.getStaffNo());
        variables.put("requestId", request.getId());
        variables.put("requestedAt", request.getRequestedAt().format(DATE_FORMATTER));
        variables.put("supportEmail", "support@epms.com");
        variables.put("year", LocalDateTime.now().getYear());
        variables.put("adminDashboardUrl", frontendUrl + "/settings");
        
        return sendEmail(admin.getEmail(), "⚠️ Password Reset Request - Action Required", variables);
    }

    @Async("emailTaskExecutor")
    public CompletableFuture<Boolean> sendPasswordResetEmail(UserEntity user, String temporaryPassword) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("emailType", "PASSWORD_RESET_COMPLETE");
        variables.put("headerTitle", "Your Password Has Been Reset");
        variables.put("title", "Your Password Has Been Reset");
        variables.put("userName", user.getStaffName());
        variables.put("email", user.getEmail());
        variables.put("temporaryPassword", temporaryPassword);
        variables.put("loginUrl", frontendUrl);
        variables.put("supportEmail", "support@epms.com");
        variables.put("year", LocalDateTime.now().getYear());
        
        return sendEmail(user.getEmail(), "Your Password Has Been Reset", variables);
    }

    @Async("emailTaskExecutor")
    public CompletableFuture<Boolean> sendAccountUnlockedEmail(UserEntity user, String unlockedBy) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("emailType", "ACCOUNT_UNLOCKED");
        variables.put("headerTitle", "Your Account Has Been Unlocked");
        variables.put("title", "Your Account Has Been Unlocked");
        variables.put("userName", user.getStaffName());
        variables.put("unlockedBy", unlockedBy);
        variables.put("unlockedAt", LocalDateTime.now().format(DATE_FORMATTER));
        variables.put("loginUrl", frontendUrl);
        variables.put("supportEmail", "support@epms.com");
        variables.put("year", LocalDateTime.now().getYear());
        
        return sendEmail(user.getEmail(), "Your Account Has Been Unlocked", variables);
    }

    @Async("emailTaskExecutor")
    public CompletableFuture<Boolean> sendPasswordResetRejectedEmail(UserEntity user, String reason) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("emailType", "PASSWORD_RESET_REJECTED");
        variables.put("headerTitle", "Password Reset Request Rejected");
        variables.put("title", "Password Reset Request Rejected");
        variables.put("userName", user.getStaffName());
        variables.put("email", user.getEmail());
        variables.put("reason", reason);
        variables.put("rejectedAt", LocalDateTime.now().format(DATE_FORMATTER));
        variables.put("loginUrl", frontendUrl);
        variables.put("supportEmail", "support@epms.com");
        variables.put("year", LocalDateTime.now().getYear());
        
        return sendEmail(user.getEmail(), "Password Reset Request Rejected", variables);
    }
    
    //AMMA
    /**
     * Send a scheduled notification email (generic - works for any type)
     */
    @Async("emailTaskExecutor")
    public CompletableFuture<Boolean> sendScheduledNotificationEmail(
            UserEntity user, 
            String title, 
            String content, 
            Map<String, Object> metadata) {
        
        Map<String, Object> variables = new HashMap<>();
        variables.put("emailType", "SCHEDULED_NOTIFICATION");
        variables.put("headerTitle", title);
        variables.put("title", title);
        variables.put("userName", user.getStaffName());
        variables.put("message", content);
        variables.put("loginUrl", frontendUrl);
        variables.put("supportEmail", "support@epms.com");
        variables.put("year", LocalDateTime.now().getYear());
        
        // Add any metadata as variables
        if (metadata != null) {
            variables.putAll(metadata);
        }
        
        return sendEmail(user.getEmail(), title, variables);
    }
    //self/appraisal by minthant
    /**
     * Send Self Assessment assignment email to employee
     */
    @Async("emailTaskExecutor")
    public CompletableFuture<Boolean> sendSelfAssessmentAssignmentEmail(
            UserEntity user, String cycleName, String templateName,
            String startDate, String endDate, int periodDays) {
        
        Map<String, Object> variables = new HashMap<>();
        variables.put("emailType", "SELF_ASSESSMENT_ASSIGNMENT");
        variables.put("headerTitle", "📝 Self Assessment Assigned");
        variables.put("title", "Self Assessment Assigned - " + cycleName);
        variables.put("userName", user.getStaffName());
        variables.put("cycleName", cycleName);
        variables.put("templateName", templateName);
        variables.put("startDate", startDate);
        variables.put("endDate", endDate);
        variables.put("periodDays", periodDays);
        variables.put("loginUrl", frontendUrl + "/dashboard/employee");
        variables.put("supportEmail", "support@epms.com");
        variables.put("year", LocalDateTime.now().getYear());
        
        return sendEmail(user.getEmail(), "📝 Self Assessment Assigned - " + cycleName, variables);
    }

    /**
     * Send Appraisal assignment email to manager
     */
    @Async("emailTaskExecutor")
    public CompletableFuture<Boolean> sendAppraisalAssignmentEmail(
            UserEntity user, String cycleName, String templateName,
            String startDate, String endDate, int periodDays,
            int subordinateCount, String subordinateListHtml) {
        
        Map<String, Object> variables = new HashMap<>();
        variables.put("emailType", "APPRAISAL_ASSIGNMENT");
        variables.put("headerTitle", "📋 Manager Evaluation Assigned");
        variables.put("title", "Manager Evaluation Assigned - " + cycleName);
        variables.put("userName", user.getStaffName());
        variables.put("cycleName", cycleName);
        variables.put("templateName", templateName);
        variables.put("startDate", startDate);
        variables.put("endDate", endDate);
        variables.put("periodDays", periodDays);
        variables.put("subordinateCount", subordinateCount);
        variables.put("subordinateListHtml", subordinateListHtml);
        variables.put("loginUrl", frontendUrl + "/dashboard/manager");
        variables.put("supportEmail", "support@epms.com");
        variables.put("year", LocalDateTime.now().getYear());
        
        return sendEmail(user.getEmail(), "📋 Manager Evaluation Assigned - " + cycleName, variables);
    }
    
    
  //MT
    @Async("emailTaskExecutor")
    public CompletableFuture<Boolean> sendCycleStartedEmail(UserEntity user, String cycleName, 
                                                             String startDate, String endDate, 
                                                             int periodDays, boolean isManager,
                                                             int subordinateCount) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("emailType", "CYCLE_STARTED");
        variables.put("headerTitle", "📋 Appraisal Cycle Started");
        variables.put("title", "Appraisal Cycle Started - " + cycleName);
        variables.put("userName", user.getStaffName());
        variables.put("cycleName", cycleName);
        variables.put("startDate", startDate);
        variables.put("endDate", endDate);
        variables.put("periodDays", periodDays);
        variables.put("isManager", isManager);
        variables.put("subordinateCount", subordinateCount);
        variables.put("loginUrl", frontendUrl);
        variables.put("supportEmail", "support@epms.com");
        variables.put("year", LocalDateTime.now().getYear());
        
        String subject = "📋 Appraisal Cycle Started: " + cycleName;
        
        // Private sendEmail method ကို ခေါ်မယ်
        return sendEmail(user.getEmail(), subject, variables);
    }

    /**
     * ✅ Appraisal Cycle Closed Email
     * Manager နဲ့ Employee တွေကို Cycle ပြီးဆုံးကြောင်း Email ပိုမယ်
     */
    @Async("emailTaskExecutor")
    public CompletableFuture<Boolean> sendCycleClosedEmail(UserEntity user, String cycleName, 
                                                            String endDate) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("emailType", "CYCLE_CLOSED");
        variables.put("headerTitle", "🔒 Appraisal Cycle Closed");
        variables.put("title", "Appraisal Cycle Closed - " + cycleName);
        variables.put("userName", user.getStaffName());
        variables.put("cycleName", cycleName);
        variables.put("endDate", endDate);
        variables.put("loginUrl", frontendUrl);
        variables.put("supportEmail", "support@epms.com");
        variables.put("year", LocalDateTime.now().getYear());
        
        String subject = "🔒 Appraisal Cycle Closed: " + cycleName;
        
        // Private sendEmail method ကို ခေါ်မယ်
        return sendEmail(user.getEmail(), subject, variables);
    }
    
    private String renderTemplate(String templateName, Map<String, Object> variables) {
        Context context = new Context();
        if (variables != null) {
            variables.forEach(context::setVariable);
        }
        return templateEngine.process(templateName, context);
    }
}
