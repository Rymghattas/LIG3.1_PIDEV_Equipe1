package com.devondeck.dto;

import java.time.LocalDate;
import java.util.List;

public record OfferUpdateRequest(
        String title,
        String description,
        String city,
        String contractType,
        String workMode,
        String studyLevel,
        LocalDate publicationDate,
        LocalDate deadline,
        String status,
        List<String> skills) {
}
