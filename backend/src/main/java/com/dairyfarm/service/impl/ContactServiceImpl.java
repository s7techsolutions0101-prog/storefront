package com.dairyfarm.service.impl;

import com.dairyfarm.dto.ContactMessageDto;
import com.dairyfarm.dto.ContactRequest;
import com.dairyfarm.dto.PageResponse;
import com.dairyfarm.entity.ContactMessage;
import com.dairyfarm.entity.MessageStatus;
import com.dairyfarm.exception.ResourceNotFoundException;
import com.dairyfarm.mapper.ContactMapper;
import com.dairyfarm.repository.ContactMessageRepository;
import com.dairyfarm.service.ContactService;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContactServiceImpl implements ContactService {

    private final ContactMessageRepository repository;
    private final ContactMapper mapper;

    public ContactServiceImpl(ContactMessageRepository repository, ContactMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Override
    @Transactional
    public ContactMessageDto submit(ContactRequest request) {
        return mapper.toDto(repository.save(mapper.toEntity(request)));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ContactMessageDto> list(MessageStatus status, Pageable pageable) {
        return PageResponse.of(
                status == null ? repository.findAll(pageable) : repository.findByStatus(status, pageable), mapper::toDto);
    }

    @Override
    @Transactional
    public ContactMessageDto updateStatus(Long id, MessageStatus status) {
        ContactMessage message = repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Message", id));
        message.setStatus(status);
        return mapper.toDto(message);
    }
}
