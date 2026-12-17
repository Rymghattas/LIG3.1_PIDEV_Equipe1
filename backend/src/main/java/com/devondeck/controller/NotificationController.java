package com.devondeck.controller;

import com.devondeck.entity.Notification;
import com.devondeck.service.NotificationService;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping("/user/{idUser}")
    public List<Notification> lister(@PathVariable Long idUser) {
        return notificationService.lister(idUser);
    }

    @GetMapping("/user/{idUser}/non-lues")
    public Map<String, Long> compter(@PathVariable Long idUser) {
        return Map.of("count", notificationService.compterNonLues(idUser));
    }

    @PatchMapping("/{id}/lue")
    public Notification marquerLue(@PathVariable Long id) {
        return notificationService.marquerLue(id);
    }

    @PatchMapping("/user/{idUser}/tout-lire")
    public void toutLire(@PathVariable Long idUser) {
        notificationService.toutMarquerLu(idUser);
    }
}