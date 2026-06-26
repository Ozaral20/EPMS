
package com.spring.service;

import java.io.InputStream;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.DateUtil;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.modelmapper.ModelMapper;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring.dto.CreateSelfAssessmentTemplateRequestDto;
import com.spring.dto.SelfAssessmentQuestionDto;
import com.spring.dto.SelfAssessmentTemplateDto;
import com.spring.dto.UpdateSelfAssessmentTemplateRequestDto;
import com.spring.model.FormulaConfigEntity;
import com.spring.model.RatingScaleEntity;
import com.spring.model.SelfAssessmentTemplateEntity;
import com.spring.model.UserEntity;
import com.spring.repository.FormulaConfigRepository;
import com.spring.repository.RatingScaleRepository;
import com.spring.repository.SelfAssessmentTemplateRepository;
import com.spring.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class SelfAssessmentTemplateService {

    private final SelfAssessmentTemplateRepository templateRepository;
    private final RatingScaleRepository ratingScaleRepository;
    private final FormulaConfigRepository formulaConfigRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;
    private final ModelMapper modelMapper;

    /**
     * ✅ Helper: Normalize questions - ensure all required fields have default values
     */
    private List<SelfAssessmentQuestionDto> normalizeQuestions(List<SelfAssessmentQuestionDto> questions) {
        if (questions == null) return List.of();
        
        for (SelfAssessmentQuestionDto q : questions) {
            if (q.getQuestionType() == null || q.getQuestionType().isEmpty()) {
                q.setQuestionType("RATING");
            }
            if ("RATING".equals(q.getQuestionType()) && (q.getMaxRating() == null || q.getMaxRating() == 0)) {
                q.setMaxRating(5);
            }
            if (q.getIsRequired() == null) {
                q.setIsRequired(true);
            }
        }
        return questions;
    }

    @Transactional
    public SelfAssessmentTemplateDto createTemplate(CreateSelfAssessmentTemplateRequestDto requestDto) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        if (templateRepository.findByName(requestDto.getName()).isPresent()) {
            throw new RuntimeException("Template name already exists: " + requestDto.getName());
        }

        List<SelfAssessmentQuestionDto> normalizedQuestions = normalizeQuestions(requestDto.getQuestions());
        
        String questionsJson;
        try {
            questionsJson = objectMapper.writeValueAsString(normalizedQuestions);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to serialize questions", e);
        }

        SelfAssessmentTemplateEntity template = modelMapper.map(requestDto, SelfAssessmentTemplateEntity.class);
        template.setQuestions(questionsJson);
        template.setVersion(1);
        template.setIsActive(true);
        template.setCreatedByAdmin(currentAdmin);
        
        if (requestDto.getIncludeYesNoColumn() != null) {
            template.setIncludeYesNoColumn(requestDto.getIncludeYesNoColumn());
        } else {
            template.setIncludeYesNoColumn(false);
        }
        
        if (template.getRatingScale() == null || template.getRatingScale().isEmpty()) {
            Map<String, Object> defaultScale = Map.of(
                "1", "Poor",
                "2", "Fair", 
                "3", "Good",
                "4", "Very Good",
                "5", "Excellent"
            );
            template.setRatingScale(defaultScale);
        }

        if (requestDto.getRatingScaleId() != null) {
            RatingScaleEntity ratingScale = ratingScaleRepository.findById(requestDto.getRatingScaleId())
                    .orElseThrow(() -> new RuntimeException("Rating scale not found"));
            template.setRatingScaleEntity(ratingScale);
        }
        
        if (requestDto.getFormulaConfigId() != null) {
            FormulaConfigEntity formula = formulaConfigRepository.findById(requestDto.getFormulaConfigId())
                    .orElseThrow(() -> new RuntimeException("Formula not found"));
            template.setFormulaConfig(formula);
        }

        SelfAssessmentTemplateEntity saved = templateRepository.save(template);
        log.info("✅ Created self-assessment template: {} v{} by admin: {}", 
                saved.getName(), saved.getVersion(), currentAdmin.getEmail());

        return convertToDto(saved);
    }

