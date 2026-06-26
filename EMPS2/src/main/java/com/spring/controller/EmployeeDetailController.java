package com.spring.controller;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.spring.dto.EmployeeDetailDTO;
import com.spring.dto.EmployeeDetailUpdateRequest;
import com.spring.dto.UserListDTO;
import com.spring.model.DepartmentEntity;
import com.spring.model.EmployeeDetailEntity;
import com.spring.model.PositionEntity;
import com.spring.model.ReportingLineEntity;
import com.spring.model.UserEntity;
import com.spring.repository.DepartmentRepository;
import com.spring.repository.EmployeeDetailRepository;
import com.spring.repository.PositionRepository;
import com.spring.repository.ReportingLineRepository;
import com.spring.repository.UserRepository;
import com.spring.service.EmployeeDetailService;
import com.spring.service.FileUploadService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/v1/employee-details")
@RequiredArgsConstructor
public class EmployeeDetailController {

    private final EmployeeDetailRepository employeeDetailRepository;
    private final PositionRepository positionRepository;
    private final DepartmentRepository departmentRepository;
    private final EmployeeDetailService employeeDetailService;
    private final FileUploadService fileUploadService;
    private final UserRepository userRepository;
    private final ReportingLineRepository reportingLineRepository;
    @GetMapping("/by-staff-no/{staffNo}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EmployeeDetailResponse> getEmployeeDetailByStaffNo(@PathVariable String staffNo) {
        log.info("Searching for staff number: {}", staffNo);
        
        Optional<EmployeeDetailEntity> detailOpt = employeeDetailRepository.findByStaffNo(staffNo);
        
        if (detailOpt.isPresent()) {
            EmployeeDetailEntity detail = detailOpt.get();
            log.info("Found employee: {}", detail.getStaffName());
            
            // ✅ Convert gender: "Male" → "M", "Female" → "F"
            String convertedGender = null;
            if (detail.getGender() != null) {
                if (detail.getGender().equalsIgnoreCase("Male")) {
                    convertedGender = "M";
                } else if (detail.getGender().equalsIgnoreCase("Female")) {
                    convertedGender = "F";
                } else {
                    convertedGender = detail.getGender();
                }
            }
            
            // ✅ Find position ID by name
            Long positionId = null;
            if (detail.getPosition() != null) {
                Optional<PositionEntity> positionOpt = positionRepository.findByName(detail.getPosition());
                if (positionOpt.isPresent()) {
                    positionId = positionOpt.get().getId();
                    log.info("Found position ID: {} for name: {}", positionId, detail.getPosition());
                } else {
                    log.warn("Position not found: {}", detail.getPosition());
                }
            }
            
            // ✅ Find department ID by name
            Long departmentId = null;
            if (detail.getDepartment() != null) {
                Optional<DepartmentEntity> deptOpt = departmentRepository.findByName(detail.getDepartment());
                if (deptOpt.isPresent()) {
                    departmentId = deptOpt.get().getId();
                    log.info("Found department ID: {} for name: {}", departmentId, detail.getDepartment());
                } else {
                    log.warn("Department not found: {}", detail.getDepartment());
                }
            }
            
            EmployeeDetailResponse response = EmployeeDetailResponse.builder()
                .exists(true)
                .staffName(detail.getStaffName())
                .email(detail.getEmailAddress())
                .gender(convertedGender)  // ✅ Now returns "M" or "F"
                .phoneNo(detail.getPhoneNo())
                .contactAddress(detail.getContactAddress())
                .permanentAddress(detail.getPermanentAddress())
                .nrcNo(detail.getStaffNrcNo())
                .maritalStatus(detail.getMaritalStatus())
                .nationality(detail.getNationality())
                .staffType(detail.getStaffType())
                .department(detail.getDepartment())
                .position(detail.getPosition())
                .positionId(positionId)      // ✅ New field
                .departmentId(departmentId)  // ✅ New field
                .dateOfAppointment(detail.getDateOfAppointment() != null ? detail.getDateOfAppointment().toString() : null)
                .dateOfConfirmation(detail.getDateOfConfirmation() != null ? detail.getDateOfConfirmation().toString() : null)
                .build();
            return ResponseEntity.ok(response);
        } else {
            log.warn("No employee found with staff number: {}", staffNo);
            return ResponseEntity.ok(EmployeeDetailResponse.builder().exists(false).build());
        }
    }
    
    @lombok.Data
    @lombok.Builder
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    public static class EmployeeDetailResponse {
        private boolean exists;
        private String staffName;
        private String email;
        private String gender;
        private String phoneNo;
        private String contactAddress;
        private String permanentAddress;
        private String nrcNo;
        private String maritalStatus;
        private String nationality;
        private String staffType;
        private String department;
        private String position;
        private Long positionId;        // ✅ New field
        private Long departmentId;      // ✅ New field
        private String dateOfAppointment;
        private String dateOfConfirmation;
    }
    
  //KKPT
    @GetMapping("/user/{userId}")
    public ResponseEntity<EmployeeDetailDTO> getEmployeeDetailByUserId(@PathVariable Long userId) {
        EmployeeDetailDTO detail = employeeDetailService.getEmployeeDetailByUserId(userId);
        return ResponseEntity.ok(detail);
    }
    
