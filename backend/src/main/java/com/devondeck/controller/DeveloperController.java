package com.devondeck.controller;

import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.devondeck.entity.Developer;
import com.devondeck.service.AuthService;
import com.devondeck.service.DeveloperService;

@RestController
@RequestMapping("/api/developers")
public class DeveloperController {

    private final DeveloperService developerService;
    private final AuthService authService;

    public DeveloperController(DeveloperService developerService, AuthService authService) {
        this.developerService = developerService;
        this.authService = authService;
    }

    // Création d'un développeur (compte + profil + compétences + expérience)
    // Même corps JSON que POST /api/auth/register/developer
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Developer ajouterDeveloper(@RequestBody Developer developer) {
        return authService.registerDeveloper(developer);
    }

    @GetMapping
    public List<Developer> afficherDevelopers() {
        return developerService.afficherDevelopers().stream()
                .map(authService::completerProfil).toList();
    }

    @GetMapping("/{id}")
    public Developer afficherDeveloper(@PathVariable Long id) {
        return authService.completerProfil(developerService.afficherDeveloper(id));
    }

    @PutMapping("/{id}")
    public Developer modifierDeveloper(
            @PathVariable Long id,
            @RequestBody Developer developer) {
        return authService.completerProfil(developerService.modifierDeveloper(id, developer));
    }

    @DeleteMapping("/{id}")
    public void supprimerDeveloper(@PathVariable Long id) {
        developerService.supprimerDeveloper(id);
    }

    // Téléverser le CV : form-data, clé "file"
    @PostMapping(value = "/{id}/cv", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Developer televerserCv(@PathVariable Long id,
                                  @RequestParam("file") MultipartFile file) {
        return authService.completerProfil(developerService.enregistrerCv(id, file));
    }

    // Télécharger / afficher le CV
    @GetMapping("/{id}/cv")
    public ResponseEntity<Resource> telechargerCv(@PathVariable Long id) {
        Resource cv = developerService.lireCv(id);
        String nom = cv.getFilename() == null ? "cv" : cv.getFilename();
        MediaType type = nom.toLowerCase().endsWith(".pdf")
                ? MediaType.APPLICATION_PDF : MediaType.APPLICATION_OCTET_STREAM;

        return ResponseEntity.ok()
                .contentType(type)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + nom + "\"")
                .body(cv);
    }
}
