package com.devondeck.controller;

import java.io.IOException;
import java.nio.file.*;
import java.security.Principal;
import java.util.Objects;
import javax.imageio.ImageIO;
import org.springframework.core.io.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.entity.Role;
import com.devondeck.entity.User;
import com.devondeck.repository.ApplicationRepository;
import com.devondeck.repository.DeveloperRepository;
import com.devondeck.repository.OrganizationRepository;
import com.devondeck.repository.UserRepository;

@RestController
@RequestMapping("/api/images/{type:developers|organizations}/{id}")
public class ImageController {

    private final UserRepository users;
    private final DeveloperRepository developers;
    private final OrganizationRepository organizations;
    private final ApplicationRepository applications;

    public ImageController(UserRepository users,
                           DeveloperRepository developers,
                           OrganizationRepository organizations,
                           ApplicationRepository applications) {
        this.users = users;
        this.developers = developers;
        this.organizations = organizations;
        this.applications = applications;
    }

    private Path chemin(String type, Long id) {
        return Paths.get("uploads", "images", type + "-" + id + ".png");
    }

    // Ajouter ou changer la photo : le propriétaire ou l'admin
    @PostMapping
    public void envoyer(@PathVariable String type, @PathVariable Long id,
                        @RequestParam("image") MultipartFile image,
                        Principal principal) throws IOException {
        exigerProprietaire(type, id, principal);

        var contenu = ImageIO.read(image.getInputStream());
        if (contenu == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image JPG ou PNG uniquement");
        }
        Files.createDirectories(chemin(type, id).getParent());
        ImageIO.write(contenu, "png", chemin(type, id).toFile());
    }

    // Afficher la photo
    @GetMapping
    public ResponseEntity<Resource> lire(@PathVariable String type, @PathVariable Long id) {
        if (!Files.exists(chemin(type, id))) return ResponseEntity.notFound().build();
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .body(new FileSystemResource(chemin(type, id)));
    }

    // Supprimer la photo (elle est optionnelle)
    @DeleteMapping
    public void supprimer(@PathVariable String type, @PathVariable Long id,
                          Principal principal) throws IOException {
        exigerProprietaire(type, id, principal);
        Files.deleteIfExists(chemin(type, id));
    }

    // true si l'organisation connectée a accepté une candidature de ce développeur
    private boolean organisationAcceptee(Long idDeveloper, Principal principal) {
        if (principal == null) return false;

        return users.findByEmail(principal.getName().trim().toLowerCase())
                .filter(u -> u.getRole() == Role.ORGANIZATION)
                .flatMap(u -> organizations.findByUser_IdUser(u.getIdUser()))
                .map(o -> applications
                        .existsByDeveloper_IdDeveloperAndOffer_Organization_IdOrganizationAndStatusIgnoreCase(
                                idDeveloper, o.getIdOrganization(), "ACCEPTEE"))
                .orElse(false);
    }

    // Seul le propriétaire (ou l'admin) a le droit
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