    // ADD THIS NEW ENDPOINT - GET employee by ID (from employee_details table)
    @GetMapping("/{id}")
    public ResponseEntity<EmployeeDetailDTO> getEmployeeDetailById(@PathVariable Long id) {
        // You need to add this method in your service
        EmployeeDetailDTO detail = employeeDetailService.getEmployeeDetailById(id);
        return ResponseEntity.ok(detail);
    }
    
    @PutMapping("/update")
    public ResponseEntity<EmployeeDetailDTO> updateEmployeeDetail(
            @RequestBody EmployeeDetailUpdateRequest request) {
        EmployeeDetailDTO updatedDetail = employeeDetailService.updateEmployeeDetail(
            request.getEmployeeDetail(), 
            request.getReason()
        );
        return ResponseEntity.ok(updatedDetail);
    }
    
    @GetMapping("/departments")
    public ResponseEntity<Map<String, Object>> getAllDepartments() {
        List<DepartmentEntity> parentDepartments = departmentRepository.findAllParentDepartments();
        List<DepartmentEntity> allDepartments = departmentRepository.findAll();
        List<PositionEntity> positions = positionRepository.findAll();
        
        Map<String, Object> response = new HashMap<>();
        response.put("parentDepartments", parentDepartments);
        response.put("allDepartments", allDepartments);
        response.put("positions", positions);
        
        return ResponseEntity.ok(response);
    }
    
//    @Transactional
//    public void updateFingerprintPath(Long userId, String fingerprintPath) {
//        EmployeeDetailEntity detail = employeeDetailRepository.findByUserId(userId)
//            .orElseThrow(() -> new RuntimeException("Employee detail not found for user: " + userId));
//        detail.setFingerPrint(fingerprintPath);
//        employeeDetailRepository.save(detail);
//    }
    
    @PostMapping("/upload")
    @PreAuthorize("hasAuthority('UserManagement:UPDATE')")
    public ResponseEntity<?> uploadFingerprint(
            @RequestParam("file") MultipartFile file,
            @RequestParam("userId") Long userId) {
        
        try {
            String fileUrl = fileUploadService.saveFingerprintImage(userId, file);
            employeeDetailService.updateFingerprintPath(userId, fileUrl);
            
            return ResponseEntity.ok(Map.of(
                "path", fileUrl,
                "message", "Upload successful"
            ));
        } catch (Exception e) {
            log.error("Upload failed: ", e);
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }
 // ========== Kyi Moe: Get employees for feedback dropdown (using reporting_lines) ==========
    @GetMapping("/for-feedback")
    @PreAuthorize("isAuthenticated()")
    //@PreAuthorize("hasAuthority('ContinuousFeedback:CREATE','ContinuousFeedback:READ') or hasRole('ADMIN')")
    public ResponseEntity<List<UserListDTO>> getEmployeesForFeedback() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        
        UserEntity currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));
        
        List<UserEntity> employees = new ArrayList<>();
        
        // ✅ Check if role is null first
        String roleName = currentUser.getRole() != null ? currentUser.getRole().getName() : "";
        
        // 1️⃣ ADMIN sees ALL employees
        if ("ADMIN".equals(roleName)) {
            employees = userRepository.findAllActiveEmployees();
            log.info("✅ Admin user {} - showing all {} employees", email, employees.size());
        } 
        // 2️⃣ MANAGER sees only team members (from reporting_lines table)
        else {
            // Try to get subordinates from reporting_line table
            employees = reportingLineRepository.findByManagerIdAndEffectiveToIsNull(currentUser.getId())
                .stream()
                .map(rl -> rl.getSubordinate())
                .collect(Collectors.toList());
            
            // If no result, try alternative method
            if (employees == null || employees.isEmpty()) {
                // Fallback: try using UserRepository method
                try {
                    employees = userRepository.findSubordinatesByManagerIdFromReportingLine(currentUser.getId());
                } catch (Exception e) {
                    log.debug("Alternative method not available: {}", e.getMessage());
                }
            }
            
            if (employees != null && !employees.isEmpty()) {
                log.info("✅ Manager user {} - showing {} team member(s) from reporting_line table", 
                         email, employees.size());
            } else {
                log.debug("ℹ️ User {} has no team members (not a manager or regular employee)", email);
            }
        }
        
        // 3️⃣ If still empty, return empty list (regular employee)
        if (employees == null || employees.isEmpty()) {
            log.debug("User {} has no team members to show", email);
            return ResponseEntity.ok(new ArrayList<>());
        }
        
        List<UserListDTO> employeeList = employees.stream()
        	    .map(emp -> UserListDTO.builder()
        	        .id(emp.getId())
        	        .staffNo(emp.getStaffNo())
        	        .staffName(emp.getStaffName())
        	        .email(emp.getEmail())
        	        .department(emp.getDepartment() != null ? emp.getDepartment().getName() : null)
        	        .position(emp.getPosition() != null ? emp.getPosition().getName() : null)
        	        .isActive(emp.getIsActive())
        	        .build()
        	    )
        	    .collect(Collectors.toList());
        
        return ResponseEntity.ok(employeeList);
    }
}
