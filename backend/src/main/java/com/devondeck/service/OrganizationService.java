package com.devondeck.service;

import com.devondeck.entity.Organization;

import java.util.List;

public interface OrganizationService {
    Organization addOrganization(Organization organization);

    List<Organization> getAllOrganizations();

    Organization getOrganizationById(Long id);

    Organization updateOrganization(Long id, Organization organization);

    void deleteOrganization(Long id);
}