package com.devondeck.controller;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.security.Principal;
import java.util.Optional;

import javax.imageio.ImageIO;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.entity.Developer;
import com.devondeck.entity.Organization;
import com.devondeck.entity.ProfileImage;
import com.devondeck.entity.Role;
import com.devondeck.entity.User;
import com.devondeck.repository.DeveloperRepository;
import com.devondeck.repository.OrganizationRepository;
import com.devondeck.repository.ProfileImageRepository;
import com.devondeck.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class ImageControllerTest {

    @Mock
    private UserRepository users;
    @Mock
    private DeveloperRepository developers;
    @Mock
    private OrganizationRepository organizations;
    @Mock
    private ProfileImageRepository profileImages;

    @InjectMocks
    private ImageController imageController;

    @Test
    void uploadStoresImageInDatabaseAndReturnsIt() throws Exception {
        User user = new User();
        user.setIdUser(4L);
        user.setRole(Role.DEVELOPER);
        Developer developer = new Developer();
        developer.setIdDeveloper(12L);
        ProfileImage imageProfil = new ProfileImage();

        when(users.findByEmail("developer@example.com")).thenReturn(Optional.of(user));
        when(developers.findByUser_IdUser(4L)).thenReturn(Optional.of(developer));
        when(profileImages.findByProfileTypeAndProfileId("developers", 12L))
                .thenReturn(Optional.of(imageProfil));
        when(profileImages.save(any(ProfileImage.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        MockMultipartFile uploaded = new MockMultipartFile(
                "image", "profile.png", "image/png", createPngImage());

        imageController.envoyer("developers", 12L, uploaded, principal("developer@example.com"));

        ArgumentCaptor<ProfileImage> savedImage = ArgumentCaptor.forClass(ProfileImage.class);
        verify(profileImages).save(savedImage.capture());
        assertEquals("developers", savedImage.getValue().getProfileType());
        assertEquals(12L, savedImage.getValue().getProfileId());
        assertNotNull(ImageIO.read(
                new ByteArrayInputStream(savedImage.getValue().getImageData())));

        var response = imageController.lire("developers", 12L);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(MediaType.IMAGE_PNG, response.getHeaders().getContentType());
        assertArrayEquals(savedImage.getValue().getImageData(), response.getBody());
    }

    @Test
    void organizationLogoIsStoredInDatabase() throws Exception {
        User user = new User();
        user.setIdUser(7L);
        user.setRole(Role.ORGANIZATION);
        Organization organization = new Organization();
        organization.setIdOrganization(20L);

        when(users.findByEmail("organization@example.com")).thenReturn(Optional.of(user));
        when(organizations.findByUser_IdUser(7L)).thenReturn(Optional.of(organization));
        when(profileImages.findByProfileTypeAndProfileId("organizations", 20L))
                .thenReturn(Optional.empty());
        when(profileImages.save(any(ProfileImage.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        imageController.modifier(
                "organizations",
                20L,
                new MockMultipartFile("image", "logo.png", "image/png", createPngImage()),
                principal("organization@example.com"));

        ArgumentCaptor<ProfileImage> savedImage = ArgumentCaptor.forClass(ProfileImage.class);
        verify(profileImages).save(savedImage.capture());
        assertEquals("organizations", savedImage.getValue().getProfileType());
        assertEquals(20L, savedImage.getValue().getProfileId());
        assertNotNull(ImageIO.read(
                new ByteArrayInputStream(savedImage.getValue().getImageData())));
    }

    @Test
    void developerCannotUploadImageToAnotherProfile() {
        User user = new User();
        user.setIdUser(4L);
        user.setRole(Role.DEVELOPER);
        Developer developer = new Developer();
        developer.setIdDeveloper(13L);

        when(users.findByEmail("developer@example.com")).thenReturn(Optional.of(user));
        when(developers.findByUser_IdUser(4L)).thenReturn(Optional.of(developer));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> imageController.envoyer(
                        "developers",
                        12L,
                        new MockMultipartFile("image", "profile.png", "image/png", createPngImage()),
                        principal("developer@example.com")));

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        verify(profileImages, never()).save(any(ProfileImage.class));
    }

    private byte[] createPngImage() throws Exception {
        BufferedImage image = new BufferedImage(2, 2, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        ImageIO.write(image, "png", output);
        return output.toByteArray();
    }

    private Principal principal(String email) {
        return () -> email;
    }
}
