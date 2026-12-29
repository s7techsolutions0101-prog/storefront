package com.dairyfarm.security;

import com.dairyfarm.config.AppProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Service;

/**
 * Issues and verifies the two kinds of signed token: a short-lived access token sent with each
 * request, and a longer-lived refresh token used only to get a new access token.
 */
@Service
public class JwtService {

    private static final String TYPE_CLAIM = "type";
    private static final String ACCESS = "access";
    private static final String REFRESH = "refresh";

    private final SecretKey key;
    private final Duration accessLifetime;
    private final Duration refreshLifetime;

    public JwtService(AppProperties properties) {
        String secret = properties.jwt().secret();
        if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalStateException("JWT_SECRET must be set to at least 32 characters");
        }
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessLifetime = Duration.ofMinutes(properties.jwt().accessTokenMinutes());
        this.refreshLifetime = Duration.ofDays(properties.jwt().refreshTokenDays());
    }

    public String createAccessToken(String email) {
        return create(email, ACCESS, accessLifetime);
    }

    public String createRefreshToken(String email) {
        return create(email, REFRESH, refreshLifetime);
    }

    public long accessLifetimeSeconds() {
        return accessLifetime.toSeconds();
    }

    /** The email inside a valid access token, or empty when it is invalid, expired or a refresh token. */
    public Optional<String> emailFromAccessToken(String token) {
        return emailFrom(token, ACCESS);
    }

    public Optional<String> emailFromRefreshToken(String token) {
        return emailFrom(token, REFRESH);
    }

    private String create(String email, String type, Duration lifetime) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(email)
                .claim(TYPE_CLAIM, type)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(lifetime)))
                .signWith(key)
                .compact();
    }

    private Optional<String> emailFrom(String token, String expectedType) {
        try {
            Claims claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
            if (!expectedType.equals(claims.get(TYPE_CLAIM, String.class))) {
                return Optional.empty();
            }
            return Optional.ofNullable(claims.getSubject());
        } catch (JwtException | IllegalArgumentException ex) {
            return Optional.empty();
        }
    }
}
