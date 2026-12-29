package com.dairyfarm.controller;

import com.dairyfarm.dto.ApiResponse;
import com.dairyfarm.entity.RoleName;
import com.dairyfarm.entity.User;
import com.dairyfarm.exception.BadRequestException;
import com.dairyfarm.repository.ContactMessageRepository;
import com.dairyfarm.repository.RoleRepository;
import com.dairyfarm.repository.UserRepository;
import com.dairyfarm.security.UserPrincipal;
import com.dairyfarm.service.FileStorageService;
import java.util.Map;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@PreAuthorize("hasRole('ADMIN')")
public class AdminExtrasController {
    private final UserRepository users;
    private final RoleRepository roles;
    private final ContactMessageRepository messages;
    private final FileStorageService files;

    public AdminExtrasController(UserRepository users, RoleRepository roles, ContactMessageRepository messages, FileStorageService files) {
        this.users = users; this.roles = roles; this.messages = messages; this.files = files;
    }

    @PostMapping("/api/images")
    public ApiResponse<Map<String, String>> upload(@RequestParam("file") MultipartFile file) {
        return ApiResponse.ok(Map.of("url", files.storeImage(file)));
    }

    @PutMapping("/api/users/{id}/admin")
    @Transactional
    public ApiResponse<Void> grant(@PathVariable Long id) {
        users.findById(id).orElseThrow().getRoles().add(roles.findByName(RoleName.ADMIN).orElseThrow());
        return ApiResponse.ok(null);
    }

    @DeleteMapping("/api/users/{id}/admin")
    @Transactional
    public ApiResponse<Void> revoke(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal caller) {
        if (caller.getId().equals(id)) throw new BadRequestException("You can't remove your own admin access");
        User user = users.findById(id).orElseThrow();
        user.getRoles().removeIf(role -> role.getName() == RoleName.ADMIN);
        return ApiResponse.ok(null);
    }

    @DeleteMapping("/api/contact/{id}")
    public ApiResponse<Void> deleteMessage(@PathVariable Long id) {
        messages.deleteById(id);
        return ApiResponse.ok(null);
    }
}
