package com.servify;

import com.servify.controller.AssistantController;
import com.servify.controller.AuthController;
import com.servify.controller.BookingController;
import com.servify.dto.ServifyDtos.BookingDto;
import com.servify.entity.*;
import com.servify.repository.*;
import com.servify.security.JwtUtil;
import com.servify.service.CaptchaService;
import com.servify.service.EmailOtpService;
import com.servify.util.GeoHelper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ServifyPhase9Tests {

    private CaptchaService captchaService;
    private EmailOtpRepository otpRepo;
    private EmailOtpService emailOtpService;
    private UserRepository userRepo;
    private ProviderProfileRepository providerRepo;
    private ServiceCategoryRepository categoryRepo;
    private BookingRepository bookingRepo;
    private NotificationRepository notificationRepo;
    private PasswordEncoder passwordEncoder;
    private JwtUtil jwtUtil;

    @BeforeEach
    void setUp() {
        captchaService = new CaptchaService();
        otpRepo = mock(EmailOtpRepository.class);
        emailOtpService = new EmailOtpService(otpRepo);
        ReflectionTestUtils.setField(emailOtpService, "devPreview", true);
        ReflectionTestUtils.setField(emailOtpService, "emailApiKey", "");

        userRepo = mock(UserRepository.class);
        providerRepo = mock(ProviderProfileRepository.class);
        categoryRepo = mock(ServiceCategoryRepository.class);
        bookingRepo = mock(BookingRepository.class);
        notificationRepo = mock(NotificationRepository.class);
        passwordEncoder = new BCryptPasswordEncoder();
        jwtUtil = new JwtUtil("servify_test_secret_key_for_phase9_junit_verification_2026", 3600000L);
    }

    @Test
    void captchaRejectsWrongAnswerAndConsumesChallenge() {
        CaptchaService.CaptchaPayload payload = captchaService.createChallenge();
        assertNotNull(payload.captchaId());
        assertTrue(payload.imageDataUrl().startsWith("data:image/svg+xml;base64,"));

        // Extract code from generated SVG text elements only for unit verification of CaptchaService itself
        String svg = new String(Base64.getDecoder().decode(
            payload.imageDataUrl().substring("data:image/svg+xml;base64,".length())
        ), StandardCharsets.UTF_8);
        String expected = extractTextNodes(svg);
        assertEquals(5, expected.length());

        // Correct verification works once and consumes challenge
        captchaService.verifyAndConsume(payload.captchaId(), expected.toLowerCase());
        assertThrows(IllegalArgumentException.class,
            () -> captchaService.verifyAndConsume(payload.captchaId(), expected));

        // Wrong answer throws IllegalArgumentException
        CaptchaService.CaptchaPayload second = captchaService.createChallenge();
        assertThrows(IllegalArgumentException.class,
            () -> captchaService.verifyAndConsume(second.captchaId(), "WRONG"));
    }

    @Test
    void emailOtpLifecycleIssuesVerifiesAndRejectsInvalidOrExpired() {
        AtomicReference<EmailOtp> stored = new AtomicReference<>();
        when(otpRepo.findByEmailAndUsedFalse("anusha@servify.in")).thenReturn(List.of());
        when(otpRepo.save(any(EmailOtp.class))).thenAnswer(inv -> {
            EmailOtp o = inv.getArgument(0);
            stored.set(o);
            return o;
        });

        var dispatch = emailOtpService.issueOtp("anusha@servify.in", "LOGIN");
        assertEquals("dev-preview", dispatch.deliveryMode());
        assertNotNull(dispatch.devOtp());
        assertEquals(6, dispatch.devOtp().length());

        when(otpRepo.findTopByEmailAndUsedFalseOrderByCreatedAtDesc("anusha@servify.in"))
            .thenAnswer(inv -> Optional.ofNullable(stored.get()).filter(o -> !o.isUsed()));

        assertThrows(IllegalArgumentException.class,
            () -> emailOtpService.verifyOtp("anusha@servify.in", "000000"));

        emailOtpService.verifyOtp("anusha@servify.in", dispatch.devOtp());
        assertTrue(stored.get().isUsed());

        // Cannot reuse same OTP twice
        assertThrows(IllegalArgumentException.class,
            () -> emailOtpService.verifyOtp("anusha@servify.in", dispatch.devOtp()));

        // Expired OTP rejected
        EmailOtp expired = new EmailOtp();
        expired.setEmail("anusha@servify.in");
        expired.setOtpCode("123456");
        expired.setExpiresAt(LocalDateTime.now().minusMinutes(1));
        expired.setUsed(false);
        stored.set(expired);
        assertThrows(IllegalArgumentException.class,
            () -> emailOtpService.verifyOtp("anusha@servify.in", "123456"));
    }

    @Test
    void authControllerEnforcesCaptchaAndEmailOtpOnSignIn() {
        User customer = buildUser(10L, "Anusha Reddy", "anusha@servify.in", User.Role.ROLE_CUSTOMER);
        customer.setPasswordHash(passwordEncoder.encode("Password@123"));
        customer.setEmailVerified(false);

        when(userRepo.findByEmail("anusha@servify.in")).thenReturn(Optional.of(customer));
        when(userRepo.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        when(otpRepo.findByEmailAndUsedFalse("anusha@servify.in")).thenReturn(List.of());

        AtomicReference<EmailOtp> savedOtp = new AtomicReference<>();
        when(otpRepo.save(any(EmailOtp.class))).thenAnswer(inv -> {
            EmailOtp o = inv.getArgument(0);
            savedOtp.set(o);
            return o;
        });
        when(otpRepo.findTopByEmailAndUsedFalseOrderByCreatedAtDesc("anusha@servify.in"))
            .thenAnswer(inv -> Optional.ofNullable(savedOtp.get()).filter(o -> !o.isUsed()));

        AuthController controller = new AuthController(
            userRepo, providerRepo, categoryRepo, passwordEncoder, jwtUtil, captchaService, emailOtpService
        );

        var captcha = controller.getCaptcha();
        String code = extractTextNodes(new String(Base64.getDecoder().decode(
            captcha.imageDataUrl().substring("data:image/svg+xml;base64,".length())
        ), StandardCharsets.UTF_8));

        var otpRes = controller.requestLoginOtp(Map.of(
            "email", "anusha@servify.in",
            "password", "Password@123",
            "captchaId", captcha.captchaId(),
            "captchaAnswer", code
        ));
        assertEquals(200, otpRes.getStatusCode().value());
        assertEquals(Boolean.TRUE, otpRes.getBody().get("otpRequired"));
        String issuedOtp = String.valueOf(otpRes.getBody().get("devOtp"));

        var verifyRes = controller.verifyLoginOtp(Map.of(
            "email", "anusha@servify.in",
            "otp", issuedOtp
        ));
        assertEquals(200, verifyRes.getStatusCode().value());
        assertNotNull(verifyRes.getBody().get("token"));
        assertTrue(customer.isEmailVerified());
    }

    @Test
    void bookingControllerEnforcesAvailabilityOwnershipAndEmergencyNotifications() {
        User customer = buildUser(1L, "Anusha", "anusha@servify.in", User.Role.ROLE_CUSTOMER);
        User otherCustomer = buildUser(2L, "Other User", "other@servify.in", User.Role.ROLE_CUSTOMER);
        User provUser = buildUser(3L, "Ramesh", "ramesh@servify.in", User.Role.ROLE_PROVIDER);
        ProviderProfile provider = buildProvider(1L, provUser, "Plumbing", "Vijayawada", true, true);

        when(providerRepo.findById(1L)).thenReturn(Optional.of(provider));
        when(bookingRepo.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));
        when(notificationRepo.save(any(Notification.class))).thenAnswer(inv -> inv.getArgument(0));

        BookingController controller = new BookingController(bookingRepo, providerRepo, notificationRepo);
        var createdResp = controller.createBooking(customer, Map.of(
            "providerId", 1L,
            "serviceTitle", "Pipe Leakage Fix",
            "date", "2026-12-25",
            "time", "10:00 AM",
            "city", "Vijayawada",
            "address", "Benz Circle, Vijayawada",
            "emergency", true
        ));

        BookingDto dto = createdResp.getBody();
        assertNotNull(dto);
        assertTrue(dto.emergency());
        verify(notificationRepo, times(2)).save(any(Notification.class));

        Booking booking = new Booking();
        booking.setBookingCode("BK-9001");
        booking.setCustomer(customer);
        booking.setCustomerName(customer.getFullName());
        booking.setProvider(provider);
        booking.setServiceTitle("Pipe Leakage Fix");
        booking.setBookingDate("2026-12-25");
        booking.setBookingTime("10:00 AM");
        booking.setCustomerCity("Vijayawada");
        booking.setCustomerAddress("Benz Circle");
        booking.setEstimatedCost(BigDecimal.valueOf(300));
        booking.setStatus(Booking.Status.PENDING);

        when(bookingRepo.findByBookingCode("BK-9001")).thenReturn(Optional.of(booking));

        assertThrows(AccessDeniedException.class,
            () -> controller.updateStatus(otherCustomer, "BK-9001", Map.of("status", "CANCELLED")));

        provider.setAvailable(false);
        assertThrows(IllegalArgumentException.class, () -> controller.createBooking(customer, Map.of(
            "providerId", 1L,
            "date", "2026-12-25",
            "address", "Benz Circle"
        )));
    }

    @Test
    void assistantAndGeoHelperWorkAccurately() {
        User provUser = buildUser(3L, "Ramesh", "ramesh@servify.in", User.Role.ROLE_PROVIDER);
        ProviderProfile plumber = buildProvider(1L, provUser, "Plumbing", "Vijayawada", true, true);
        ProviderProfile acTech = buildProvider(2L, buildUser(4L, "Arjun", "arjun@servify.in", User.Role.ROLE_PROVIDER), "AC Repair", "Hyderabad", true, false);
        when(providerRepo.findAll()).thenReturn(List.of(acTech, plumber));

        AssistantController assistant = new AssistantController(providerRepo);
        ReflectionTestUtils.setField(assistant, "geminiApiKey", "");

        var result = assistant.recommend(Map.of(
            "message", "Kitchen pipe leaking urgently",
            "city", "Vijayawada"
        ));
        assertEquals(Boolean.TRUE, result.get("success"));
        assertEquals("Plumbing", result.get("suggestedCategory"));
        assertEquals(Boolean.TRUE, result.get("urgent"));
        assertEquals("smart-matcher", result.get("mode"));

        double samePoint = GeoHelper.distanceKm(16.5062, 80.6480, 16.5062, 80.6480);
        double vjaToHyd = GeoHelper.distanceKm(16.5062, 80.6480, 17.3850, 78.4867);
        assertEquals(0.0, samePoint, 0.001);
        assertTrue(vjaToHyd > 230 && vjaToHyd < 280);
    }

    private String extractTextNodes(String svg) {
        StringBuilder sb = new StringBuilder();
        int idx = 0;
        while ((idx = svg.indexOf("</text>", idx)) != -1) {
            sb.append(svg.charAt(idx - 1));
            idx += 7;
        }
        return sb.toString();
    }

    private User buildUser(Long id, String name, String email, User.Role role) {
        User u = new User();
        u.setId(id);
        u.setFullName(name);
        u.setEmail(email);
        u.setPhoneNumber("+91 900000000" + id);
        u.setRole(role);
        u.setCity("Vijayawada");
        u.setActive(true);
        return u;
    }

    private ProviderProfile buildProvider(Long id, User user, String categoryName, String city, boolean available, boolean emergency) {
        ServiceCategory cat = new ServiceCategory();
        cat.setName(categoryName);
        cat.setSlug(categoryName.toLowerCase());
        cat.setIconName("Wrench");
        cat.setDescription("Desc");

        ProviderProfile p = new ProviderProfile();
        p.setId(id);
        p.setUser(user);
        p.setBusinessName(user.getFullName());
        p.setCategory(cat);
        p.setExperienceYears(5);
        p.setHourlyRate(BigDecimal.valueOf(300));
        p.setServiceCity(city);
        p.setServiceArea("Center");
        p.setAvailable(available);
        p.setEmergency(emergency);
        p.setVerified(true);
        p.setAverageRating(BigDecimal.valueOf(4.8));
        p.setReviewCount(100);
        return p;
    }
}
