
package com.devondeck.backend.entity;

import java.io.Serializable;
import java.util.Objects;

import jakarta.persistence.Embeddable;

@Embeddable
public class OfferSkillId implements Serializable {

    private Long offerId;
    private Long skillId;

    public OfferSkillId() {
    }

    public OfferSkillId(Long offerId, Long skillId) {
        this.offerId = offerId;
        this.skillId = skillId;
    }

    public Long getOfferId() {
        return offerId;
    }

    public void setOfferId(Long offerId) {
        this.offerId = offerId;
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
        if (!(o instanceof OfferSkillId)) return false;
        OfferSkillId that = (OfferSkillId) o;
        return Objects.equals(offerId, that.offerId)
                && Objects.equals(skillId, that.skillId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(offerId, skillId);
    }
}
