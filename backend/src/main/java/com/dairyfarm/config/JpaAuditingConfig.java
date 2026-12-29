package com.dairyfarm.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/** Fills createdAt and updatedAt on every entity automatically. */
@Configuration
@EnableJpaAuditing
public class JpaAuditingConfig {}
