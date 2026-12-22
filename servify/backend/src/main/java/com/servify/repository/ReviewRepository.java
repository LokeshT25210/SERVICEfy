package com.servify.repository;

import com.servify.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findAllByOrderByCreatedAtDesc();
    List<Review> findByProviderIdOrderByCreatedAtDesc(Long providerId);
}
