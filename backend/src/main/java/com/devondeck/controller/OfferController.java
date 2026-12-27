
package com.devondeck.controller;
import java.util.Map;
import java.util.List;

import java.security.Principal;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.entity.Offer;
import com.devondeck.entity.Organization;
import com.devondeck.entity.Role;
import com.devondeck.entity.User;
import com.devondeck.repository.OrganizationRepository;
import com.devondeck.repository.UserRepository;
import com.devondeck.service.OfferService;

@RestController
@RequestMapping("/api/offers")
public class OfferController {

    private final OfferService offerService;
    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;

    public OfferController(OfferService offerService,
                           UserRepository userRepository,
                           OrganizationRepository organizationRepository) {
        this.offerService = offerService;
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
    }

    @PostMapping
    public Offer ajouterOffer(@RequestBody Offer offer) {
        return offerService.ajouterOffer(offer);
    }

    @GetMapping
    public List<Offer> afficherOffers() {
        return offerService.afficherOffers();
    }

    @GetMapping("/{id}")
    public Offer afficherOffer(@PathVariable Long id) {
        return offerService.afficherOffer(id);
    }

    @GetMapping("/organization/{idOrganization}")
    public List<Offer> afficherOffersParOrganization(
            @PathVariable Long idOrganization,
            Principal principal) {
        User authenticatedUser = getAuthenticatedUser(principal);
        if (authenticatedUser.getRole() != Role.ORGANIZATION) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Cette action est réservée aux organisations.");
        }

        Organization organization = organizationRepository
                .findByUser_IdUser(authenticatedUser.getIdUser())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Profil organisation introuvable."));

        if (!organization.getIdOrganization().equals(idOrganization)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Vous ne pouvez consulter que les offres de votre organisation.");
        }

        return offerService.afficherOffersParOrganization(idOrganization);
    }

    @PutMapping("/{id}")
    public Offer modifierOffer(
            @PathVariable Long id,
            @RequestBody Offer offer,
            Principal principal) {
        User authenticatedUser = getAuthenticatedUser(principal);
        if (authenticatedUser.getRole() != Role.ORGANIZATION) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Cette action est réservée aux organisations.");
        }

        Organization organization = organizationRepository
                .findByUser_IdUser(authenticatedUser.getIdUser())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Profil organisation introuvable."));
        Offer existingOffer = offerService.afficherOffer(id);
        if (!existingOffer.getOrganization().getIdOrganization().equals(
                organization.getIdOrganization())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Vous ne pouvez modifier que vos propres offres.");
        }

        return offerService.modifierOffer(id, offer);
    }

    @DeleteMapping("/{id}")
    public void supprimerOffer(@PathVariable Long id) {
        offerService.supprimerOffer(id);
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

    @PutMapping("/{id}/urgent")
    public Offer changerUrgence(@PathVariable Long id,
                                @RequestBody Map<String, Boolean> corps,
                                Principal principal) {
        User authenticatedUser = getAuthenticatedUser(principal);
        Offer offer = offerService.afficherOffer(id);

        Organization organization = organizationRepository
                .findByUser_IdUser(authenticatedUser.getIdUser())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "Cette action est réservée aux organisations."));

        if (!offer.getOrganization().getIdOrganization().equals(organization.getIdOrganization())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Vous ne pouvez modifier que vos propres offres.");
        }
        return offerService.changerUrgence(id, Boolean.TRUE.equals(corps.get("urgent")));
    }

    @GetMapping("/publiees")
    public List<Offer> afficherOffresPubliees() {
        return offerService.afficherOffresPubliees();
    }

}
