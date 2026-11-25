

package com.devondeck.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.devondeck.entity.Organization;
import com.devondeck.service.AuthService;
import com.devondeck.service.OrganizationService;

@RestController
@RequestMapping("/api/organizations")
public class OrganizationController {

    private final OrganizationService organizationService;
    private final AuthService authService;

    public OrganizationController(OrganizationService organizationService, AuthService authService) {
        this.organizationService = organizationService;
        this.authService = authService;
    }

    // Création d'une organisation (compte + profil)
    // Même corps JSON que POST /api/auth/register/organization
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Organization ajouterOrganization(@RequestBody Organization organization) {
        return authService.registerOrganization(organization);
    }

    @GetMapping
    public List<Organization> afficherOrganizations() {
        return organizationService.afficherOrganizations();
    }

    @GetMapping("/{id}")
    public Organization afficherOrganization(@PathVariable Long id) {
        return organizationService.afficherOrganization(id);
    }

    @PutMapping("/{id}")
    public Organization modifierOrganization(
            @PathVariable Long id,
            @RequestBody Organization organization) {
        return organizationService.modifierOrganization(id, organization);
    }

    @DeleteMapping("/{id}")
    public void supprimerOrganization(@PathVariable Long id) {
        organizationService.supprimerOrganization(id);
    }
}
