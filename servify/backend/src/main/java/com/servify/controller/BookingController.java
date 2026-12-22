package com.servify.controller;

import com.servify.dto.ServifyDtos.BookingDto;
import com.servify.entity.Booking;
import com.servify.entity.Notification;
import com.servify.entity.ProviderProfile;
import com.servify.entity.User;
import com.servify.repository.BookingRepository;
import com.servify.repository.NotificationRepository;
import com.servify.repository.ProviderProfileRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingRepository bookingRepo;
    private final ProviderProfileRepository providerRepo;
    private final NotificationRepository notificationRepo;

    public BookingController(
        BookingRepository bookingRepo,
        ProviderProfileRepository providerRepo,
        NotificationRepository notificationRepo
    ) {
        this.bookingRepo = bookingRepo;
        this.providerRepo = providerRepo;
        this.notificationRepo = notificationRepo;
    }

    private void notifyUser(User target, String title, String message, String type) {
        if (target == null) return;
        Notification n = new Notification();
        n.setUser(target);
        n.setTitle(title);
        n.setMessage(message);
        n.setType(type);
        notificationRepo.save(n);
    }

    @GetMapping
    public List<BookingDto> listBookings(@AuthenticationPrincipal User authUser) {
        List<Booking> rows;
        if (authUser == null) {
            rows = List.of();
        } else if (authUser.getRole() == User.Role.ROLE_ADMIN) {
            rows = bookingRepo.findAllByOrderByCreatedAtDesc();
        } else if (authUser.getRole() == User.Role.ROLE_PROVIDER) {
            rows = bookingRepo.findByProviderUserIdOrderByCreatedAtDesc(authUser.getId());
        } else {
            rows = bookingRepo.findByCustomerIdOrderByCreatedAtDesc(authUser.getId());
        }
        return rows.stream().map(BookingDto::from).toList();
    }

    @PostMapping
    public ResponseEntity<BookingDto> createBooking(
        @AuthenticationPrincipal User authUser,
        @RequestBody Map<String, Object> body
    ) {
        Long providerId = Long.valueOf(String.valueOf(body.get("providerId")));
        ProviderProfile provider = providerRepo.findById(providerId)
            .orElseThrow(() -> new IllegalArgumentException("Provider not found."));

        if (!provider.isAvailable()) {
            throw new IllegalArgumentException("This provider is currently unavailable for new bookings.");
        }

        String serviceTitle = String.valueOf(body.getOrDefault("serviceTitle", provider.getCategory().getName()));
        String customerName = authUser != null
            ? authUser.getFullName()
            : String.valueOf(body.getOrDefault("customerName", "Guest Customer"));
        String date = String.valueOf(body.getOrDefault("date", ""));
        String time = String.valueOf(body.getOrDefault("time", "10:00 AM"));
        String city = String.valueOf(body.getOrDefault("city", provider.getServiceCity()));
        String address = String.valueOf(body.getOrDefault("address", ""));
        String notes = String.valueOf(body.getOrDefault("notes", ""));
        BigDecimal price = new BigDecimal(String.valueOf(body.getOrDefault("price", provider.getHourlyRate())));
        boolean emergency = Boolean.parseBoolean(String.valueOf(body.getOrDefault("emergency", "false")));

        if (date.isBlank() || address.isBlank()) {
            throw new IllegalArgumentException("Booking date and street address are required.");
        }

        Booking b = new Booking();
        b.setBookingCode("BK-" + ThreadLocalRandom.current().nextInt(1050, 9999));
        b.setCustomer(authUser);
        b.setCustomerName(customerName);
        b.setProvider(provider);
        b.setServiceTitle(serviceTitle);
        b.setBookingDate(date);
        b.setBookingTime(time);
        b.setCustomerCity(city);
        b.setCustomerAddress(address);
        b.setProblemDescription(notes);
        b.setEstimatedCost(price);
        b.setEmergency(emergency);
        b.setStatus(Booking.Status.PENDING);

        Booking saved = bookingRepo.save(b);
        String prefix = emergency ? "URGENT: " : "";
        notifyUser(
            provider.getUser(),
            prefix + "New Booking Request (" + saved.getBookingCode() + ")",
            customerName + " requested " + serviceTitle + " on " + date + " at " + time + " in " + city + ".",
            emergency ? "EMERGENCY" : "BOOKING"
        );
        notifyUser(
            authUser,
            prefix + "Booking Sent (" + saved.getBookingCode() + ")",
            "Your request for " + serviceTitle + " was sent to " + provider.getBusinessName() + ".",
            emergency ? "EMERGENCY" : "BOOKING"
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(BookingDto.from(saved));
    }

    @PatchMapping("/{code}/status")
    public BookingDto updateStatus(
        @AuthenticationPrincipal User authUser,
        @PathVariable String code,
        @RequestBody Map<String, String> body
    ) {
        Booking b = bookingRepo.findByBookingCode(code)
            .orElseThrow(() -> new IllegalArgumentException("Booking not found: " + code));

        Booking.Status nextStatus = Booking.Status.valueOf(body.getOrDefault("status", "").toUpperCase());

        if (authUser != null && authUser.getRole() != User.Role.ROLE_ADMIN) {
            boolean isCustomerOwner = b.getCustomer() != null && b.getCustomer().getId().equals(authUser.getId());
            boolean isAssignedProvider = b.getProvider().getUser().getId().equals(authUser.getId());

            if (nextStatus == Booking.Status.CANCELLED) {
                if (!isCustomerOwner) {
                    throw new AccessDeniedException("Only the booking customer can cancel this appointment.");
                }
                if (b.getStatus() != Booking.Status.PENDING) {
                    throw new IllegalArgumentException("Only pending bookings can be cancelled.");
                }
            } else {
                if (!isAssignedProvider) {
                    throw new AccessDeniedException("Only the assigned service provider can update this booking status.");
                }
            }
        }

        b.setStatus(nextStatus);
        Booking saved = bookingRepo.save(b);

        if (nextStatus == Booking.Status.CANCELLED) {
            notifyUser(
                saved.getProvider().getUser(),
                "Booking Cancelled (" + saved.getBookingCode() + ")",
                saved.getCustomerName() + " cancelled their booking for " + saved.getServiceTitle() + ".",
                "BOOKING"
            );
        } else {
            notifyUser(
                saved.getCustomer(),
                "Booking " + nextStatus.name() + " (" + saved.getBookingCode() + ")",
                saved.getProvider().getBusinessName() + " updated your " + saved.getServiceTitle() + " booking to " + nextStatus.name() + ".",
                "BOOKING"
            );
        }

        return BookingDto.from(saved);
    }
}
