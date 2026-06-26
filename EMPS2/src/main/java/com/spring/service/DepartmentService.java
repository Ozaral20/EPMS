//package com.spring.service;
//
//import com.spring.dto.DepartmentDto;
//import com.spring.model.DepartmentEntity;
//import com.spring.repository.DepartmentRepository;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import java.util.List;
//import java.util.stream.Collectors;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class DepartmentService {
//
//    private final DepartmentRepository departmentRepository;
//
//    @Transactional(readOnly = true)
//    public List<DepartmentDto> getAllDepartments() {
//        List<DepartmentEntity> departments = departmentRepository.findAll();
//        log.info("Found {} departments in database", departments.size());
//        return departments.stream()
//                .map(this::convertToDto)
//                .collect(Collectors.toList());
//    }
//
//    @Transactional(readOnly = true)
//    public DepartmentDtogetDepartmentById(Long id) {
//        DepartmentEntity department = departmentRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Department not found with id: " + id));
//        return convertToDto(department);
//    }
//
//    private DepartmentDtoconvertToDto(DepartmentEntity entity) {
//        DepartmentDto.DepartmentDtoBuilder builder = DepartmentDto.builder()
//                .id(entity.getId())
//                .code(entity.getCode())
//                .name(entity.getName());
//
//        if (entity.getParentDepartment() != null) {
//            builder.parentDepartmentId(entity.getParentDepartment().getId())
//                   .parentDepartmentName(entity.getParentDepartment().getName());
//        }
//
//        return builder.build();
//    }
//}
package com.spring.service;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.spring.dto.DeleteValidationResponseDTO;
import com.spring.dto.DepartmentDto;
import com.spring.dto.DepartmentRequestDTO;
import com.spring.model.DepartmentEntity;
import com.spring.model.UserEntity;
import com.spring.repository.DepartmentRepository;
import com.spring.repository.UserRepository;

@Service
public class DepartmentService {
    
