package com.devondeck.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.devondeck.entity.Organization;
import com.devondeck.repository.OrganizationRepository;
import com.devondeck.repository.ProfileImageRepository;
import com.devondeck.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class OrganizationServiceTest {

    @Mock
    private OrganizationRepository organizationRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private ProfileImageRepository profileImageRepository;

    @InjectMocks
    private OrganizationService organizationService;

    @Test
    void updatesOrganizationCountryAndCity() {
        Organization organization = new Organization();
        organization.setIdOrganization(1L);
        when(organizationRepository.findById(1L)).thenReturn(Optional.of(organization));
        when(organizationRepository.save(any(Organization.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Organization changes = new Organization();
        changes.setCountry("Tunisie");
        changes.setCity("Tunis");

        Organization updated = organizationService.modifierOrganization(1L, changes);

        assertEquals("Tunisie", updated.getCountry());
        assertEquals("Tunis", updated.getCity());
        verify(organizationRepository).save(organization);
    }
}
