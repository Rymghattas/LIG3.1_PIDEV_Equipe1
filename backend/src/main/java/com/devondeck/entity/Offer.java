package com.devondeck.entity;

import java.io.Serializable;
import java.time.LocalDate;

import jakarta.persistence.*;

@Entity
@Table(name = "offers")
public class Offer implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idOffer;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_organization")
    private Organization organization;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;
    private String city;
    private String contractType;
    private String workMode;
    private String studyLevel;
    private LocalDate publicationDate;
    private LocalDate deadline;
    private String status;
    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean urgent = false;
    @PrePersist
    void avantInsertion() {
        if (publicationDate == null) publicationDate = LocalDate.now();
    }

    public Offer() {
    }

    public Offer(Long idOffer, Organization organization, String title,
                 String description, String city, String contractType,
                 String workMode, String studyLevel,
                 LocalDate publicationDate, LocalDate deadline,
                 String status) {
        this.idOffer = idOffer;
        this.organization = organization;
        this.title = title;
        this.description = description;
        this.city = city;
        this.contractType = contractType;
        this.workMode = workMode;
        this.studyLevel = studyLevel;
        this.publicationDate = publicationDate;
        this.deadline = deadline;
        this.status = status;
    }

    public Long getIdOffer() {
        return idOffer;
    }

    public void setIdOffer(Long idOffer) {
        this.idOffer = idOffer;
    }

    public Organization getOrganization() {
        return organization;
    }

    public void setOrganization(Organization organization) {
        this.organization = organization;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getContractType() {
        return contractType;
    }

    public void setContractType(String contractType) {
        this.contractType = contractType;
    }

    public String getWorkMode() {
        return workMode;
    }

    public void setWorkMode(String workMode) {
        this.workMode = workMode;
    }

    public String getStudyLevel() {
        return studyLevel;
    }

    public void setStudyLevel(String studyLevel) {
        this.studyLevel = studyLevel;
    }

    public LocalDate getPublicationDate() {
        return publicationDate;
    }

    public void setPublicationDate(LocalDate publicationDate) {
        this.publicationDate = publicationDate;
    }

    public LocalDate getDeadline() {
        return deadline;
    }

    public void setDeadline(LocalDate deadline) {
        this.deadline = deadline;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public boolean isUrgent() { return urgent; }
    public void setUrgent(boolean urgent) { this.urgent = urgent; }
}


