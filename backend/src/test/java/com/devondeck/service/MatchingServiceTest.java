package com.devondeck.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.devondeck.dto.matching.MatchingResultDTO;
import com.devondeck.entity.Application;
import com.devondeck.entity.Developer;
import com.devondeck.entity.DeveloperSkill;
import com.devondeck.entity.DeveloperSkillId;
import com.devondeck.entity.Offer;
import com.devondeck.entity.OfferSkill;
import com.devondeck.entity.OfferSkillId;
import com.devondeck.entity.Skill;
import com.devondeck.repository.ApplicationRepository;
import com.devondeck.repository.DeveloperSkillRepository;
import com.devondeck.repository.OfferRepository;
import com.devondeck.repository.OfferSkillRepository;

@ExtendWith(MockitoExtension.class)
class MatchingServiceTest {

    @Mock
    private OfferRepository offerRepository;
    @Mock
    private OfferSkillRepository offerSkillRepository;
    @Mock
    private DeveloperSkillRepository developerSkillRepository;
    @Mock
    private ApplicationRepository applicationRepository;

    private MatchingService matchingService;
    private Offer offer;
    private Developer developer;

    @BeforeEach
    void setUp() {
        matchingService = new MatchingService(
                offerRepository,
                offerSkillRepository,
                developerSkillRepository,
                applicationRepository,
                new RecommendationService());

        offer = new Offer();
        offer.setIdOffer(10L);
        offer.setTitle("Développeur Java");

        developer = new Developer();
        developer.setIdDeveloper(5L);
        developer.setFullName("Alice");
    }

    @Test
    void returns100PercentWhenAllRequiredSkillsMatch() {
        when(offerSkillRepository.findByOffer_IdOffer(10L)).thenReturn(List.of(
                offerSkill("Java", true),
                offerSkill("Spring Boot", true)));
        when(developerSkillRepository.findByDeveloper_IdDeveloper(5L)).thenReturn(List.of(
                developerSkill(" Java "),
                developerSkill("spring   boot")));

        MatchingResultDTO result = matchingService.calculate(offer, developer);

        assertTrue(result.matchable());
        assertEquals(100, result.score());
        assertEquals(2, result.requiredSkillCount());
        assertEquals(2, result.matchedSkillCount());
    }

    @Test
    void returnsPartialScoreAndMissingSkillRecommendations() {
        when(offerSkillRepository.findByOffer_IdOffer(10L)).thenReturn(List.of(
                offerSkill("Java", true),
                offerSkill("Docker", true),
                offerSkill("React", false)));
        when(developerSkillRepository.findByDeveloper_IdDeveloper(5L)).thenReturn(List.of(
                developerSkill("Java"),
                developerSkill("Git")));

        MatchingResultDTO result = matchingService.calculate(offer, developer);

        assertEquals(50, result.score());
        assertEquals(List.of("Docker"), result.missingSkills());
        assertEquals(List.of("React"), result.optionalSkills());
        assertEquals(List.of("Git"), result.additionalSkills());
        assertEquals("Docker",
                result.recommendations().get(0).skill());
    }

    @Test
    void returnsZeroWithoutDeveloperSkills() {
        when(offerSkillRepository.findByOffer_IdOffer(10L)).thenReturn(List.of(
                offerSkill("Python", true)));
        when(developerSkillRepository.findByDeveloper_IdDeveloper(5L)).thenReturn(List.of());

        MatchingResultDTO result = matchingService.calculate(offer, developer);

        assertEquals(0, result.score());
        assertEquals(0, result.matchedSkillCount());
    }

