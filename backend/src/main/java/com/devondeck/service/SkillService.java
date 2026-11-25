package com.devondeck.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.entity.Skill;
import com.devondeck.repository.SkillRepository;

@Service
public class SkillService {

    private final SkillRepository skillRepository;

    public SkillService(SkillRepository skillRepository) {
        this.skillRepository = skillRepository;
    }

    public Skill ajouterSkill(Skill skill) {
        if (skill.getName() == null || skill.getName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le nom de la compétence est obligatoire");
        }
        if (skillRepository.findByNameIgnoreCase(skill.getName().trim()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette compétence existe déjà");
        }
        skill.setIdSkill(null);
        skill.setName(skill.getName().trim());
        return skillRepository.save(skill);
    }

    public List<Skill> afficherSkills() {
        return skillRepository.findAll();
    }

    public Skill afficherSkill(Long id) {
        return skillRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Compétence introuvable"));
    }

    public Skill modifierSkill(Long id, Skill nouvelleSkill) {
        Skill skill = afficherSkill(id);

        skill.setName(nouvelleSkill.getName());
        skill.setCategory(nouvelleSkill.getCategory());

        return skillRepository.save(skill);
    }

    public void supprimerSkill(Long id) {
        skillRepository.deleteById(id);
    }
}
