package com.dairyfarm.service.impl;

import com.dairyfarm.dto.AddressDto;
import com.dairyfarm.dto.PageResponse;
import com.dairyfarm.dto.UpdateUserRequest;
import com.dairyfarm.dto.UserDto;
import com.dairyfarm.entity.Address;
import com.dairyfarm.entity.User;
import com.dairyfarm.exception.BadRequestException;
import com.dairyfarm.exception.ResourceNotFoundException;
import com.dairyfarm.mapper.UserMapper;
import com.dairyfarm.repository.UserRepository;
import com.dairyfarm.security.UserPrincipal;
import com.dairyfarm.service.UserService;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    public UserServiceImpl(UserRepository userRepository, UserMapper userMapper) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<UserDto> list(String search, Pageable pageable) {
        String term = search == null || search.isBlank() ? null : search.trim();
        return PageResponse.of(userRepository.search(term, pageable), userMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto get(Long id, UserPrincipal caller) {
        requireSelfOrAdmin(id, caller);
        return userMapper.toDto(find(id));
    }

    @Override
    @Transactional
    public UserDto update(Long id, UpdateUserRequest request, UserPrincipal caller) {
        requireSelfOrAdmin(id, caller);
        User user = find(id);
        user.setFullName(request.fullName().trim());
        user.setPhone(request.phone() == null ? "" : request.phone().trim());
        if (request.address() != null) {
            applyAddress(user, request.address());
        }
        if (request.enabled() != null && caller.isAdmin()) {
            if (caller.getId().equals(id) && !request.enabled()) {
                throw new BadRequestException("You can't disable your own account");
            }
            user.setEnabled(request.enabled());
        }
        return userMapper.toDto(user);
    }

    private void applyAddress(User user, AddressDto dto) {
        Address address = user.getAddress();
        if (address == null) {
            address = new Address();
            user.setAddress(address);
        }
        address.setLine1(dto.line1().trim());
        address.setCity(dto.city().trim());
        address.setState(dto.state() == null ? "" : dto.state().trim());
        address.setPostalCode(dto.postalCode().trim());
    }

    private User find(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User", id));
    }

    /** Customers may only see and change themselves. */
    private void requireSelfOrAdmin(Long id, UserPrincipal caller) {
        if (!caller.isAdmin() && !caller.getId().equals(id)) {
            throw new AccessDeniedException("Not your account");
        }
    }
}
