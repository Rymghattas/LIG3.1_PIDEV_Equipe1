
package com.devondeck.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.devondeck.entity.Application;
import com.devondeck.repository.ApplicationRepository;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;

    public ApplicationService(ApplicationRepository applicationRepository) {
        this.applicationRepository = applicationRepository;
    }

    public Application ajouterApplication(Application application) {
        if (applicationRepository.existsByDeveloperIdDeveloperAndOfferIdOffer(
                application.getDeveloper().getIdDeveloper(),
                application.getOffer().getIdOffer())) {
            throw new RuntimeException("Vous avez déjà postulé à cette offre");
        }

        return applicationRepository.save(application);
    }

    public List<Application> afficherApplications() {
        return applicationRepository.findAll();
    }

    public Application afficherApplication(Long id) {
        return applicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Candidature introuvable"));
    }

    public List<Application> afficherApplicationsParDeveloper(Long idDeveloper) {
        return applicationRepository.findByDeveloperIdDeveloper(idDeveloper);
    }

    public List<Application> afficherApplicationsParOffer(Long idOffer) {
        return applicationRepository.findByOfferIdOffer(idOffer);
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