//    @Transactional
//    public SelfAssessmentTemplateDto updateTemplate(Long id, UpdateSelfAssessmentTemplateRequestDto requestDto) {
//        SelfAssessmentTemplateEntity existingTemplate = templateRepository.findById(id)
//                .orElseThrow(() -> new RuntimeException("Template not found with id: " + id));
//
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
//        UserEntity currentAdmin = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("Admin not found"));
//
//        // ✅ Check if we should create a new version
//        boolean createNewVersion = requestDto.getCreateNewVersion() != null && requestDto.getCreateNewVersion();
//
//        if (createNewVersion) {
//            // ✅ CREATE NEW VERSION - Insert new record with incremented version
//            log.info("🆕 Creating new version for template: {} (current version: {})", 
//                    existingTemplate.getName(), existingTemplate.getVersion());
//            
//            // Create new entity (copy from existing)
//            SelfAssessmentTemplateEntity newVersion = new SelfAssessmentTemplateEntity();
//            
//            // Copy basic info from existing or use new values
//            newVersion.setName(requestDto.getName() != null ? requestDto.getName() : existingTemplate.getName());
//            newVersion.setDescription(requestDto.getDescription() != null ? requestDto.getDescription() : existingTemplate.getDescription());
//            newVersion.setInstructions(requestDto.getInstructions() != null ? requestDto.getInstructions() : existingTemplate.getInstructions());
//            newVersion.setIsActive(true); // New version is active by default
//            newVersion.setCreatedByAdmin(currentAdmin);
//            
//            // Version: existing version + 1
//            newVersion.setVersion(existingTemplate.getVersion() + 1);
//            
//            // Handle questions
//            if (requestDto.getQuestions() != null && !requestDto.getQuestions().isEmpty()) {
//                List<SelfAssessmentQuestionDto> normalizedQuestions = normalizeQuestions(requestDto.getQuestions());
//                try {
//                    newVersion.setQuestions(objectMapper.writeValueAsString(normalizedQuestions));
//                } catch (JsonProcessingException e) {
//                    throw new RuntimeException("Failed to serialize questions", e);
//                }
//            } else {
//                newVersion.setQuestions(existingTemplate.getQuestions());
//            }
//            
//            // Handle ratingScale
//            if (requestDto.getRatingScale() != null && !requestDto.getRatingScale().isEmpty()) {
//                newVersion.setRatingScale(requestDto.getRatingScale());
//            } else if (existingTemplate.getRatingScale() != null) {
//                newVersion.setRatingScale(existingTemplate.getRatingScale());
//            } else {
//                newVersion.setRatingScale(Map.of("1", "Poor", "2", "Fair", "3", "Good", "4", "Very Good", "5", "Excellent"));
//            }
//            
//            // Handle ratingScaleId
//            if (requestDto.getRatingScaleId() != null) {
//                RatingScaleEntity ratingScale = ratingScaleRepository.findById(requestDto.getRatingScaleId())
//                        .orElseThrow(() -> new RuntimeException("Rating scale not found"));
//                newVersion.setRatingScaleEntity(ratingScale);
//            } else {
//                newVersion.setRatingScaleEntity(existingTemplate.getRatingScaleEntity());
//            }
//            
//            // Handle formulaConfigId
//            if (requestDto.getFormulaConfigId() != null) {
//                FormulaConfigEntity formula = formulaConfigRepository.findById(requestDto.getFormulaConfigId())
//                        .orElseThrow(() -> new RuntimeException("Formula not found"));
//                newVersion.setFormulaConfig(formula);
//            } else {
//                newVersion.setFormulaConfig(existingTemplate.getFormulaConfig());
//            }
//            
//            // Handle includeYesNoColumn
//            if (requestDto.getIncludeYesNoColumn() != null) {
//                newVersion.setIncludeYesNoColumn(requestDto.getIncludeYesNoColumn());
//            } else {
//                newVersion.setIncludeYesNoColumn(existingTemplate.getIncludeYesNoColumn());
//            }
//            
//            // Save as new record
//            SelfAssessmentTemplateEntity saved = templateRepository.save(newVersion);
//            log.info("✅ Created new version {} for template: {} (ID: {})", 
//                    saved.getVersion(), saved.getName(), saved.getId());
//            
//            return convertToDto(saved);
//            
//        } else {
//            // ✅ UPDATE EXISTING VERSION - Update data WITHOUT changing version
//            log.info("📝 Updating existing template: {} version: {} (keeping same version)", 
//                    existingTemplate.getName(), existingTemplate.getVersion());
//            
//            boolean hasChanges = false;
//
//            if (requestDto.getName() != null && !requestDto.getName().equals(existingTemplate.getName())) {
//                if (templateRepository.findByName(requestDto.getName()).isPresent()) {
//                    throw new RuntimeException("Template name already exists: " + requestDto.getName());
//                }
//                existingTemplate.setName(requestDto.getName());
//                hasChanges = true;
//            }
//
//            if (requestDto.getDescription() != null) {
//                existingTemplate.setDescription(requestDto.getDescription());
//                hasChanges = true;
//            }
//
//            if (requestDto.getInstructions() != null) {
//                existingTemplate.setInstructions(requestDto.getInstructions());
//                hasChanges = true;
//            }
//
//            if (requestDto.getIsActive() != null) {
//                existingTemplate.setIsActive(requestDto.getIsActive());
//                hasChanges = true;
//            }
//
//            if (requestDto.getQuestions() != null && !requestDto.getQuestions().isEmpty()) {
//                try {
//                    List<SelfAssessmentQuestionDto> normalizedQuestions = normalizeQuestions(requestDto.getQuestions());
//                    String newQuestionsJson = objectMapper.writeValueAsString(normalizedQuestions);
//                    if (!newQuestionsJson.equals(existingTemplate.getQuestions())) {
//                        existingTemplate.setQuestions(newQuestionsJson);
//                        hasChanges = true;
//                    }
//                } catch (JsonProcessingException e) {
//                    throw new RuntimeException("Failed to serialize questions", e);
//                }
//            }
//
//            if (requestDto.getRatingScale() != null && !requestDto.getRatingScale().isEmpty()) {
//                existingTemplate.setRatingScale(requestDto.getRatingScale());
//                hasChanges = true;
//            }
//
//            if (requestDto.getRatingScaleId() != null) {
//                RatingScaleEntity ratingScale = ratingScaleRepository.findById(requestDto.getRatingScaleId())
//                        .orElseThrow(() -> new RuntimeException("Rating scale not found"));
//                existingTemplate.setRatingScaleEntity(ratingScale);
//                hasChanges = true;
//            }
//            
//            if (requestDto.getFormulaConfigId() != null) {
//                FormulaConfigEntity formula = formulaConfigRepository.findById(requestDto.getFormulaConfigId())
//                        .orElseThrow(() -> new RuntimeException("Formula not found"));
//                existingTemplate.setFormulaConfig(formula);
//                hasChanges = true;
//            }
//
//            if (requestDto.getIncludeYesNoColumn() != null) {
//                existingTemplate.setIncludeYesNoColumn(requestDto.getIncludeYesNoColumn());
//                hasChanges = true;
//            }
//            
//            if (hasChanges) {
//                log.info("📝 Updated template {} data (version {} unchanged)", 
//                        existingTemplate.getName(), existingTemplate.getVersion());
//            } else {
//                log.info("📝 No changes detected for template {}", existingTemplate.getName());
//            }
//
//            SelfAssessmentTemplateEntity updated = templateRepository.save(existingTemplate);
//            return convertToDto(updated);
//        }
//    }self version before
    @Transactional
    public SelfAssessmentTemplateDto updateTemplate(Long id, UpdateSelfAssessmentTemplateRequestDto requestDto) {
        SelfAssessmentTemplateEntity existingTemplate = templateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Template not found with id: " + id));

        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserEntity currentAdmin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        // ✅ Check if we should create a new version
        boolean createNewVersion = requestDto.getCreateNewVersion() != null && requestDto.getCreateNewVersion();

        if (createNewVersion) {
            // ✅ CREATE NEW VERSION - Insert new record with incremented version
            log.info("🆕 Creating new version for template: {} (current version: {})", 
                    existingTemplate.getName(), existingTemplate.getVersion());
            
            // Create new entity (copy from existing)
            SelfAssessmentTemplateEntity newVersion = new SelfAssessmentTemplateEntity();
            
            // Copy basic info from existing or use new values
            newVersion.setName(requestDto.getName() != null ? requestDto.getName() : existingTemplate.getName());
            newVersion.setDescription(requestDto.getDescription() != null ? requestDto.getDescription() : existingTemplate.getDescription());
            newVersion.setInstructions(requestDto.getInstructions() != null ? requestDto.getInstructions() : existingTemplate.getInstructions());
            newVersion.setIsActive(true); // New version is active by default
            newVersion.setCreatedByAdmin(currentAdmin);
           
         // ✅ NEW (FIX 1): Use latest version number instead of existing + 1
            int latestVersion = findLatestVersionNumber(existingTemplate);
            newVersion.setVersion(latestVersion + 1);
            
            // Handle questions
            if (requestDto.getQuestions() != null && !requestDto.getQuestions().isEmpty()) {
                List<SelfAssessmentQuestionDto> normalizedQuestions = normalizeQuestions(requestDto.getQuestions());
                try {
                    newVersion.setQuestions(objectMapper.writeValueAsString(normalizedQuestions));
                } catch (JsonProcessingException e) {
                    throw new RuntimeException("Failed to serialize questions", e);
                }
            } else {
                newVersion.setQuestions(existingTemplate.getQuestions());
            }
            
            // Handle ratingScale
            if (requestDto.getRatingScale() != null && !requestDto.getRatingScale().isEmpty()) {
                newVersion.setRatingScale(requestDto.getRatingScale());
            } else if (existingTemplate.getRatingScale() != null) {
                newVersion.setRatingScale(existingTemplate.getRatingScale());
            } else {
                newVersion.setRatingScale(Map.of("1", "Poor", "2", "Fair", "3", "Good", "4", "Very Good", "5", "Excellent"));
            }
            
            // Handle ratingScaleId
            if (requestDto.getRatingScaleId() != null) {
                RatingScaleEntity ratingScale = ratingScaleRepository.findById(requestDto.getRatingScaleId())
                        .orElseThrow(() -> new RuntimeException("Rating scale not found"));
                newVersion.setRatingScaleEntity(ratingScale);
            } else {
                newVersion.setRatingScaleEntity(existingTemplate.getRatingScaleEntity());
            }
            
            // Handle formulaConfigId
            if (requestDto.getFormulaConfigId() != null) {
                FormulaConfigEntity formula = formulaConfigRepository.findById(requestDto.getFormulaConfigId())
                        .orElseThrow(() -> new RuntimeException("Formula not found"));
                newVersion.setFormulaConfig(formula);
            } else {
                newVersion.setFormulaConfig(existingTemplate.getFormulaConfig());
            }
            
            // Handle includeYesNoColumn
            if (requestDto.getIncludeYesNoColumn() != null) {
                newVersion.setIncludeYesNoColumn(requestDto.getIncludeYesNoColumn());
            } else {
                newVersion.setIncludeYesNoColumn(existingTemplate.getIncludeYesNoColumn());
            }
            
         // ✅ NEW (FIX 2): Set parent template to link version chain
            newVersion.setParentTemplate(existingTemplate);
            
            // Save as new record
            SelfAssessmentTemplateEntity saved = templateRepository.save(newVersion);
         // ✅ NEW (FIX 3): Deactivate old version
            existingTemplate.setIsActive(false);
            templateRepository.save(existingTemplate);
            
            log.info("✅ Created new version {} for template: {} (ID: {})", 
                    saved.getVersion(), saved.getName(), saved.getId());
            
            return convertToDto(saved);
            
        } else {
            // ✅ UPDATE EXISTING VERSION - Update data WITHOUT changing version
            log.info("📝 Updating existing template: {} version: {} (keeping same version)", 
                    existingTemplate.getName(), existingTemplate.getVersion());
            
            boolean hasChanges = false;

            if (requestDto.getName() != null && !requestDto.getName().equals(existingTemplate.getName())) {
                if (templateRepository.findByName(requestDto.getName()).isPresent()) {
                    throw new RuntimeException("Template name already exists: " + requestDto.getName());
                }
                existingTemplate.setName(requestDto.getName());
                hasChanges = true;
            }

            if (requestDto.getDescription() != null) {
                existingTemplate.setDescription(requestDto.getDescription());
                hasChanges = true;
            }

            if (requestDto.getInstructions() != null) {
                existingTemplate.setInstructions(requestDto.getInstructions());
                hasChanges = true;
            }

            if (requestDto.getIsActive() != null) {
                existingTemplate.setIsActive(requestDto.getIsActive());
                hasChanges = true;
            }

            if (requestDto.getQuestions() != null && !requestDto.getQuestions().isEmpty()) {
                try {
                    List<SelfAssessmentQuestionDto> normalizedQuestions = normalizeQuestions(requestDto.getQuestions());
                    String newQuestionsJson = objectMapper.writeValueAsString(normalizedQuestions);
                    if (!newQuestionsJson.equals(existingTemplate.getQuestions())) {
                        existingTemplate.setQuestions(newQuestionsJson);
                        hasChanges = true;
                    }
                } catch (JsonProcessingException e) {
                    throw new RuntimeException("Failed to serialize questions", e);
                }
            }

            if (requestDto.getRatingScale() != null && !requestDto.getRatingScale().isEmpty()) {
                existingTemplate.setRatingScale(requestDto.getRatingScale());
                hasChanges = true;
            }

            if (requestDto.getRatingScaleId() != null) {
                RatingScaleEntity ratingScale = ratingScaleRepository.findById(requestDto.getRatingScaleId())
                        .orElseThrow(() -> new RuntimeException("Rating scale not found"));
                existingTemplate.setRatingScaleEntity(ratingScale);
                hasChanges = true;
            }
            
            if (requestDto.getFormulaConfigId() != null) {
                FormulaConfigEntity formula = formulaConfigRepository.findById(requestDto.getFormulaConfigId())
                        .orElseThrow(() -> new RuntimeException("Formula not found"));
                existingTemplate.setFormulaConfig(formula);
                hasChanges = true;
            }

            if (requestDto.getIncludeYesNoColumn() != null) {
                existingTemplate.setIncludeYesNoColumn(requestDto.getIncludeYesNoColumn());
                hasChanges = true;
            }
            
            if (hasChanges) {
                log.info("📝 Updated template {} data (version {} unchanged)", 
                        existingTemplate.getName(), existingTemplate.getVersion());
            } else {
                log.info("📝 No changes detected for template {}", existingTemplate.getName());
            }

            SelfAssessmentTemplateEntity updated = templateRepository.save(existingTemplate);
            return convertToDto(updated);
        }
    }
 // ✅ NEW: Add this helper method at the END of the class
    private int findLatestVersionNumber(SelfAssessmentTemplateEntity form) {
        int maxVersion = form.getVersion();
        List<SelfAssessmentTemplateEntity> children = 
                templateRepository.findByParentTemplateId(form.getId());
        for (SelfAssessmentTemplateEntity child : children) {
            int childMax = findLatestVersionNumber(child);
            if (childMax > maxVersion) maxVersion = childMax;
        }
        return maxVersion;
    }//end version


    @Transactional
    public SelfAssessmentTemplateDto toggleActiveStatus(Long id) {
        SelfAssessmentTemplateEntity template = templateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Template not found with id: " + id));
        
        template.setIsActive(!template.getIsActive());
        SelfAssessmentTemplateEntity saved = templateRepository.save(template);
        
        log.info("{} template: {}", saved.getIsActive() ? "Activated" : "Deactivated", saved.getName());
        return convertToDto(saved);
    }

    public List<SelfAssessmentTemplateDto> getAllTemplates() {
        return templateRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public List<SelfAssessmentTemplateDto> getActiveTemplates() {
        return templateRepository.findByIsActiveTrue(org.springframework.data.domain.Sort.by("createdAt").descending())
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public SelfAssessmentTemplateDto getTemplateById(Long id) {
        SelfAssessmentTemplateEntity template = templateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Template not found with id: " + id));
        return convertToDto(template);
    }

    public List<SelfAssessmentQuestionDto> getQuestionsFromTemplate(Long id) {
        SelfAssessmentTemplateEntity template = templateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Template not found with id: " + id));
        
        try {
            List<SelfAssessmentQuestionDto> questions = objectMapper.readValue(template.getQuestions(),
                    objectMapper.getTypeFactory().constructCollectionType(List.class, SelfAssessmentQuestionDto.class));
            return normalizeQuestions(questions);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to deserialize questions", e);
        }
    }

    /**
     * ✅ Import template from Excel file
     * Reads questions from Column D (number) and Columns E,F,G (text)
     */
//    @Transactional
//    public SelfAssessmentTemplateDto importFromExcel(MultipartFile file, String templateName) {
//        try {
//            String email = SecurityContextHolder.getContext().getAuthentication().getName();
//            UserEntity currentAdmin = userRepository.findByEmail(email)
//                    .orElseThrow(() -> new RuntimeException("Admin not found"));
//
//            // Parse Excel file
//            List<SelfAssessmentQuestionDto> questions = new ArrayList<>();
//            Map<String, Object> ratingScale = new LinkedHashMap<>();
//
//            try (InputStream inputStream = file.getInputStream();
//                 Workbook workbook = new XSSFWorkbook(inputStream)) {
//                
//                Sheet sheet = workbook.getSheetAt(0);
//                
//                // Find the Assessment Subject table - Look in column D (index 3)
//                int startRow = -1;
//                for (int i = 0; i <= Math.min(sheet.getLastRowNum(), 100); i++) {
//                    Row row = sheet.getRow(i);
//                    if (row == null) continue;
//                    
//                    Cell cell = row.getCell(3); // Column D
//                    if (cell != null) {
//                        String value = getCellValueAsString(cell);
//                        if (value != null && value.toLowerCase().contains("assessment subject")) {
//                            startRow = i + 2; // Questions start 2 rows after (skip rating row)
//                            log.info("Found 'Assessment Subject' at row {}, startRow = {}", i, startRow);
//                            break;
//                        }
//                    }
//                }
//                
//                // If not found, try to find numbered rows in column D
//                if (startRow == -1) {
//                    log.info("Searching for numbered rows in column D...");
//                    for (int i = 0; i <= Math.min(sheet.getLastRowNum(), 200); i++) {
//                        Row row = sheet.getRow(i);
//                        if (row == null) continue;
//                        
//                        Cell cell = row.getCell(3); // Column D
//                        if (cell != null) {
//                            String value = getCellValueAsString(cell);
//                            if (value != null && value.matches("\\d+")) {
//                                int num = Integer.parseInt(value);
//                                if (num >= 1 && num <= 100) {
//                                    startRow = i;
//                                    log.info("Found numbered row at {}, startRow = {}", i, startRow);
//                                    break;
//                                }
//                            }
//                        }
//                    }
//                }
//                
//                if (startRow == -1) {
//                    throw new RuntimeException("Could not find questions in Excel file. Please ensure column D contains 'Assessment Subject' header or question numbers (1,2,3...).");
//                }
//                
//                // Parse questions
//                log.info("Parsing questions starting from row: {}", startRow);
//                
//                for (int i = startRow; i <= sheet.getLastRowNum(); i++) {
//                    Row row = sheet.getRow(i);
//                    if (row == null) continue;
//                    
//                    // Get question number from column D (index 3)
//                    Cell numberCell = row.getCell(3);
//                    String numberStr = getCellValueAsString(numberCell);
//                    
//                    // Get question text from columns E, F, G (index 4,5,6)
//                    StringBuilder questionText = new StringBuilder();
//                    for (int col = 4; col <= 6; col++) {
//                        Cell textCell = row.getCell(col);
//                        if (textCell != null) {
//                            String text = getCellValueAsString(textCell);
//                            if (text != null && !text.trim().isEmpty()) {
//                                if (questionText.length() > 0) questionText.append(" ");
//                                questionText.append(text.trim());
//                            }
//                        }
//                    }
//                    
//                    String cleanQuestionText = questionText.toString().trim();
//                    
//                    // If we have a valid number and text
//                    if (numberStr != null && numberStr.matches("\\d+") && !cleanQuestionText.isEmpty()) {
//                        int num = Integer.parseInt(numberStr);
//                        SelfAssessmentQuestionDto question = SelfAssessmentQuestionDto.builder()
//                                .questionNumber(num)
//                                .questionText(cleanQuestionText)
//                                .questionType("RATING")
//                                .maxRating(5)
//                                .isRequired(true)
//                                .build();
//                        questions.add(question);
//                        log.info("✅ Added question {}: {}", num, cleanQuestionText.substring(0, Math.min(50, cleanQuestionText.length())));
//                    }
//                    // If we've collected questions and hit an empty row, stop
//                    else if (!questions.isEmpty() && (numberStr == null || numberStr.isEmpty()) && cleanQuestionText.isEmpty()) {
//                        log.info("⏹️ Stopped at empty row {}", i);
//                        break;
//                    }
//                }
//                
//                if (questions.isEmpty()) {
//                    throw new RuntimeException("No questions found in the Excel file. Please check the file format.");
//                }
//                
//                log.info("📊 Total questions parsed: {}", questions.size());
//            }
//            
//            // Set default rating scale
//            if (ratingScale.isEmpty()) {
//                ratingScale.put("5", "Excellent");
//                ratingScale.put("4", "Very Good");
//                ratingScale.put("3", "Good");
//                ratingScale.put("2", "Fair");
//                ratingScale.put("1", "Poor");
//            }
//            
//            // Generate template name
//            String finalTemplateName = templateName;
//            if (finalTemplateName == null || finalTemplateName.trim().isEmpty()) {
//                String originalFileName = file.getOriginalFilename();
//                String baseName = originalFileName != null ? originalFileName.replaceAll("\\.(xlsx|xls|csv)$", "") : "Imported_Template";
//                finalTemplateName = baseName;
//            }
//            
//            // Check for duplicate name
//            String baseName = finalTemplateName;
//            int counter = 1;
//            while (templateRepository.findByName(finalTemplateName).isPresent()) {
//                finalTemplateName = baseName + " (" + counter + ")";
//                counter++;
//            }
//            
//            // Convert questions to JSON
//            String questionsJson;
//            try {
//                questionsJson = objectMapper.writeValueAsString(questions);
//            } catch (JsonProcessingException e) {
//                throw new RuntimeException("Failed to serialize questions", e);
//            }
//            
//            // Convert rating scale to JSON
//            String ratingScaleJson;
//            try {
//                ratingScaleJson = objectMapper.writeValueAsString(ratingScale);
//            } catch (JsonProcessingException e) {
//                throw new RuntimeException("Failed to serialize rating scale", e);
//            }
//            
//            // Create template
//            SelfAssessmentTemplateEntity template = SelfAssessmentTemplateEntity.builder()
//                    .name(finalTemplateName)
//                    .description("Imported from Excel file: " + file.getOriginalFilename())
//                    .instructions("Please complete the self-assessment form honestly. Rate each criteria using the scale provided.")
//                    .version(1)
//                    .isActive(true)
//                    .questions(questionsJson)
//                    .ratingScale(ratingScale)
//                    .includeYesNoColumn(true)
//                    .createdByAdmin(currentAdmin)
//                    .createdAt(LocalDateTime.now())
//                    .build();
//            
//            SelfAssessmentTemplateEntity saved = templateRepository.save(template);
//            log.info("✅ Imported self-assessment template: {} (v{}) with {} questions, Yes/No Column: {}", 
//                    saved.getName(), saved.getVersion(), questions.size(), true);
//            
//            return convertToDto(saved);
//            
//        } catch (Exception e) {
//            log.error("Error importing template from Excel: {}", e.getMessage(), e);
//            throw new RuntimeException("Failed to import template: " + e.getMessage(), e);
//        }
//    }
   
//    @Transactional
//    public SelfAssessmentTemplateDto importFromExcel(MultipartFile file, String templateName) {
//        try {
//            String email = SecurityContextHolder.getContext().getAuthentication().getName();
//            UserEntity currentAdmin = userRepository.findByEmail(email)
//                    .orElseThrow(() -> new RuntimeException("Admin not found"));
//
//            // ✅ STEP 1: Get default rating scale for Self Assessment
//            RatingScaleEntity defaultRatingScale = ratingScaleRepository
//                    .findByTypeAndIsDefaultTrue("Self Assessment")
//                    .orElse(null);
//            
//            Long ratingScaleId = null;
//            Map<String, Object> ratingScaleData = new LinkedHashMap<>();
//            
//            if (defaultRatingScale != null) {
//                ratingScaleId = defaultRatingScale.getId();
//                
//                // Parse scaleDefinition to get rating scale data
//                try {
//                    String scaleDefinition = defaultRatingScale.getScaleDefinition();
//                    if (scaleDefinition != null && !scaleDefinition.isEmpty()) {
//                        Map<String, Object> definition = objectMapper.readValue(
//                            scaleDefinition,
//                            new TypeReference<Map<String, Object>>() {}
//                        );
//                        
//                        // Build rating scale data for the template
//                        ratingScaleData.put("id", defaultRatingScale.getId());
//                        ratingScaleData.put("name", defaultRatingScale.getName());
//                        ratingScaleData.put("type", defaultRatingScale.getType());
//                        
//                        if (definition.containsKey("ranges")) {
//                            ratingScaleData.put("ranges", definition.get("ranges"));
//                        }
//                        if (definition.containsKey("levels")) {
//                            ratingScaleData.put("levels", definition.get("levels"));
//                        }
//                        
//                        log.info("✅ Using default rating scale: {} (ID: {}) for Self Assessment", 
//                            defaultRatingScale.getName(), defaultRatingScale.getId());
//                    }
//                } catch (Exception e) {
//                    log.error("Failed to parse scaleDefinition: {}", e.getMessage());
//                    // Fallback to simple format
//                    ratingScaleData.put("id", defaultRatingScale.getId());
//                    ratingScaleData.put("name", defaultRatingScale.getName());
//                    ratingScaleData.put("type", defaultRatingScale.getType());
//                }
//            } else {
//                // ⚠️ No default rating scale found - use hardcoded fallback
//                log.warn("⚠️ No default rating scale found for 'Self Assessment' type. Using fallback.");
//                ratingScaleData.put("5", "Excellent");
//                ratingScaleData.put("4", "Very Good");
//                ratingScaleData.put("3", "Good");
//                ratingScaleData.put("2", "Fair");
//                ratingScaleData.put("1", "Poor");
//            }
//
//            // Parse Excel file
//            List<SelfAssessmentQuestionDto> questions = new ArrayList<>();
//
//            try (InputStream inputStream = file.getInputStream();
//                 Workbook workbook = new XSSFWorkbook(inputStream)) {
//                
//                Sheet sheet = workbook.getSheetAt(0);
//                
//                // Find the Assessment Subject table - Look in column D (index 3)
//                int startRow = -1;
//                for (int i = 0; i <= Math.min(sheet.getLastRowNum(), 100); i++) {
//                    Row row = sheet.getRow(i);
//                    if (row == null) continue;
//                    
//                    Cell cell = row.getCell(3); // Column D
//                    if (cell != null) {
//                        String value = getCellValueAsString(cell);
//                        if (value != null && value.toLowerCase().contains("assessment subject")) {
//                            startRow = i + 2; // Questions start 2 rows after (skip rating row)
//                            log.info("Found 'Assessment Subject' at row {}, startRow = {}", i, startRow);
//                            break;
//                        }
//                    }
//                }
//                
//                // If not found, try to find numbered rows in column D
//                if (startRow == -1) {
//                    log.info("Searching for numbered rows in column D...");
//                    for (int i = 0; i <= Math.min(sheet.getLastRowNum(), 200); i++) {
//                        Row row = sheet.getRow(i);
//                        if (row == null) continue;
//                        
//                        Cell cell = row.getCell(3); // Column D
//                        if (cell != null) {
//                            String value = getCellValueAsString(cell);
//                            if (value != null && value.matches("\\d+")) {
//                                int num = Integer.parseInt(value);
//                                if (num >= 1 && num <= 100) {
//                                    startRow = i;
//                                    log.info("Found numbered row at {}, startRow = {}", i, startRow);
//                                    break;
//                                }
//                            }
//                        }
//                    }
//                }
//                
//                if (startRow == -1) {
//                    throw new RuntimeException("Could not find questions in Excel file. Please ensure column D contains 'Assessment Subject' header or question numbers (1,2,3...).");
//                }
//                
//                // Parse questions
//                log.info("Parsing questions starting from row: {}", startRow);
//                
//                for (int i = startRow; i <= sheet.getLastRowNum(); i++) {
//                    Row row = sheet.getRow(i);
//                    if (row == null) continue;
//                    
//                    // Get question number from column D (index 3)
//                    Cell numberCell = row.getCell(3);
//                    String numberStr = getCellValueAsString(numberCell);
//                    
//                    // Get question text from columns E, F, G (index 4,5,6)
//                    StringBuilder questionText = new StringBuilder();
//                    for (int col = 4; col <= 6; col++) {
//                        Cell textCell = row.getCell(col);
//                        if (textCell != null) {
//                            String text = getCellValueAsString(textCell);
//                            if (text != null && !text.trim().isEmpty()) {
//                                if (questionText.length() > 0) questionText.append(" ");
//                                questionText.append(text.trim());
//                            }
//                        }
//                    }
//                    
//                    String cleanQuestionText = questionText.toString().trim();
//                    
//                    // If we have a valid number and text
//                    if (numberStr != null && numberStr.matches("\\d+") && !cleanQuestionText.isEmpty()) {
//                        int num = Integer.parseInt(numberStr);
//                        SelfAssessmentQuestionDto question = SelfAssessmentQuestionDto.builder()
//                                .questionNumber(num)
//                                .questionText(cleanQuestionText)
//                                .questionType("RATING")
//                                .maxRating(5)
//                                .isRequired(true)
//                                .build();
//                        questions.add(question);
//                        log.info("✅ Added question {}: {}", num, cleanQuestionText.substring(0, Math.min(50, cleanQuestionText.length())));
//                    }
//                    // If we've collected questions and hit an empty row, stop
//                    else if (!questions.isEmpty() && (numberStr == null || numberStr.isEmpty()) && cleanQuestionText.isEmpty()) {
//                        log.info("⏹️ Stopped at empty row {}", i);
//                        break;
//                    }
//                }
//                
//                if (questions.isEmpty()) {
//                    throw new RuntimeException("No questions found in the Excel file. Please check the file format.");
//                }
//                
//                log.info("📊 Total questions parsed: {}", questions.size());
//            }
//            
//            // Generate template name
//            String finalTemplateName = templateName;
//            if (finalTemplateName == null || finalTemplateName.trim().isEmpty()) {
//                String originalFileName = file.getOriginalFilename();
//                String baseName = originalFileName != null ? originalFileName.replaceAll("\\.(xlsx|xls|csv)$", "") : "Imported_Template";
//                finalTemplateName = baseName;
//            }
//            
//            // Check for duplicate name
//            String baseName = finalTemplateName;
//            int counter = 1;
//            while (templateRepository.findByName(finalTemplateName).isPresent()) {
//                finalTemplateName = baseName + " (" + counter + ")";
//                counter++;
//            }
//            
//            // Convert questions to JSON
//            String questionsJson;
//            try {
//                questionsJson = objectMapper.writeValueAsString(questions);
//            } catch (JsonProcessingException e) {
//                throw new RuntimeException("Failed to serialize questions", e);
//            }
//            
//            // Convert rating scale to JSON
//            String ratingScaleJson;
//            try {
//                ratingScaleJson = objectMapper.writeValueAsString(ratingScaleData);
//            } catch (JsonProcessingException e) {
//                throw new RuntimeException("Failed to serialize rating scale", e);
//            }
//            
//            // ✅ Create template with ratingScaleEntity
//            SelfAssessmentTemplateEntity.SelfAssessmentTemplateEntityBuilder builder = SelfAssessmentTemplateEntity.builder()
//                    .name(finalTemplateName)
//                    .description("Imported from Excel file: " + file.getOriginalFilename())
//                    .instructions("Please complete the self-assessment form honestly. Rate each criteria using the scale provided.")
//                    .version(1)
//                    .isActive(true)
//                    .questions(questionsJson)
//                    .ratingScale(ratingScaleData)  // Store as JSON
//                    .includeYesNoColumn(true)
//                    .createdByAdmin(currentAdmin)
//                    .createdAt(LocalDateTime.now());
//            
//            // ✅ Set ratingScaleEntity if found
//            if (defaultRatingScale != null) {
//                builder.ratingScaleEntity(defaultRatingScale);
//            }
//            
//            SelfAssessmentTemplateEntity saved = templateRepository.save(builder.build());
//            
//            log.info("✅ Imported self-assessment template: {} (v{}) with {} questions, Yes/No Column: {}, Rating Scale ID: {}", 
//                    saved.getName(), saved.getVersion(), questions.size(), true, 
//                    defaultRatingScale != null ? defaultRatingScale.getId() : "null (fallback)");
//            
//            return convertToDto(saved);
//            
//        } catch (Exception e) {
//            log.error("Error importing template from Excel: {}", e.getMessage(), e);
//            throw new RuntimeException("Failed to import template: " + e.getMessage(), e);
//        }
//    }
    
    
    @Transactional
    public SelfAssessmentTemplateDto importFromExcel(MultipartFile file, String templateName) {
        try {
            String email = SecurityContextHolder.getContext().getAuthentication().getName();
            UserEntity currentAdmin = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Admin not found"));

            // ✅ STEP 1: Get default rating scale for Self Assessment
            RatingScaleEntity defaultRatingScale = ratingScaleRepository
                    .findByTypeAndIsDefaultTrue("Self Assessment")
                    .orElse(null);
            
            Long ratingScaleId = null;
            Map<String, Object> ratingScaleData = new LinkedHashMap<>();
            
            if (defaultRatingScale != null) {
                ratingScaleId = defaultRatingScale.getId();
                
                // Parse scaleDefinition to get rating scale data
                try {
                    String scaleDefinition = defaultRatingScale.getScaleDefinition();
                    if (scaleDefinition != null && !scaleDefinition.isEmpty()) {
                        Map<String, Object> definition = objectMapper.readValue(
                            scaleDefinition,
                            new TypeReference<Map<String, Object>>() {}
                        );
                        
                        // Build rating scale data for the template
                        ratingScaleData.put("id", defaultRatingScale.getId());
                        ratingScaleData.put("name", defaultRatingScale.getName());
                        ratingScaleData.put("type", defaultRatingScale.getType());
                        
                        if (definition.containsKey("ranges")) {
                            ratingScaleData.put("ranges", definition.get("ranges"));
                        }
                        if (definition.containsKey("levels")) {
                            ratingScaleData.put("levels", definition.get("levels"));
                        }
                        
                        log.info("✅ Using default rating scale: {} (ID: {}) for Self Assessment", 
                            defaultRatingScale.getName(), defaultRatingScale.getId());
                    }
                } catch (Exception e) {
                    log.error("Failed to parse scaleDefinition: {}", e.getMessage());
                    // Fallback to simple format
                    ratingScaleData.put("id", defaultRatingScale.getId());
                    ratingScaleData.put("name", defaultRatingScale.getName());
                    ratingScaleData.put("type", defaultRatingScale.getType());
                }
            } else {
                // ⚠️ No default rating scale found - use hardcoded fallback
                log.warn("⚠️ No default rating scale found for 'Self Assessment' type. Using fallback.");
                ratingScaleData.put("5", "Excellent");
                ratingScaleData.put("4", "Very Good");
                ratingScaleData.put("3", "Good");
                ratingScaleData.put("2", "Fair");
                ratingScaleData.put("1", "Poor");
            }

            // ✅ STEP 2: Get default formula for Self Assessment (module_type = 'SELF_ASSESSMENT' AND is_active = true)
            FormulaConfigEntity defaultFormula = formulaConfigRepository
                    .findByModuleTypeAndIsActiveTrue("SELF_ASSESSMENT")
                    .orElse(null);
            
            Long formulaConfigId = null;
            String formulaExpression = null;
            String formulaName = null;
            String formulaDescription = null;
            
            if (defaultFormula != null) {
                formulaConfigId = defaultFormula.getId();
                formulaExpression = defaultFormula.getFormula();
                formulaName = defaultFormula.getName();
                formulaDescription = defaultFormula.getDescription();
                log.info("✅ Using active formula: {} (ID: {}) for Self Assessment", 
                    formulaName, formulaConfigId);
            } else {
                // ⚠️ No active formula found - try to get any formula with module_type
                log.warn("⚠️ No active formula found for 'SELF_ASSESSMENT' module. Trying to find any formula...");
                
                Optional<FormulaConfigEntity> anyFormula = formulaConfigRepository
                        .findByModuleType("SELF_ASSESSMENT")
                        .stream()
                        .findFirst();
                
                if (anyFormula.isPresent()) {
                    FormulaConfigEntity formula = anyFormula.get();
                    formulaConfigId = formula.getId();
                    formulaExpression = formula.getFormula();
                    formulaName = formula.getName();
                    formulaDescription = formula.getDescription();
                    log.info("✅ Using formula: {} (ID: {}) as fallback (is_active={})", 
                        formulaName, formulaConfigId, formula.getIsActive());
                } else {
                    // No formula at all - use fallback
                    log.warn("⚠️ No formula found for 'SELF_ASSESSMENT' module. Using fallback.");
                    formulaExpression = "(totalPoints / (totalQuestions * maxRating)) * 100";
                    formulaName = "Simple Average (Fallback)";
                    formulaDescription = "Calculates average of all ratings and converts to percentage";
                }
            }

            // Parse Excel file
            List<SelfAssessmentQuestionDto> questions = new ArrayList<>();

            try (InputStream inputStream = file.getInputStream();
                 Workbook workbook = new XSSFWorkbook(inputStream)) {
                
                Sheet sheet = workbook.getSheetAt(0);
                
                // Find the Assessment Subject table - Look in column D (index 3)
                int startRow = -1;
                for (int i = 0; i <= Math.min(sheet.getLastRowNum(), 100); i++) {
                    Row row = sheet.getRow(i);
                    if (row == null) continue;
                    
                    Cell cell = row.getCell(3); // Column D
                    if (cell != null) {
                        String value = getCellValueAsString(cell);
                        if (value != null && value.toLowerCase().contains("assessment subject")) {
                            startRow = i + 2; // Questions start 2 rows after (skip rating row)
                            log.info("Found 'Assessment Subject' at row {}, startRow = {}", i, startRow);
                            break;
                        }
                    }
                }
                
                // If not found, try to find numbered rows in column D
                if (startRow == -1) {
                    log.info("Searching for numbered rows in column D...");
                    for (int i = 0; i <= Math.min(sheet.getLastRowNum(), 200); i++) {
                        Row row = sheet.getRow(i);
                        if (row == null) continue;
                        
                        Cell cell = row.getCell(3); // Column D
                        if (cell != null) {
                            String value = getCellValueAsString(cell);
                            if (value != null && value.matches("\\d+")) {
                                int num = Integer.parseInt(value);
                                if (num >= 1 && num <= 100) {
                                    startRow = i;
                                    log.info("Found numbered row at {}, startRow = {}", i, startRow);
                                    break;
                                }
                            }
                        }
                    }
                }
                
                if (startRow == -1) {
                    throw new RuntimeException("Could not find questions in Excel file. Please ensure column D contains 'Assessment Subject' header or question numbers (1,2,3...).");
                }
                
                // Parse questions
                log.info("Parsing questions starting from row: {}", startRow);
                
                for (int i = startRow; i <= sheet.getLastRowNum(); i++) {
                    Row row = sheet.getRow(i);
                    if (row == null) continue;
                    
                    // Get question number from column D (index 3)
                    Cell numberCell = row.getCell(3);
                    String numberStr = getCellValueAsString(numberCell);
                    
                    // Get question text from columns E, F, G (index 4,5,6)
                    StringBuilder questionText = new StringBuilder();
                    for (int col = 4; col <= 6; col++) {
                        Cell textCell = row.getCell(col);
                        if (textCell != null) {
                            String text = getCellValueAsString(textCell);
                            if (text != null && !text.trim().isEmpty()) {
                                if (questionText.length() > 0) questionText.append(" ");
                                questionText.append(text.trim());
                            }
                        }
                    }
                    
                    String cleanQuestionText = questionText.toString().trim();
                    
                    // If we have a valid number and text
                    if (numberStr != null && numberStr.matches("\\d+") && !cleanQuestionText.isEmpty()) {
                        int num = Integer.parseInt(numberStr);
                        SelfAssessmentQuestionDto question = SelfAssessmentQuestionDto.builder()
                                .questionNumber(num)
                                .questionText(cleanQuestionText)
                                .questionType("RATING")
                                .maxRating(5)
                                .isRequired(true)
                                .build();
                        questions.add(question);
                        log.info("✅ Added question {}: {}", num, cleanQuestionText.substring(0, Math.min(50, cleanQuestionText.length())));
                    }
                    // If we've collected questions and hit an empty row, stop
                    else if (!questions.isEmpty() && (numberStr == null || numberStr.isEmpty()) && cleanQuestionText.isEmpty()) {
                        log.info("⏹️ Stopped at empty row {}", i);
                        break;
                    }
                }
                
                if (questions.isEmpty()) {
                    throw new RuntimeException("No questions found in the Excel file. Please check the file format.");
                }
                
                log.info("📊 Total questions parsed: {}", questions.size());
            }
            
            // Generate template name
            String finalTemplateName = templateName;
            if (finalTemplateName == null || finalTemplateName.trim().isEmpty()) {
                String originalFileName = file.getOriginalFilename();
                String baseName = originalFileName != null ? originalFileName.replaceAll("\\.(xlsx|xls|csv)$", "") : "Imported_Template";
                finalTemplateName = baseName;
            }
            
            // Check for duplicate name
            String baseName = finalTemplateName;
            int counter = 1;
            while (templateRepository.findByName(finalTemplateName).isPresent()) {
                finalTemplateName = baseName + " (" + counter + ")";
                counter++;
            }
            
            // Convert questions to JSON
            String questionsJson;
            try {
                questionsJson = objectMapper.writeValueAsString(questions);
            } catch (JsonProcessingException e) {
                throw new RuntimeException("Failed to serialize questions", e);
            }
            
            // Convert rating scale to JSON
            String ratingScaleJson;
            try {
                ratingScaleJson = objectMapper.writeValueAsString(ratingScaleData);
            } catch (JsonProcessingException e) {
                throw new RuntimeException("Failed to serialize rating scale", e);
            }
            
            // ✅ Create template with ratingScaleEntity and formulaConfig
            SelfAssessmentTemplateEntity.SelfAssessmentTemplateEntityBuilder builder = SelfAssessmentTemplateEntity.builder()
                    .name(finalTemplateName)
                    .description("Imported from Excel file: " + file.getOriginalFilename())
                    .instructions("Please complete the self-assessment form honestly. Rate each criteria using the scale provided.")
                    .version(1)
                    .isActive(true)
                    .questions(questionsJson)
                    .ratingScale(ratingScaleData)
                    .includeYesNoColumn(true)
                    .createdByAdmin(currentAdmin)
                    .createdAt(LocalDateTime.now());
            
            // ✅ Set ratingScaleEntity if found
            if (defaultRatingScale != null) {
                builder.ratingScaleEntity(defaultRatingScale);
            }
            
            // ✅ Set formulaConfig if found
            if (defaultFormula != null) {
                builder.formulaConfig(defaultFormula);
            }
            
            SelfAssessmentTemplateEntity saved = templateRepository.save(builder.build());
            
            log.info("✅ Imported self-assessment template: {} (v{}) with {} questions, Yes/No Column: {}, Rating Scale ID: {}, Formula ID: {}", 
                    saved.getName(), saved.getVersion(), questions.size(), true, 
                    defaultRatingScale != null ? defaultRatingScale.getId() : "null (fallback)",
                    formulaConfigId != null ? formulaConfigId : "null (fallback)");
            
            return convertToDto(saved);
            
        } catch (Exception e) {
            log.error("Error importing template from Excel: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to import template: " + e.getMessage(), e);
        }
    }

    /**
     * Helper method to get cell value as string regardless of cell type
     */
    private String getCellValueAsString(Cell cell) {
        if (cell == null) return null;
        
        switch (cell.getCellType()) {
            case STRING:
                return cell.getStringCellValue();
            case NUMERIC:
                if (DateUtil.isCellDateFormatted(cell)) {
                    return cell.getLocalDateTimeCellValue().toString();
                }
                double numValue = cell.getNumericCellValue();
                if (numValue == (long) numValue) {
                    return String.valueOf((long) numValue);
                }
                return String.valueOf(numValue);
            case BOOLEAN:
                return String.valueOf(cell.getBooleanCellValue());
            case FORMULA:
                try {
                    return cell.getStringCellValue();
                } catch (IllegalStateException e) {
                    try {
                        double formulaValue = cell.getNumericCellValue();
                        if (formulaValue == (long) formulaValue) {
                            return String.valueOf((long) formulaValue);
                        }
                        return String.valueOf(formulaValue);
                    } catch (IllegalStateException ex) {
                        return null;
                    }
                }
            case BLANK:
                return null;
            default:
                return null;
        }
    }

    private SelfAssessmentTemplateDto convertToDto(SelfAssessmentTemplateEntity entity) {
        SelfAssessmentTemplateDto dto = modelMapper.map(entity, SelfAssessmentTemplateDto.class);
        
        if (entity.getCreatedByAdmin() != null) {
            dto.setCreatedByAdminId(entity.getCreatedByAdmin().getId());
            dto.setCreatedByAdminName(entity.getCreatedByAdmin().getStaffName());
        }

        if (entity.getRatingScaleEntity() != null) {
            dto.setRatingScaleId(entity.getRatingScaleEntity().getId());
            dto.setRatingScaleName(entity.getRatingScaleEntity().getName());
        }
        
        if (entity.getFormulaConfig() != null) {
            dto.setFormulaConfigId(entity.getFormulaConfig().getId());
            dto.setFormulaConfigName(entity.getFormulaConfig().getName());
            dto.setFormulaExpression(entity.getFormulaConfig().getFormula());
        }
        
        if (entity.getQuestions() != null) {
            try {
                List<SelfAssessmentQuestionDto> questions = objectMapper.readValue(entity.getQuestions(),
                        new com.fasterxml.jackson.core.type.TypeReference<List<SelfAssessmentQuestionDto>>() {});
                dto.setQuestions(normalizeQuestions(questions));
            } catch (JsonProcessingException e) {
                log.error("Failed to parse questions for template {}", entity.getId(), e);
                dto.setQuestions(List.of());
            }
        }

        // ✅ FIXED: Keep as Map<String, Object> to match DTO
        if (entity.getRatingScale() != null && !entity.getRatingScale().isEmpty()) {
            // Directly use the Map from entity (it's already Map<String, Object>)
            dto.setRatingScale(entity.getRatingScale());
        } else {
            dto.setRatingScale(new LinkedHashMap<>());
        }

        // Make sure includeYesNoColumn is set
        dto.setIncludeYesNoColumn(entity.getIncludeYesNoColumn() != null ? entity.getIncludeYesNoColumn() : false);

        return dto;
    }
 // ==================== VERSION CONTROL ====================

    /**
     * ✅ Get all versions of a self-assessment template
     */
    @Transactional(readOnly = true)
    public List<SelfAssessmentTemplateDto> getVersions(Long formId) {
        SelfAssessmentTemplateEntity form = templateRepository.findById(formId)
                .orElseThrow(() -> new RuntimeException("Template not found with id: " + formId));
        
        // Find root ancestor
        SelfAssessmentTemplateEntity root = form;
        while (root.getParentTemplate() != null) {
            root = root.getParentTemplate();
        }
        
        // Collect all descendants
        List<SelfAssessmentTemplateEntity> allVersions = new ArrayList<>();
        collectAllVersions(root, allVersions);
        
        // Sort by version DESC
        allVersions.sort((a, b) -> b.getVersion().compareTo(a.getVersion()));
        
        return allVersions.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    /**
     * ✅ Switch active version
     */
    @Transactional
    public SelfAssessmentTemplateDto switchActiveVersion(Long versionId) {
        SelfAssessmentTemplateEntity targetVersion = templateRepository.findById(versionId)
                .orElseThrow(() -> new RuntimeException("Version not found"));
        
        if (Boolean.TRUE.equals(targetVersion.getIsActive())) {
            return convertToDto(targetVersion);
        }
        
        // Find root
        SelfAssessmentTemplateEntity root = targetVersion;
        while (root.getParentTemplate() != null) {
            root = root.getParentTemplate();
        }
        
        // Deactivate all versions in chain
        List<SelfAssessmentTemplateEntity> allVersions = new ArrayList<>();
        collectAllVersions(root, allVersions);
        
        for (SelfAssessmentTemplateEntity version : allVersions) {
            version.setIsActive(false);
            templateRepository.save(version);
        }
        
        // Activate target
        targetVersion.setIsActive(true);
        SelfAssessmentTemplateEntity saved = templateRepository.save(targetVersion);
        
        return convertToDto(saved);
    }
    /**
     * ✅ Collect all versions recursively
     */
    private void collectAllVersions(SelfAssessmentTemplateEntity parent, List<SelfAssessmentTemplateEntity> result) {
        result.add(parent);
        List<SelfAssessmentTemplateEntity> children = 
                templateRepository.findByParentTemplateId(parent.getId());
        for (SelfAssessmentTemplateEntity child : children) {
            collectAllVersions(child, result);
        }
    }
}