    @Test
    void offerWithoutRequiredSkillsIsNotMatchable() {
        when(offerSkillRepository.findByOffer_IdOffer(10L)).thenReturn(List.of(
                offerSkill("React", false)));
        when(developerSkillRepository.findByDeveloper_IdDeveloper(5L)).thenReturn(List.of(
                developerSkill("React")));

        MatchingResultDTO result = matchingService.calculate(offer, developer);

        assertFalse(result.matchable());
        assertNull(result.score());
        assertEquals(0, result.requiredSkillCount());
        assertTrue(result.recommendations().isEmpty());
        assertEquals(List.of("React"), result.optionalSkills());
    }

    @Test
    void normalizesCaseSpacesAndDuplicates() {
        when(offerSkillRepository.findByOffer_IdOffer(10L)).thenReturn(List.of(
                offerSkill(" Spring   Boot ", true),
                offerSkill("spring boot", true)));
        when(developerSkillRepository.findByDeveloper_IdDeveloper(5L)).thenReturn(List.of(
                developerSkill("SPRING BOOT"),
                developerSkill(" spring boot ")));

        MatchingResultDTO result = matchingService.calculate(offer, developer);

        assertEquals(1, result.requiredSkillCount());
        assertEquals(1, result.matchedSkillCount());
        assertEquals(100, result.score());
    }

    @Test
    void compatibilityScoreIncludesAllOfferSkillsAndIgnoresCaseSpacesAndDuplicates() {
        when(offerSkillRepository.findByOffer_IdOffer(10L)).thenReturn(List.of(
                offerSkill(" Java ", true),
                offerSkill("spring   boot", false),
                offerSkill("SPRING BOOT", true),
                offerSkill("SQL", true)));
        when(developerSkillRepository.findByDeveloper_IdDeveloper(5L)).thenReturn(List.of(
                developerSkill("JAVA"),
                developerSkill(" Spring Boot ")));

        Integer score = matchingService.calculateCompatibilityScore(offer, developer);

        assertEquals(67, score);
    }

    @Test
    void compatibilityScoreIsUnavailableWhenOfferHasNoSkills() {
        when(offerSkillRepository.findByOffer_IdOffer(10L)).thenReturn(List.of());

        Integer score = matchingService.calculateCompatibilityScore(offer, developer);

        assertNull(score);
    }

    @Test
    void offerResultsHaveNoDuplicateDeveloperAndAreSortedByScore() {
        Developer first = developer(1L, "First");
        Developer second = developer(2L, "Second");

        Application duplicateOne = new Application();
        duplicateOne.setDeveloper(first);
        Application duplicateTwo = new Application();
        duplicateTwo.setDeveloper(first);
        Application duplicateThree = new Application();
        duplicateThree.setDeveloper(second);
        when(applicationRepository.findByOffer_IdOffer(10L))
                .thenReturn(List.of(duplicateOne, duplicateTwo, duplicateThree));
        when(offerSkillRepository.findByOffer_IdOffer(10L)).thenReturn(List.of(
                offerSkill("Java", true)));
        when(developerSkillRepository.findByDeveloper_IdDeveloper(1L))
                .thenReturn(List.of(developerSkill("Java")));
        when(developerSkillRepository.findByDeveloper_IdDeveloper(2L))
                .thenReturn(List.of());

        List<MatchingResultDTO> results = matchingService.getOfferMatches(offer);

        assertEquals(2, results.size());
        assertEquals(1L, results.get(0).developerId());
        assertEquals(100, results.get(0).score());
        assertEquals(0, results.get(1).score());
    }

    private OfferSkill offerSkill(String name, boolean required) {
        Skill skill = new Skill();
        skill.setName(name);
        return new OfferSkill(
                new OfferSkillId(10L, null),
                offer,
                skill,
                required);
    }

    private DeveloperSkill developerSkill(String name) {
        Skill skill = new Skill();
        skill.setName(name);
        return new DeveloperSkill(
                new DeveloperSkillId(5L, null),
                developer,
                skill,
                null);
    }

    private Developer developer(Long id, String name) {
        Developer result = new Developer();
        result.setIdDeveloper(id);
        result.setFullName(name);
        return result;
    }
}
