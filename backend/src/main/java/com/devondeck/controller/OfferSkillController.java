package com.devondeck.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.devondeck.entity.OfferSkill;
import com.devondeck.entity.OfferSkillId;
import com.devondeck.service.OfferSkillService;

@RestController
@RequestMapping("/api/offer-skills")
public class OfferSkillController {

    private final OfferSkillService offerSkillService;

    public OfferSkillController(OfferSkillService offerSkillService) {
        this.offerSkillService = offerSkillService;
    }

    @PostMapping
    public OfferSkill ajouter(@RequestBody OfferSkill offerSkill) {
        return offerSkillService.ajouterOfferSkill(offerSkill);
    }

    @GetMapping
    public List<OfferSkill> afficher() {
        return offerSkillService.afficherOfferSkills();
    }

    @DeleteMapping("/{offerId}/{skillId}")
    public void supprimer(
            @PathVariable Long offerId,
            @PathVariable Long skillId) {
        offerSkillService.supprimerOfferSkill(
                new OfferSkillId(offerId, skillId));
    }
}
