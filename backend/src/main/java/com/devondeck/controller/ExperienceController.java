
package com.devondeck.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.devondeck.entity.Experience;
import com.devondeck.service.ExperienceService;

@RestController
@RequestMapping("/api/experiences")
@CrossOrigin(origins = "*")
public class ExperienceController {

    private final ExperienceService experienceService;

    public ExperienceController(ExperienceService experienceService) {
        this.experienceService = experienceService;
    }

    // Consulter toutes les expériences
    @GetMapping
    public List<Experience> afficherExperiences() {
        return experienceService.afficherExperiences();
    }

    // Consulter une expérience par ID
    @GetMapping("/{id}")
    public Experience afficherExperience(@PathVariable Long id) {
        return experienceService.afficherExperience(id);
    }

    // Consulter les expériences d'un développeur
    @GetMapping("/developer/{developerId}")
    public List<Experience> afficherExperiencesParDeveloper(
            @PathVariable Long developerId) {
        return experienceService.afficherExperiencesParDeveloper(developerId);
    }

    // Ajouter une expérience
    @PostMapping
    public Experience ajouterExperience(@RequestBody Experience experience) {
        return experienceService.ajouterExperience(experience);
    }

    // Modifier une expérience
    @PutMapping("/{id}")
    public Experience modifierExperience(
            @PathVariable Long id,
            @RequestBody Experience experience) {
        return experienceService.modifierExperience(id, experience);
    }

    // Supprimer une expérience
    @DeleteMapping("/{id}")
    public void supprimerExperience(@PathVariable Long id) {
        experienceService.supprimerExperience(id);
    }
}
