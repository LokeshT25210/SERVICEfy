package com.servify.controller;

import com.servify.dto.ServifyDtos.ProviderDto;
import com.servify.entity.ProviderProfile;
import com.servify.entity.ServiceCategory;
import com.servify.entity.ServiceItem;
import com.servify.entity.User;
import com.servify.repository.ProviderProfileRepository;
import com.servify.repository.ServiceCategoryRepository;
import com.servify.repository.UserRepository;
import com.servify.util.GeoHelper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/providers")
public class ProviderController {

    private final ProviderProfileRepository providerRepo;
    private final ServiceCategoryRepository categoryRepo;
    private final UserRepository userRepo;

    @Value("${servify.public-base-url:http://localhost:8080}")
    private String publicBaseUrl;

    public ProviderController(
        ProviderProfileRepository providerRepo,
        ServiceCategoryRepository categoryRepo,
        UserRepository userRepo
    ) {
        this.providerRepo = providerRepo;
        this.categoryRepo = categoryRepo;
        this.userRepo = userRepo;
    }

    private void assertOwnerOrAdmin(ProviderProfile p, User authUser) {
        if (authUser == null) throw new AccessDeniedException("Authentication required.");
        if (authUser.getRole() != User.Role.ROLE_ADMIN && !p.getUser().getId().equals(authUser.getId())) {
            throw new AccessDeniedException("You are not authorized to modify this provider profile.");
        }
    }

