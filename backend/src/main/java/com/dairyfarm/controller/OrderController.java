package com.dairyfarm.controller;

import com.dairyfarm.dto.ApiResponse;
import com.dairyfarm.dto.OrderDto;
import com.dairyfarm.dto.OrderRequest;
import com.dairyfarm.dto.OrderStatusRequest;
import com.dairyfarm.dto.PageResponse;
import com.dairyfarm.entity.OrderStatus;
import com.dairyfarm.security.UserPrincipal;
import com.dairyfarm.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<OrderDto>> place(
            @Valid @RequestBody OrderRequest request, @AuthenticationPrincipal UserPrincipal caller) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Order placed", orderService.place(request, caller)));
    }

    /** Customers get their own orders; admins get everyone's, optionally filtered by status. */
    @GetMapping
    public ApiResponse<PageResponse<OrderDto>> list(
            @RequestParam(required = false) OrderStatus status,
            @AuthenticationPrincipal UserPrincipal caller,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ApiResponse.ok(orderService.list(status, caller, pageable));
    }

    @GetMapping("/{id}")
    public ApiResponse<OrderDto> get(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal caller) {
        return ApiResponse.ok(orderService.get(id, caller));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<OrderDto> updateStatus(@PathVariable Long id, @Valid @RequestBody OrderStatusRequest request) {
        return ApiResponse.ok("Order status updated", orderService.updateStatus(id, request.status()));
    }
}
