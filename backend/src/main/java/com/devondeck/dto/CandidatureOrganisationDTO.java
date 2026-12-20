package com.devondeck.dto;

import java.time.LocalDateTime;
import java.util.List;

public record CandidatureOrganisationDTO(
        Long idApplication,
        Long idOffer,
        String titreOffre,
        String statut,
        LocalDateTime dateCandidature,
        String lettreMotivation,

        String codeCandidat,
        boolean identiteRevelee,

        // Toujours visibles
        String niveauEtudes,
        String bio,
        List<String> competences,
        String email,
        String phone,
        String linkedin,
        String github,
        String cv,

        // Visibles seulement après acceptation (sinon null)
        String fullName,
        Long idDeveloper
) {}