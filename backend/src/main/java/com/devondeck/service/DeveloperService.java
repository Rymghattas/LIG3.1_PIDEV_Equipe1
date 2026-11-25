package com.devondeck.service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.PathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.entity.Developer;
import com.devondeck.repository.DeveloperRepository;
import com.devondeck.repository.UserRepository;

@Service
public class DeveloperService {

    private static final long TAILLE_MAX_CV = 5L * 1024 * 1024; // 5 Mo
    private static final List<String> EXTENSIONS_CV = List.of("pdf", "doc", "docx");

    private final DeveloperRepository developerRepository;
    private final UserRepository userRepository;
    private final Path dossierCv;

    public DeveloperService(DeveloperRepository developerRepository,
                            UserRepository userRepository,
                            @Value("${app.upload-dir:uploads/cv}") String uploadDir) {
        this.developerRepository = developerRepository;
        this.userRepository = userRepository;
        this.dossierCv = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    public List<Developer> afficherDevelopers() {
        return developerRepository.findAll();
    }

    public Developer afficherDeveloper(Long id) {
        return developerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Développeur introuvable"));
    }

    public Developer modifierDeveloper(Long id, Developer nouveauDeveloper) {
        Developer developer = afficherDeveloper(id);

        developer.setFullName(nouveauDeveloper.getFullName());
        developer.setBirthDate(nouveauDeveloper.getBirthDate());
        developer.setPhone(nouveauDeveloper.getPhone());
        developer.setBio(nouveauDeveloper.getBio());
        developer.setNiveauEtudes(nouveauDeveloper.getNiveauEtudes());
        developer.setCv(nouveauDeveloper.getCv());
        developer.setLinkedin(nouveauDeveloper.getLinkedin());
        developer.setGithub(nouveauDeveloper.getGithub());

        return developerRepository.save(developer);
    }

    // Supprime le développeur ET son compte utilisateur
    @Transactional
    public void supprimerDeveloper(Long id) {
        Developer developer = afficherDeveloper(id);
        developerRepository.delete(developer);
        if (developer.getUser() != null) {
            userRepository.delete(developer.getUser());
        }
    }

    // ---------------------------------------------------------------
    // CV (fichier PDF / DOC / DOCX, 5 Mo max)
    // ---------------------------------------------------------------
    public Developer enregistrerCv(Long id, MultipartFile fichier) {
        Developer developer = afficherDeveloper(id);

        if (fichier == null || fichier.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Aucun fichier envoyé.");
        }

        String nomOriginal = fichier.getOriginalFilename() == null ? "" : fichier.getOriginalFilename();
        int point = nomOriginal.lastIndexOf('.');
        String extension = point >= 0 ? nomOriginal.substring(point + 1).toLowerCase(Locale.ROOT) : "";

        if (!EXTENSIONS_CV.contains(extension)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le CV doit être au format PDF, DOC ou DOCX.");
        }
        if (fichier.getSize() > TAILLE_MAX_CV) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le CV ne doit pas dépasser 5 Mo.");
        }

        // Nom généré par le serveur (jamais le nom envoyé par le client)
        String nouveauNom = "cv_" + id + "_" + System.currentTimeMillis() + "." + extension;

        try {
            Files.createDirectories(dossierCv);
            try (InputStream in = fichier.getInputStream()) {
                Files.copy(in, dossierCv.resolve(nouveauNom), StandardCopyOption.REPLACE_EXISTING);
            }
            supprimerFichier(developer.getCv());   // supprime l'ancien CV s'il existe
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Impossible d'enregistrer le CV.");
        }

        developer.setCv(nouveauNom);
        return developerRepository.save(developer);
    }

    public Resource lireCv(Long id) {
        Developer developer = afficherDeveloper(id);
        Path fichier = resoudre(developer.getCv());

        if (fichier == null || !Files.exists(fichier)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Aucun CV enregistré pour ce développeur.");
        }
        return new PathResource(fichier);
    }

    // Retourne le chemin du fichier uniquement s'il est bien dans le dossier des CV
    private Path resoudre(String nom) {
        if (nom == null || nom.isBlank()) return null;
        Path chemin = dossierCv.resolve(nom).normalize();
        return chemin.startsWith(dossierCv) ? chemin : null;
    }

    private void supprimerFichier(String nom) throws IOException {
        Path chemin = resoudre(nom);
        if (chemin != null) Files.deleteIfExists(chemin);
    }
}
