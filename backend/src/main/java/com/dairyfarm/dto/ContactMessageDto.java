package com.dairyfarm.dto;

import com.dairyfarm.entity.MessageStatus;
import java.time.Instant;

public record ContactMessageDto(Long id, String name, String email, String phone, String subject, String message, MessageStatus status, Instant createdAt) {}
