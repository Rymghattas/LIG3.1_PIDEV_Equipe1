
package com.devondeck.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.devondeck.entity.DeveloperSkill;
import com.devondeck.entity.DeveloperSkillId;
import com.devondeck.service.DeveloperSkillService;

@RestController
@RequestMapping("/api/developer-skills")
public class DeveloperSkillController {

    private final DeveloperSkillService developerSkillService;

    public DeveloperSkillController(DeveloperSkillService developerSkillService) {
        this.developerSkillService = developerSkillService;
    }

    @PostMapping
    public DeveloperSkill ajouter(@RequestBody DeveloperSkill developerSkill) {
        return developerSkillService.ajouterDeveloperSkill(developerSkill);
    }

    @GetMapping
    public List<DeveloperSkill> afficher() {
        return developerSkillService.afficherDeveloperSkills();
    }

    @DeleteMapping("/{developerId}/{skillId}")
    public void supprimer(
            @PathVariable Long developerId,
            @PathVariable Long skillId) {
        developerSkillService.supprimerDeveloperSkill(
                new DeveloperSkillId(developerId, skillId));
    }
}

