
package com.devondeck.entity;

import java.io.Serializable;

import jakarta.persistence.*;

@Entity
@Table(name = "developer_skills")
public class DeveloperSkill implements Serializable {

    private static final long serialVersionUID = 1L;

    @EmbeddedId
    private DeveloperSkillId id;

    @ManyToOne
    @MapsId("developerId")
    @JoinColumn(name = "id_developer")
    private Developer developer;

    @ManyToOne
    @MapsId("skillId")
    @JoinColumn(name = "id_skill")
    private Skill skill;

    private String level;

    public DeveloperSkill() {
    }

    public DeveloperSkill(DeveloperSkillId id, Developer developer,
                          Skill skill, String level) {
        this.id = id;
        this.developer = developer;
        this.skill = skill;
        this.level = level;
    }

    public DeveloperSkillId getId() {
        return id;
    }

    public void setId(DeveloperSkillId id) {
        this.id = id;
    }

    public Developer getDeveloper() {
        return developer;
    }

    public void setDeveloper(Developer developer) {
        this.developer = developer;
    }

    public Skill getSkill() {
        return skill;
    }

    public void setSkill(Skill skill) {
        this.skill = skill;
    }

    public String getLevel() {
        return level;
    }

    public void setLevel(String level) {
        this.level = level;
    }
}

