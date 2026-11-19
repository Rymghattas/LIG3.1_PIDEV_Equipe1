package com.devondeck.entity;
import java.io.Serializable;

import jakarta.persistence.*;

@Entity
@Table(name = "skills")
public class Skill implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idSkill;

    private String name;
    private String category;

    public Skill() {
    }

    public Skill(Long idSkill, String name, String category) {
        this.idSkill = idSkill;
        this.name = name;
        this.category = category;
    }

    public Long getIdSkill() {
        return idSkill;
    }

    public void setIdSkill(Long idSkill) {
        this.idSkill = idSkill;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }
}

