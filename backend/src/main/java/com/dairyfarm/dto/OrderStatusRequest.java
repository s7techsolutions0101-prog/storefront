package com.dairyfarm.dto;

import com.dairyfarm.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record OrderStatusRequest(@NotNull(message = "A status is required") OrderStatus status) {}
