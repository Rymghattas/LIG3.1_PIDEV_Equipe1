package com.devondeck.entity;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "applications")
public class Application implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idApplication;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_developer")
    private Developer developer;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_offer")
    private Offer offer;

    private String coverLetter;

    @Column(name = "cover_letter_file")
    private String coverLetterFile;

    private LocalDateTime applicationDate;

    private String status;

    @PrePersist
    void avantInsertion() {
        if (applicationDate == null) applicationDate = LocalDateTime.now();
        if (status == null) status = "EN_ATTENTE";
    }

    public Application() {
    }

    public Application(Long idApplication, Developer developer,
                       Offer offer, String coverLetter,
                       LocalDateTime applicationDate, String status) {
        this.idApplication = idApplication;
        this.developer = developer;
        this.offer = offer;
        this.coverLetter = coverLetter;
        this.applicationDate = applicationDate;
        this.status = status;
    }

    public Long getIdApplication() {
        return idApplication;
    }

    public void setIdApplication(Long idApplication) {
        this.idApplication = idApplication;
    }

    public Developer getDeveloper() {
        return developer;
    }

    public void setDeveloper(Developer developer) {
        this.developer = developer;
    }

    public Offer getOffer() {
        return offer;
    }

    public void setOffer(Offer offer) {
        this.offer = offer;
    }

    public String getCoverLetter() {
        return coverLetter;
    }

    public void setCoverLetter(String coverLetter) {
        this.coverLetter = coverLetter;
    }

    @JsonIgnore
    public String getCoverLetterFile() {
        return coverLetterFile;
    }

    public void setCoverLetterFile(String coverLetterFile) {
        this.coverLetterFile = coverLetterFile;
    }

    public LocalDateTime getApplicationDate() {
        return applicationDate;
    }

    public void setApplicationDate(LocalDateTime applicationDate) {
        this.applicationDate = applicationDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}


