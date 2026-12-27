
package com.devondeck.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.entity.Organization;
import com.devondeck.repository.OrganizationRepository;
import com.devondeck.repository.ProfileImageRepository;
import com.devondeck.repository.UserRepository;

@Service
public class OrganizationService {

    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final ProfileImageRepository profileImageRepository;

    public OrganizationService(OrganizationRepository organizationRepository,
                               UserRepository userRepository,
                               ProfileImageRepository profileImageRepository) {
        this.organizationRepository = organizationRepository;
        this.userRepository = userRepository;
        this.profileImageRepository = profileImageRepository;
    }

    public List<Organization> afficherOrganizations() {
        return organizationRepository.findAll();
    }

    public Organization afficherOrganization(Long id) {
        return organizationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Organisation introuvable"));
    }

    public Organization modifierOrganization(Long id, Organization nouvelleOrganization) {
        Organization organization = afficherOrganization(id);

        organization.setName(nouvelleOrganization.getName());
        organization.setDescription(nouvelleOrganization.getDescription());
        organization.setSector(nouvelleOrganization.getSector());
        organization.setOrganizationSize(nouvelleOrganization.getOrganizationSize());
        organization.setWebsite(nouvelleOrganization.getWebsite());
        organization.setAddress(nouvelleOrganization.getAddress());
        organization.setCountry(nouvelleOrganization.getCountry());
        organization.setCity(nouvelleOrganization.getCity());
        organization.setPhone(nouvelleOrganization.getPhone());

        return organizationRepository.save(organization);
    }

    // Supprime l'organisation ET son compte utilisateur
    @Transactional
    public void supprimerOrganization(Long id) {
        Organization organization = afficherOrganization(id);
        profileImageRepository.deleteByProfileTypeAndProfileId("organizations", id);
        organizationRepository.delete(organization);
        if (organization.getUser() != null) {
            userRepository.delete(organization.getUser());
        }
    }
}
