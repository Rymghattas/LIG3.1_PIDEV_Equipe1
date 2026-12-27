package com.devondeck.controller;

import java.nio.charset.StandardCharsets;
import java.security.Principal;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;

import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.dto.ReceivedApplicationDTO;
import com.devondeck.entity.Application;
import com.devondeck.entity.Developer;
import com.devondeck.entity.Offer;
import com.devondeck.entity.Organization;
import com.devondeck.entity.Role;
import com.devondeck.entity.User;
import com.devondeck.repository.DeveloperRepository;
import com.devondeck.repository.OfferRepository;
import com.devondeck.repository.OrganizationRepository;
import com.devondeck.repository.UserRepository;
import com.devondeck.service.ApplicationService;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private static final Set<String> STATUTS_VALIDES =
            Set.of("EN_ATTENTE", "ACCEPTEE", "REFUSEE");

    private final ApplicationService applicationService;
    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final DeveloperRepository developerRepository;
    private final OfferRepository offerRepository;

    public ApplicationController(ApplicationService applicationService,
                                 UserRepository userRepository,
                                 OrganizationRepository organizationRepository,
                                 DeveloperRepository developerRepository,
                                 OfferRepository offerRepository) {
        this.applicationService = applicationService;
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.developerRepository = developerRepository;
        this.offerRepository = offerRepository;
    }

    // Postuler : uniquement en son propre nom
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Application ajouterApplication(
            @RequestParam("developerId") Long developerId,
            @RequestParam("offerId") Long offerId,
            @RequestParam(value = "coverLetter", required = false) MultipartFile coverLetterPdf,
            Principal principal) {

        exigerDeveloppeur(principal, developerId);

        Developer developer = new Developer();
        developer.setIdDeveloper(developerId);
        Offer offer = new Offer();
        offer.setIdOffer(offerId);
        Application application = new Application();
        application.setDeveloper(developer);
        application.setOffer(offer);
        return applicationService.ajouterApplication(application, coverLetterPdf);
    }

    // Toutes les candidatures : ADMIN uniquement
    @GetMapping
    public List<Application> afficherApplications(Principal principal) {
        exigerAdmin(principal);
        return applicationService.afficherApplications();
    }

    // Une candidature : le développeur concerné ou l'ADMIN
    @GetMapping("/{id}")
    public Application afficherApplication(@PathVariable Long id, Principal principal) {
        Application application = applicationService.afficherApplication(id);
        exigerDeveloppeur(principal, application.getDeveloper().getIdDeveloper());
        return application;
    }

    // Mes candidatures : le développeur concerné ou l'ADMIN
    @GetMapping("/developer/{idDeveloper}")
    public List<Application> afficherParDeveloper(
            @PathVariable Long idDeveloper, Principal principal) {
        exigerDeveloppeur(principal, idDeveloper);
        return applicationService.afficherApplicationsParDeveloper(idDeveloper);
    }

    // Candidatures reçues (anonymes) : l'organisation propriétaire de l'offre ou l'ADMIN
    @GetMapping("/offer/{idOffer}")
    public List<ReceivedApplicationDTO> afficherParOffer(
            @PathVariable Long idOffer, Principal principal) {

        Offer offer = offerRepository.findById(idOffer)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Offre introuvable."));

        exigerProprietaireOffre(principal, offer);
        return applicationService.afficherCandidaturesRecuesParOffer(idOffer);
    }

    @GetMapping("/{id}/cover-letter")
    public ResponseEntity<Resource> consulterLettreMotivation(
            @PathVariable Long id,
            Principal principal) {
        Organization organization = getAuthenticatedOrganization(principal);
        Application application = applicationService.afficherApplication(id);
        Organization offerOrganization = application.getOffer().getOrganization();
        if (offerOrganization == null
                || !Objects.equals(organization.getIdOrganization(), offerOrganization.getIdOrganization())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Vous n'êtes pas autorisé à consulter cette lettre de motivation.");
        }

        // La lettre n'est consultable qu'après acceptation
        if (!"ACCEPTEE".equals(application.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "La lettre de motivation est consultable après acceptation de la candidature.");
        }

        Resource lettre = applicationService.lireLettreMotivation(application.getCoverLetterFile());
        ContentDisposition disposition = ContentDisposition.inline()
                .filename("lettre-de-motivation-" + id + ".pdf", StandardCharsets.UTF_8)
                .build();
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(lettre);
    }

    // Accepter / refuser : l'organisation propriétaire de l'offre ou l'ADMIN.
    // La réponse est la vue anonyme (le nom n'apparaît que si la candidature est acceptée).
    @PutMapping("/{id}")
    public ReceivedApplicationDTO modifierApplication(
            @PathVariable Long id,
            @RequestBody Application application,
            Principal principal) {

        Application existante = applicationService.afficherApplication(id);
        exigerProprietaireOffre(principal, existante.getOffer());

        String statut = application.getStatus() == null
                ? "" : application.getStatus().trim().toUpperCase(Locale.ROOT);

        if (!STATUTS_VALIDES.contains(statut)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Statut invalide : EN_ATTENTE, ACCEPTEE ou REFUSEE attendu.");
        }

        application.setStatus(statut);

        Application saved = applicationService.modifierApplication(id, application);
        return applicationService.versVueOrganisation(saved);
    }

    // Retirer sa candidature : le développeur concerné ou l'ADMIN
    @DeleteMapping("/{id}")
    public void supprimerApplication(@PathVariable Long id, Principal principal) {
        Application application = applicationService.afficherApplication(id);
        exigerDeveloppeur(principal, application.getDeveloper().getIdDeveloper());
        applicationService.supprimerApplication(id);
    }

    // ===== CONTRÔLES D'ACCÈS =====

    private User utilisateurConnecte(Principal principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise.");
        }
        return userRepository.findByEmail(principal.getName().trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Utilisateur authentifié introuvable."));
    }

    private void exigerAdmin(Principal principal) {
        if (utilisateurConnecte(principal).getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Accès réservé à l'administrateur.");
        }
    }

    // Le développeur concerné, ou l'ADMIN
    private void exigerDeveloppeur(Principal principal, Long idDeveloper) {
        User user = utilisateurConnecte(principal);

        if (user.getRole() == Role.ADMIN) {
            return;
        }

        if (user.getRole() == Role.DEVELOPER) {
            Developer developer = developerRepository.findByUser_IdUser(user.getIdUser())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Profil développeur introuvable."));

            if (Objects.equals(developer.getIdDeveloper(), idDeveloper)) {
                return;
            }
        }

        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Accès non autorisé.");
    }

    // L'organisation propriétaire de l'offre, ou l'ADMIN
    private void exigerProprietaireOffre(Principal principal, Offer offer) {
        User user = utilisateurConnecte(principal);

        if (user.getRole() == Role.ADMIN) {
            return;
        }

        Organization organization = getAuthenticatedOrganization(principal);
        Organization proprietaire = offer.getOrganization();

        if (proprietaire == null
                || !Objects.equals(organization.getIdOrganization(), proprietaire.getIdOrganization())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Cette offre n'appartient pas à votre organisation.");
        }
    }

    private Organization getAuthenticatedOrganization(Principal principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise.");
        }
        User user = userRepository.findByEmail(principal.getName().trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Utilisateur authentifié introuvable."));
        if (user.getRole() != Role.ORGANIZATION) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Cette action est réservée aux organisations.");
        }
        return organizationRepository.findByUser_IdUser(user.getIdUser())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Profil organisation introuvable."));
    }
}