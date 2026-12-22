package com.servify.controller;

import com.servify.dto.ServifyDtos.NotificationDto;
import com.servify.entity.Notification;
import com.servify.entity.User;
import com.servify.repository.NotificationRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationRepository notificationRepo;

    public NotificationController(NotificationRepository notificationRepo) {
        this.notificationRepo = notificationRepo;
    }

    @GetMapping
    public List<NotificationDto> listNotifications(@AuthenticationPrincipal User authUser) {
        if (authUser == null) return List.of();
        return notificationRepo.findTop20ByUserIdOrderByCreatedAtDesc(authUser.getId())
            .stream()
            .map(NotificationDto::from)
            .toList();
    }

    @PatchMapping("/read-all")
    @Transactional
    public Map<String, Object> markAllRead(@AuthenticationPrincipal User authUser) {
        List<Notification> list = notificationRepo.findTop20ByUserIdOrderByCreatedAtDesc(authUser.getId());
        list.forEach(n -> n.setRead(true));
        notificationRepo.saveAll(list);
        return Map.of("success", true, "updated", list.size());
    }

    @PatchMapping("/{id}/read")
    @Transactional
    public NotificationDto markOneRead(
        @AuthenticationPrincipal User authUser,
        @PathVariable Long id
    ) {
        Notification n = notificationRepo.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Notification not found."));
        if (!n.getUser().getId().equals(authUser.getId())) {
            throw new AccessDeniedException("You cannot modify another user's notification.");
        }
        n.setRead(true);
        return NotificationDto.from(notificationRepo.save(n));
    }
}
