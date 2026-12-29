package com.dairyfarm.service.impl;

import com.dairyfarm.dto.AuthResponse;
import com.dairyfarm.dto.LoginRequest;
import com.dairyfarm.dto.RegisterRequest;
import com.dairyfarm.dto.UserDto;
import com.dairyfarm.entity.AuthProvider;
import com.dairyfarm.entity.Role;
import com.dairyfarm.entity.RoleName;
import com.dairyfarm.entity.User;
import com.dairyfarm.exception.BadRequestException;
import com.dairyfarm.exception.ConflictException;
import com.dairyfarm.exception.ResourceNotFoundException;
import com.dairyfarm.mapper.UserMapper;
import com.dairyfarm.repository.RoleRepository;
import com.dairyfarm.repository.UserRepository;
import com.dairyfarm.security.JwtService;
import com.dairyfarm.service.AuthService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserMapper userMapper;

    public AuthServiceImpl(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            UserMapper userMapper) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.userMapper = userMapper;
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email already exists");
        }
        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setPhone(request.phone() == null ? "" : request.phone().trim());
        // Everyone who registers is a customer. Admins are made by the seeder or by another admin.
        user.getRoles().add(customerRole());
        return tokensFor(userRepository.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        // Throws BadCredentialsException or DisabledException, handled by GlobalExceptionHandler.
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, request.password()));
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BadRequestException("The email or password is incorrect"));
        return tokensFor(user);
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse refresh(String refreshToken) {
        String email = jwtService.emailFromRefreshToken(refreshToken)
                .orElseThrow(() -> new BadRequestException("Your session has expired. Please sign in again."));
        User user = userRepository.findByEmailIgnoreCase(email)
                .filter(User::isEnabled)
                .orElseThrow(() -> new BadRequestException("Your session has expired. Please sign in again."));
        return tokensFor(user);
    }

    @Override
    @Transactional
    public AuthResponse loginWithGoogle(String email, String fullName) {
        String normalised = email.trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(normalised).orElseGet(() -> {
            User created = new User();
            created.setFullName(fullName);
            created.setEmail(normalised);
            created.setProvider(AuthProvider.GOOGLE);
            created.getRoles().add(customerRole());
            return userRepository.save(created);
        });
        if (!user.isEnabled()) {
            throw new BadRequestException("This account has been disabled");
        }
        return tokensFor(user);
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto currentUser(Long userId) {
        return userRepository.findById(userId)
                .map(userMapper::toDto)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
    }

    private Role customerRole() {
        return roleRepository.findByName(RoleName.CUSTOMER)
                .orElseThrow(() -> new IllegalStateException("The CUSTOMER role has not been created"));
    }

    private AuthResponse tokensFor(User user) {
        return new AuthResponse(
                jwtService.createAccessToken(user.getEmail()),
                jwtService.createRefreshToken(user.getEmail()),
                "Bearer",
                jwtService.accessLifetimeSeconds(),
                userMapper.toDto(user));
    }
}
