package com.dairyfarm.dto;

import com.dairyfarm.entity.OrderStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderDto(
        Long id,
        Long userId,
        String customerEmail,
        OrderStatus status,
        BigDecimal total,
        String deliveryName,
        String deliveryPhone,
        String deliveryAddress,
        String deliveryCity,
        String deliveryState,
        String deliveryPostalCode,
        String notes,
        List<OrderItemDto> items,
        Instant createdAt) {}
