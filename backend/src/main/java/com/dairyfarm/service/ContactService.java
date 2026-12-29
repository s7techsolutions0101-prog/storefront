package com.dairyfarm.service;

import com.dairyfarm.dto.ContactMessageDto;
import com.dairyfarm.dto.ContactRequest;
import com.dairyfarm.dto.PageResponse;
import com.dairyfarm.entity.MessageStatus;
import org.springframework.data.domain.Pageable;

public interface ContactService {
    ContactMessageDto submit(ContactRequest request);
    PageResponse<ContactMessageDto> list(MessageStatus status, Pageable pageable);
    ContactMessageDto updateStatus(Long id, MessageStatus status);
}
