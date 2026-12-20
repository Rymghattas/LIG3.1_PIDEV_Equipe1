package com.devondeck.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_notification")
    private Long idNotification;
    @Column(name = "sender_id")
    private Long senderId;

    // on stocke juste l'id du User (évite d'exposer le User et son mot de passe dans le JSON)
    @Column(name = "id_user", nullable = false)
    private Long idUser;

    @Column(nullable = false)
    private String type;      // NOUVELLE_CANDIDATURE, CANDIDATURE_ACCEPTEE, CANDIDATURE_REFUSEE

    @Column(nullable = false)
    private String message;

    @Column(nullable = false)
    private boolean lue = false;

    @Column(name = "date_creation", nullable = false)
    private LocalDateTime dateCreation = LocalDateTime.now();

    public Notification() {}

    public Notification(Long idUser, String type, String message) {
        this.idUser = idUser;
        this.type = type;
        this.message = message;
    }
    public Notification(Long idUser, String type, String message, Long senderId) {
        this.idUser = idUser;
        this.type = type;
        this.message = message;
        this.senderId = senderId;
    }

    public Long getIdNotification() { return idNotification; }
    public Long getIdUser() { return idUser; }
    public String getType() { return type; }
    public String getMessage() { return message; }
    public boolean isLue() { return lue; }
    public void setLue(boolean lue) { this.lue = lue; }
    public LocalDateTime getDateCreation() { return dateCreation; }
    public Long getSenderId() {
        return senderId;
    }}