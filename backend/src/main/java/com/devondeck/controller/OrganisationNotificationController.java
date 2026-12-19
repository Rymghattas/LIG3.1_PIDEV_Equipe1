
package com.devondeck.controller;

import com.devondeck.entity.OrganisationNotification;
import com.devondeck.service.OrganisationNotificationService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/organisation/notifications")
public class OrganisationNotificationController {

    private final OrganisationNotificationService notificationService;

    public OrganisationNotificationController(
            OrganisationNotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public List<OrganisationNotification> getNotifications() {
        return notificationService.getNotifications();
    }

    @GetMapping("/unread")
    public List<OrganisationNotification> getUnreadNotifications() {
        return notificationService.getUnreadNotifications();
    }

    @PatchMapping("/{id}/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markAsRead(@PathVariable Long id) {
        notificationService.markAsRead(id);
    }
}
