package com.servify.controller;

import com.servify.dto.ServifyDtos.ReviewDto;
import com.servify.entity.ProviderProfile;
import com.servify.entity.Review;
import com.servify.repository.ProviderProfileRepository;
import com.servify.repository.ReviewRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewRepository reviewRepo;
    private final ProviderProfileRepository providerRepo;

    public ReviewController(ReviewRepository reviewRepo, ProviderProfileRepository providerRepo) {
        this.reviewRepo = reviewRepo;
        this.providerRepo = providerRepo;
    }

    @GetMapping
    public List<ReviewDto> listReviews(@RequestParam(required = false) Long providerId) {
        List<Review> list = providerId != null
            ? reviewRepo.findByProviderIdOrderByCreatedAtDesc(providerId)
            : reviewRepo.findAllByOrderByCreatedAtDesc();
        return list.stream().map(ReviewDto::from).toList();
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ReviewDto> createReview(@RequestBody Map<String, Object> body) {
        Long providerId = Long.valueOf(String.valueOf(body.get("providerId")));
        int rating = Integer.parseInt(String.valueOf(body.get("rating")));
        String customerName = String.valueOf(body.getOrDefault("customerName", "Verified Customer"));
        String comment = String.valueOf(body.getOrDefault("comment", "")).trim();

        if (rating < 1 || rating > 5) {
            throw new IllegalArgumentException("Rating must be between 1 and 5.");
        }

        ProviderProfile provider = providerRepo.findById(providerId)
            .orElseThrow(() -> new IllegalArgumentException("Provider not found."));

        Review rev = new Review();
        rev.setProvider(provider);
        rev.setCustomerName(customerName);
        rev.setRating(rating);
        rev.setComment(comment);
        Review saved = reviewRepo.save(rev);

        int prevCount = provider.getReviewCount();
        BigDecimal prevTotal = provider.getAverageRating().multiply(BigDecimal.valueOf(prevCount));
        BigDecimal nextAvg = prevTotal.add(BigDecimal.valueOf(rating))
            .divide(BigDecimal.valueOf(prevCount + 1), 1, RoundingMode.HALF_UP);
        provider.setReviewCount(prevCount + 1);
        provider.setAverageRating(nextAvg);
        providerRepo.save(provider);

        return ResponseEntity.status(HttpStatus.CREATED).body(ReviewDto.from(saved));
    }
}
