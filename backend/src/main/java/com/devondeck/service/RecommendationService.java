package com.devondeck.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.devondeck.dto.matching.RecommendationDTO;

@Service
public class RecommendationService {

    private static final Map<String, List<RecommendationDTO>> PREDEFINED =
            new LinkedHashMap<>();

    static {
        PREDEFINED.put("docker", List.of(
                new RecommendationDTO("Docker", "FORMATION",
                        "Suivre une formation Docker",
                        "Apprendre les bases des images, conteneurs, volumes et Docker Compose."),
                new RecommendationDTO("Docker", "MINI_PROJET",
                        "Réaliser un mini-projet Docker",
                        "Conteneuriser une application puis la lancer avec Docker Compose.")
        ));
        PREDEFINED.put("react", List.of(
                new RecommendationDTO("React", "MINI_PROJET",
                        "Réaliser une petite application React",
                        "Créer une interface avec composants, état, formulaires et appels API.")
        ));
        PREDEFINED.put("spring boot", List.of(
                new RecommendationDTO("Spring Boot", "PRATIQUE",
                        "Développer une API REST avec Spring Boot",
                        "Créer une API REST avec validation, accès aux données et gestion des erreurs.")
        ));
        PREDEFINED.put("java", List.of(
                new RecommendationDTO("Java", "PRATIQUE",
                        "Pratiquer Java avec des exercices ciblés",
                        "Travailler les classes, collections, streams, exceptions et programmation orientée objet.")
        ));
        PREDEFINED.put("python", List.of(
                new RecommendationDTO("Python", "MINI_PROJET",
                        "Réaliser un mini-projet Python",
                        "Développer un petit programme utilisant des fonctions, structures de données et tests.")
        ));
        PREDEFINED.put("mysql", List.of(
                new RecommendationDTO("MySQL", "PRATIQUE",
                        "Pratiquer la conception de bases MySQL",
                        "Créer un schéma relationnel, écrire des requêtes SQL et utiliser des jointures.")
        ));
    }

    public List<RecommendationDTO> generate(List<String> missingSkills) {
        List<RecommendationDTO> recommendations = new ArrayList<>();
        if (missingSkills == null) return recommendations;

        for (String skill : missingSkills) {
            if (skill == null || skill.isBlank()) continue;
            String key = normalize(skill);
            List<RecommendationDTO> predefined = PREDEFINED.get(key);

            if (predefined != null) {
                predefined.stream()
                        .map(recommendation -> new RecommendationDTO(
                                skill,
                                recommendation.type(),
                                recommendation.title(),
                                recommendation.description()))
                        .forEach(recommendations::add);
            } else {
                recommendations.add(new RecommendationDTO(
                        skill,
                        "PRATIQUE",
                        "Développer une compétence pratique en " + skill,
                        "Réaliser un mini-projet utilisant " + skill
                                + " et ajouter la compétence au profil uniquement après l'avoir réellement acquise."));
            }
        }
        return recommendations;
    }

    private String normalize(String value) {
        return value == null
                ? ""
                : value.trim().replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
    }
}
