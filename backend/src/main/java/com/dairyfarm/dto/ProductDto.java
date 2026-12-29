package com.dairyfarm.dto;

import java.math.BigDecimal;

public record ProductDto(
        Long id,
        Long categoryId,
        String categoryName,
        String name,
        String description,
        String details,
        BigDecimal price,
        String unit,
        int stockQuantity,
        boolean available,
        boolean featured,
        String imageUrl) {}
