package com.devondeck.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.security.Principal;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.dto.OfferUpdateRequest;
import com.devondeck.entity.Offer;
import com.devondeck.entity.Organization;
import com.devondeck.entity.Role;
import com.devondeck.entity.User;
import com.devondeck.repository.OrganizationRepository;
import com.devondeck.repository.UserRepository;
import com.devondeck.service.OfferService;

@ExtendWith(MockitoExtension.class)
class OfferControllerTest {

    @Mock
    private OfferService offerService;
    @Mock
    private UserRepository userRepository;
    @Mock
    private OrganizationRepository organizationRepository;

    @InjectMocks
    private OfferController offerController;

    @Test
    void organizationCannotModifyAnotherOrganizationsOffer() {
        User user = new User();
        user.setIdUser(4L);
        user.setRole(Role.ORGANIZATION);
        Organization authenticatedOrganization = new Organization();
        authenticatedOrganization.setIdOrganization(8L);
        Organization offerOwner = new Organization();
        offerOwner.setIdOrganization(9L);
        Offer offer = new Offer();
        offer.setIdOffer(15L);
        offer.setOrganization(offerOwner);

        when(userRepository.findByEmail("org@example.com")).thenReturn(Optional.of(user));
        when(organizationRepository.findByUser_IdUser(4L))
                .thenReturn(Optional.of(authenticatedOrganization));
        when(offerService.afficherOffer(15L)).thenReturn(offer);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> offerController.modifierOffer(
                        15L,
                        new OfferUpdateRequest(
                                "New title", "Description", "Tunis", "Full-Time",
                                "Hybride", "Master", null, null, "PUBLIEE", null),
                        principal("org@example.com")));

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        verify(offerService, never()).modifierOffer(
                org.mockito.ArgumentMatchers.eq(15L),
                org.mockito.ArgumentMatchers.any(OfferUpdateRequest.class));
    }

    private Principal principal(String email) {
        return () -> email;
    }
}
