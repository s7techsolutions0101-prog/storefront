package com.dairyfarm.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record OrderItemRequest(
        @NotNull(message = "A product is required") Long productId,
        @Min(value = 1, message = "Quantity must be at least 1") @Max(value = 999, message = "Quantity is too large") int quantity) {}
