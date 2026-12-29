package com.dairyfarm.controller;

import com.dairyfarm.dto.ApiResponse;
import com.dairyfarm.dto.ContactMessageDto;
import com.dairyfarm.dto.ContactRequest;
import com.dairyfarm.dto.ContactStatusRequest;
import com.dairyfarm.dto.PageResponse;
import com.dairyfarm.entity.MessageStatus;
import com.dairyfarm.service.ContactService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final ContactService contactService;

    public ContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    /** Public: anyone can send a message. The reply reveals nothing beyond success. */
    @PostMapping
    public ResponseEntity<ApiResponse<Void>> submit(@Valid @RequestBody ContactRequest request) {
        contactService.submit(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Thank you — your message has been received", null));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<PageResponse<ContactMessageDto>> list(
            @RequestParam(required = false) MessageStatus status,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ApiResponse.ok(contactService.list(status, pageable));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<ContactMessageDto> updateStatus(@PathVariable Long id, @Valid @RequestBody ContactStatusRequest request) {
        return ApiResponse.ok("Message status updated", contactService.updateStatus(id, request.status()));
    }
}
