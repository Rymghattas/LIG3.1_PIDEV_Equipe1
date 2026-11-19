package com.devondeck.entity;

import java.io.Serializable;

import jakarta.persistence.*;

@Entity
@Table(name = "organizations")
public class Organization implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idOrganization;

    @OneToOne
    @JoinColumn(name = "id_user", unique = true)
    private User user;

    private String name;
    private String description;
    private String sector;
    private String website;
    private String address;
    private String phone;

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

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }
}

