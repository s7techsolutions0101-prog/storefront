package com.dairyfarm.mapper;

import com.dairyfarm.dto.ContactMessageDto;
import com.dairyfarm.dto.ContactRequest;
import com.dairyfarm.entity.ContactMessage;
import org.springframework.stereotype.Component;

@Component
public class ContactMapper {

    public ContactMessageDto toDto(ContactMessage message) {
        return new ContactMessageDto(
                message.getId(),
                message.getName(),
                message.getEmail(),
                message.getPhone(),
                message.getSubject(),
                message.getMessage(),
                message.getStatus(),
                message.getCreatedAt());
    }

    public ContactMessage toEntity(ContactRequest request) {
        ContactMessage message = new ContactMessage();
        message.setName(request.name().trim());
        message.setEmail(request.email().trim().toLowerCase());
        message.setPhone(request.phone() == null ? "" : request.phone().trim());
        message.setSubject(request.subject().trim());
        message.setMessage(request.message().trim());
        return message;
    }
}
