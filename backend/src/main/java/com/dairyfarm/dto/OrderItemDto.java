package com.dairyfarm.dto;

import java.math.BigDecimal;

public record OrderItemDto(Long id, Long productId, String productName, String unit, BigDecimal unitPrice, int quantity, BigDecimal lineTotal) {}
