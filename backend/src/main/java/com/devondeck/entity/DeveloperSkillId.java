
package com.devondeck.entity;

import java.io.Serializable;
import java.util.Objects;

import jakarta.persistence.Embeddable;

@Embeddable
public class DeveloperSkillId implements Serializable {

    private Long developerId;
    private Long skillId;

    public DeveloperSkillId() {
    }

    public DeveloperSkillId(Long developerId, Long skillId) {
        this.developerId = developerId;
        this.skillId = skillId;
    }

    public Long getDeveloperId() {
        return developerId;
    }

    public void setDeveloperId(Long developerId) {
        this.developerId = developerId;
    }

    public Long getSkillId() {
        return skillId;
    }

    public void setSkillId(Long skillId) {
        this.skillId = skillId;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof DeveloperSkillId)) return false;
        DeveloperSkillId that = (DeveloperSkillId) o;
        return Objects.equals(developerId, that.developerId)
                && Objects.equals(skillId, that.skillId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(developerId, skillId);
    }
}
