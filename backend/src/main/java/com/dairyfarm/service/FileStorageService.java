package com.dairyfarm.service;

import com.dairyfarm.exception.BadRequestException;
import java.util.Map;
import org.springframework.web.multipart.MultipartFile;

/**
 * Stores product photos. Two implementations exist and exactly one is switched on:
 * S3FileStorageService (AWS S3, active) and LocalFileStorageService (a folder on the server,
 * commented out). The README explains how to swap them.
 */
public interface FileStorageService {

    /** Allowed image types and the extension each is saved with. The client's file name is never used. */
    Map<String, String> EXTENSIONS = Map.of("image/jpeg", "jpg", "image/png", "png", "image/webp", "webp");

    /** Stores an image and returns the path it is served from, such as /uploads/abc.jpg. */
    String storeImage(MultipartFile file);

    /** Checks the upload and returns the extension to save it with. */
    static String imageExtension(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please choose an image to upload");
        }
        String extension = EXTENSIONS.get(file.getContentType());
        if (extension == null) {
            throw new BadRequestException("Only JPG, PNG and WebP images are allowed");
        }
        return extension;
    }
}
