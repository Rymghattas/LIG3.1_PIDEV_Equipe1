
package com.devondeck.service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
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

    private record Competence(String name, String category) {}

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

    @Transactional
    public void ajouterCompetences(Developer developer, List<String> noms, String categorie) {
        if (noms == null) return;

        Map<String, String> uniques = new LinkedHashMap<>();
        for (String nom : noms) {
            if (nom != null && !nom.isBlank()) {
                uniques.putIfAbsent(nom.trim().toLowerCase(Locale.ROOT), nom.trim());
            }
        }

        for (String nom : uniques.values()) {
            Skill skill = skillRepository.findByNameIgnoreCase(nom).orElseGet(() -> {
                Skill nouvelle = new Skill();
                nouvelle.setName(nom);
                nouvelle.setCategory(categorie);
                return skillRepository.save(nouvelle);
            });

            DeveloperSkillId id = new DeveloperSkillId(developer.getIdDeveloper(), skill.getIdSkill());
            if (!developerSkillRepository.existsById(id)) {
                developerSkillRepository.save(new DeveloperSkill(id, developer, skill, null));
            }
        }
    }

    @Transactional
    public void synchroniserCompetences(Developer developer, List<String> technologies, String frameworks) {
        if (technologies == null && frameworks == null) return;

        Map<String, Competence> competencesSouhaitees = new LinkedHashMap<>();
        List<DeveloperSkill> existantes =
                developerSkillRepository.findByDeveloper_IdDeveloper(developer.getIdDeveloper());

        for (DeveloperSkill association : existantes) {
            Skill skill = association.getSkill();
            if (skill != null && skill.getName() != null) {
                String categorie = "Langage".equalsIgnoreCase(skill.getCategory()) ? "Langage" : "Framework";
                competencesSouhaitees.putIfAbsent(
                        normaliser(skill.getName()),
                        new Competence(skill.getName(), categorie)
                );
            }
        }

        if (technologies != null) {
            competencesSouhaitees.entrySet().removeIf(
                    entree -> "Langage".equals(entree.getValue().category())
            );
            ajouterAuxCompetences(competencesSouhaitees, technologies, "Langage");
        }

        if (frameworks != null) {
            competencesSouhaitees.entrySet().removeIf(
                    entree -> !"Langage".equals(entree.getValue().category())
            );
            ajouterAuxCompetences(
                    competencesSouhaitees,
                    List.of(frameworks.split(",")),
                    "Framework"
            );
        }

        for (DeveloperSkill association : existantes) {
            Skill skill = association.getSkill();
            String cle = skill == null ? null : normaliser(skill.getName());
            if (cle == null || !competencesSouhaitees.containsKey(cle)) {
                developerSkillRepository.delete(association);
            } else {
                competencesSouhaitees.remove(cle);
            }
        }

        for (Competence competence : competencesSouhaitees.values()) {
            Skill skill = skillRepository.findByNameIgnoreCase(competence.name()).orElseGet(() -> {
                Skill nouvelle = new Skill();
                nouvelle.setName(competence.name());
                nouvelle.setCategory(competence.category());
                return skillRepository.save(nouvelle);
            });

            DeveloperSkillId id = new DeveloperSkillId(developer.getIdDeveloper(), skill.getIdSkill());
            if (!developerSkillRepository.existsById(id)) {
                developerSkillRepository.save(new DeveloperSkill(id, developer, skill, null));
            }
        }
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

    private void ajouterAuxCompetences(
            Map<String, Competence> competences,
            List<String> noms,
            String categorie) {
        for (String nom : noms) {
            if (nom != null && !nom.isBlank()) {
                String nomNettoye = nom.trim();
                competences.putIfAbsent(
                        normaliser(nomNettoye),
                        new Competence(nomNettoye, categorie)
                );
            }
        }
    }

    private String normaliser(String nom) {
        return nom == null ? null : nom.trim().toLowerCase(Locale.ROOT);
    }
}
