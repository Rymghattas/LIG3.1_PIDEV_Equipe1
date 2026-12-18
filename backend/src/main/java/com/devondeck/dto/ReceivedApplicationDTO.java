package com.devondeck.dto;

import java.time.LocalDateTime;

import com.devondeck.entity.Developer;
import com.devondeck.entity.Offer;

public record ReceivedApplicationDTO(
        Long idApplication,
        Developer developer,
        Offer offer,
        String coverLetter,
        LocalDateTime applicationDate,
        String status,
        Integer compatibilityScore) {
}
