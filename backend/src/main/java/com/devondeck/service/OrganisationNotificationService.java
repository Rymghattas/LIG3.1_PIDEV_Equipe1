
package com.devondeck.service;

import com.devondeck.entity.OrganisationNotification;
import com.devondeck.entity.User;
import com.devondeck.entity.Role;
import com.devondeck.repository.OrganisationNotificationRepository;
import com.devondeck.repository.UserRepository;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class OrganisationNotificationService {

    private final OrganisationNotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public OrganisationNotificationService(
            OrganisationNotificationRepository notificationRepository,
            UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentOrganisation() {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()
                || authentication.getPrincipal().equals("anonymousUser")) {
            throw new RuntimeException("Utilisateur non connecté");
        }

        User user = userRepository.findByEmail(
                authentication.getName().trim().toLowerCase()
        ).orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        if (user.getRole() != Role.ORGANIZATION) {
            throw new RuntimeException("Accès réservé aux organisations");
        }

        return user;
    }

    public List<OrganisationNotification> getNotifications() {
        User organisation = getCurrentOrganisation();
        return notificationRepository
                .findByRecipientOrderByCreatedAtDesc(organisation);
    }

    public List<OrganisationNotification> getUnreadNotifications() {
        User organisation = getCurrentOrganisation();
        return notificationRepository
                .findByRecipientAndIsReadFalseOrderByCreatedAtDesc(organisation);
    }

    @Transactional
    public void markAsRead(Long notificationId) {
        User organisation = getCurrentOrganisation();

        OrganisationNotification notification =
                notificationRepository.findById(notificationId)
                        .orElseThrow(() -> new RuntimeException("Notification introuvable"));

        if (!notification.getRecipient().getIdUser()
                .equals(organisation.getIdUser())) {
            throw new RuntimeException("Accès non autorisé");
        }

        notification.setRead(true);
        notificationRepository.save(notification);
    }

    public OrganisationNotification createNotification(
            User recipient, String title, String content, String type) {

        OrganisationNotification notification =
                new OrganisationNotification();

        notification.setRecipient(recipient);
        notification.setTitle(title);
        notification.setContent(content);
        notification.setType(type);

        return notificationRepository.save(notification);
    }
}
