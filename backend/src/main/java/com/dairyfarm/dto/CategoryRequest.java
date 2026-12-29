package com.dairyfarm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryRequest(@NotBlank(message = "Please enter a category name") @Size(min = 2, max = 60) String name) {}
