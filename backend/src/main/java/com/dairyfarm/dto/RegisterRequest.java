package com.dairyfarm.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Please enter your name") @Size(min = 2, max = 100) String fullName,
        @NotBlank(message = "Please enter your email") @Email(message = "Please enter a valid email address") @Size(max = 255) String email,
        @NotBlank(message = "Please choose a password") @Size(min = 8, max = 72, message = "Use 8 to 72 characters") String password,
        @Size(max = 20) String phone) {}
