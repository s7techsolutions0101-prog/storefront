package com.dairyfarm.service.impl;

import com.dairyfarm.dto.DashboardDto;
import com.dairyfarm.entity.MessageStatus;
import com.dairyfarm.entity.OrderStatus;
import com.dairyfarm.entity.RoleName;
import com.dairyfarm.mapper.OrderMapper;
import com.dairyfarm.repository.ContactMessageRepository;
import com.dairyfarm.repository.OrderRepository;
import com.dairyfarm.repository.ProductRepository;
import com.dairyfarm.repository.UserRepository;
import com.dairyfarm.service.DashboardService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardServiceImpl implements DashboardService {

    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final ContactMessageRepository contactRepository;
    private final OrderMapper orderMapper;

    public DashboardServiceImpl(
            ProductRepository productRepository,
            UserRepository userRepository,
            OrderRepository orderRepository,
            ContactMessageRepository contactRepository,
            OrderMapper orderMapper) {
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.contactRepository = contactRepository;
        this.orderMapper = orderMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public DashboardDto summary() {
        return new DashboardDto(
                productRepository.count(),
                userRepository.countByRole(RoleName.CUSTOMER),
                orderRepository.count(),
                orderRepository.countByStatus(OrderStatus.PENDING),
                // Cancelled orders earn nothing, so they are left out of revenue.
                orderRepository.sumTotalExcluding(OrderStatus.CANCELLED),
                productRepository.countByAvailableTrueAndStockQuantityGreaterThan(0),
                productRepository.countByAvailableTrueAndStockQuantity(0),
                productRepository.countByAvailableFalse(),
                contactRepository.countByStatus(MessageStatus.NEW),
                orderRepository.findTop6ByOrderByCreatedAtDesc().stream().map(orderMapper::toDto).toList());
    }
}
