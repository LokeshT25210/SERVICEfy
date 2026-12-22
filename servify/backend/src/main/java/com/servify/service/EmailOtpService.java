package com.servify.service;

import com.servify.entity.EmailOtp;
import com.servify.repository.EmailOtpRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class EmailOtpService {

    private static final Logger log = LoggerFactory.getLogger(EmailOtpService.class);
    private static final SecureRandom RANDOM = new SecureRandom();

    public record OtpDispatchResult(String deliveryMode, String devOtp) {}

    private final EmailOtpRepository otpRepo;
    private final RestClient restClient;

    @Value("${servify.otp.email-api-key:}")
    private String emailApiKey;

    @Value("${servify.otp.from-email:SERVIFY Security <onboarding@resend.dev>}")
    private String fromEmail;

    @Value("${servify.otp.dev-preview:true}")
    private boolean devPreview;

    public EmailOtpService(EmailOtpRepository otpRepo) {
        this.otpRepo = otpRepo;
        this.restClient = RestClient.create();
    }

    @Transactional
    public OtpDispatchResult issueOtp(String rawEmail, String purpose) {
        String email = rawEmail.trim().toLowerCase();
        List<EmailOtp> activeOtps = otpRepo.findByEmailAndUsedFalse(email);
        activeOtps.forEach(o -> o.setUsed(true));
        if (!activeOtps.isEmpty()) {
            otpRepo.saveAll(activeOtps);
        }

        String code = String.valueOf(100000 + RANDOM.nextInt(900000));
        EmailOtp entity = new EmailOtp();
        entity.setEmail(email);
        entity.setOtpCode(code);
        entity.setPurpose(purpose);
        entity.setExpiresAt(LocalDateTime.now().plusMinutes(5));
        entity.setUsed(false);
        otpRepo.save(entity);

        String deliveryMode = "dev-preview";
        if (emailApiKey != null && !emailApiKey.isBlank()) {
            boolean sent = sendViaResend(email, code);
            if (sent) {
                deliveryMode = "email";
            }
        }

        log.info("[SERVIFY EMAIL OTP] Email={} Purpose={} OTP={} (valid 5 mins)", email, purpose, code);

        String preview = ("dev-preview".equals(deliveryMode) && devPreview) ? code : null;
        return new OtpDispatchResult(deliveryMode, preview);
    }

    @Transactional
    public void verifyOtp(String rawEmail, String rawCode) {
        String email = rawEmail == null ? "" : rawEmail.trim().toLowerCase();
        String code = rawCode == null ? "" : rawCode.trim();
        if (email.isBlank() || code.length() != 6) {
            throw new IllegalArgumentException("Please enter the 6-digit email OTP code.");
        }

        EmailOtp latest = otpRepo.findTopByEmailAndUsedFalseOrderByCreatedAtDesc(email)
            .orElseThrow(() -> new IllegalArgumentException("No active OTP found. Please request a new code."));

        if (latest.getExpiresAt().isBefore(LocalDateTime.now())) {
            latest.setUsed(true);
            otpRepo.save(latest);
            throw new IllegalArgumentException("Email OTP expired. Please request a new code.");
        }

        if (!latest.getOtpCode().equals(code)) {
            throw new IllegalArgumentException("Invalid email OTP code. Please check and try again.");
        }

        latest.setUsed(true);
        otpRepo.save(latest);
    }

    private boolean sendViaResend(String toEmail, String code) {
        try {
            Map<String, Object> payload = Map.of(
                "from", fromEmail,
                "to", List.of(toEmail),
                "subject", "Your SERVIFY Sign-In Verification OTP: " + code,
                "html", "<p>Hello,</p><p>Your SERVIFY sign-in verification code is <strong>" + code + "</strong>.</p><p>This code expires in 5 minutes.</p>"
            );
            restClient.post()
                .uri("https://api.resend.com/emails")
                .header("Authorization", "Bearer " + emailApiKey)
                .body(payload)
                .retrieve()
                .toBodilessEntity();
            return true;
        } catch (Exception ex) {
            log.warn("Failed to deliver OTP email via Resend API ({}); falling back to server log preview.", ex.getMessage());
            return false;
        }
    }
}
