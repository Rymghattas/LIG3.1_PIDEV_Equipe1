package com.devondeck.entity;

import java.io.Serializable;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

@Entity
@Table(name = "organizations")
public class Organization implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idOrganization;

    @OneToOne(optional = false)
    @JoinColumn(name = "id_user", unique = true)
    private User user;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;
    private String sector;
    @Column(name = "organization_size")
    private String organizationSize;
    private String website;
    private String address;
    private String country;
    private String city;
    private String phone;

    // Champs du formulaire React qui ne sont PAS des colonnes de organizations
    @Transient
    private String email;       // enregistré dans la table users

    @Transient
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;    // hashé puis enregistré dans users

    public Organization() {
    }

    public Organization(Long idOrganization, User user, String name,
                        String description, String sector,
                        String website, String address, String phone) {
        this.idOrganization = idOrganization;
        this.user = user;
        this.name = name;
        this.description = description;
        this.sector = sector;
        this.website = website;
        this.address = address;
        this.phone = phone;
    }

    // Email du compte (stocké dans users) : affiché comme champ de l'organisation
    public String getEmail() {
        return email != null ? email : (user != null ? user.getEmail() : null);
    }

    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public Long getIdOrganization() {
        return idOrganization;
    }

    public void setIdOrganization(Long idOrganization) {
        this.idOrganization = idOrganization;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getSector() {
        return sector;
    }

    public void setSector(String sector) {
        this.sector = sector;
    }

    public String getOrganizationSize() {
        return organizationSize;
    }

    public void setOrganizationSize(String organizationSize) {
        this.organizationSize = organizationSize;
    }

    public String getWebsite() {
        return website;
    }

    public void setWebsite(String website) {
        this.website = website;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }
}

