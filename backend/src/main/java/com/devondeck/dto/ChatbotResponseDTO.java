package com.devondeck.dto;

import java.util.List;

public record ChatbotResponseDTO(
        String reponse,
        List<String> suggestions,
        List<OffreSuggestionDTO> offres
) {}