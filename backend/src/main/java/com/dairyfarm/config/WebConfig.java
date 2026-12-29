package com.dairyfarm.config;

import java.nio.file.Path;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * ALTERNATIVE to AWS S3: serves product photos from the local upload folder at /uploads/**.
 * Switched off while photos are in S3 (S3ImageController answers /uploads/ instead).
 * Uncomment @Configuration together with @Service in LocalFileStorageService.
 */
@org.springframework.context.annotation.Configuration
public class WebConfig implements WebMvcConfigurer {

    private final AppProperties properties;

    public WebConfig(AppProperties properties) {
        this.properties = properties;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String location = Path.of(properties.uploadDir()).toAbsolutePath().normalize().toUri().toString();
        registry.addResourceHandler("/uploads/**").addResourceLocations(location);
    }
}
