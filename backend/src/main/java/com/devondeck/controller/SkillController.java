package com.devondeck.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.devondeck.entity.Skill;
import com.devondeck.service.SkillService;

@RestController
@RequestMapping("/api/skills")
public class SkillController {

    private final SkillService skillService;

    public SkillController(SkillService skillService) {
        this.skillService = skillService;
    }

    @PostMapping
    public Skill ajouterSkill(@RequestBody Skill skill) {
        return skillService.ajouterSkill(skill);
    }

    @GetMapping
    public List<Skill> afficherSkills() {
        return skillService.afficherSkills();
    }

    @GetMapping("/{id}")
    public Skill afficherSkill(@PathVariable Long id) {
        return skillService.afficherSkill(id);
    }

    @PutMapping("/{id}")
    public Skill modifierSkill(
            @PathVariable Long id,
            @RequestBody Skill skill) {
        return skillService.modifierSkill(id, skill);
    }

    @DeleteMapping("/{id}")
    public void supprimerSkill(@PathVariable Long id) {
        skillService.supprimerSkill(id);
    }
}

