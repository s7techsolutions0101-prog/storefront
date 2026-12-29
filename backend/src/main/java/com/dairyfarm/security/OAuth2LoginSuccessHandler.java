package com.dairyfarm.security;

import com.dairyfarm.config.AppProperties;
import com.dairyfarm.dto.AuthResponse;
import com.dairyfarm.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

/**
 * Bridges Google sign-in to our own tokens. Google only proves who the person is; after that
 * the API works exactly as for a password login: we find or create the account, issue our JWTs
 * and hand them to the React app in the URL fragment (never sent to a server or logged).
 */
@Component
public class OAuth2LoginSuccessHandler implements AuthenticationSuccessHandler {

    private final AuthService authService;
    private final AppProperties properties;

    public OAuth2LoginSuccessHandler(@Lazy AuthService authService, AppProperties properties) {
        this.authService = authService;
        this.properties = properties;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication)
            throws IOException {
        OAuth2User google = (OAuth2User) authentication.getPrincipal();
        String email = google.getAttribute("email");
        Boolean verified = google.getAttribute("email_verified");
        String target = properties.frontendUrl() + "/oauth2/callback";
        if (email == null || !Boolean.TRUE.equals(verified)) {
            response.sendRedirect(target + "#error=google_email_not_verified");
            return;
        }
        String name = google.getAttribute("name");
        AuthResponse tokens = authService.loginWithGoogle(email, name == null ? email : name);
        response.sendRedirect(target
                + "#accessToken=" + URLEncoder.encode(tokens.accessToken(), StandardCharsets.UTF_8)
                + "&refreshToken=" + URLEncoder.encode(tokens.refreshToken(), StandardCharsets.UTF_8));
    }
}
