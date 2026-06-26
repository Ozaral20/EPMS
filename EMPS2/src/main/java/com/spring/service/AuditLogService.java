
package com.spring.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.spring.dto.AuditLogDTO;
import com.spring.model.AuditLogEntity;
import com.spring.model.UserEntity;
import com.spring.repository.AuditLogRepository;
import com.spring.repository.UserRepository;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuditLogService {

	private final AuditLogRepository auditLogRepository;
	private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    private final JdbcTemplate jdbcTemplate;
    
	public void logSuccess(UserEntity user, String module, String action, String reason) {
		AuditLogEntity auditLog = AuditLogEntity.builder().user(user).action(action).module(module).reason(reason)
				.timestamp(LocalDateTime.now()).build();
		auditLogRepository.save(auditLog);
	}

	public void logFailure(String email, String module, String action, String reason) {
		AuditLogEntity auditLog = AuditLogEntity.builder().user(null).action(action).module(module)
				.reason(reason + " for email: " + email).timestamp(LocalDateTime.now()).build();
		auditLogRepository.save(auditLog);
	}

	public void logWithDetails(UserEntity user, String module, String action, Long recordId, String oldValue,
			String newValue, String reason) {
		AuditLogEntity auditLog = AuditLogEntity.builder().user(user).action(action).module(module).recordId(recordId)
				.oldValue(oldValue).newValue(newValue).reason(reason).timestamp(LocalDateTime.now()).build();
		auditLogRepository.save(auditLog);
		log.info("Audit log saved: {} - {} for record {}", action, module, recordId);
	}

	public void logWithDetailsAndRequest(UserEntity user, String module, String action, Long recordId, String oldValue,
			String newValue, String reason, HttpServletRequest request) {
		String userAgent = request != null ? request.getHeader("User-Agent") : null;

		AuditLogEntity auditLog = AuditLogEntity.builder().user(user).action(action).module(module).recordId(recordId)
				.oldValue(oldValue).newValue(newValue).reason(reason).userAgent(userAgent)
				.timestamp(LocalDateTime.now()).build();
		auditLogRepository.save(auditLog);
		log.info("Audit log saved: {} - {} for record {}", action, module, recordId);
	}

	// ==================== QUERY METHODS ====================

	@Transactional(readOnly = true)
	public Page<AuditLogDTO> getAuditLogs(Long userId, String module, String action, Integer day, Integer month,
			Integer year, String dateRangeType, String startDate, String endDate, String search, int page, int size) {

		 Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "timestamp"));
		   
		LocalDateTime startDateTime = null;
		LocalDateTime endDateTime = null;

		// ==================== CHECK IF "ALL" FILTERS (NO FILTERS SELECTED)
		// ====================
		boolean isAllFilters = (userId == null || userId == 0) && (module == null || module.isEmpty())
				&& (action == null || action.isEmpty()) && (dateRangeType == null || dateRangeType.isEmpty())
				&& (startDate == null || startDate.isEmpty()) && (endDate == null || endDate.isEmpty())
				&& (search == null || search.isEmpty()) && (day == null) && (month == null) && (year == null);

		// If "All" filters, set current year to show only current year logs
		Integer effectiveYear = year;
		if (isAllFilters && effectiveYear == null) {
			effectiveYear = LocalDate.now().getYear();
			log.debug("No filters selected - defaulting to current year: {}", effectiveYear);
		}

		// Handle Quick Date Range
		if (dateRangeType != null && !dateRangeType.isEmpty()) {
			switch (dateRangeType) {
			case "today":
				startDateTime = LocalDate.now().atStartOfDay();
				endDateTime = LocalDate.now().atTime(LocalTime.MAX);
				break;
			case "yesterday":
				startDateTime = LocalDate.now().minusDays(1).atStartOfDay();
				endDateTime = LocalDate.now().minusDays(1).atTime(LocalTime.MAX);
				break;
			case "last7days":
				startDateTime = LocalDate.now().minusDays(7).atStartOfDay();
				endDateTime = LocalDate.now().atTime(LocalTime.MAX);
				break;
			case "last30days":
				startDateTime = LocalDate.now().minusDays(30).atStartOfDay();
				endDateTime = LocalDate.now().atTime(LocalTime.MAX);
				break;
			case "thisMonth":
				startDateTime = LocalDate.now().withDayOfMonth(1).atStartOfDay();
				endDateTime = LocalDate.now().atTime(LocalTime.MAX);
				break;
			case "lastMonth":
				LocalDate firstDayLastMonth = LocalDate.now().minusMonths(1).withDayOfMonth(1);
				LocalDate lastDayLastMonth = firstDayLastMonth.withDayOfMonth(firstDayLastMonth.lengthOfMonth());
				startDateTime = firstDayLastMonth.atStartOfDay();
				endDateTime = lastDayLastMonth.atTime(LocalTime.MAX);
				break;
			}
		}

		// Handle Custom Date Range
		if (startDate != null && !startDate.isEmpty()) {
			startDateTime = LocalDate.parse(startDate).atStartOfDay();
		}
		if (endDate != null && !endDate.isEmpty()) {
			endDateTime = LocalDate.parse(endDate).atTime(LocalTime.MAX);
		}

		// Override with specific day/month/year if provided
		if (effectiveYear != null && effectiveYear > 0 && month != null && month > 0 && day != null && day > 0) {
			// Specific day
			startDateTime = LocalDateTime.of(effectiveYear, month, day, 0, 0, 0);
			endDateTime = LocalDateTime.of(effectiveYear, month, day, 23, 59, 59);
		} else if (effectiveYear != null && effectiveYear > 0 && month != null && month > 0) {
			// Specific month
			startDateTime = LocalDateTime.of(effectiveYear, month, 1, 0, 0, 0);
			int lastDay = LocalDate.of(effectiveYear, month, 1).lengthOfMonth();
			endDateTime = LocalDateTime.of(effectiveYear, month, lastDay, 23, 59, 59);
		} else if (effectiveYear != null && effectiveYear > 0) {
			// Specific year (or default current year for "All" filters)
			startDateTime = LocalDateTime.of(effectiveYear, 1, 1, 0, 0, 0);
			endDateTime = LocalDateTime.of(effectiveYear, 12, 31, 23, 59, 59);
		}

		Page<AuditLogEntity> auditLogPage = auditLogRepository.findWithFilters(userId, module, action, day, month,
				effectiveYear, startDateTime, endDateTime, search, pageable);

		// ✅ Using ModelMapper to convert Page<Entity> to Page<DTO>
		return auditLogPage.map(entity -> convertToDTO(entity));
	}

	@Transactional(readOnly = true)
	public List<AuditLogDTO> getAuditLogsByUserId(Long userId) {
		List<AuditLogEntity> logs = auditLogRepository.findByUserIdOrderByTimestampDesc(userId);
		// ✅ Using ModelMapper for list conversion
		return logs.stream().map(this::convertToDTO).collect(Collectors.toList());
	}

	@Transactional(readOnly = true)
	public List<String> getAllModules() {
		return auditLogRepository.findAllModules();
	}

	@Transactional(readOnly = true)
	public List<String> getAllActions() {
		return auditLogRepository.findAllActions();
	}

	@Transactional(readOnly = true)
	public List<com.spring.model.UserEntity> getAllUsers() {
		return userRepository.findAllByOrderByStaffNameAsc();
	}

	// ==================== MODULE MANAGEMENT ====================

	@Transactional(readOnly = true)
	public List<Map<String, Object>> getModulesWithInfo() {
		List<String> modules = auditLogRepository.findAllModules();
		List<Map<String, Object>> result = new ArrayList<>();

		for (String module : modules) {
			Map<String, Object> moduleInfo = new HashMap<>();
			moduleInfo.put("name", module);
			moduleInfo.put("logCount", auditLogRepository.countByModule(module));

			auditLogRepository.findFirstByModuleOrderByTimestampDesc(module)
					.ifPresent(last -> moduleInfo.put("lastUsed", last.getTimestamp()));

			result.add(moduleInfo);
		}
		return result;
	}

	@Transactional
	public void addTestLog(com.spring.model.UserEntity user, String moduleName, String action, String reason) {
		AuditLogEntity auditLog = AuditLogEntity.builder().user(user).action(action != null ? action : "CREATE")
				.module(moduleName.toUpperCase()).reason(reason != null ? reason : "New module created: " + moduleName)
				.build();
		auditLogRepository.save(auditLog);
		log.info("Test log added for new module: {}", moduleName);
	}

	// ==================== ACTION MANAGEMENT ====================

	@Transactional(readOnly = true)
	public List<String> getActionsByModule(String module) {
		return auditLogRepository.findActionsByModule(module);
	}

	@Transactional(readOnly = true)
	public Map<String, List<String>> getAllActionsGroupedByModule() {
		List<Object[]> results = auditLogRepository.findAllActionsGroupedByModule();
		Map<String, List<String>> actionsByModule = new HashMap<>();

		for (Object[] result : results) {
			String module = (String) result[0];
			String action = (String) result[1];
			actionsByModule.computeIfAbsent(module, k -> new ArrayList<>()).add(action);
		}

		return actionsByModule;
	}

	@Transactional
	public void addActionToModule(com.spring.model.UserEntity user, String moduleName, String action, String reason) {
		AuditLogEntity auditLog = AuditLogEntity.builder().user(user).action(action.toUpperCase())
				.module(moduleName.toUpperCase())
				.reason(reason != null ? reason : "New action '" + action + "' added to module: " + moduleName).build();
		auditLogRepository.save(auditLog);
		log.info("New action '{}' added to module: {}", action, moduleName);
	}

	@Transactional(readOnly = true)
	public Map<String, Long> getActionStatistics(String module) {
		List<Object[]> results = auditLogRepository.countActionsByModule(module);
		Map<String, Long> stats = new HashMap<>();

		for (Object[] result : results) {
			String action = (String) result[0];
			Long count = (Long) result[1];
			stats.put(action, count);
		}

		return stats;
	}

	@Transactional(readOnly = true)
	public boolean actionExists(String module, String action) {
		return auditLogRepository.countByModuleAndAction(module, action) > 0;
	}

	// ==================== HELPER METHODS ====================

	/**
	 * Convert AuditLogEntity to AuditLogDTO using ModelMapper Custom mapping for
	 * user-related fields since they require additional logic
	 */
	private AuditLogDTO convertToDTO(AuditLogEntity entity) {
		// First, let ModelMapper map the basic fields
		AuditLogDTO dto = modelMapper.map(entity, AuditLogDTO.class);

		// Manually set user-related fields since they require null checks and derived
		// values
		if (entity.getUser() != null) {
			dto.setUserId(entity.getUser().getId());
			dto.setUserName(entity.getUser().getStaffName());
			dto.setUserEmail(entity.getUser().getEmail());
			dto.setUserStaffNo(entity.getUser().getStaffNo());
		} else {
			dto.setUserId(null);
			dto.setUserName("System");
			dto.setUserEmail("system@epms.com");
			dto.setUserStaffNo("SYSTEM");
		}

		return dto;
	}
	
	//kyi moe
	
		// ==================== DEDICATED METHOD FOR MEETING AUDIT (DIRECT SQL) ====================
		@Transactional(propagation = Propagation.REQUIRES_NEW)
		public void logMeetingAudit(Long userId, String module, String action, Long recordId,
		                            String oldValue, String newValue, String reason) {
		    String sql = "INSERT INTO audit_logs (user_id, module, action, record_id, old_value, new_value, reason, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
		    jdbcTemplate.update(sql, userId, module, action, recordId, oldValue, newValue, reason, LocalDateTime.now());
		    log.info("Audit log saved (direct SQL): {} - {} for record {}", action, module, recordId);
		}
		
		//Minthant for report department
				@Transactional(propagation = Propagation.REQUIRES_NEW)
				public void logReportAudit(Long userId, String module, String action, String reason, HttpServletRequest request) {
				    try {
				        String userAgent = request != null ? request.getHeader("User-Agent") : null;
				        String sql = "INSERT INTO audit_logs (user_id, module, action, reason, user_agent, timestamp) VALUES (?, ?, ?, ?, ?, ?)";
				        jdbcTemplate.update(sql, userId, module, action, reason, userAgent, LocalDateTime.now());
				        log.debug("Report audit log saved: {} - {}", action, module);
				    } catch (Exception e) {
				        log.warn("Failed to save report audit log: {}", e.getMessage());
				    }
				}

				@Transactional(propagation = Propagation.REQUIRES_NEW)
				public void logReportAuditWithDetails(Long userId, String module, String action, Long recordId,
				                                      String oldValue, String newValue, String reason, HttpServletRequest request) {
				    try {
				        String userAgent = request != null ? request.getHeader("User-Agent") : null;
				        String sql = "INSERT INTO audit_logs (user_id, module, action, record_id, old_value, new_value, reason, user_agent, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
				        jdbcTemplate.update(sql, userId, module, action, recordId, oldValue, newValue, reason, userAgent, LocalDateTime.now());
				        log.debug("Report audit log with details saved: {} - {}", action, module);
				    } catch (Exception e) {
				        log.warn("Failed to save report audit log with details: {}", e.getMessage());
				    }
				}

}