package com.servify.controller;

import com.servify.entity.ProviderProfile;
import com.servify.entity.ServiceCategory;
import com.servify.entity.ServiceItem;
import com.servify.entity.User;
import com.servify.repository.ProviderProfileRepository;
import com.servify.repository.ServiceCategoryRepository;
import com.servify.repository.UserRepository;
import com.servify.security.JwtUtil;
import com.servify.service.CaptchaService;
import com.servify.service.EmailOtpService;
import com.servify.util.GeoHelper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepo;
    private final ProviderProfileRepository providerRepo;
    private final ServiceCategoryRepository categoryRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final CaptchaService captchaService;
    private final EmailOtpService emailOtpService;

    public AuthController(
        UserRepository userRepo,
        ProviderProfileRepository providerRepo,
        ServiceCategoryRepository categoryRepo,
        PasswordEncoder passwordEncoder,
        JwtUtil jwtUtil,
        CaptchaService captchaService,
        EmailOtpService emailOtpService
    ) {
        this.userRepo = userRepo;
        this.providerRepo = providerRepo;
        this.categoryRepo = categoryRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.captchaService = captchaService;
        this.emailOtpService = emailOtpService;
    }

    @GetMapping("/captcha")
    public CaptchaService.CaptchaPayload getCaptcha() {
        return captchaService.createChallenge();
    }

    @PostMapping("/register")
    @Transactional
    public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, Object> body) {
        String captchaId = String.valueOf(body.getOrDefault("captchaId", ""));
        String captchaAnswer = String.valueOf(body.getOrDefault("captchaAnswer", ""));
        captchaService.verifyAndConsume(captchaId, captchaAnswer);

        String name = String.valueOf(body.getOrDefault("name", "")).trim();
        String email = String.valueOf(body.getOrDefault("email", "")).trim().toLowerCase();
        String phone = String.valueOf(body.getOrDefault("phone", "")).trim();
        String password = String.valueOf(body.getOrDefault("password", ""));
        String city = String.valueOf(body.getOrDefault("city", "Vijayawada")).trim();
        String roleInput = String.valueOf(body.getOrDefault("role", "CUSTOMER")).trim().toUpperCase();

        if (name.length() < 2 || email.isEmpty() || phone.isEmpty() || password.length() < 6) {
            throw new IllegalArgumentException("Valid name, email, phone, and password (min 6 chars) are required.");
        }
        if (userRepo.existsByEmail(email)) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }
        if (userRepo.existsByPhoneNumber(phone)) {
            throw new IllegalArgumentException("An account with this phone number already exists.");
        }

        User.Role userRole = "PROVIDER".equals(roleInput) ? User.Role.ROLE_PROVIDER : User.Role.ROLE_CUSTOMER;

        User user = new User();
        user.setFullName(name);
        user.setEmail(email);
        user.setPhoneNumber(phone);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(userRole);
        user.setCity(city);
        user = userRepo.save(user);

        Long providerId = null;
        if (userRole == User.Role.ROLE_PROVIDER) {
            String categoryName = String.valueOf(body.getOrDefault("category", "Plumbing")).trim();
            String area = String.valueOf(body.getOrDefault("area", "City Center")).trim();
            String bio = String.valueOf(body.getOrDefault("bio", "")).trim();
            int exp = Integer.parseInt(String.valueOf(body.getOrDefault("experience", "1")));
            BigDecimal rate = new BigDecimal(String.valueOf(body.getOrDefault("hourlyRate", "300")));
            boolean emergency = Boolean.parseBoolean(String.valueOf(body.getOrDefault("emergency", "false")));

            ServiceCategory cat = categoryRepo.findByNameIgnoreCase(categoryName)
                .orElseGet(() -> categoryRepo.findAll().stream().findFirst().orElseThrow());

            ProviderProfile profile = new ProviderProfile();
            profile.setUser(user);
            profile.setBusinessName(name);
            profile.setCategory(cat);
            profile.setExperienceYears(exp);
            profile.setHourlyRate(rate);
            profile.setServiceCity(city);
            profile.setServiceArea(area);
            double[] coords = GeoHelper.resolveCoordinates(city, area);
            profile.setLatitude(coords[0]);
            profile.setLongitude(coords[1]);
            profile.setVerified(false);
            profile.setAvailable(true);
            profile.setEmergency(emergency);
            profile.setImageUrl("https://images.unsplash.com/photo-1581578731548-c6464d3b6952?auto=format&fit=crop&w=800&q=80");
            profile.setBio(bio.isEmpty() ? "Experienced " + cat.getName() + " professional in " + city : bio);

            ServiceItem starter = new ServiceItem();
            starter.setProvider(profile);
            starter.setTitle(cat.getName() + " Inspection & Service");
            starter.setPrice(rate);
            starter.setDuration("1 hr");
            profile.getServices().add(starter);

            providerId = providerRepo.save(profile).getId();
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole().name(), providerId);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
            "success", true,
            "token", token,
            "user", buildUserPayload(user, providerId)
        ));
    }

    @PostMapping("/login/request-otp")
    public ResponseEntity<Map<String, Object>> requestLoginOtp(@RequestBody Map<String, String> body) {
        captchaService.verifyAndConsume(body.get("captchaId"), body.get("captchaAnswer"));

        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String password = body.getOrDefault("password", "");

        User user = userRepo.findByEmail(email)
            .orElseThrow(() -> new IllegalArgumentException("Invalid email or password."));

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email or password.");
        }
        if (!user.isActive()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("success", false, "message", "Account is suspended. Contact admin."));
        }

        EmailOtpService.OtpDispatchResult dispatch = emailOtpService.issueOtp(email, "LOGIN");
        Map<String, Object> payload = new HashMap<>();
        payload.put("success", true);
        payload.put("otpRequired", true);
        payload.put("email", email);
        payload.put("expiresInSeconds", 300);
        payload.put("deliveryMode", dispatch.deliveryMode());
        if (dispatch.devOtp() != null) {
            payload.put("devOtp", dispatch.devOtp());
        }
        return ResponseEntity.ok(payload);
    }

    @PostMapping("/login/verify-otp")
    @Transactional
    public ResponseEntity<Map<String, Object>> verifyLoginOtp(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String otp = body.getOrDefault("otp", "").trim();

        User user = userRepo.findByEmail(email)
            .orElseThrow(() -> new IllegalArgumentException("Account not found."));
        if (!user.isActive()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("success", false, "message", "Account is suspended. Contact admin."));
        }

        emailOtpService.verifyOtp(email, otp);
        if (!user.isEmailVerified()) {
            user.setEmailVerified(true);
            user = userRepo.save(user);
        }

        Long providerId = null;
        if (user.getRole() == User.Role.ROLE_PROVIDER) {
            providerId = providerRepo.findByUserId(user.getId()).map(ProviderProfile::getId).orElse(null);
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole().name(), providerId);
        return ResponseEntity.ok(Map.of(
            "success", true,
            "token", token,
            "user", buildUserPayload(user, providerId)
        ));
    }

    @PostMapping("/login")
    @Transactional
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> body) {
        captchaService.verifyAndConsume(body.get("captchaId"), body.get("captchaAnswer"));

        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String password = body.getOrDefault("password", "");
        String otp = body.getOrDefault("otp", "").trim();

        User user = userRepo.findByEmail(email)
            .orElseThrow(() -> new IllegalArgumentException("Invalid email or password."));

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email or password.");
        }

        if (!user.isActive()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("success", false, "message", "Account is suspended. Contact admin."));
        }

        emailOtpService.verifyOtp(email, otp);
        if (!user.isEmailVerified()) {
            user.setEmailVerified(true);
            user = userRepo.save(user);
        }

        Long providerId = null;
        if (user.getRole() == User.Role.ROLE_PROVIDER) {
            providerId = providerRepo.findByUserId(user.getId()).map(ProviderProfile::getId).orElse(null);
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole().name(), providerId);
        return ResponseEntity.ok(Map.of(
            "success", true,
            "token", token,
            "user", buildUserPayload(user, providerId)
        ));
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> me(@AuthenticationPrincipal User user) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("success", false, "message", "Not authenticated."));
        }
        Long providerId = user.getRole() == User.Role.ROLE_PROVIDER
            ? providerRepo.findByUserId(user.getId()).map(ProviderProfile::getId).orElse(null)
            : null;

        return ResponseEntity.ok(Map.of(
            "success", true,
            "user", buildUserPayload(user, providerId)
        ));
    }

    @PutMapping("/profile")
    public ResponseEntity<Map<String, Object>> updateProfile(
        @AuthenticationPrincipal User authUser,
        @RequestBody Map<String, String> body
    ) {
        if (authUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("success", false, "message", "Not authenticated."));
        }
        String name = body.getOrDefault("name", authUser.getFullName()).trim();
        String city = body.getOrDefault("city", authUser.getCity()).trim();
        String phone = body.getOrDefault("phone", authUser.getPhoneNumber()).trim();
        String address = body.getOrDefault("address", authUser.getAddress() == null ? "" : authUser.getAddress()).trim();

        if (name.length() < 2) {
            throw new IllegalArgumentException("Name must be at least 2 characters.");
        }

        authUser.setFullName(name);
        authUser.setCity(city);
        if (!phone.isEmpty()) authUser.setPhoneNumber(phone);
        authUser.setAddress(address);
        User saved = userRepo.save(authUser);

        Long providerId = saved.getRole() == User.Role.ROLE_PROVIDER
            ? providerRepo.findByUserId(saved.getId()).map(ProviderProfile::getId).orElse(null)
            : null;

        return ResponseEntity.ok(Map.of(
            "success", true,
            "user", buildUserPayload(saved, providerId)
        ));
    }

    private Map<String, Object> buildUserPayload(User u, Long providerId) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", u.getId());
        map.put("name", u.getFullName());
        map.put("email", u.getEmail());
        map.put("phone", u.getPhoneNumber());
        map.put("role", u.getRole().name());
        map.put("city", u.getCity());
        map.put("emailVerified", u.isEmailVerified());
        map.put("providerId", providerId);
        return map;
    }
}
