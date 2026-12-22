package com.servify.dto;

import com.servify.entity.*;
import java.time.format.DateTimeFormatter;
import java.util.List;

public class ServifyDtos {

    public record ServiceItemDto(String title, double price, String duration) {
        public static ServiceItemDto from(ServiceItem s) {
            return new ServiceItemDto(s.getTitle(), s.getPrice().doubleValue(), s.getDuration());
        }
    }

    public record CategoryDto(
        String id,
        String name,
        String icon,
        String description,
        int providersCount
    ) {
        public static CategoryDto from(ServiceCategory c) {
            return new CategoryDto(c.getSlug(), c.getName(), c.getIconName(), c.getDescription(), c.getProvidersCount());
        }
    }

    public record ProviderDto(
        Long id,
        String name,
        String category,
        int experience,
        double rating,
        int reviewsCount,
        double hourlyRate,
        String city,
        String area,
        Double latitude,
        Double longitude,
        boolean verified,
        boolean available,
        boolean emergency,
        String phone,
        String image,
        String bio,
        List<ServiceItemDto> services
    ) {
        public static ProviderDto from(ProviderProfile p) {
            return new ProviderDto(
                p.getId(),
                p.getBusinessName(),
                p.getCategory().getName(),
                p.getExperienceYears(),
                p.getAverageRating().doubleValue(),
                p.getReviewCount(),
                p.getHourlyRate().doubleValue(),
                p.getServiceCity(),
                p.getServiceArea(),
                p.getLatitude(),
                p.getLongitude(),
                p.isVerified(),
                p.isAvailable(),
                p.isEmergency(),
                p.getUser().getPhoneNumber(),
                p.getImageUrl(),
                p.getBio(),
                p.getServices().stream().map(ServiceItemDto::from).toList()
            );
        }
    }

    public record BookingDto(
        String id,
        Long providerId,
        String providerName,
        String category,
        String serviceTitle,
        String customerName,
        String date,
        String time,
        String city,
        String address,
        double price,
        String status,
        boolean emergency
    ) {
        public static BookingDto from(Booking b) {
            return new BookingDto(
                b.getBookingCode(),
                b.getProvider().getId(),
                b.getProvider().getBusinessName(),
                b.getProvider().getCategory().getName(),
                b.getServiceTitle(),
                b.getCustomerName(),
                b.getBookingDate(),
                b.getBookingTime(),
                b.getCustomerCity(),
                b.getCustomerAddress(),
                b.getEstimatedCost().doubleValue(),
                b.getStatus().name(),
                b.isEmergency()
            );
        }
    }

    public record ReviewDto(
        Long id,
        Long providerId,
        String customerName,
        int rating,
        String date,
        String comment
    ) {
        public static ReviewDto from(Review r) {
            return new ReviewDto(
                r.getId(),
                r.getProvider().getId(),
                r.getCustomerName(),
                r.getRating(),
                r.getCreatedAt().toLocalDate().toString(),
                r.getComment()
            );
        }
    }

    public record ComplaintDto(
        String id,
        String customerName,
        String providerName,
        String subject,
        String status,
        String date
    ) {
        public static ComplaintDto from(Complaint c) {
            return new ComplaintDto(
                c.getComplaintCode(),
                c.getCustomerName(),
                c.getProviderName(),
                c.getSubject(),
                c.getStatus().name(),
                c.getCreatedAt().toLocalDate().toString()
            );
        }
    }

    public record NotificationDto(
        Long id,
        String title,
        String message,
        String type,
        boolean read,
        String time
    ) {
        private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("dd MMM, hh:mm a");

        public static NotificationDto from(Notification n) {
            return new NotificationDto(
                n.getId(),
                n.getTitle(),
                n.getMessage(),
                n.getType(),
                n.isRead(),
                n.getCreatedAt() != null ? n.getCreatedAt().format(TIME_FMT) : "Just now"
            );
        }
    }
}
