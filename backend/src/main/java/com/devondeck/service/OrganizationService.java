
package com.devondeck.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.devondeck.entity.Organization;
import com.devondeck.repository.OrganizationRepository;

@Service
public class OrganizationService {

    private final OrganizationRepository organizationRepository;

    public OrganizationService(OrganizationRepository organizationRepository) {
        this.organizationRepository = organizationRepository;
    }

    public Organization ajouterOrganization(Organization organization) {
        return organizationRepository.save(organization);
    }

    public List<Organization> afficherOrganizations() {
        return organizationRepository.findAll();
    }

    public Organization afficherOrganization(Long id) {
        return organizationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Organisation introuvable"));
    }

    public Organization modifierOrganization(Long id, Organization nouvelleOrganization) {
        Organization organization = afficherOrganization(id);

        organization.setName(nouvelleOrganization.getName());
        organization.setDescription(nouvelleOrganization.getDescription());
        organization.setSector(nouvelleOrganization.getSector());
        organization.setWebsite(nouvelleOrganization.getWebsite());
        organization.setAddress(nouvelleOrganization.getAddress());
        organization.setPhone(nouvelleOrganization.getPhone());

        return organizationRepository.save(organization);
    }

    public void supprimerOrganization(Long id) {
        organizationRepository.deleteById(id);
    }
}
