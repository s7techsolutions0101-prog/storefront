package com.dairyfarm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AddressDto(
        @NotBlank(message = "Please enter the address") @Size(max = 300) String line1,
        @NotBlank(message = "Please enter the city") @Size(max = 80) String city,
        @Size(max = 80) String state,
        @NotBlank(message = "Please enter the postal code") @Size(max = 12) String postalCode) {}
