// config/ModelMapperConfig.java
package com.spring.config;

import org.modelmapper.ModelMapper;
import org.modelmapper.PropertyMap;
import org.modelmapper.convention.MatchingStrategies;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.spring.dto.CreateFeedback360FormDTO;
import com.spring.dto.CreateUserDto;
import com.spring.dto.EmployeeDetailUpdateDTO;
import com.spring.dto.EmployeeDto;
import com.spring.dto.EmployeePermissionDto;
import com.spring.dto.Feedback360CycleDTO;
import com.spring.dto.KpiAssignmentEditRequestDTO;
import com.spring.dto.UpdateFeedback360FormDTO;
import com.spring.model.DepartmentEntity;
import com.spring.model.EmployeeDetailEntity;
import com.spring.model.Feedback360CycleEntity;
import com.spring.model.Feedback360FormEntity;
import com.spring.model.KpiCustomDetailEntity;
import com.spring.model.KpiTemplateDetailEntity;
import com.spring.model.PositionEntity;
import com.spring.model.UserEntity;

@Configuration
public class ModelMapperConfig {

    @Bean
    public ModelMapper modelMapper() {
        ModelMapper modelMapper = new ModelMapper();
        
        modelMapper.getConfiguration()
            .setMatchingStrategy(MatchingStrategies.STRICT)
            .setSkipNullEnabled(true)
            .setFieldMatchingEnabled(true)
            .setFieldAccessLevel(org.modelmapper.config.Configuration.AccessLevel.PRIVATE);
        
        // Custom mapping for CreateUserDto to UserEntity
        modelMapper.addMappings(new PropertyMap<CreateUserDto, UserEntity>() {
            @Override
            protected void configure() {
                skip(destination.getPosition());
                skip(destination.getDepartment());
                skip(destination.getRole());
            }
        });
        
        // Custom mapping for UserEntity to EmployeePermissionDto
        modelMapper.addMappings(new PropertyMap<UserEntity, EmployeePermissionDto>() {
            @Override
            protected void configure() {
                map().setId(source.getId());
                map().setStaffNo(source.getStaffNo());
                map().setStaffName(source.getStaffName());
                map().setEmail(source.getEmail());
                skip(destination.getPositionName());
                skip(destination.getDepartmentName());
                skip(destination.getPermissions());
            }
        });
        
        // Custom mapping for UserEntity to EmployeeDto
        modelMapper.addMappings(new PropertyMap<UserEntity, EmployeeDto>() {
            @Override
            protected void configure() {
                map().setId(source.getId());
                map().setStaffNo(source.getStaffNo());
                map().setStaffName(source.getStaffName());
                map().setEmail(source.getEmail());
                
                // Map nested position object
                using(ctx -> {
                    PositionEntity position = (PositionEntity) ctx.getSource();
                    if (position == null) return null;
                    
                    EmployeeDto.PositionSummaryDto dto = new EmployeeDto.PositionSummaryDto();
                    dto.setId(position.getId());
                    dto.setName(position.getName());
                    return dto;
                }).map(source.getPosition(), destination.getPosition());
                
                // Map nested department object
                using(ctx -> {
                    DepartmentEntity department = (DepartmentEntity) ctx.getSource();
                    if (department == null) return null;
                    
                    EmployeeDto.DepartmentSummaryDto dto = new EmployeeDto.DepartmentSummaryDto();
                    dto.setId(department.getId());
                    dto.setName(department.getName());
                    return dto;
                }).map(source.getDepartment(), destination.getDepartment());
            }
        });
        modelMapper.addMappings(new PropertyMap<EmployeeDetailUpdateDTO, EmployeeDetailEntity>() {
            @Override
            protected void configure() {
                skip(destination.getId());
            }
        });
        
        //AMMA
     // Add to your ModelMapperConfig.java

     // Mapping for CreateFeedback360FormDTO to Feedback360FormEntity
     modelMapper.addMappings(new PropertyMap<CreateFeedback360FormDTO, Feedback360FormEntity>() {
         @Override
         protected void configure() {
             skip(destination.getId());
             skip(destination.getVersion());
             skip(destination.getCreatedByAdmin());
             skip(destination.getCreatedAt());
             skip(destination.getUpdatedAt());
             skip(destination.getIsDeleted());
             skip(destination.getDeletedAt());
             skip(destination.getDeletedByAdminId());
             skip(destination.getDeletedReason());
             skip(destination.getVersions());
         }
     });

     // Mapping for UpdateFeedback360FormDTO to Feedback360FormEntity
     modelMapper.addMappings(new PropertyMap<UpdateFeedback360FormDTO, Feedback360FormEntity>() {
         @Override
         protected void configure() {
             skip(destination.getId());
             skip(destination.getVersion());
             skip(destination.getCreatedByAdmin());
             skip(destination.getCreatedAt());
             skip(destination.getUpdatedAt());
             skip(destination.getIsDeleted());
             skip(destination.getDeletedAt());
             skip(destination.getDeletedByAdminId());
             skip(destination.getDeletedReason());
             skip(destination.getVersions());
             skip(destination.getIsCurrent());
         }
     });
     
  // Add to ModelMapperConfig.java - inside modelMapper() method

  // Mapping for Feedback360CycleEntity to Feedback360CycleDTO
  modelMapper.addMappings(new PropertyMap<Feedback360CycleEntity, Feedback360CycleDTO>() {
      @Override
      protected void configure() {
          map().setId(source.getId());
          map().setName(source.getName());
          map().setDescription(source.getDescription());
          map().setStartDate(source.getStartDate());
          map().setEndDate(source.getEndDate());
          map().setStatus(source.getStatus());
          map().setParticipantLevelFrom(source.getParticipantLevelFrom());
          map().setParticipantLevelTo(source.getParticipantLevelTo());
          map().setNumberOfPeers(source.getNumberOfPeers());
          map().setNumberOfSubordinates(source.getNumberOfSubordinates());
          map().setPeerSameDepartmentOnly(source.getPeerSameDepartmentOnly());
          map().setMinPeersRequired(source.getMinPeersRequired());
          map().setMinSubordinatesRequired(source.getMinSubordinatesRequired());
          map().setRequireManager(source.getRequireManager());
          map().setRequireSelf(source.getRequireSelf());
          map().setReminderEnabled(source.getReminderEnabled());
          map().setReminderDate(source.getReminderDate());
          map().setReminderDeliveryMethod(source.getReminderDeliveryMethod());
          map().setReminderSent(source.getReminderSent());
          map().setReminderDaysBefore(source.getReminderDaysBefore());  // ✅ Explicitly map this
          map().setCreatedAt(source.getCreatedAt());
          map().setUpdatedAt(source.getUpdatedAt());
          
          // Skip fields that need custom mapping
          skip(destination.getFormTemplateId());
          skip(destination.getFormTemplateName());
          skip(destination.getCreatedByAdminId());
          skip(destination.getCreatedByAdminName());
          skip(destination.getProviderCount());
      }
  });
  
//Add to ModelMapperConfig.java - inside modelMapper() method

//Mapping for KpiCustomDetailEntity to CustomKpiDetailDTO
modelMapper.addMappings(new PropertyMap<KpiCustomDetailEntity, KpiAssignmentEditRequestDTO.CustomKpiDetailDTO>() {
   @Override
   protected void configure() {
       map().setId(source.getId());
       map().setKpiName(source.getKpiName());
       map().setCategoryName(source.getCategory());
       map().setTargetValue(source.getTargetValue());
       map().setUnitName(source.getUnit());
       map().setWeightPercent(source.getWeightPercent());
       map().setSortOrder(source.getSortOrder());
   }
});

//Mapping for KpiTemplateDetailEntity to CustomKpiDetailDTO
modelMapper.addMappings(new PropertyMap<KpiTemplateDetailEntity, KpiAssignmentEditRequestDTO.CustomKpiDetailDTO>() {
   @Override
   protected void configure() {
       map().setId(null);
       map().setKpiName(source.getKpiName());
       using(ctx -> {
           KpiTemplateDetailEntity td = (KpiTemplateDetailEntity) ctx.getSource();
           return td.getCategory() != null ? td.getCategory().getName() : null;
       }).map(source, destination.getCategoryName());
       map().setTargetValue(source.getTargetValue());
       using(ctx -> {
           KpiTemplateDetailEntity td = (KpiTemplateDetailEntity) ctx.getSource();
           return td.getUnit() != null ? td.getUnit().getName() : null;
       }).map(source, destination.getUnitName());
       map().setWeightPercent(source.getWeightPercent());
       map().setSortOrder(source.getSortOrder());
   }
});
     
     return modelMapper;
 }
    
    //MT
    // ✅ Add ObjectMapper Bean here
    @Bean
    public ObjectMapper objectMapper() {
        ObjectMapper mapper = new ObjectMapper();
        // Register JavaTimeModule for LocalDateTime support
        mapper.registerModule(new JavaTimeModule());
        // Disable writing dates as timestamps
        mapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        return mapper;
    }
    
 

    
}