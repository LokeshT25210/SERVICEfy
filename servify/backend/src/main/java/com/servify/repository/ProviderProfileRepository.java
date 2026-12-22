package com.servify.repository;

import com.servify.entity.ProviderProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface ProviderProfileRepository extends JpaRepository<ProviderProfile, Long> {
    Optional<ProviderProfile> findByUserId(Long userId);

    @Query("""
        SELECT p FROM ProviderProfile p
        WHERE (:city IS NULL OR :city = '' OR LOWER(p.serviceCity) = LOWER(:city))
          AND (:category IS NULL OR :category = '' OR LOWER(p.category.name) = LOWER(:category))
          AND (:maxRate IS NULL OR p.hourlyRate <= :maxRate)
          AND (:minRating IS NULL OR p.averageRating >= :minRating)
          AND (:onlyAvailable = false OR p.available = true)
          AND (:onlyEmergency = false OR p.emergency = true)
          AND (:q IS NULL OR :q = '' OR
               LOWER(p.businessName) LIKE LOWER(CONCAT('%', :q, '%')) OR
               LOWER(p.category.name) LIKE LOWER(CONCAT('%', :q, '%')) OR
               LOWER(p.serviceArea) LIKE LOWER(CONCAT('%', :q, '%')) OR
               LOWER(p.bio) LIKE LOWER(CONCAT('%', :q, '%')))
        ORDER BY p.averageRating DESC
        """)
    List<ProviderProfile> searchProviders(
        @Param("q") String q,
        @Param("city") String city,
        @Param("category") String category,
        @Param("maxRate") BigDecimal maxRate,
        @Param("minRating") BigDecimal minRating,
        @Param("onlyAvailable") boolean onlyAvailable,
        @Param("onlyEmergency") boolean onlyEmergency
    );
}
