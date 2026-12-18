
package com.devondeck.entity;

import java.io.Serializable;
import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(name = "evaluations")
public class Evaluation implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idEvaluation;

    // Note de 1 à 5 étoiles
    @Column(nullable = false)
    private Integer rating;

    // Avis argumenté
    @Column(nullable = false, length = 1000)
    private String comment;

    // Date de l'évaluation
    private LocalDateTime dateEvaluation;

    // Développeur qui reçoit l'évaluation
    @ManyToOne
    @JoinColumn(name = "developer_id", nullable = false)
    private Developer developer;

    // Utilisateur qui donne l'évaluation
    @ManyToOne
    @JoinColumn(name = "reviewer_id", nullable = false)
    private User reviewer;

    // État de modération
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EvaluationStatus status;

    // Initialisation automatique
    @PrePersist
    public void avantInsertion() {
        if (dateEvaluation == null) {
            dateEvaluation = LocalDateTime.now();
        }

        if (status == null) {
            status = EvaluationStatus.EN_ATTENTE;
        }
    }

    public Evaluation() {
    }

    public Long getIdEvaluation() {
        return idEvaluation;
    }

    public void setIdEvaluation(Long idEvaluation) {
        this.idEvaluation = idEvaluation;
    }

    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }

    public LocalDateTime getDateEvaluation() {
        return dateEvaluation;
    }

    public void setDateEvaluation(LocalDateTime dateEvaluation) {
        this.dateEvaluation = dateEvaluation;
    }

    public Developer getDeveloper() {
        return developer;
    }

    public void setDeveloper(Developer developer) {
        this.developer = developer;
    }

    public User getReviewer() {
        return reviewer;
    }

    public void setReviewer(User reviewer) {
        this.reviewer = reviewer;
    }

    public EvaluationStatus getStatus() {
        return status;
    }

    public void setStatus(EvaluationStatus status) {
        this.status = status;
    }

    public enum EvaluationStatus {
        EN_ATTENTE,
        APPROUVEE,
        REFUSEE
    }
}
