package com.dairyfarm.dto;

import java.math.BigDecimal;
import java.util.List;

public record DashboardDto(
        long totalProducts,
        long totalCustomers,
        long totalOrders,
        long pendingOrders,
        BigDecimal totalRevenue,
        long productsInStock,
        long productsOutOfStock,
        long productsUnavailable,
        long newMessages,
        List<OrderDto> recentOrders) {}
