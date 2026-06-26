package com.spring.service;

import com.spring.config.FileUploadProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Slf4j
@Service
@RequiredArgsConstructor
public class FileUploadService {

    private final FileUploadProperties fileUploadProperties;

    // Absolute path based on project root
    private static final String UPLOAD_DIR = System.getProperty("user.dir") + "/uploads/profile-image";

    public String saveProfileImage(Long userId, MultipartFile file) throws IOException {
        // Convert to absolute path and normalize
        Path uploadPath = Paths.get(UPLOAD_DIR).toAbsolutePath().normalize();
        log.info("Saving images to: {}", uploadPath);

        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
            log.info("Created directory: {}", uploadPath);
        }

        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }
        String newFileName = userId + "_" + System.currentTimeMillis() + extension;
        Path filePath = uploadPath.resolve(newFileName);
        Files.copy(file.getInputStream(), filePath);
        log.info("File saved: {}", filePath);

        // Return relative URL for web access (handled by WebConfig)
        return "/uploads/profile-image/" + newFileName;
    }

    public void deleteProfileImage(String imageUrl) {
        if (imageUrl == null || imageUrl.isEmpty()) return;
        String fileName = imageUrl.substring(imageUrl.lastIndexOf("/") + 1);
        Path uploadPath = Paths.get(UPLOAD_DIR).toAbsolutePath().normalize();
        Path filePath = uploadPath.resolve(fileName);
        try {
            boolean deleted = Files.deleteIfExists(filePath);
            if (deleted) {
                log.info("Deleted profile image: {}", fileName);
            } else {
                log.warn("File not found for deletion: {}", fileName);
            }
        } catch (IOException e) {
            log.warn("Failed to delete profile image: {}", fileName, e);
        }
    }
    
    
    public String saveFingerprintImage(Long userId, MultipartFile file) {
        try {
            String fingerprintDir = System.getProperty("user.dir") + "/uploads/fingerprints";
            Path uploadPath = Paths.get(fingerprintDir).toAbsolutePath().normalize();
            log.info("Saving fingerprint to: {}", uploadPath);

            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
                log.info("Created directory: {}", uploadPath);
            }

            String originalFilename = file.getOriginalFilename();
            String extension = "";
            if (originalFilename != null && originalFilename.contains(".")) {
                extension = originalFilename.substring(originalFilename.lastIndexOf("."));
            }
            String newFileName = userId + "_fingerprint_" + System.currentTimeMillis() + extension;
            Path filePath = uploadPath.resolve(newFileName);
            Files.copy(file.getInputStream(), filePath);
            log.info("Fingerprint saved: {}", filePath);

            return "/uploads/fingerprints/" + newFileName;
            
        } catch (IOException e) {
            log.error("Failed to save fingerprint image for user: {}", userId, e);
            throw new RuntimeException("Failed to save fingerprint image: " + e.getMessage());
        }
    }
    
    

    public void deleteFingerprintImage(String imageUrl) {
        if (imageUrl == null || imageUrl.isEmpty()) return;
        String fileName = imageUrl.substring(imageUrl.lastIndexOf("/") + 1);
        Path uploadPath = Paths.get(System.getProperty("user.dir") + "/uploads/fingerprints").toAbsolutePath().normalize();
        Path filePath = uploadPath.resolve(fileName);
        try {
            boolean deleted = Files.deleteIfExists(filePath);
            if (deleted) {
                log.info("Deleted fingerprint image: {}", fileName);
            } else {
                log.warn("File not found for deletion: {}", fileName);
            }
        } catch (IOException e) {
            log.warn("Failed to delete fingerprint image: {}", fileName, e);
        }
    }
}