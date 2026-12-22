package com.servify.controller;

import com.servify.entity.Booking;
import com.servify.entity.Complaint;
import com.servify.entity.User;
import com.servify.repository.BookingRepository;
import com.servify.repository.ComplaintRepository;
import com.servify.repository.ProviderProfileRepository;
import com.servify.repository.UserRepository;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepo;
    private final ProviderProfileRepository providerRepo;
    private final BookingRepository bookingRepo;
    private final ComplaintRepository complaintRepo;

    public AdminController(
        UserRepository userRepo,
        ProviderProfileRepository providerRepo,
        BookingRepository bookingRepo,
        ComplaintRepository complaintRepo
    ) {
        this.userRepo = userRepo;
        this.providerRepo = providerRepo;
        this.bookingRepo = bookingRepo;
        this.complaintRepo = complaintRepo;
    }

    @GetMapping("/users")
    public List<Map<String, Object>> listUsers() {
        return userRepo.findAll().stream().map(u -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", u.getId());
            m.put("name", u.getFullName());
            m.put("email", u.getEmail());
            m.put("phone", u.getPhoneNumber());
            m.put("role", u.getRole().name());
            m.put("city", u.getCity());
            m.put("active", u.isActive());
            return m;
        }).toList();
    }

    @PatchMapping("/users/{id}/toggle-status")
    public Map<String, Object> toggleUserStatus(
        @AuthenticationPrincipal User authAdmin,
        @PathVariable Long id
    ) {
        if (authAdmin != null && authAdmin.getId().equals(id)) {
            throw new IllegalArgumentException("You cannot suspend your own admin account.");
        }
        User u = userRepo.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("User not found."));
        u.setActive(!u.isActive());
        User saved = userRepo.save(u);
        return Map.of("id", saved.getId(), "active", saved.isActive());
    }

    @GetMapping("/analytics")
    public Map<String, Object> getAnalytics() {
        List<User> allUsers = userRepo.findAll();
        long customers = allUsers.stream().filter(u -> u.getRole() == User.Role.ROLE_CUSTOMER).count();
        long providers = providerRepo.count();
        List<Booking> allBookings = bookingRepo.findAll();
        long completed = allBookings.stream().filter(b -> b.getStatus() == Booking.Status.COMPLETED).count();
        double revenue = allBookings.stream()
            .filter(b -> b.getStatus() == Booking.Status.COMPLETED || b.getStatus() == Booking.Status.ACCEPTED)
            .mapToDouble(b -> b.getEstimatedCost().doubleValue())
            .sum();
        long openComplaints = complaintRepo.findAll().stream()
            .filter(c -> c.getStatus() != Complaint.Status.RESOLVED)
            .count();

        return Map.of(
            "totalCustomers", customers,
            "totalProviders", providers,
            "totalBookings", allBookings.size(),
            "completedBookings", completed,
            "estimatedVolume", revenue,
            "openComplaints", openComplaints
        );
    }
}
