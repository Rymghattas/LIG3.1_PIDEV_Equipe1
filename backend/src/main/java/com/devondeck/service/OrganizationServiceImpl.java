package com.devondeck.service;

import com.devondeck.entity.Organization;
import com.devondeck.repository.OrganizationRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;

@Service
@Transactional
public class OrganizationServiceImpl implements OrganizationService{
    @Autowired
    private OrganizationRepository organizationRepository;

    @Override
    public Organization addOrganization(Organization organization) {
        return organizationRepository.save(organization);
    }

    @Override
    public List<Organization> getAllOrganizations() {
        return organizationRepository.findAll();
    }

    @Override
    public Organization getOrganizationById(Long id) {
        return organizationRepository.findById(id)
                .orElse(null);
    }

    @Override
    public Organization updateOrganization(Long id, Organization organization) {

        Organization existingOrganization = organizationRepository.findById(id)
                .orElse(null);

        if (existingOrganization != null) {
            existingOrganization.setName(organization.getName());
            existingOrganization.setDescription(organization.getDescription());
            existingOrganization.setSector(organization.getSector());
            existingOrganization.setWebsite(organization.getWebsite());
            existingOrganization.setAddress(organization.getAddress());
            existingOrganization.setPhone(organization.getPhone());

            return organizationRepository.save(existingOrganization);
        }

        return null;
    }

    @Override
    public void deleteOrganization(Long id) {
        organizationRepository.deleteById(id);
    }
}