    @GetMapping
    public List<ProviderDto> searchProviders(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String city,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) BigDecimal maxRate,
        @RequestParam(required = false) BigDecimal minRating,
        @RequestParam(defaultValue = "false") boolean onlyAvailable,
        @RequestParam(defaultValue = "false") boolean onlyEmergency,
        @RequestParam(required = false) Double lat,
        @RequestParam(required = false) Double lng,
        @RequestParam(required = false) Double radiusKm
    ) {
        var stream = providerRepo.searchProviders(q, city, category, maxRate, minRating, onlyAvailable, onlyEmergency)
            .stream();

        if (lat != null && lng != null) {
            stream = stream
                .filter(p -> radiusKm == null || p.getLatitude() == null || p.getLongitude() == null
                    || GeoHelper.distanceKm(lat, lng, p.getLatitude(), p.getLongitude()) <= radiusKm)
                .sorted((a, b) -> {
                    double da = (a.getLatitude() != null && a.getLongitude() != null)
                        ? GeoHelper.distanceKm(lat, lng, a.getLatitude(), a.getLongitude()) : Double.MAX_VALUE;
                    double db = (b.getLatitude() != null && b.getLongitude() != null)
                        ? GeoHelper.distanceKm(lat, lng, b.getLatitude(), b.getLongitude()) : Double.MAX_VALUE;
                    return Double.compare(da, db);
                });
        }

        return stream.map(ProviderDto::from).toList();
    }

    @GetMapping("/{id}")
    public ProviderDto getProvider(@PathVariable Long id) {
        ProviderProfile p = providerRepo.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Provider not found."));
        return ProviderDto.from(p);
    }

    @PostMapping("/register")
    @Transactional
    public ResponseEntity<ProviderDto> registerProvider(@RequestBody Map<String, Object> body) {
        String name = String.valueOf(body.getOrDefault("name", "")).trim();
        String email = String.valueOf(body.getOrDefault("email", "")).trim().toLowerCase();
        String phone = String.valueOf(body.getOrDefault("phone", "")).trim();
        String city = String.valueOf(body.getOrDefault("city", "Vijayawada")).trim();
        String area = String.valueOf(body.getOrDefault("area", "City Center")).trim();
        String categoryName = String.valueOf(body.getOrDefault("category", "Plumbing")).trim();
        String bio = String.valueOf(body.getOrDefault("bio", "")).trim();
        int experience = Integer.parseInt(String.valueOf(body.getOrDefault("experience", "1")));
        BigDecimal hourlyRate = new BigDecimal(String.valueOf(body.getOrDefault("hourlyRate", "300")));
        boolean emergency = Boolean.parseBoolean(String.valueOf(body.getOrDefault("emergency", "false")));

        if (name.isEmpty() || email.isEmpty() || phone.isEmpty()) {
            throw new IllegalArgumentException("Name, email, and phone are required.");
        }
        if (userRepo.existsByEmail(email)) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }

        ServiceCategory cat = categoryRepo.findByNameIgnoreCase(categoryName)
            .orElseGet(() -> categoryRepo.findAll().stream().findFirst().orElseThrow());

        User user = new User();
        user.setFullName(name);
        user.setEmail(email);
        user.setPhoneNumber(phone);
        user.setPasswordHash("pending_phase6_hash");
        user.setRole(User.Role.ROLE_PROVIDER);
        user.setCity(city);
        user = userRepo.save(user);

        ProviderProfile p = new ProviderProfile();
        p.setUser(user);
        p.setBusinessName(name);
        p.setCategory(cat);
        p.setExperienceYears(experience);
        p.setHourlyRate(hourlyRate);
        p.setServiceCity(city);
        p.setServiceArea(area);
        double[] coords = GeoHelper.resolveCoordinates(city, area);
        p.setLatitude(coords[0]);
        p.setLongitude(coords[1]);
        p.setVerified(false);
        p.setAvailable(true);
        p.setEmergency(emergency);
        p.setImageUrl("https://images.unsplash.com/photo-1581578731548-c6464d3b6952?auto=format&fit=crop&w=800&q=80");
        p.setBio(bio.isEmpty() ? "Experienced " + cat.getName() + " professional in " + city : bio);

        ServiceItem starter = new ServiceItem();
        starter.setProvider(p);
        starter.setTitle(cat.getName() + " Inspection & Service");
        starter.setPrice(hourlyRate);
        starter.setDuration("1 hr");
        p.getServices().add(starter);

        return ResponseEntity.status(HttpStatus.CREATED).body(ProviderDto.from(providerRepo.save(p)));
    }

    @PutMapping("/{id}/profile")
    @Transactional
    public ProviderDto updateProviderProfile(
        @AuthenticationPrincipal User authUser,
        @PathVariable Long id,
        @RequestBody Map<String, Object> body
    ) {
        ProviderProfile p = providerRepo.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Provider not found."));
        assertOwnerOrAdmin(p, authUser);

        if (body.containsKey("name")) p.setBusinessName(String.valueOf(body.get("name")).trim());
        if (body.containsKey("city")) p.setServiceCity(String.valueOf(body.get("city")).trim());
        if (body.containsKey("area")) p.setServiceArea(String.valueOf(body.get("area")).trim());
        if (body.containsKey("bio")) p.setBio(String.valueOf(body.get("bio")).trim());
        if (body.containsKey("experience")) p.setExperienceYears(Integer.parseInt(String.valueOf(body.get("experience"))));
        if (body.containsKey("hourlyRate")) p.setHourlyRate(new BigDecimal(String.valueOf(body.get("hourlyRate"))));
        if (body.containsKey("emergency")) p.setEmergency(Boolean.parseBoolean(String.valueOf(body.get("emergency"))));
        if (body.containsKey("latitude") && body.get("latitude") != null) {
            p.setLatitude(Double.valueOf(String.valueOf(body.get("latitude"))));
        }
        if (body.containsKey("longitude") && body.get("longitude") != null) {
            p.setLongitude(Double.valueOf(String.valueOf(body.get("longitude"))));
        }
        if ((body.containsKey("city") || body.containsKey("area")) && !body.containsKey("latitude")) {
            double[] coords = GeoHelper.resolveCoordinates(p.getServiceCity(), p.getServiceArea());
            p.setLatitude(coords[0]);
            p.setLongitude(coords[1]);
        }

        return ProviderDto.from(providerRepo.save(p));
    }

    @PostMapping("/{id}/photo")
    @Transactional
    public ProviderDto uploadPhoto(
        @AuthenticationPrincipal User authUser,
        @PathVariable Long id,
        @RequestParam("file") MultipartFile file
    ) throws IOException {
        ProviderProfile p = providerRepo.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Provider not found."));
        assertOwnerOrAdmin(p, authUser);

        if (file.isEmpty()) {
            throw new IllegalArgumentException("Please choose an image file.");
        }
        String contentType = file.getContentType() != null ? file.getContentType() : "";
        if (!List.of("image/jpeg", "image/png", "image/webp").contains(contentType)) {
            throw new IllegalArgumentException("Only JPG, PNG, and WEBP images are allowed.");
        }

        String ext = contentType.equals("image/png") ? ".png" : contentType.equals("image/webp") ? ".webp" : ".jpg";
        Path uploadDir = Paths.get("uploads", "providers").toAbsolutePath().normalize();
        Files.createDirectories(uploadDir);

        String filename = "provider-" + id + "-" + UUID.randomUUID().toString().substring(0, 8) + ext;
        Path dest = uploadDir.resolve(filename);
        Files.copy(file.getInputStream(), dest, StandardCopyOption.REPLACE_EXISTING);

        String base = publicBaseUrl.replaceAll("/+$", "");
        String url = base + "/uploads/providers/" + filename;
        p.setImageUrl(url);
        return ProviderDto.from(providerRepo.save(p));
    }

    @PostMapping("/{id}/services")
    @Transactional
    public ProviderDto addService(
        @AuthenticationPrincipal User authUser,
        @PathVariable Long id,
        @RequestBody Map<String, Object> body
    ) {
        ProviderProfile p = providerRepo.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Provider not found."));
        assertOwnerOrAdmin(p, authUser);

        String title = String.valueOf(body.getOrDefault("title", "")).trim();
        BigDecimal price = new BigDecimal(String.valueOf(body.getOrDefault("price", "300")));
        String duration = String.valueOf(body.getOrDefault("duration", "1 hr")).trim();

        if (title.isEmpty()) {
            throw new IllegalArgumentException("Service title is required.");
        }

        ServiceItem item = new ServiceItem();
        item.setProvider(p);
        item.setTitle(title);
        item.setPrice(price);
        item.setDuration(duration);
        p.getServices().add(item);

        return ProviderDto.from(providerRepo.save(p));
    }

    @PatchMapping("/{id}/availability")
    public ProviderDto toggleAvailability(
        @AuthenticationPrincipal User authUser,
        @PathVariable Long id
    ) {
        ProviderProfile p = providerRepo.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Provider not found."));
        assertOwnerOrAdmin(p, authUser);
        p.setAvailable(!p.isAvailable());
        return ProviderDto.from(providerRepo.save(p));
    }

    @PatchMapping("/{id}/verify")
    public ProviderDto toggleVerify(@PathVariable Long id) {
        ProviderProfile p = providerRepo.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Provider not found."));
        p.setVerified(!p.isVerified());
        return ProviderDto.from(providerRepo.save(p));
    }
}
