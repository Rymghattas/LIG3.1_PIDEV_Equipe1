package com.devondeck.service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.devondeck.dto.matching.MatchingResultDTO;
import com.devondeck.dto.matching.RecommendationDTO;
import com.devondeck.entity.Application;
import com.devondeck.entity.Developer;
import com.devondeck.entity.DeveloperSkill;
import com.devondeck.entity.Offer;
import com.devondeck.entity.OfferSkill;
import com.devondeck.entity.Skill;
import com.devondeck.repository.ApplicationRepository;
import com.devondeck.repository.DeveloperSkillRepository;
import com.devondeck.repository.OfferRepository;
import com.devondeck.repository.OfferSkillRepository;

@Service
public class MatchingService {

    private final OfferRepository offerRepository;
    private final OfferSkillRepository offerSkillRepository;
    private final DeveloperSkillRepository developerSkillRepository;
    private final ApplicationRepository applicationRepository;
    private final RecommendationService recommendationService;

    public MatchingService(OfferRepository offerRepository,
                           OfferSkillRepository offerSkillRepository,
                           DeveloperSkillRepository developerSkillRepository,
                           ApplicationRepository applicationRepository,
                           RecommendationService recommendationService) {
        this.offerRepository = offerRepository;
        this.offerSkillRepository = offerSkillRepository;
        this.developerSkillRepository = developerSkillRepository;
        this.applicationRepository = applicationRepository;
        this.recommendationService = recommendationService;
    }

    @Transactional(readOnly = true)
    public List<MatchingResultDTO> getDeveloperMatches(Developer developer) {
        return offerRepository.findAll().stream()
                .map(offer -> calculate(offer, developer))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MatchingResultDTO> getOfferMatches(Offer offer) {
        Map<Long, Developer> candidates = new LinkedHashMap<>();
        for (Application application : applicationRepository.findByOffer_IdOffer(offer.getIdOffer())) {
            if (application.getDeveloper() != null) {
                candidates.putIfAbsent(application.getDeveloper().getIdDeveloper(),
                        application.getDeveloper());
            }
        }

        return candidates.values().stream()
                .map(developer -> calculate(offer, developer))
                .sorted(Comparator
                        .comparing(MatchingService::sortScore,
                                Comparator.reverseOrder())
                        .thenComparing(MatchingResultDTO::developerName,
                                Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)))
                .toList();
    }

    @Transactional(readOnly = true)
    public MatchingResultDTO calculate(Offer offer, Developer developer) {
        List<OfferSkill> offerSkills = offerSkillRepository.findByOffer_IdOffer(offer.getIdOffer());

        LinkedHashMap<String, String> required = new LinkedHashMap<>();
        LinkedHashMap<String, String> optional = new LinkedHashMap<>();
        for (OfferSkill offerSkill : offerSkills) {
            Skill skill = offerSkill.getSkill();
            if (skill == null || skill.getName() == null || skill.getName().isBlank()) continue;

            String key = normalize(skill.getName());
            if (Boolean.TRUE.equals(offerSkill.getIsRequired())) {
                required.putIfAbsent(key, skill.getName().trim());
            } else {
                optional.putIfAbsent(key, skill.getName().trim());
            }
        }

        LinkedHashMap<String, String> developerSkills = new LinkedHashMap<>();
        if (developer != null) {
            for (DeveloperSkill developerSkill :
                    developerSkillRepository.findByDeveloper_IdDeveloper(developer.getIdDeveloper())) {
                Skill skill = developerSkill.getSkill();
                if (skill == null || skill.getName() == null || skill.getName().isBlank()) continue;
                developerSkills.putIfAbsent(normalize(skill.getName()), skill.getName().trim());
            }
        }

        List<String> matched = new ArrayList<>();
        List<String> missing = new ArrayList<>();
        for (Map.Entry<String, String> entry : required.entrySet()) {
            if (developerSkills.containsKey(entry.getKey())) {
                matched.add(entry.getValue());
            } else {
                missing.add(entry.getValue());
            }
        }

        List<String> optionalSkills = new ArrayList<>(optional.values());
        Set<String> offerSkillKeys = new LinkedHashSet<>();
        offerSkillKeys.addAll(required.keySet());
        offerSkillKeys.addAll(optional.keySet());

        List<String> additional = developerSkills.entrySet().stream()
                .filter(entry -> !offerSkillKeys.contains(entry.getKey()))
                .map(Map.Entry::getValue)
                .toList();

        boolean matchable = !required.isEmpty();
        Integer score = null;
        String explanation;
        List<RecommendationDTO> recommendations = List.of();

        if (!matchable) {
            explanation = "Cette offre ne contient aucune compétence obligatoire. "
                    + "Le matching n'est pas calculable.";
        } else {
            score = (int) Math.round(
                    (matched.size() * 100.0) / required.size());
            if (developerSkills.isEmpty()) {
                explanation = "Le profil ne possède aucune compétence déclarée.";
            } else {
                explanation = "Le profil possède " + matched.size() + " des "
                        + required.size() + " compétences obligatoires exigées par cette offre.";
            }
            recommendations = recommendationService.generate(missing);
        }

        return new MatchingResultDTO(
                offer.getIdOffer(),
                offer.getTitle(),
                developer == null ? null : developer.getIdDeveloper(),
                developer == null ? null : developer.getFullName(),
                score,
                matchable,
                matched.size(),
                required.size(),
                matched,
                missing,
                optionalSkills,
                additional,
                explanation,
                recommendations);
    }

    @Transactional(readOnly = true)
    public Integer calculateCompatibilityScore(Offer offer, Developer developer) {
        Set<String> soughtSkills = new LinkedHashSet<>();
        for (OfferSkill offerSkill : offerSkillRepository.findByOffer_IdOffer(offer.getIdOffer())) {
            Skill skill = offerSkill.getSkill();
            if (skill != null && skill.getName() != null && !skill.getName().isBlank()) {
                soughtSkills.add(normalize(skill.getName()));
            }
        }

        if (soughtSkills.isEmpty()) {
            return null;
        }

        Set<String> developerSkills = new LinkedHashSet<>();
        if (developer != null) {
            for (DeveloperSkill developerSkill :
                    developerSkillRepository.findByDeveloper_IdDeveloper(developer.getIdDeveloper())) {
                Skill skill = developerSkill.getSkill();
                if (skill != null && skill.getName() != null && !skill.getName().isBlank()) {
                    developerSkills.add(normalize(skill.getName()));
                }
            }
        }

        long matchingSkills = soughtSkills.stream()
                .filter(developerSkills::contains)
                .count();
        return (int) Math.round((matchingSkills * 100.0) / soughtSkills.size());
    }

    public static String normalize(String value) {
        if (value == null) return "";
        return value.trim().replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
    }

    private static Integer sortScore(MatchingResultDTO result) {
        return result.score() == null ? -1 : result.score();
    }
}
