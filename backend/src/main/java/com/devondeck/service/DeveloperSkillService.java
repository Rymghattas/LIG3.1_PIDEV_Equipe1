
package com.devondeck.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.entity.DeveloperSkill;
import com.devondeck.entity.DeveloperSkillId;
import com.devondeck.entity.Developer;
import com.devondeck.entity.Skill;
import com.devondeck.repository.DeveloperRepository;
import com.devondeck.repository.DeveloperSkillRepository;
import com.devondeck.repository.SkillRepository;

@Service
public class DeveloperSkillService {

    private final DeveloperSkillRepository developerSkillRepository;

    private final DeveloperRepository developerRepository;
    private final SkillRepository skillRepository;

    public DeveloperSkillService(DeveloperSkillRepository developerSkillRepository,
                                 DeveloperRepository developerRepository,
                                 SkillRepository skillRepository) {
        this.developerSkillRepository = developerSkillRepository;
        this.developerRepository = developerRepository;
        this.skillRepository = skillRepository;
    }

    // Accepte {"id": {"developerId": 1, "skillId": 2}, "level": "Avancé"}
    // ou      {"developer": {"idDeveloper": 1}, "skill": {"idSkill": 2}, "level": "Avancé"}
    public DeveloperSkill ajouterDeveloperSkill(DeveloperSkill developerSkill) {
        Long developerId = developerSkill.getId() != null ? developerSkill.getId().getDeveloperId()
                : developerSkill.getDeveloper() != null ? developerSkill.getDeveloper().getIdDeveloper() : null;
        Long skillId = developerSkill.getId() != null ? developerSkill.getId().getSkillId()
                : developerSkill.getSkill() != null ? developerSkill.getSkill().getIdSkill() : null;

        if (developerId == null || skillId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "developerId et skillId sont obligatoires");
        }

        Developer developer = developerRepository.findById(developerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Développeur introuvable"));
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Compétence introuvable"));

        developerSkill.setId(new DeveloperSkillId(developerId, skillId));
        developerSkill.setDeveloper(developer);
        developerSkill.setSkill(skill);
        return developerSkillRepository.save(developerSkill);
    }

    public List<DeveloperSkill> afficherDeveloperSkills() {
        return developerSkillRepository.findAll();
    }

    public DeveloperSkill afficherDeveloperSkill(DeveloperSkillId id) {
        return developerSkillRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Association introuvable"));
    }

    public void supprimerDeveloperSkill(DeveloperSkillId id) {
        developerSkillRepository.deleteById(id);
    }
}
