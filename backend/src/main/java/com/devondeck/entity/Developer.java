package com.devondeck.entity;
import java.io.Serializable;
import java.time.LocalDate;

import jakarta.persistence.*;

@Entity
@Table(name = "developers")
public class Developer implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idDeveloper;

    @OneToOne
    @JoinColumn(name = "id_user", unique = true)
    private User user;

    private String fullName;
    private LocalDate birthDate;
    private String phone;
    private String bio;
    private String niveauEtudes;
    private String cv;
    private String linkedin;
    private String github;

    public Developer() {
    }

    public Developer(Long idDeveloper, User user, String fullName,
                     LocalDate birthDate, String phone, String bio,
                     String niveauEtudes, String cv,
                     String linkedin, String github) {
        this.idDeveloper = idDeveloper;
        this.user = user;
        this.fullName = fullName;
        this.birthDate = birthDate;
        this.phone = phone;
        this.bio = bio;
        this.niveauEtudes = niveauEtudes;
        this.cv = cv;
        this.linkedin = linkedin;
        this.github = github;
    }

    public Long getIdDeveloper() {
        return idDeveloper;
    }

    public void setIdDeveloper(Long idDeveloper) {
        this.idDeveloper = idDeveloper;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public LocalDate getBirthDate() {
        return birthDate;
    }

    public void setBirthDate(LocalDate birthDate) {
        this.birthDate = birthDate;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public String getNiveauEtudes() {
        return niveauEtudes;
    }

    public void setNiveauEtudes(String niveauEtudes) {
        this.niveauEtudes = niveauEtudes;
    }

    public String getCv() {
        return cv;
    }

    public void setCv(String cv) {
        this.cv = cv;
    }

    public String getLinkedin() {
        return linkedin;
    }

    public void setLinkedin(String linkedin) {
        this.linkedin = linkedin;
    }

    public String getGithub() {
        return github;
    }

    public void setGithub(String github) {
        this.github = github;
    }
}

