package com.servify.repository;

import com.servify.entity.ServiceCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ServiceCategoryRepository extends JpaRepository<ServiceCategory, Integer> {
    List<ServiceCategory> findAllByActiveTrueOrderByDisplayOrderAsc();
    Optional<ServiceCategory> findByNameIgnoreCase(String name);
    boolean existsBySlug(String slug);
}
