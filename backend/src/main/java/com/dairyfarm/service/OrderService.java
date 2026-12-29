package com.dairyfarm.service;

import com.dairyfarm.dto.OrderDto;
import com.dairyfarm.dto.OrderRequest;
import com.dairyfarm.dto.PageResponse;
import com.dairyfarm.entity.OrderStatus;
import com.dairyfarm.security.UserPrincipal;
import org.springframework.data.domain.Pageable;

public interface OrderService {
    OrderDto place(OrderRequest request, UserPrincipal caller);
    PageResponse<OrderDto> list(OrderStatus status, UserPrincipal caller, Pageable pageable);
    OrderDto get(Long id, UserPrincipal caller);
    OrderDto updateStatus(Long id, OrderStatus status);
}
