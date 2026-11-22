
package com.devondeck.backend.entity;

import java.io.Serializable;

import jakarta.persistence.*;

@Entity
@Table(name = "offer_skills")
public class OfferSkill implements Serializable {

    private static final long serialVersionUID = 1L;

    @EmbeddedId
    private OfferSkillId id;

    @ManyToOne
    @MapsId("offerId")
    @JoinColumn(name = "id_offer")
    private Offer offer;

    @ManyToOne
    @MapsId("skillId")
    @JoinColumn(name = "id_skill")
    private Skill skill;

    private Boolean isRequired;

    public OfferSkill() {
    }

    public OfferSkill(OfferSkillId id, Offer offer,
                      Skill skill, Boolean isRequired) {
        this.id = id;
        this.offer = offer;
        this.skill = skill;
        this.isRequired = isRequired;
    }

    public OfferSkillId getId() {
        return id;
    }

    public void setId(OfferSkillId id) {
        this.id = id;
    }

    public Offer getOffer() {
        return offer;
    }

    public void setOffer(Offer offer) {
        this.offer = offer;
    }

    public Skill getSkill() {
        return skill;
    }

    public void setSkill(Skill skill) {
        this.skill = skill;
    }

    public Boolean getIsRequired() {
        return isRequired;
    }

    public void setIsRequired(Boolean isRequired) {
        this.isRequired = isRequired;
    }
}
