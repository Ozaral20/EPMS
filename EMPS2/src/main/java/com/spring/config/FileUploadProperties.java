package com.spring.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;

@Component
@ConfigurationProperties(prefix = "file")
@Getter
@Setter
public class FileUploadProperties {
    private String uploadDir;
    @PostConstruct
    public void init() {
        System.out.println("✅ file.upload-dir = " + uploadDir);
    }
}