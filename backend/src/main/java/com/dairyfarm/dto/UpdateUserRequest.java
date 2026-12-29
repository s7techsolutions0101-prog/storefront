package com.dairyfarm.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateUserRequest(
        @NotBlank(message = "Please enter your name") @Size(min = 2, max = 100) String fullName,
        @Size(max = 20) @Pattern(regexp = "^[0-9+()\\-\\s]*$", message = "Use digits, spaces and + ( ) - only") String phone,
        @Valid AddressDto address,
        /** Admins only: disable or re-enable the account. Ignored for other callers. */
        Boolean enabled) {}
