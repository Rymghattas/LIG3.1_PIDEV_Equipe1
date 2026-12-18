
package com.devondeck.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.dto.ReceivedApplicationDTO;
import com.devondeck.entity.Application;
import com.devondeck.entity.Developer;
import com.devondeck.entity.Offer;
import com.devondeck.repository.ApplicationRepository;
import com.devondeck.repository.DeveloperRepository;
import com.devondeck.repository.OfferRepository;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;

    private final DeveloperRepository developerRepository;
    private final OfferRepository offerRepository;
    private final MatchingService matchingService;

    public ApplicationService(ApplicationRepository applicationRepository,
                              DeveloperRepository developerRepository,
                              OfferRepository offerRepository,
                              MatchingService matchingService) {
        this.applicationRepository = applicationRepository;
        this.developerRepository = developerRepository;
        this.offerRepository = offerRepository;
        this.matchingService = matchingService;
    }

    public Application ajouterApplication(Application application) {
        if (application.getDeveloper() == null || application.getDeveloper().getIdDeveloper() == null
                || application.getOffer() == null || application.getOffer().getIdOffer() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "developer.idDeveloper et offer.idOffer sont obligatoires");
        }

        Long idDeveloper = application.getDeveloper().getIdDeveloper();
        Long idOffer = application.getOffer().getIdOffer();

        Developer developer = developerRepository.findById(idDeveloper)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Développeur introuvable"));
        Offer offer = offerRepository.findById(idOffer)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Offre introuvable"));

        if (applicationRepository.existsByDeveloper_IdDeveloperAndOffer_IdOffer(idDeveloper, idOffer)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Vous avez déjà postulé à cette offre");
        }

        application.setIdApplication(null);
        application.setDeveloper(developer);
        application.setOffer(offer);
        return applicationRepository.save(application);
    }

    public List<Application> afficherApplications() {
        return applicationRepository.findAll();
    }

    public Application afficherApplication(Long id) {
        return applicationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Candidature introuvable"));
    }

    public List<Application> afficherApplicationsParDeveloper(Long idDeveloper) {
        return applicationRepository.findByDeveloper_IdDeveloper(idDeveloper);
    }

    public List<Application> afficherApplicationsParOffer(Long idOffer) {
        return applicationRepository.findByOffer_IdOffer(idOffer);
    }

    public List<ReceivedApplicationDTO> afficherCandidaturesRecuesParOffer(Long idOffer) {
        return afficherApplicationsParOffer(idOffer).stream()
                .map(application -> new ReceivedApplicationDTO(
                        application.getIdApplication(),
                        application.getDeveloper(),
                        application.getOffer(),
                        application.getCoverLetter(),
                        application.getApplicationDate(),
                        application.getStatus(),
                        matchingService.calculateCompatibilityScore(
                                application.getOffer(), application.getDeveloper())))
                .toList();
    }

    public Application modifierApplication(Long id, Application nouvelleApplication) {
        Application application = afficherApplication(id);

        application.setCoverLetter(nouvelleApplication.getCoverLetter());
        application.setStatus(nouvelleApplication.getStatus());

        return applicationRepository.save(application);
    }

    public void supprimerApplication(Long id) {
        applicationRepository.deleteById(id);
    }
}

