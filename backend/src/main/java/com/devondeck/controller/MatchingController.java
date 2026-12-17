package com.devondeck.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.dto.matching.MatchingResultDTO;
import com.devondeck.entity.Developer;
import com.devondeck.entity.Offer;
import com.devondeck.entity.Organization;
import com.devondeck.entity.Role;
import com.devondeck.entity.User;
import com.devondeck.repository.DeveloperRepository;
import com.devondeck.repository.OfferRepository;
import com.devondeck.repository.OrganizationRepository;
import com.devondeck.repository.UserRepository;
import com.devondeck.service.MatchingService;

@RestController
@RequestMapping("/api/matching")
public class MatchingController {

    private final MatchingService matchingService;
    private final UserRepository userRepository;
    private final DeveloperRepository developerRepository;
    private final OrganizationRepository organizationRepository;
    private final OfferRepository offerRepository;

    public MatchingController(MatchingService matchingService,
                              UserRepository userRepository,
                              DeveloperRepository developerRepository,
                              OrganizationRepository organizationRepository,
                              OfferRepository offerRepository) {
        this.matchingService = matchingService;
        this.userRepository = userRepository;
        this.developerRepository = developerRepository;
        this.organizationRepository = organizationRepository;
        this.offerRepository = offerRepository;
    }

    @GetMapping("/developer/{developerId}")
    public List<MatchingResultDTO> getDeveloperMatches(
            @PathVariable Long developerId,
            Principal principal) {
        User authenticatedUser = getAuthenticatedUser(principal);
        requireRole(authenticatedUser, Role.DEVELOPER);

        Developer developer = developerRepository.findByUser_IdUser(authenticatedUser.getIdUser())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Profil développeur introuvable."));

        if (!developer.getIdDeveloper().equals(developerId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Vous ne pouvez consulter que vos propres résultats.");
        }

        return matchingService.getDeveloperMatches(developer);
    }

    @GetMapping("/offer/{offerId}")
    public List<MatchingResultDTO> getOfferMatches(
            @PathVariable Long offerId,
            Principal principal) {
        User authenticatedUser = getAuthenticatedUser(principal);
        requireRole(authenticatedUser, Role.ORGANIZATION);

        Organization organization = organizationRepository
                .findByUser_IdUser(authenticatedUser.getIdUser())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Profil organisation introuvable."));

        Offer offer = offerRepository.findById(offerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Offre introuvable."));

        if (!offer.getOrganization().getIdOrganization()
                .equals(organization.getIdOrganization())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Cette offre n'appartient pas à votre organisation.");
        }

        return matchingService.getOfferMatches(offer);
    }

    private User getAuthenticatedUser(Principal principal) {
        if (principal == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Authentification requise.");
        }
        return userRepository.findByEmail(principal.getName().trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Utilisateur authentifié introuvable."));
    }

    private void requireRole(User user, Role role) {
        if (user.getRole() != role) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Cette action n'est pas autorisée pour votre rôle.");
        }
    }
}