    @Autowired
    private DepartmentRepository departmentRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private AuditLogService auditLogService;
    
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    
    // Get all active departments (for main list)
    public List<DepartmentDto> getAllDepartments() {
        return departmentRepository.findAllActive().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    // Get all departments including deleted (for trash tab)
    public List<DepartmentDto> getAllDepartmentsIncludingDeleted() {
        return departmentRepository.findAllIncludingDeleted().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    // Get only deleted departments
    public List<DepartmentDto> getDeletedDepartments() {
        return departmentRepository.findAllDeleted().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    // Get department by ID
    public DepartmentDto getDepartmentById(Long id) {
        DepartmentEntity department = departmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Department not found with id: " + id));
        return convertToDTO(department);
    }
    
    // Check if department can be deleted
    public DeleteValidationResponseDTO checkCanDelete(Long id) {
        DepartmentEntity department = departmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Department not found with id: " + id));
        
        long employeeCount = departmentRepository.countEmployeesInDepartment(id);
        long subDepartmentCount = departmentRepository.countSubDepartments(id);
        long kpiAssignmentCount = departmentRepository.countKpiAssignmentsByDepartment(id);
        
        boolean canDelete = employeeCount == 0 && subDepartmentCount == 0 && kpiAssignmentCount == 0;
        
        String message;
        if (employeeCount > 0) {
            message = "Cannot delete department '" + department.getName() + "' because it has " + employeeCount + " employee(s) assigned.";
        } else if (kpiAssignmentCount > 0) {
            message = "Cannot delete department '" + department.getName() + "' because it has " + kpiAssignmentCount + " KPI assignment(s) linked to it.";
        } else if (subDepartmentCount > 0) {
            message = "Cannot delete department '" + department.getName() + "' because it has " + subDepartmentCount + " sub-department(s).";
        } else {
            message = "Department '" + department.getName() + "' can be safely deleted.";
        }
        
        DeleteValidationResponseDTO result = new DeleteValidationResponseDTO();
        result.setCanDelete(canDelete);
        result.setEmployeeCount((int) employeeCount);
        result.setMessage(message);
        result.setIsInUse(employeeCount > 0 || kpiAssignmentCount > 0);
        return result;
    }
    
    // Create department
    @Transactional
    public DepartmentDto createDepartment(DepartmentRequestDTO request, Long currentUserId) {
        if (departmentRepository.existsByCode(request.getCode())) {
            throw new RuntimeException("Department code already exists: " + request.getCode());
        }
        
        if (departmentRepository.existsByName(request.getName())) {
            throw new RuntimeException("Department name already exists: " + request.getName());
        }
        
        DepartmentEntity department = new DepartmentEntity();
        department.setCode(request.getCode().toUpperCase());
        department.setName(request.getName());
        department.setIsActive(true); // ✅ Set as active
        
        if (request.getParentDepartmentId() != null) {
            DepartmentEntity parent = departmentRepository.findById(request.getParentDepartmentId())
                    .orElseThrow(() -> new RuntimeException("Parent department not found"));
            department.setParentDepartment(parent);
        }
        
        DepartmentEntity saved = departmentRepository.save(department);
        
        if (currentUserId != null) {
            UserEntity currentUser = userRepository.findById(currentUserId).orElse(null);
            if (currentUser != null && auditLogService != null) {
                auditLogService.logSuccess(
                        currentUser,
                        "DEPARTMENT",
                        "CREATE_DEPARTMENT",
                        "Created department: " + saved.getName() + " (" + saved.getCode() + ")"
                );
            }
        }
        
        return convertToDTO(saved);
    }
    
    // Update department
    @Transactional
    public DepartmentDto updateDepartment(Long id, DepartmentRequestDTO request, Long currentUserId) {
        DepartmentEntity department = departmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Department not found with id: " + id));
        
        String oldName = department.getName();
        String oldCode = department.getCode();
        
        if (!department.getCode().equals(request.getCode()) && 
            departmentRepository.existsByCode(request.getCode())) {
            throw new RuntimeException("Department code already exists: " + request.getCode());
        }
        
        if (!department.getName().equals(request.getName()) && 
            departmentRepository.existsByName(request.getName())) {
            throw new RuntimeException("Department name already exists: " + request.getName());
        }
        
        department.setCode(request.getCode().toUpperCase());
        department.setName(request.getName());
        
        // ✅ Update isActive if provided (for restore functionality)
        if (request.getIsActive() != null) {
            department.setIsActive(request.getIsActive());
        }
        
        if (request.getParentDepartmentId() != null) {
            if (request.getParentDepartmentId().equals(id)) {
                throw new RuntimeException("Department cannot be its own parent");
            }
            DepartmentEntity parent = departmentRepository.findById(request.getParentDepartmentId())
                    .orElseThrow(() -> new RuntimeException("Parent department not found"));
            department.setParentDepartment(parent);
        } else {
            department.setParentDepartment(null);
        }
        
        DepartmentEntity saved = departmentRepository.save(department);
        
        if (currentUserId != null) {
            UserEntity currentUser = userRepository.findById(currentUserId).orElse(null);
            if (currentUser != null && auditLogService != null) {
                auditLogService.logSuccess(
                        currentUser,
                        "DEPARTMENT",
                        "UPDATE_DEPARTMENT",
                        "Updated department: " + saved.getName() + " (" + saved.getCode() + ") | Old: " + oldName + "(" + oldCode + ") -> New: " + saved.getName() + "(" + saved.getCode() + ")"
                );
            }
        }
        
        return convertToDTO(saved);
    }
    
    // ✅ Soft delete (move to trash)
    @Transactional
    public void softDeleteDepartment(Long id, Long currentUserId) {
        DepartmentEntity department = departmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Department not found with id: " + id));
        
        long employeeCount = departmentRepository.countEmployeesInDepartment(id);
        long subDepartmentCount = departmentRepository.countSubDepartments(id);
        long kpiAssignmentCount = departmentRepository.countKpiAssignmentsByDepartment(id);
        
        if (employeeCount > 0) {
            throw new RuntimeException("Cannot delete department '" + department.getName() + "' because it has " + employeeCount + " employee(s) assigned.");
        }
        
        if (kpiAssignmentCount > 0) {
            throw new RuntimeException("Cannot delete department '" + department.getName() + "' because it has " + kpiAssignmentCount + " KPI assignment(s) linked to it.");
        }
        
        if (subDepartmentCount > 0) {
            throw new RuntimeException("Cannot delete department '" + department.getName() + "' because it has " + subDepartmentCount + " sub-department(s).");
        }
        
        // ✅ Soft delete - set isActive to false
        departmentRepository.softDeleteById(id);
        
        if (currentUserId != null) {
            UserEntity currentUser = userRepository.findById(currentUserId).orElse(null);
            if (currentUser != null && auditLogService != null) {
                auditLogService.logSuccess(
                        currentUser,
                        "DEPARTMENT",
                        "SOFT_DELETE_DEPARTMENT",
                        "Moved department to trash: " + department.getName() + " (" + department.getCode() + ")"
                );
            }
        }
    }
    
    // ✅ Restore department from trash
    @Transactional
    public void restoreDepartment(Long id, Long currentUserId) {
        DepartmentEntity department = departmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Department not found with id: " + id));
        
        departmentRepository.restoreById(id);
        
        if (currentUserId != null) {
            UserEntity currentUser = userRepository.findById(currentUserId).orElse(null);
            if (currentUser != null && auditLogService != null) {
                auditLogService.logSuccess(
                        currentUser,
                        "DEPARTMENT",
                        "RESTORE_DEPARTMENT",
                        "Restored department from trash: " + department.getName() + " (" + department.getCode() + ")"
                );
            }
        }
    }
    
    // Helper method to convert Entity to DTO
    private DepartmentDto convertToDTO(DepartmentEntity entity) {
        long employeeCount = 0;
        long kpiAssignmentCount = 0;
        try {
            employeeCount = departmentRepository.countEmployeesInDepartment(entity.getId());
            kpiAssignmentCount = departmentRepository.countKpiAssignmentsByDepartment(entity.getId());
        } catch (Exception e) {
            // Query might fail if relationship doesn't exist
        }
        
        DepartmentDto dto = new DepartmentDto();
        dto.setId(entity.getId());
        dto.setCode(entity.getCode());
        dto.setName(entity.getName());
        dto.setParentDepartmentId(entity.getParentDepartment() != null ? entity.getParentDepartment().getId() : null);
        dto.setParentDepartmentName(entity.getParentDepartment() != null ? entity.getParentDepartment().getName() : null);
        dto.setEmployeeCount((int) employeeCount);
        dto.setKpiAssignmentCount((int) kpiAssignmentCount);
        dto.setIsInUse(employeeCount > 0 || kpiAssignmentCount > 0);
        dto.setIsActive(entity.getIsActive()); // ✅ Add isActive to DTO
        dto.setCreatedAt(entity.getCreatedAt() != null ? entity.getCreatedAt().format(FORMATTER) : null);
        
        return dto;
    }
}