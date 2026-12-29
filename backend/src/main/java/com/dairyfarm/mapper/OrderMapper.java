package com.dairyfarm.mapper;

import com.dairyfarm.dto.OrderDto;
import com.dairyfarm.dto.OrderItemDto;
import com.dairyfarm.entity.Order;
import com.dairyfarm.entity.OrderItem;
import org.springframework.stereotype.Component;

@Component
public class OrderMapper {

    public OrderDto toDto(Order order) {
        return new OrderDto(
                order.getId(),
                order.getUser().getId(),
                order.getUser().getEmail(),
                order.getStatus(),
                order.getTotal(),
                order.getDeliveryName(),
                order.getDeliveryPhone(),
                order.getDeliveryAddress(),
                order.getDeliveryCity(),
                order.getDeliveryState(),
                order.getDeliveryPostalCode(),
                order.getNotes(),
                order.getItems().stream().map(this::toDto).toList(),
                order.getCreatedAt());
    }

    private OrderItemDto toDto(OrderItem item) {
        return new OrderItemDto(
                item.getId(),
                item.getProduct() == null ? null : item.getProduct().getId(),
                item.getProductName(),
                item.getUnit(),
                item.getUnitPrice(),
                item.getQuantity(),
                item.getLineTotal());
    }
}
