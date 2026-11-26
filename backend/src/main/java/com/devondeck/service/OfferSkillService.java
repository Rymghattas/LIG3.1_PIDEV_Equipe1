
package com.devondeck.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.entity.OfferSkill;
import com.devondeck.entity.OfferSkillId;
import com.devondeck.entity.Offer;
import com.devondeck.entity.Skill;
import com.devondeck.repository.OfferRepository;
import com.devondeck.repository.OfferSkillRepository;
import com.devondeck.repository.SkillRepository;

@Service
public class OfferSkillService {

    private final OfferSkillRepository offerSkillRepository;

    private final OfferRepository offerRepository;
    private final SkillRepository skillRepository;

    public OfferSkillService(OfferSkillRepository offerSkillRepository,
                             OfferRepository offerRepository,
                             SkillRepository skillRepository) {
        this.offerSkillRepository = offerSkillRepository;
        this.offerRepository = offerRepository;
        this.skillRepository = skillRepository;
    }

    // Accepte {"id": {"offerId": 1, "skillId": 2}, "isRequired": true}
    // ou      {"offer": {"idOffer": 1}, "skill": {"idSkill": 2}, "isRequired": true}
    public OfferSkill ajouterOfferSkill(OfferSkill offerSkill) {
        Long offerId = offerSkill.getId() != null ? offerSkill.getId().getOfferId()
                : offerSkill.getOffer() != null ? offerSkill.getOffer().getIdOffer() : null;
        Long skillId = offerSkill.getId() != null ? offerSkill.getId().getSkillId()
                : offerSkill.getSkill() != null ? offerSkill.getSkill().getIdSkill() : null;

        if (offerId == null || skillId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "offerId et skillId sont obligatoires");
        }

        Offer offer = offerRepository.findById(offerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Offre introuvable"));
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Compétence introuvable"));

        offerSkill.setId(new OfferSkillId(offerId, skillId));
        offerSkill.setOffer(offer);
        offerSkill.setSkill(skill);
        if (offerSkill.getIsRequired() == null) offerSkill.setIsRequired(true);
        return offerSkillRepository.save(offerSkill);
    }

    public List<OfferSkill> afficherOfferSkills() {
        return offerSkillRepository.findAll();
    }

    public OfferSkill afficherOfferSkill(OfferSkillId id) {
        return offerSkillRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Association introuvable"));
    }

    public void supprimerOfferSkill(OfferSkillId id) {
        offerSkillRepository.deleteById(id);
    }
}