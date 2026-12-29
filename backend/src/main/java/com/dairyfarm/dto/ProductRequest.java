package com.dairyfarm.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ProductRequest(
        @NotNull(message = "Please choose a category") Long categoryId,
        @NotBlank(message = "Please enter a name") @Size(min = 2, max = 120) String name,
        @NotBlank(message = "Please add a short description") @Size(max = 300) String description,
        @Size(max = 5000) String details,
        @NotNull(message = "Please enter a price") @DecimalMin(value = "0.00", message = "Price can't be negative") @Digits(integer = 8, fraction = 2) BigDecimal price,
        @NotBlank(message = "Please enter the quantity or unit") @Size(max = 60) String unit,
        @NotNull(message = "Please enter the stock") @Min(value = 0, message = "Stock can't be negative") Integer stockQuantity,
        @NotNull Boolean available,
        @NotNull Boolean featured,
        @Size(max = 500) String imageUrl) {}
