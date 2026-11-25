package com.devondeck.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.devondeck.entity.Experience;
import com.devondeck.repository.ExperienceRepository;

@Service
public class ExperienceService {

    private final ExperienceRepository experienceRepository;

    public ExperienceService(ExperienceRepository experienceRepository) {
        this.experienceRepository = experienceRepository;
    }

    public Experience ajouterExperience(Experience experience) {
        return experienceRepository.save(experience);
    }

    public List<Experience> afficherExperiences() {
        return experienceRepository.findAll();
    }

    public Experience afficherExperience(Long id) {
        return experienceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Experience introuvable avec l'id " + id));
    }

    public List<Experience> afficherExperiencesParDeveloper(Long developerId) {
        return experienceRepository.findByDeveloper_IdDeveloper(developerId);
    }

    public Experience modifierExperience(Long id, Experience experience) {
        afficherExperience(id);
        experience.setId(id);
        return experienceRepository.save(experience);
    }

    public void supprimerExperience(Long id) {
        experienceRepository.deleteById(id);
    }
}