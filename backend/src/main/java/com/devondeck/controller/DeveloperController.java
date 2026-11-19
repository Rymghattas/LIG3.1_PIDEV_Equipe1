package com.devondeck.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.devondeck.entity.Developer;
import com.devondeck.service.DeveloperService;

@RestController
@RequestMapping("/api/developers")
public class DeveloperController {

    private final DeveloperService developerService;

    public DeveloperController(DeveloperService developerService) {
        this.developerService = developerService;
    }

    @PostMapping
    public Developer ajouterDeveloper(@RequestBody Developer developer) {
        return developerService.ajouterDeveloper(developer);
    }

    @GetMapping
    public List<Developer> afficherDevelopers() {
        return developerService.afficherDevelopers();
    }

    @GetMapping("/{id}")
    public Developer afficherDeveloper(@PathVariable Long id) {
        return developerService.afficherDeveloper(id);
    }

    @PutMapping("/{id}")
    public Developer modifierDeveloper(
            @PathVariable Long id,
            @RequestBody Developer developer) {
        return developerService.modifierDeveloper(id, developer);
    }

    @DeleteMapping("/{id}")
    public void supprimerDeveloper(@PathVariable Long id) {
        developerService.supprimerDeveloper(id);
    }
}

