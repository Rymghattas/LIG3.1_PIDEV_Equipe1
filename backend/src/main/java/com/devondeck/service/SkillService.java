package com.devondeck.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.devondeck.entity.Skill;
import com.devondeck.repository.SkillRepository;

@Service
public class SkillService {

    private final SkillRepository skillRepository;

    public SkillService(SkillRepository skillRepository) {
        this.skillRepository = skillRepository;
    }

    public Skill ajouterSkill(Skill skill) {
        return skillRepository.save(skill);
    }

    public List<Skill> afficherSkills() {
        return skillRepository.findAll();
    }

    public Skill afficherSkill(Long id) {
        return skillRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Compétence introuvable"));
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
