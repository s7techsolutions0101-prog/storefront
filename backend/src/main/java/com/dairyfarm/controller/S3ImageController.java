package com.dairyfarm.controller;

import com.dairyfarm.service.FileStorageService;
import com.dairyfarm.service.impl.S3FileStorageService;
import java.time.Duration;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

/**
 * Serves product photos from the private S3 bucket at /uploads/{file} (ACTIVE, public like the catalogue).
 * Only names in the shape the upload generates (a UUID plus jpg, png or webp) are accepted, so
 * nothing else in the bucket can be requested. Comment out @RestController when using the local folder.
 */
// @RestController
public class S3ImageController {

    private final S3FileStorageService storage;

    public S3ImageController(S3FileStorageService storage) {
        this.storage = storage;
    }

    @GetMapping("/uploads/{name:[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}}.{extension:jpg|png|webp}")
    public ResponseEntity<byte[]> image(@PathVariable String name, @PathVariable String extension) {
        byte[] bytes = storage.loadImage(name + "." + extension).asByteArray();
        String contentType = FileStorageService.EXTENSIONS.entrySet().stream()
                .filter(entry -> entry.getValue().equals(extension))
                .map(java.util.Map.Entry::getKey)
                .findFirst()
                .orElse(MediaType.APPLICATION_OCTET_STREAM_VALUE);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                // A stored photo never changes: a new upload gets a new name.
                .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                .body(bytes);
    }
}
