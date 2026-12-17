package com.devondeck.dto.matching;

import java.util.List;

public record MatchingResultDTO(
        Long offerId,
        String offerTitle,
        Long developerId,
        String developerName,
        Integer score,
        boolean matchable,
        int matchedSkillCount,
        int requiredSkillCount,
        List<String> matchedSkills,
        List<String> missingSkills,
        List<String> optionalSkills,
        List<String> additionalSkills,
        String explanation,
        List<RecommendationDTO> recommendations) {
}
