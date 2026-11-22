
package com.devondeck.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.devondeck.entity.DeveloperSkill;
import com.devondeck.entity.DeveloperSkillId;
import com.devondeck.repository.DeveloperSkillRepository;

@Service
public class DeveloperSkillService {

    private final DeveloperSkillRepository developerSkillRepository;

    public DeveloperSkillService(DeveloperSkillRepository developerSkillRepository) {
        this.developerSkillRepository = developerSkillRepository;
    }

    public DeveloperSkill ajouterDeveloperSkill(DeveloperSkill developerSkill) {
        return developerSkillRepository.save(developerSkill);
    }

    public List<DeveloperSkill> afficherDeveloperSkills() {
        return developerSkillRepository.findAll();
    }

    public DeveloperSkill afficherDeveloperSkill(DeveloperSkillId id) {
        return developerSkillRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Association introuvable"));
    }

    public void supprimerDeveloperSkill(DeveloperSkillId id) {
        developerSkillRepository.deleteById(id);
    }
}
