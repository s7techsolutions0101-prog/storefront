package com.dairyfarm.controller;

import com.dairyfarm.dto.ApiResponse;
import com.dairyfarm.dto.AuthResponse;
import com.dairyfarm.entity.RoleName;
import com.dairyfarm.entity.User;
import com.dairyfarm.exception.BadRequestException;
import com.dairyfarm.repository.RoleRepository;
import com.dairyfarm.repository.UserRepository;
import com.dairyfarm.service.AuthService;
import java.util.Arrays;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/** Verifies a Google Identity Services credential (signature, expiry, issuer, audience) and signs the user in. */
@RestController
public class GoogleAuthController {
    private final NimbusJwtDecoder decoder = NimbusJwtDecoder.withJwkSetUri("https://www.googleapis.com/oauth2/v3/certs").build();
    private final AuthService auth;
    private final UserRepository users;
    private final RoleRepository roles;
    private final String clientId;
    private final String adminEmails;

    public GoogleAuthController(AuthService auth, UserRepository users, RoleRepository roles,
            @Value("${GOOGLE_CLIENT_ID:}") String clientId, @Value("${ADMIN_EMAILS:}") String adminEmails) {
        this.auth = auth; this.users = users; this.roles = roles; this.clientId = clientId; this.adminEmails = adminEmails;
    }

    @PostMapping("/api/auth/google")
    @Transactional
    public ApiResponse<AuthResponse> google(@RequestBody Map<String, String> body) {
        Jwt token;
        try {
            token = decoder.decode(body.getOrDefault("credential", ""));
        } catch (JwtException ex) {
            throw new BadRequestException("Google sign-in failed");
        }
        String issuer = token.getClaimAsString("iss");
        if (clientId.isBlank() || !token.getAudience().contains(clientId)
                || !("https://accounts.google.com".equals(issuer) || "accounts.google.com".equals(issuer))
                || !Boolean.TRUE.equals(token.getClaimAsBoolean("email_verified"))) {
            throw new BadRequestException("Google sign-in failed");
        }
        String email = token.getClaimAsString("email").toLowerCase();
        String name = token.getClaimAsString("name");
        AuthResponse response = auth.loginWithGoogle(email, name == null ? email : name);
        if (Arrays.stream(adminEmails.split(",")).anyMatch(a -> a.trim().equalsIgnoreCase(email))) {
            User user = users.findByEmailIgnoreCase(email).orElseThrow();
            // Someone may have registered this address with a password before its owner arrived.
            user.setPasswordHash(null);
            user.getRoles().add(roles.findByName(RoleName.ADMIN).orElseThrow());
        }
        return ApiResponse.ok(response);
    }
}
