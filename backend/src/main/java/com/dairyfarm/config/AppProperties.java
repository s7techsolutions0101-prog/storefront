package com.dairyfarm.config;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** Typed view of the "app.*" settings in application.yml. */
@ConfigurationProperties(prefix = "app")
public record AppProperties(Jwt jwt, String frontendUrl, List<String> allowedOrigins, String uploadDir, Aws aws, Seed seed) {

    /** Where product photos live on AWS. The access keys are not here: the AWS SDK reads them itself. */
    public record Aws(String region, String s3Bucket, String s3Prefix) {}

    public record Jwt(String secret, long accessTokenMinutes, long refreshTokenDays) {}

    public record Seed(String adminEmail, String adminPassword, String customerEmail, String customerPassword) {}
}
