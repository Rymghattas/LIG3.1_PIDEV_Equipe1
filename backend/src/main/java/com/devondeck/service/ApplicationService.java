package com.devondeck.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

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
    private final NotificationService notificationService;

    public ApplicationService(ApplicationRepository applicationRepository,
                              DeveloperRepository developerRepository,
                              OfferRepository offerRepository,
                              NotificationService notificationService) {
        this.applicationRepository = applicationRepository;
        this.developerRepository = developerRepository;
        this.offerRepository = offerRepository;
        this.notificationService = notificationService;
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
        Application saved = applicationRepository.save(application);

        // Notification à l'ORGANISATION qui a publié l'offre
        notificationService.creer(
                offer.getOrganization().getUser().getIdUser(),
                "NOUVELLE_CANDIDATURE",
                developer.getFullName() + " a postulé à votre offre : " + offer.getTitle()
        );

        return saved;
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

    public Application modifierApplication(Long id, Application nouvelleApplication) {
        Application application = afficherApplication(id);

        String ancienStatut = application.getStatus();

        application.setCoverLetter(nouvelleApplication.getCoverLetter());
        application.setStatus(nouvelleApplication.getStatus());

        Application saved = applicationRepository.save(application);

        // Notification au DÉVELOPPEUR seulement si le statut a changé
        String nouveauStatut = saved.getStatus();
        boolean change = nouveauStatut != null && !nouveauStatut.equals(ancienStatut);

        if (change) {
            Long idUserDeveloper = saved.getDeveloper().getUser().getIdUser();
            String titreOffre = saved.getOffer().getTitle();

            if (nouveauStatut.equalsIgnoreCase("ACCEPTEE")) {
                notificationService.creer(
                        idUserDeveloper,
                        "CANDIDATURE_ACCEPTEE",
                        "Votre candidature pour « " + titreOffre + " » a été acceptée."
                );
            } else if (nouveauStatut.equalsIgnoreCase("REFUSEE")) {
                notificationService.creer(
                        idUserDeveloper,
                        "CANDIDATURE_REFUSEE",
                        "Votre candidature pour « " + titreOffre + " » a été refusée."
                );
            }
        }

        return saved;
    }

    public void supprimerApplication(Long id) {
        applicationRepository.deleteById(id);
    }
}