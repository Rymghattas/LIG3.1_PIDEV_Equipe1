
package com.devondeck.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.devondeck.backend.entity.OfferSkill;
import com.devondeck.backend.entity.OfferSkillId;
import com.devondeck.backend.repository.OfferSkillRepository;

@Service
public class OfferSkillService {

    private final OfferSkillRepository offerSkillRepository;

    public OfferSkillService(OfferSkillRepository offerSkillRepository) {
        this.offerSkillRepository = offerSkillRepository;
    }

    public OfferSkill ajouterOfferSkill(OfferSkill offerSkill) {
        return offerSkillRepository.save(offerSkill);
    }

    public List<OfferSkill> afficherOfferSkills() {
        return offerSkillRepository.findAll();
    }

    public OfferSkill afficherOfferSkill(OfferSkillId id) {
        return offerSkillRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Association introuvable"));
    }

    public void supprimerOfferSkill(OfferSkillId id) {
        offerSkillRepository.deleteById(id);
    }
}