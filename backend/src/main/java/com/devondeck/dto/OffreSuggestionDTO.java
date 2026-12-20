package com.devondeck.dto;

public record OffreSuggestionDTO(
        Long idOffer,
        String titre,
        String organisation,
        String ville,
        int score
) {}