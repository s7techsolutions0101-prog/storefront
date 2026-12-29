package com.dairyfarm.dto;

import com.dairyfarm.entity.MessageStatus;
import jakarta.validation.constraints.NotNull;

public record ContactStatusRequest(@NotNull(message = "A status is required") MessageStatus status) {}
