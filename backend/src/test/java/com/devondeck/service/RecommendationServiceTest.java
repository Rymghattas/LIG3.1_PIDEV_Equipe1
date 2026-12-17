package com.devondeck.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import org.junit.jupiter.api.Test;

import com.devondeck.dto.matching.RecommendationDTO;

class RecommendationServiceTest {

    private final RecommendationService service = new RecommendationService();

    @Test
    void predefinedRecommendationForKnownMissingSkill() {
        List<RecommendationDTO> recommendations = service.generate(List.of("Docker"));

        assertFalse(recommendations.isEmpty());
        assertTrue(recommendations.stream()
                .allMatch(recommendation -> "Docker".equals(recommendation.skill())));
    }

    @Test
    void genericRecommendationForUnknownMissingSkill() {
        RecommendationDTO recommendation =
                service.generate(List.of("CompétenceInconnue")).get(0);

        assertEquals("CompétenceInconnue", recommendation.skill());
        assertEquals("PRATIQUE", recommendation.type());
        assertTrue(recommendation.description().contains("CompétenceInconnue"));
    }

    @Test
    void noRecommendationsForNoMissingSkills() {
        assertTrue(service.generate(List.of()).isEmpty());
    }
}
