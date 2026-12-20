package com.devondeck.service;

import com.devondeck.entity.Notification;
import com.devondeck.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    // appelée par les autres services (candidature, etc.)
    public void creer(Long idUser, String type, String message) {
        notificationRepository.save(new Notification(idUser, type, message));
    }
    public void creer(Long idUser, String type, String message, Long senderId) {
        notificationRepository.save(new Notification(idUser, type, message, senderId));
    }

    public List<Notification> lister(Long idUser) {
        return notificationRepository.findByIdUserOrderByDateCreationDesc(idUser);
    }

    public long compterNonLues(Long idUser) {
        return notificationRepository.countByIdUserAndLueFalse(idUser);
    }

    @Transactional
    public Notification marquerLue(Long idNotification) {
        Notification n = notificationRepository.findById(idNotification)
                .orElseThrow(() -> new RuntimeException("Notification introuvable"));
        n.setLue(true);
        return notificationRepository.save(n);
    }

    @Transactional
    public void toutMarquerLu(Long idUser) {
        notificationRepository.findByIdUserOrderByDateCreationDesc(idUser)
                .forEach(n -> n.setLue(true));
    }
}