package com.devondeck.controller;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

import java.security.Principal;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.entity.Developer;
import com.devondeck.entity.Organization;
import com.devondeck.entity.Offer;
import com.devondeck.entity.Role;
import com.devondeck.entity.User;
import com.devondeck.repository.DeveloperRepository;
import com.devondeck.repository.OfferRepository;
import com.devondeck.repository.OrganizationRepository;
import com.devondeck.repository.UserRepository;
import com.devondeck.service.MatchingService;

@ExtendWith(MockitoExtension.class)
class MatchingControllerTest {

    @Mock
    private MatchingService matchingService;
    @Mock
    private UserRepository userRepository;
    @Mock
    private DeveloperRepository developerRepository;
    @Mock
    private OrganizationRepository organizationRepository;
    @Mock
    private OfferRepository offerRepository;

    private MatchingController controller;

    @BeforeEach
    void setUp() {
        controller = new MatchingController(
                matchingService,
                userRepository,
                developerRepository,
                organizationRepository,
                offerRepository);
    }

    @Test
    void developerCannotRequestAnotherDeveloperMatches() {
        User user = user(Role.DEVELOPER);
        Developer developer = new Developer();
        developer.setIdDeveloper(5L);

        when(userRepository.findByEmail("dev@example.com")).thenReturn(Optional.of(user));
        when(developerRepository.findByUser_IdUser(100L)).thenReturn(Optional.of(developer));

        assertThrows(ResponseStatusException.class,
                () -> controller.getDeveloperMatches(
                        99L,
                        principal("dev@example.com")));
    }

    @Test
    void organizationCannotRequestAnotherOrganizationsOffer() {
        User user = user(Role.ORGANIZATION);
        Organization organization = new Organization();
        organization.setIdOrganization(7L);
        Organization owner = new Organization();
        owner.setIdOrganization(8L);
        Offer offer = new Offer();
        offer.setIdOffer(20L);
        offer.setOrganization(owner);

        when(userRepository.findByEmail("org@example.com")).thenReturn(Optional.of(user));
        when(organizationRepository.findByUser_IdUser(100L))
                .thenReturn(Optional.of(organization));
        when(offerRepository.findById(20L)).thenReturn(Optional.of(offer));

        assertThrows(ResponseStatusException.class,
                () -> controller.getOfferMatches(
                        20L,
                        principal("org@example.com")));
    }

    private User user(Role role) {
        User user = new User();
        user.setIdUser(100L);
        user.setRole(role);
        user.setEmail(role == Role.DEVELOPER
                ? "dev@example.com"
                : "org@example.com");
        return user;
    }

    private Principal principal(String email) {
        return () -> email;
    }
}
