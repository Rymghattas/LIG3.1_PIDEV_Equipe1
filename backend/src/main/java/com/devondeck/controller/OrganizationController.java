
package com.devondeck.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.devondeck.entity.Organization;
import com.devondeck.service.OrganizationService;

@RestController
@RequestMapping("/api/organizations")
public class OrganizationController {

    private final OrganizationService organizationService;

    public OrganizationController(OrganizationService organizationService) {
        this.organizationService = organizationService;
    }

    @PostMapping
    public Organization ajouterOrganization(@RequestBody Organization organization) {
        return organizationService.ajouterOrganization(organization);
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
