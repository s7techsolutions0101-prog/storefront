package com.dairyfarm.repository;

import com.dairyfarm.entity.ContactMessage;
import com.dairyfarm.entity.MessageStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactMessageRepository extends JpaRepository<ContactMessage, Long> {

    Page<ContactMessage> findByStatus(MessageStatus status, Pageable pageable);

    long countByStatus(MessageStatus status);
}
