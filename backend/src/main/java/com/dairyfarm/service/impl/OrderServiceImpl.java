package com.dairyfarm.service.impl;

import com.dairyfarm.dto.OrderDto;
import com.dairyfarm.dto.OrderItemRequest;
import com.dairyfarm.dto.OrderRequest;
import com.dairyfarm.dto.PageResponse;
import com.dairyfarm.entity.Order;
import com.dairyfarm.entity.OrderItem;
import com.dairyfarm.entity.OrderStatus;
import com.dairyfarm.entity.Product;
import com.dairyfarm.exception.BadRequestException;
import com.dairyfarm.exception.ResourceNotFoundException;
import com.dairyfarm.mapper.OrderMapper;
import com.dairyfarm.repository.OrderRepository;
import com.dairyfarm.repository.ProductRepository;
import com.dairyfarm.repository.UserRepository;
import com.dairyfarm.security.UserPrincipal;
import com.dairyfarm.service.OrderService;
import java.math.BigDecimal;
import java.util.Map;
import java.util.TreeMap;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderMapper orderMapper;

    public OrderServiceImpl(
            OrderRepository orderRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            OrderMapper orderMapper) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.orderMapper = orderMapper;
    }

    /**
     * Places an order in one transaction: each product row is locked, checked for availability
     * and stock, and its stock reduced. Any failure rolls the whole order back.
     */
    @Override
    @Transactional
    public OrderDto place(OrderRequest request, UserPrincipal caller) {
        Order order = new Order();
        order.setUser(userRepository.getReferenceById(caller.getId()));
        order.setDeliveryName(request.deliveryName().trim());
        order.setDeliveryPhone(request.deliveryPhone().trim());
        order.setDeliveryAddress(request.deliveryAddress().trim());
        order.setDeliveryCity(request.deliveryCity().trim());
        order.setDeliveryState(request.deliveryState() == null ? "" : request.deliveryState().trim());
        order.setDeliveryPostalCode(request.deliveryPostalCode().trim());
        order.setNotes(request.notes() == null ? "" : request.notes().trim());

        // Merge repeated products, and lock rows in id order so two orders can never deadlock.
        Map<Long, Integer> quantities = new TreeMap<>();
        for (OrderItemRequest item : request.items()) {
            quantities.merge(item.productId(), item.quantity(), Integer::sum);
        }

        BigDecimal total = BigDecimal.ZERO;
        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {
            int quantity = entry.getValue();
            Product product = productRepository.findByIdForUpdate(entry.getKey())
                    .orElseThrow(() -> new BadRequestException("A product in your cart no longer exists"));
            if (!product.isAvailable()) {
                throw new BadRequestException(product.getName() + " is currently unavailable");
            }
            if (product.getStockQuantity() < quantity) {
                throw new BadRequestException("Only " + product.getStockQuantity() + " left of " + product.getName());
            }
            product.setStockQuantity(product.getStockQuantity() - quantity);

            BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(quantity));
            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setProductName(product.getName());
            item.setUnit(product.getUnit());
            item.setUnitPrice(product.getPrice());
            item.setQuantity(quantity);
            item.setLineTotal(lineTotal);
            order.addItem(item);
            total = total.add(lineTotal);
        }
        order.setTotal(total);
        return orderMapper.toDto(orderRepository.save(order));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<OrderDto> list(OrderStatus status, UserPrincipal caller, Pageable pageable) {
        Page<Order> page;
        if (!caller.isAdmin()) {
            // Customers only ever see their own orders.
            page = orderRepository.findByUserId(caller.getId(), pageable);
        } else if (status != null) {
            page = orderRepository.findByStatus(status, pageable);
        } else {
            page = orderRepository.findAll(pageable);
        }
        return PageResponse.of(page, orderMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDto get(Long id, UserPrincipal caller) {
        Order order = find(id);
        if (!caller.isAdmin() && !order.getUser().getId().equals(caller.getId())) {
            throw new AccessDeniedException("Not your order");
        }
        return orderMapper.toDto(order);
    }

    @Override
    @Transactional
    public OrderDto updateStatus(Long id, OrderStatus status) {
        Order order = find(id);
        order.setStatus(status);
        return orderMapper.toDto(order);
    }

    private Order find(Long id) {
        return orderRepository.findWithItemsById(id).orElseThrow(() -> new ResourceNotFoundException("Order", id));
    }
}
