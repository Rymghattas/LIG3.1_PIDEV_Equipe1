
package com.devondeck.controller;

import java.nio.charset.StandardCharsets;
import java.security.Principal;
import java.util.List;
import java.util.Locale;
import java.util.Objects;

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
import com.devondeck.repository.OrganizationRepository;
import com.devondeck.repository.UserRepository;
import com.devondeck.service.ApplicationService;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationService applicationService;
    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;

    public ApplicationController(ApplicationService applicationService,
                                 UserRepository userRepository,
                                 OrganizationRepository organizationRepository) {
        this.applicationService = applicationService;
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Application ajouterApplication(
            @RequestParam("developerId") Long developerId,
            @RequestParam("offerId") Long offerId,
            @RequestParam(value = "coverLetter", required = false) MultipartFile coverLetterPdf) {
        Developer developer = new Developer();
        developer.setIdDeveloper(developerId);
        Offer offer = new Offer();
        offer.setIdOffer(offerId);
        Application application = new Application();
        application.setDeveloper(developer);
        application.setOffer(offer);
        return applicationService.ajouterApplication(application, coverLetterPdf);
    }

    @GetMapping
    public List<Application> afficherApplications() {
        return applicationService.afficherApplications();
    }

    @GetMapping("/{id}")
    public Application afficherApplication(@PathVariable Long id) {
        return applicationService.afficherApplication(id);
    }

    @GetMapping("/developer/{idDeveloper}")
    public List<Application> afficherParDeveloper(@PathVariable Long idDeveloper) {
        return applicationService.afficherApplicationsParDeveloper(idDeveloper);
    }

    @GetMapping("/offer/{idOffer}")
    public List<ReceivedApplicationDTO> afficherParOffer(@PathVariable Long idOffer) {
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

    @PutMapping("/{id}")
    public Application modifierApplication(
            @PathVariable Long id,
            @RequestBody Application application) {
        return applicationService.modifierApplication(id, application);
    }

    @DeleteMapping("/{id}")
    public void supprimerApplication(@PathVariable Long id) {
        applicationService.supprimerApplication(id);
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

