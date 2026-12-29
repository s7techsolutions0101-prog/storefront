package com.dairyfarm.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ContactRequest(
        @NotBlank(message = "Please enter your name") @Size(min = 2, max = 100) String name,
        @NotBlank(message = "Please enter your email") @Email(message = "Please enter a valid email address") @Size(max = 255) String email,
        @Size(max = 20) @Pattern(regexp = "^[0-9+()\\-\\s]*$", message = "Use digits, spaces and + ( ) - only") String phone,
        @NotBlank(message = "Please add a subject") @Size(min = 2, max = 150) String subject,
        @NotBlank(message = "Please write a message") @Size(min = 10, max = 2000, message = "Use 10 to 2000 characters") String message) {}
