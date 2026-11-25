package com.devondeck.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.entity.Experience;
import com.devondeck.entity.Developer;
import com.devondeck.repository.DeveloperRepository;
import com.devondeck.repository.ExperienceRepository;

@Service
public class ExperienceService {

    private final ExperienceRepository experienceRepository;

    private final DeveloperRepository developerRepository;

    public ExperienceService(ExperienceRepository experienceRepository,
                             DeveloperRepository developerRepository) {
        this.experienceRepository = experienceRepository;
        this.developerRepository = developerRepository;
    }

    // Le développeur doit exister : {"developer": {"idDeveloper": 1}, "title": "..."}
    private void attacherDeveloper(Experience experience) {
        if (experience.getDeveloper() == null || experience.getDeveloper().getIdDeveloper() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "developer.idDeveloper est obligatoire");
        }
        if (experience.getTitle() == null || experience.getTitle().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est obligatoire");
        }
        Developer developer = developerRepository.findById(experience.getDeveloper().getIdDeveloper())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Développeur introuvable"));
        experience.setDeveloper(developer);
    }

    public Experience ajouterExperience(Experience experience) {
        experience.setId(null);
        attacherDeveloper(experience);
        return experienceRepository.save(experience);
    }

    public List<Experience> afficherExperiences() {
        return experienceRepository.findAll();
    }

    public Experience afficherExperience(Long id) {
        return experienceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Experience introuvable avec l'id " + id));
    }

    public List<Experience> afficherExperiencesParDeveloper(Long developerId) {
        return experienceRepository.findByDeveloper_IdDeveloper(developerId);
    }

    public Experience modifierExperience(Long id, Experience experience) {
        afficherExperience(id);
        experience.setId(id);
        attacherDeveloper(experience);
        return experienceRepository.save(experience);
    }

    public void supprimerExperience(Long id) {
        experienceRepository.deleteById(id);
    }
}