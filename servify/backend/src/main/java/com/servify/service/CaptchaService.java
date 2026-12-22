package com.servify.service;

import org.springframework.stereotype.Service;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class CaptchaService {

    private static final String CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final long TTL_SECONDS = 300;
    private static final SecureRandom RANDOM = new SecureRandom();

    private record Challenge(String answer, Instant expiresAt) {}

    public record CaptchaPayload(String captchaId, String imageDataUrl) {}

    private final Map<String, Challenge> challenges = new ConcurrentHashMap<>();

    public CaptchaPayload createChallenge() {
        pruneExpired();
        StringBuilder code = new StringBuilder(5);
        for (int i = 0; i < 5; i++) {
            code.append(CHARS.charAt(RANDOM.nextInt(CHARS.length())));
        }
        String answer = code.toString();
        String id = UUID.randomUUID().toString();
        challenges.put(id, new Challenge(answer, Instant.now().plusSeconds(TTL_SECONDS)));

        String svg = buildSvg(answer);
        String b64 = Base64.getEncoder().encodeToString(svg.getBytes(StandardCharsets.UTF_8));
        return new CaptchaPayload(id, "data:image/svg+xml;base64," + b64);
    }

    public void verifyAndConsume(String captchaId, String userAnswer) {
        pruneExpired();
        if (captchaId == null || captchaId.isBlank() || userAnswer == null || userAnswer.isBlank()) {
            throw new IllegalArgumentException("Please enter the CAPTCHA verification code.");
        }
        Challenge stored = challenges.remove(captchaId.trim());
        if (stored == null || stored.expiresAt().isBefore(Instant.now())) {
            throw new IllegalArgumentException("CAPTCHA expired. Please refresh and try again.");
        }
        if (!stored.answer().equalsIgnoreCase(userAnswer.trim())) {
            throw new IllegalArgumentException("Incorrect CAPTCHA code. Please try again.");
        }
    }

    private void pruneExpired() {
        Instant now = Instant.now();
        challenges.entrySet().removeIf(e -> e.getValue().expiresAt().isBefore(now));
    }

    private String buildSvg(String code) {
        StringBuilder charsSvg = new StringBuilder();
        String[] colors = {"#252525", "#E31E24", "#1E293B", "#B7161B", "#252525"};
        for (int i = 0; i < code.length(); i++) {
            int x = 18 + i * 28;
            int y = 33 + RANDOM.nextInt(7) - 3;
            int rot = RANDOM.nextInt(25) - 12;
            charsSvg.append(String.format(
                "<text x=\"%d\" y=\"%d\" fill=\"%s\" font-family=\"monospace\" font-size=\"24\" font-weight=\"800\" transform=\"rotate(%d %d %d)\">%c</text>",
                x, y, colors[i % colors.length], rot, x, y, code.charAt(i)
            ));
        }
        int y1 = 10 + RANDOM.nextInt(30);
        int y2 = 10 + RANDOM.nextInt(30);
        return """
            <svg xmlns="http://www.w3.org/2000/svg" width="168" height="50" viewBox="0 0 168 50">
              <defs>
                <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%%" stop-color="#F8FAFC"/>
                  <stop offset="100%%" stop-color="#FEE2E2"/>
                </linearGradient>
              </defs>
              <rect width="168" height="50" rx="10" fill="url(#bg)" stroke="#E5E5E5"/>
              <path d="M4 %d Q 84 %d 164 %d" stroke="#E31E24" stroke-opacity="0.32" stroke-width="1.6" fill="none"/>
              <path d="M4 %d Q 84 %d 164 %d" stroke="#252525" stroke-opacity="0.22" stroke-width="1.4" fill="none"/>
              %s
            </svg>
            """.formatted(y1, 50 - y2, y2, 50 - y1, y1, 50 - y2, charsSvg.toString()).trim();
    }
}
