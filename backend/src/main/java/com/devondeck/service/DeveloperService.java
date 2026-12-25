package com.devondeck.service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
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
import com.devondeck.entity.Experience;
import com.devondeck.repository.DeveloperRepository;
import com.devondeck.repository.ExperienceRepository;
import com.devondeck.repository.ProfileImageRepository;
import com.devondeck.repository.UserRepository;

@Service
public class DeveloperService {

    private static final long TAILLE_MAX_CV = 5L * 1024 * 1024; // 5 Mo
    private static final List<String> EXTENSIONS_CV = List.of("pdf", "doc", "docx");
    private static final String PHONE_REGEX = "^(\\+216)?[\\s().-]*(\\d[\\s().-]*){8}$";
    private static final String URL_REGEX = "^https?://.+";

    private final DeveloperRepository developerRepository;
    private final UserRepository userRepository;
    private final ExperienceRepository experienceRepository;
    private final ProfileImageRepository profileImageRepository;
    private final DeveloperSkillService developerSkillService;
    private final Path dossierCv;

    public DeveloperService(DeveloperRepository developerRepository,
                            UserRepository userRepository,
                            ExperienceRepository experienceRepository,
                            ProfileImageRepository profileImageRepository,
                            DeveloperSkillService developerSkillService,
                            @Value("${app.upload-dir:uploads/cv}") String uploadDir) {
        this.developerRepository = developerRepository;
        this.userRepository = userRepository;
        this.experienceRepository = experienceRepository;
        this.profileImageRepository = profileImageRepository;
        this.developerSkillService = developerSkillService;
        this.dossierCv = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    public List<Developer> afficherDevelopers() {
        return developerRepository.findAll();
    }

    public Developer afficherDeveloper(Long id) {
        return developerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Développeur introuvable"));
    }

    @Transactional
    public Developer modifierDeveloper(Long id, Developer nouveauDeveloper) {
        Developer developer = afficherDeveloper(id);
        validerModification(nouveauDeveloper);

        if (nouveauDeveloper.getFullName() != null) {
            developer.setFullName(nouveauDeveloper.getFullName().trim());
        }
        if (nouveauDeveloper.getBirthDate() != null) {
            developer.setBirthDate(nouveauDeveloper.getBirthDate());
        }
        if (nouveauDeveloper.getPhone() != null) {
            developer.setPhone(nouveauDeveloper.getPhone().trim());
        }
        if (nouveauDeveloper.getBio() != null) {
            developer.setBio(nouveauDeveloper.getBio());
        }
        if (nouveauDeveloper.getNiveauEtudes() != null) {
            developer.setNiveauEtudes(nouveauDeveloper.getNiveauEtudes());
        }
        if (nouveauDeveloper.getLinkedin() != null) {
            developer.setLinkedin(nettoyer(nouveauDeveloper.getLinkedin()));
        }
        if (nouveauDeveloper.getGithub() != null) {
            developer.setGithub(nettoyer(nouveauDeveloper.getGithub()));
        }

        developerSkillService.synchroniserCompetences(
                developer,
                nouveauDeveloper.getTechnologies(),
                nouveauDeveloper.getFrameworks()
        );
        if (nouveauDeveloper.getExperience() != null) {
            modifierExperience(developer, nouveauDeveloper.getExperience());
        }

        return developerRepository.save(developer);
    }

    // Supprime le développeur ET son compte utilisateur
    @Transactional
    public void supprimerDeveloper(Long id) {
        Developer developer = afficherDeveloper(id);
        profileImageRepository.deleteByProfileTypeAndProfileId("developers", id);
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

    private void validerModification(Developer developer) {
        if (developer.getFullName() != null) {
            exiger(developer.getFullName().trim().length() >= 2,
                    "Saisissez au moins 2 caractères pour le nom complet.");
        }
        if (developer.getBirthDate() != null) {
            exiger(!developer.getBirthDate().isAfter(LocalDate.now()),
                    "La date de naissance ne peut pas être dans le futur.");
        }
        if (developer.getPhone() != null) {
            exiger(developer.getPhone().matches(PHONE_REGEX),
                    "Saisissez un numéro tunisien de 8 chiffres.");
        }
        if (developer.getBio() != null) {
            exiger(developer.getBio().length() <= 255, "La bio est limitée à 255 caractères.");
        }
        if (developer.getNiveauEtudes() != null) {
            exiger(developer.getNiveauEtudes().length() <= 100,
                    "Limitez le niveau d'étude à 100 caractères.");
        }
        if (developer.getExperience() != null) {
            exiger(developer.getExperience().length() <= 2000,
                    "Limitez les expériences à 2 000 caractères.");
        }
        if (developer.getTechnologies() != null) {
            exiger(developer.getTechnologies().stream().anyMatch(nom -> nom != null && !nom.isBlank()),
                    "Choisissez au moins un langage de programmation.");
            developer.getTechnologies().stream()
                    .filter(nom -> nom != null)
                    .forEach(nom -> exiger(nom.length() <= 255,
                            "Chaque compétence doit contenir au maximum 255 caractères."));
        }
        verifierCompetences(developer.getFrameworks());
        if (developer.getLinkedin() != null) {
            exiger(vide(developer.getLinkedin()) || developer.getLinkedin().matches(URL_REGEX),
                    "Le lien LinkedIn doit commencer par http:// ou https://.");
        }
        if (developer.getGithub() != null) {
            exiger(vide(developer.getGithub()) || developer.getGithub().matches(URL_REGEX),
                    "Le lien GitHub doit commencer par http:// ou https://.");
        }
    }

    private void verifierCompetences(String liste) {
        if (liste == null) return;
        for (String nom : liste.split(",")) {
            if (!nom.isBlank()) {
                exiger(nom.trim().length() <= 255,
                        "Chaque compétence doit contenir au maximum 255 caractères.");
            }
        }
    }

    private void modifierExperience(Developer developer, String description) {
        List<Experience> experiences =
                experienceRepository.findByDeveloper_IdDeveloperOrderByIdAsc(developer.getIdDeveloper());
        String descriptionNettoyee = nettoyer(description);

        if (experiences.isEmpty()) {
            if (descriptionNettoyee == null) return;
            Experience experience = new Experience();
            experience.setDeveloper(developer);
            experience.setTitle("Expérience professionnelle");
            experience.setDescription(descriptionNettoyee);
            experienceRepository.save(experience);
            return;
        }

        Experience experience = experiences.get(0);
        experience.setDescription(descriptionNettoyee);
        experienceRepository.save(experience);
    }

    private String nettoyer(String valeur) {
        return vide(valeur) ? null : valeur.trim();
    }

    private boolean vide(String valeur) {
        return valeur == null || valeur.isBlank();
    }

    private void exiger(boolean condition, String message) {
        if (!condition) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
