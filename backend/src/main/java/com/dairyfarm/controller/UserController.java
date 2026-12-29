package com.dairyfarm.controller;

import com.dairyfarm.dto.ApiResponse;
import com.dairyfarm.dto.PageResponse;
import com.dairyfarm.dto.UpdateUserRequest;
import com.dairyfarm.dto.UserDto;
import com.dairyfarm.security.UserPrincipal;
import com.dairyfarm.service.UserService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<PageResponse<UserDto>> list(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ApiResponse.ok(userService.list(search, pageable));
    }

    /** A customer may read their own record; an admin may read anyone's. Enforced in the service. */
    @GetMapping("/{id}")
    public ApiResponse<UserDto> get(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal caller) {
        return ApiResponse.ok(userService.get(id, caller));
    }

    @PutMapping("/{id}")
    public ApiResponse<UserDto> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRequest request,
            @AuthenticationPrincipal UserPrincipal caller) {
        return ApiResponse.ok("Details saved", userService.update(id, request, caller));
    }
}
