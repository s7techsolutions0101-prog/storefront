package com.dairyfarm.service;

import com.dairyfarm.dto.PageResponse;
import com.dairyfarm.dto.UpdateUserRequest;
import com.dairyfarm.dto.UserDto;
import com.dairyfarm.security.UserPrincipal;
import org.springframework.data.domain.Pageable;

public interface UserService {
    PageResponse<UserDto> list(String search, Pageable pageable);
    UserDto get(Long id, UserPrincipal caller);
    UserDto update(Long id, UpdateUserRequest request, UserPrincipal caller);
}
