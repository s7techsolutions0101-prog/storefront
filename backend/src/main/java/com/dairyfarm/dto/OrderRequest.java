package com.dairyfarm.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

/** Prices are deliberately absent: the server reads them from the products table. */
public record OrderRequest(
        @NotEmpty(message = "Your cart is empty") @Size(max = 50, message = "Too many items in one order") List<@Valid OrderItemRequest> items,
        @NotBlank(message = "Please enter a delivery name") @Size(min = 2, max = 100) String deliveryName,
        @NotBlank(message = "Please enter a phone number") @Size(min = 7, max = 20) @Pattern(regexp = "^[0-9+()\\-\\s]*$", message = "Use digits, spaces and + ( ) - only") String deliveryPhone,
        @NotBlank(message = "Please enter the delivery address") @Size(min = 5, max = 300) String deliveryAddress,
        @NotBlank(message = "Please enter a city") @Size(min = 2, max = 80) String deliveryCity,
        @Size(max = 80) String deliveryState,
        @NotBlank(message = "Please enter a postal code") @Size(min = 3, max = 12) String deliveryPostalCode,
        @Size(max = 500) String notes) {}
