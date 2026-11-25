package com.devondeck.entity;
import java.io.Serializable;
import java.time.LocalDate;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;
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

    // ---- Champs du formulaire React qui ne sont PAS des colonnes de developers ----
    // (@Transient = ignorés par la base, utilisés seulement pour l'inscription / l'affichage)
    @Transient
    private String email;               // enregistré dans la table users

    @Transient
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;            // hashé puis enregistré dans users

    @Transient
    private List<String> technologies;  // langages -> skills + developer_skills

    @Transient
    private String frameworks;          // "React, Spring Boot" -> skills + developer_skills

    @Transient
    private String experience;          // texte libre -> table experiences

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

    // Email du compte (stocké dans users) : affiché comme champ du développeur, comme dans React
    public String getEmail() {
        return email != null ? email : (user != null ? user.getEmail() : null);
    }

    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public List<String> getTechnologies() { return technologies; }
    public void setTechnologies(List<String> technologies) { this.technologies = technologies; }

    public String getFrameworks() { return frameworks; }
    public void setFrameworks(String frameworks) { this.frameworks = frameworks; }

    public String getExperience() { return experience; }
    public void setExperience(String experience) { this.experience = experience; }

    // Nom utilisé par React ("education") pour la colonne niveau_etudes
    @JsonProperty("education")
    public String getEducation() {
        return niveauEtudes;
    }

    @JsonProperty("education")
    public void setEducation(String education) {
        this.niveauEtudes = education;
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

