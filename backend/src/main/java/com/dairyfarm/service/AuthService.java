package com.dairyfarm.service;

import com.dairyfarm.dto.AuthResponse;
import com.dairyfarm.dto.LoginRequest;
import com.dairyfarm.dto.RegisterRequest;
import com.dairyfarm.dto.UserDto;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    AuthResponse refresh(String refreshToken);
    AuthResponse loginWithGoogle(String email, String fullName);
    UserDto currentUser(Long userId);
}
