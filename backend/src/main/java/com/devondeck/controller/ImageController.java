package com.devondeck.controller;

import java.io.IOException;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.Principal;
import java.util.Objects;
import javax.imageio.ImageIO;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.entity.ProfileImage;
import com.devondeck.entity.Role;
import com.devondeck.entity.User;
import com.devondeck.repository.DeveloperRepository;
import com.devondeck.repository.OrganizationRepository;
import com.devondeck.repository.ProfileImageRepository;
import com.devondeck.repository.UserRepository;

@RestController
@RequestMapping("/api/images/{type:developers|organizations}/{id}")
public class ImageController {

    private final UserRepository users;
    private final DeveloperRepository developers;
    private final OrganizationRepository organizations;
    private final ProfileImageRepository profileImages;

    public ImageController(UserRepository users,
                           DeveloperRepository developers,
                           OrganizationRepository organizations,
                           ProfileImageRepository profileImages) {
        this.users = users;
        this.developers = developers;
        this.organizations = organizations;
        this.profileImages = profileImages;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public void envoyer(@PathVariable String type, @PathVariable Long id,
                        @RequestParam("image") MultipartFile image,
                        Principal principal) throws IOException {
        enregistrer(type, id, image, principal);
    }

    // Remplace l'image existante du développeur ou le logo de l'organisation.
    @PutMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public void modifier(@PathVariable String type, @PathVariable Long id,
                         @RequestParam("image") MultipartFile image,
                         Principal principal) throws IOException {
        enregistrer(type, id, image, principal);
    }

    private void enregistrer(String type, Long id, MultipartFile image, Principal principal)
            throws IOException {
        exigerProprietaire(type, id, principal);

        if (image == null || image.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Aucune image envoyée.");
        }
        if (image.getSize() > 5L * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatusCode.valueOf(413), "L'image ne doit pas dépasser 5 Mo.");
        }
        if (!MediaType.IMAGE_PNG_VALUE.equals(image.getContentType())
                && !MediaType.IMAGE_JPEG_VALUE.equals(image.getContentType())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image JPG ou PNG uniquement");
        }

        BufferedImage contenu;
        try (InputStream input = image.getInputStream()) {
            contenu = ImageIO.read(input);
        }
        if (contenu == null || (long) contenu.getWidth() * contenu.getHeight() > 20_000_000L) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image JPG ou PNG uniquement");
        }

        ByteArrayOutputStream sortie = new ByteArrayOutputStream();
        if (!ImageIO.write(contenu, "png", sortie)) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR, "Impossible d'enregistrer l'image.");
        }

        ProfileImage imageProfil = profileImages.findByProfileTypeAndProfileId(type, id)
                .orElseGet(ProfileImage::new);
        imageProfil.setProfileType(type);
        imageProfil.setProfileId(id);
        imageProfil.setImageData(sortie.toByteArray());
        profileImages.save(imageProfil);

        Files.deleteIfExists(ancienFichier(type, id));
    }

    @GetMapping
    public ResponseEntity<byte[]> lire(@PathVariable String type, @PathVariable Long id) throws IOException {
        ProfileImage image = profileImages.findByProfileTypeAndProfileId(type, id)
                .orElse(null);
        if (image == null) image = migrerAncienneImage(type, id);
        if (image == null) return ResponseEntity.notFound().build();

        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .body(image.getImageData());
    }

    // La photo est optionnelle ; seul le propriétaire ou l'administrateur peut la supprimer.
    @DeleteMapping
    public void supprimer(@PathVariable String type, @PathVariable Long id,
                          Principal principal) throws IOException {
        exigerProprietaire(type, id, principal);
        profileImages.deleteByProfileTypeAndProfileId(type, id);
        Files.deleteIfExists(ancienFichier(type, id));
    }

    private ProfileImage migrerAncienneImage(String type, Long id) throws IOException {
        Path ancienFichier = ancienFichier(type, id);
        if (!Files.exists(ancienFichier)) return null;

        ProfileImage image = new ProfileImage();
        image.setProfileType(type);
        image.setProfileId(id);
        image.setImageData(Files.readAllBytes(ancienFichier));
        ProfileImage enregistree = profileImages.save(image);
        Files.delete(ancienFichier);
        return enregistree;
    }

    private Path ancienFichier(String type, Long id) {
        return Paths.get("uploads", "images", type + "-" + id + ".png");
    }

    // Seul le propriétaire du profil ou l'administrateur peut modifier l'image.
    private void exigerProprietaire(String type, Long id, Principal principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Connectez-vous.");
        }
        User user = users.findByEmail(principal.getName().trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        if (user.getRole() == Role.ADMIN) return;

        boolean proprietaire = false;
        if (type.equals("developers") && user.getRole() == Role.DEVELOPER) {
            proprietaire = developers.findByUser_IdUser(user.getIdUser())
                    .map(d -> Objects.equals(d.getIdDeveloper(), id)).orElse(false);
        } else if (type.equals("organizations") && user.getRole() == Role.ORGANIZATION) {
            proprietaire = organizations.findByUser_IdUser(user.getIdUser())
                    .map(o -> Objects.equals(o.getIdOrganization(), id)).orElse(false);
        }

        if (!proprietaire) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Accès non autorisé.");
        }
    }
}