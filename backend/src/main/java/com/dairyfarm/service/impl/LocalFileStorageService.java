package com.dairyfarm.service.impl;

import com.dairyfarm.config.AppProperties;
import com.dairyfarm.service.FileStorageService;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.UUID;
import org.springframework.web.multipart.MultipartFile;

/**
 * ALTERNATIVE to AWS S3: keeps product photos in a folder on the server (UPLOAD_DIR).
 * Switched off. To use it instead of S3, follow "Photos in a local folder instead" in the README:
 * uncomment the @Service line below and the @Configuration line in WebConfig, and comment out
 * @Service in S3FileStorageService and @RestController in S3ImageController.
 */
// @org.springframework.stereotype.Service
public class LocalFileStorageService implements FileStorageService {

    private final Path root;

    public LocalFileStorageService(AppProperties properties) {
        this.root = Path.of(properties.uploadDir()).toAbsolutePath().normalize();
    }

    @Override
    public String storeImage(MultipartFile file) {
        String filename = UUID.randomUUID() + "." + FileStorageService.imageExtension(file);
        try (InputStream input = file.getInputStream()) {
            Files.createDirectories(root);
            Files.copy(input, root.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not store the uploaded image", ex);
        }
        return "/uploads/" + filename;
    }
}
