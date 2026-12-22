package com.servify.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import javax.sql.DataSource;
import java.sql.Connection;
import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final DataSource dataSource;

    public HealthController(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @GetMapping
    public Map<String, Object> health() {
        String dbStatus = "disconnected";
        try (Connection conn = dataSource.getConnection()) {
            if (conn.isValid(2)) {
                dbStatus = "connected";
            }
        } catch (Exception ignored) {
            dbStatus = "disconnected";
        }
        return Map.of(
            "success", true,
            "service", "SERVIFY Spring Boot API",
            "database", dbStatus,
            "timestamp", Instant.now().toString()
        );
    }
}
