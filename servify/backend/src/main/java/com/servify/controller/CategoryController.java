package com.servify.controller;

import com.servify.dto.ServifyDtos.CategoryDto;
import com.servify.entity.ServiceCategory;
import com.servify.repository.ServiceCategoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final ServiceCategoryRepository categoryRepo;

    public CategoryController(ServiceCategoryRepository categoryRepo) {
        this.categoryRepo = categoryRepo;
    }

    @GetMapping
    public List<CategoryDto> listCategories() {
        return categoryRepo.findAllByActiveTrueOrderByDisplayOrderAsc()
            .stream()
            .map(CategoryDto::from)
            .toList();
    }

    @PostMapping
    public ResponseEntity<CategoryDto> addCategory(@RequestBody Map<String, String> body) {
        String name = body.getOrDefault("name", "").trim();
        if (name.isEmpty()) {
            throw new IllegalArgumentException("Category name is required.");
        }
        String slug = name.toLowerCase().replaceAll("[^a-z0-9]+", "-");
        if (categoryRepo.existsBySlug(slug)) {
            throw new IllegalArgumentException("Category already exists.");
        }

        ServiceCategory cat = new ServiceCategory();
        cat.setName(name);
        cat.setSlug(slug);
        cat.setIconName(body.getOrDefault("icon", "Wrench"));
        cat.setDescription(body.getOrDefault("description", "Verified " + name + " professionals."));
        cat.setDisplayOrder((int) categoryRepo.count() + 1);
        cat.setProvidersCount(0);

        return ResponseEntity.status(HttpStatus.CREATED).body(CategoryDto.from(categoryRepo.save(cat)));
    }
}
