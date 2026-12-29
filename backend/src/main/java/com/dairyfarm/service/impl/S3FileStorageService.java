package com.dairyfarm.service.impl;

import com.dairyfarm.config.AppProperties;
import com.dairyfarm.exception.ResourceNotFoundException;
import com.dairyfarm.service.FileStorageService;
import java.io.IOException;
import java.io.InputStream;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.ResponseBytes;
import software.amazon.awssdk.core.exception.SdkException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

/**
 * Stores product photos in an AWS S3 bucket and reads them back from it (ACTIVE).
 * The bucket stays private: browsers get the photos through S3ImageController at /uploads/{file},
 * so no public bucket policy is needed. Credentials come from the AWS SDK's default chain
 * (environment variables, or the IAM role of the EC2 instance); none are kept in the code.
 *
 * To use a local folder instead, comment out @Service here and follow LocalFileStorageService.
 */
// @Service
public class S3FileStorageService implements FileStorageService {

    private static final Logger log = LoggerFactory.getLogger(S3FileStorageService.class);

    private final S3Client s3;
    private final String bucket;
    private final String prefix;

    public S3FileStorageService(AppProperties properties) {
        AppProperties.Aws aws = properties.aws();
        this.bucket = aws.s3Bucket() == null ? "" : aws.s3Bucket().trim();
        this.prefix = aws.s3Prefix() == null || aws.s3Prefix().isBlank() ? "products" : aws.s3Prefix().trim();
        this.s3 = S3Client.builder().region(Region.of(aws.region())).build();
        if (bucket.isEmpty()) {
            log.warn("AWS_S3_BUCKET is not set: product photo uploads will fail until it is.");
        }
    }

    @Override
    public String storeImage(MultipartFile file) {
        String filename = UUID.randomUUID() + "." + FileStorageService.imageExtension(file);
        requireBucket();
        PutObjectRequest request = PutObjectRequest.builder()
                .bucket(bucket)
                .key(key(filename))
                .contentType(file.getContentType())
                .build();
        try (InputStream input = file.getInputStream()) {
            s3.putObject(request, RequestBody.fromInputStream(input, file.getSize()));
        } catch (IOException | SdkException ex) {
            throw new IllegalStateException("Could not store the uploaded image in S3", ex);
        }
        return "/uploads/" + filename;
    }

    /** Reads one stored photo. The caller has already checked that the name is one this service generates. */
    public ResponseBytes<GetObjectResponse> loadImage(String filename) {
        requireBucket();
        try {
            return s3.getObjectAsBytes(GetObjectRequest.builder().bucket(bucket).key(key(filename)).build());
        } catch (NoSuchKeyException ex) {
            throw new ResourceNotFoundException("Image", filename);
        } catch (SdkException ex) {
            throw new IllegalStateException("Could not read the image from S3", ex);
        }
    }

    private String key(String filename) {
        return prefix + "/" + filename;
    }

    private void requireBucket() {
        if (bucket.isEmpty()) {
            throw new IllegalStateException("AWS_S3_BUCKET is not set");
        }
    }
}
