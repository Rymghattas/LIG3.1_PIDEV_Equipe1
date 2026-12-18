package com.devondeck.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.security.Principal;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.entity.Application;
import com.devondeck.entity.Offer;
import com.devondeck.entity.Organization;
import com.devondeck.entity.Role;
import com.devondeck.entity.User;
import com.devondeck.repository.OrganizationRepository;
import com.devondeck.repository.UserRepository;
import com.devondeck.service.ApplicationService;

@ExtendWith(MockitoExtension.class)
class ApplicationControllerTest {

    @Mock
    private ApplicationService applicationService;
    @Mock
    private UserRepository userRepository;
    @Mock
    private OrganizationRepository organizationRepository;

    private ApplicationController controller;

    @BeforeEach
    void setUp() {
        controller = new ApplicationController(
                applicationService, userRepository, organizationRepository);
    }

    @Test
    void organizationCanReadPdfForItsOwnOffer() {
        User user = organizationUser();
        Organization organization = organization(12L);
        Application application = applicationOwnedBy(12L);
        ByteArrayResource pdf = new ByteArrayResource("%PDF-1.7".getBytes());
        when(userRepository.findByEmail("org@example.com")).thenReturn(Optional.of(user));
        when(organizationRepository.findByUser_IdUser(5L)).thenReturn(Optional.of(organization));
        when(applicationService.afficherApplication(20L)).thenReturn(application);
        when(applicationService.lireLettreMotivation("stored-file.pdf")).thenReturn(pdf);

        var response = controller.consulterLettreMotivation(20L, principal("org@example.com"));

        assertEquals(MediaType.APPLICATION_PDF, response.getHeaders().getContentType());
        assertEquals("no-store", response.getHeaders().getFirst(HttpHeaders.CACHE_CONTROL));
        verify(applicationService).lireLettreMotivation("stored-file.pdf");
    }

    @Test
    void organizationCannotReadPdfForAnotherOrganizationsOffer() {
        User user = organizationUser();
        when(userRepository.findByEmail("org@example.com")).thenReturn(Optional.of(user));
        when(organizationRepository.findByUser_IdUser(5L))
                .thenReturn(Optional.of(organization(12L)));
        when(applicationService.afficherApplication(20L)).thenReturn(applicationOwnedBy(13L));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> controller.consulterLettreMotivation(20L, principal("org@example.com")));

        assertEquals(403, exception.getStatusCode().value());
        verify(applicationService, never()).lireLettreMotivation(org.mockito.ArgumentMatchers.any());
    }

    private User organizationUser() {
        User user = new User();
        user.setIdUser(5L);
        user.setRole(Role.ORGANIZATION);
        return user;
    }

    private Organization organization(Long id) {
        Organization organization = new Organization();
        organization.setIdOrganization(id);
        return organization;
    }

    private Application applicationOwnedBy(Long organizationId) {
        Organization organization = organization(organizationId);
        Offer offer = new Offer();
        offer.setOrganization(organization);
        Application application = new Application();
        application.setOffer(offer);
        application.setCoverLetterFile("stored-file.pdf");
        return application;
    }

    private Principal principal(String email) {
        return () -> email;
    }
}
