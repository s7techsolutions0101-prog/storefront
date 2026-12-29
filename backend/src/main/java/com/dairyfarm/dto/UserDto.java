package com.dairyfarm.dto;

import java.time.Instant;
import java.util.Set;

/** What the API reveals about a user. The password hash is never part of it. */
public record UserDto(Long id, String fullName, String email, String phone, boolean enabled, Set<String> roles, AddressDto address, Instant createdAt) {}
