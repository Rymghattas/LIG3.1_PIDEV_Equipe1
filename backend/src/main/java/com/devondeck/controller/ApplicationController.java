
package com.devondeck.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.devondeck.dto.ReceivedApplicationDTO;
import com.devondeck.entity.Application;
import com.devondeck.service.ApplicationService;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping
    public Application ajouterApplication(@RequestBody Application application) {
        return applicationService.ajouterApplication(application);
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
}

