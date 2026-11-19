package com.devondeck.service;
import java.util.List;

import org.springframework.stereotype.Service;

import com.devondeck.entity.Developer;
import com.devondeck.repository.DeveloperRepository;

@Service
public class DeveloperService {

    private final DeveloperRepository developerRepository;

    public DeveloperService(DeveloperRepository developerRepository) {
        this.developerRepository = developerRepository;
    }

    public Developer ajouterDeveloper(Developer developer) {
        return developerRepository.save(developer);
    }

    public List<Developer> afficherDevelopers() {
        return developerRepository.findAll();
    }

    public Developer afficherDeveloper(Long id) {
        return developerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Développeur introuvable"));
    }

    public Developer modifierDeveloper(Long id, Developer nouveauDeveloper) {
        Developer developer = afficherDeveloper(id);

        developer.setFullName(nouveauDeveloper.getFullName());
        developer.setBirthDate(nouveauDeveloper.getBirthDate());
        developer.setPhone(nouveauDeveloper.getPhone());
        developer.setBio(nouveauDeveloper.getBio());
        developer.setNiveauEtudes(nouveauDeveloper.getNiveauEtudes());
        developer.setCv(nouveauDeveloper.getCv());
        developer.setLinkedin(nouveauDeveloper.getLinkedin());
        developer.setGithub(nouveauDeveloper.getGithub());

        return developerRepository.save(developer);
    }

    public void supprimerDeveloper(Long id) {
        developerRepository.deleteById(id);
    }
}

