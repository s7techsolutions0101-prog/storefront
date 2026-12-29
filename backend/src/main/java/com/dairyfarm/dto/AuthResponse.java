package com.dairyfarm.dto;

public record AuthResponse(String accessToken, String refreshToken, String tokenType, long expiresInSeconds, UserDto user) {}
