package com.devondeck.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.entity.Developer;
import com.devondeck.entity.DeveloperSkill;
import com.devondeck.entity.DeveloperSkillId;
import com.devondeck.entity.Experience;
import com.devondeck.entity.Organization;
import com.devondeck.entity.Role;
import com.devondeck.entity.Skill;
import com.devondeck.entity.User;
import com.devondeck.repository.DeveloperRepository;
import com.devondeck.repository.DeveloperSkillRepository;
import com.devondeck.repository.ExperienceRepository;
import com.devondeck.repository.OrganizationRepository;
import com.devondeck.repository.SkillRepository;
import com.devondeck.repository.UserRepository;

/** Inscription (développeur / organisation) et connexion. */
@Service
public class AuthService {

    private static final String EMAIL_REGEX = "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$";
    private static final String PASSWORD_REGEX = "^(?=.*[A-Za-z])(?=.*\\d).{8,}$";
    private static final String PHONE_REGEX = "^(\\+216)?[\\s().-]*(\\d[\\s().-]*){8}$";
    private static final String URL_REGEX = "^https?://.+";

    private final UserRepository userRepository;
    private final DeveloperRepository developerRepository;
    private final OrganizationRepository organizationRepository;
    private final SkillRepository skillRepository;
    private final DeveloperSkillRepository developerSkillRepository;
    private final ExperienceRepository experienceRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository,
                       DeveloperRepository developerRepository,
                       OrganizationRepository organizationRepository,
                       SkillRepository skillRepository,
                       DeveloperSkillRepository developerSkillRepository,
                       ExperienceRepository experienceRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.developerRepository = developerRepository;
        this.organizationRepository = organizationRepository;
        this.skillRepository = skillRepository;
        this.developerSkillRepository = developerSkillRepository;
        this.experienceRepository = experienceRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ---------------------------------------------------------------
    // INSCRIPTION DEVELOPPEUR
    // ---------------------------------------------------------------
    @Transactional
    public Developer registerDeveloper(Developer d) {
        // 1) Vérifications (mêmes règles que React)
        exiger(!vide(d.getFullName()) && d.getFullName().trim().length() >= 2, "Le nom complet est obligatoire (2 caractères minimum).");
        verifierEmailEtMotDePasse(d.getEmail(), d.getPassword());
        exiger(d.getBirthDate() != null && d.getBirthDate().isBefore(java.time.LocalDate.now().plusDays(1)),
                "La date de naissance est obligatoire et ne peut pas être dans le futur.");
        exiger(!vide(d.getPhone()) && d.getPhone().matches(PHONE_REGEX), "Saisissez un numéro tunisien de 8 chiffres.");
        exiger(d.getTechnologies() != null && !d.getTechnologies().isEmpty(), "Choisissez au moins un langage de programmation.");
        exiger(vide(d.getBio()) || d.getBio().length() <= 255, "La bio est limitée à 255 caractères.");
        exiger(vide(d.getNiveauEtudes()) || d.getNiveauEtudes().length() <= 100, "Limitez le niveau d'étude à 100 caractères.");
        exiger(vide(d.getExperience()) || d.getExperience().length() <= 2000, "Limitez les expériences à 2 000 caractères.");
        exiger(vide(d.getLinkedin()) || d.getLinkedin().matches(URL_REGEX), "Le lien LinkedIn doit commencer par http:// ou https://.");
        exiger(vide(d.getGithub()) || d.getGithub().matches(URL_REGEX), "Le lien GitHub doit commencer par http:// ou https://.");

        // 2) Compte utilisateur (table users)
        User user = creerUser(d.getEmail(), d.getPassword(), Role.DEVELOPER);

        // 3) Profil développeur (table developers)
        d.setIdDeveloper(null);
        d.setUser(user);
        d.setFullName(d.getFullName().trim());
        d.setPhone(d.getPhone().trim());
        d.setCv(nettoyer(d.getCv()));
        Developer saved = developerRepository.save(d);

        // 4) Langages et frameworks (tables skills + developer_skills)
        lierCompetences(saved, d.getTechnologies(), "Langage");
        lierCompetences(saved, separer(d.getFrameworks()), "Framework");

        // 5) Expérience (table experiences)
        if (!vide(d.getExperience())) {
            Experience experience = new Experience();
            experience.setDeveloper(saved);
            experience.setTitle("Expérience professionnelle");
            experience.setDescription(d.getExperience().trim());
            experienceRepository.save(experience);
        }

        return remplirProfil(saved, user);
    }

    // ---------------------------------------------------------------
    // INSCRIPTION ORGANISATION
    // ---------------------------------------------------------------
    @Transactional
    public Organization registerOrganization(Organization o) {
        exiger(!vide(o.getName()) && o.getName().trim().length() >= 2, "Le nom de l'organisation est obligatoire (2 caractères minimum).");
        verifierEmailEtMotDePasse(o.getEmail(), o.getPassword());
        exiger(!vide(o.getPhone()) && o.getPhone().matches(PHONE_REGEX), "Saisissez un numéro tunisien de 8 chiffres.");
        exiger(!vide(o.getSector()), "Le secteur d'activité est obligatoire.");
        exiger(!vide(o.getAddress()), "L'adresse est obligatoire.");
        exiger(!vide(o.getDescription()) && o.getDescription().trim().length() >= 10 && o.getDescription().length() <= 2000,
                "La description doit contenir entre 10 et 2 000 caractères.");
        exiger(vide(o.getWebsite()) || o.getWebsite().matches(URL_REGEX), "Le site web doit commencer par http:// ou https://.");

        User user = creerUser(o.getEmail(), o.getPassword(), Role.ORGANIZATION);

        o.setIdOrganization(null);
        o.setUser(user);
        o.setName(o.getName().trim());
        o.setWebsite(nettoyer(o.getWebsite()));
        Organization saved = organizationRepository.save(o);

        saved.setEmail(user.getEmail());
        saved.setPassword(null);
        return saved;
    }

    // ---------------------------------------------------------------
    // CONNEXION : renvoie un Developer ou une Organization
    // ---------------------------------------------------------------
    @Transactional(readOnly = true)
    public Object login(String email, String motDePasse) {
        exiger(!vide(email) && !vide(motDePasse), "L'email et le mot de passe sont obligatoires.");

        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .filter(u -> passwordEncoder.matches(motDePasse, u.getPassword()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email ou mot de passe incorrect."));

        if (Boolean.FALSE.equals(user.getStatus())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ce compte est désactivé.");
        }

        if (user.getRole() == Role.DEVELOPER) {
            Developer developer = developerRepository.findByUser_IdUser(user.getIdUser())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profil développeur introuvable."));
            return remplirProfil(developer, user);
        }

        Organization organization = organizationRepository.findByUser_IdUser(user.getIdUser())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profil organisation introuvable."));
        organization.setEmail(user.getEmail());
        return organization;
    }

    // ---------------------------------------------------------------
    // Méthodes internes
    // ---------------------------------------------------------------
    private void verifierEmailEtMotDePasse(String email, String motDePasse) {
        exiger(!vide(email) && email.trim().matches(EMAIL_REGEX), "Saisissez une adresse e-mail valide.");
        exiger(!vide(motDePasse) && motDePasse.matches(PASSWORD_REGEX),
                "Le mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre.");
    }

    private User creerUser(String email, String motDePasse, Role role) {
        String emailNormalise = email.trim().toLowerCase();

        if (userRepository.existsByEmail(emailNormalise)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cet email est déjà utilisé.");
        }

        User user = new User();
        user.setEmail(emailNormalise);
        user.setPassword(passwordEncoder.encode(motDePasse));   // hash BCrypt
        user.setRole(role);
        user.setStatus(true);
        return userRepository.save(user);
    }

    /** Crée la compétence si elle n'existe pas, puis la lie au développeur. */
    private void lierCompetences(Developer developer, List<String> noms, String categorie) {
        if (noms == null) return;

        Map<String, String> uniques = new LinkedHashMap<>();   // évite les doublons "java" / "Java"
        for (String nom : noms) {
            if (nom != null && !nom.isBlank()) {
                uniques.putIfAbsent(nom.trim().toLowerCase(), nom.trim());
            }
        }

        for (String nom : uniques.values()) {
            Skill skill = skillRepository.findByNameIgnoreCase(nom).orElseGet(() -> {
                Skill nouvelle = new Skill();
                nouvelle.setName(nom);
                nouvelle.setCategory(categorie);
                return skillRepository.save(nouvelle);
            });

            DeveloperSkillId id = new DeveloperSkillId(developer.getIdDeveloper(), skill.getIdSkill());
            if (!developerSkillRepository.existsById(id)) {
                developerSkillRepository.save(new DeveloperSkill(id, developer, skill, null));
            }
        }
    }

    /** Remplit les champs React (email, technologies, frameworks, experience) à partir de la base. */
    private Developer remplirProfil(Developer developer, User user) {
        List<String> langages = new ArrayList<>();
        List<String> frameworks = new ArrayList<>();

        for (DeveloperSkill ds : developerSkillRepository.findByDeveloper_IdDeveloper(developer.getIdDeveloper())) {
            if ("Langage".equalsIgnoreCase(ds.getSkill().getCategory())) {
                langages.add(ds.getSkill().getName());
            } else {
                frameworks.add(ds.getSkill().getName());
            }
        }

        List<Experience> experiences = experienceRepository.findByDeveloper_IdDeveloper(developer.getIdDeveloper());

        developer.setEmail(user.getEmail());
        developer.setPassword(null);
        developer.setTechnologies(langages);
        developer.setFrameworks(String.join(", ", frameworks));
        developer.setExperience(experiences.isEmpty() ? null : experiences.get(0).getDescription());
        return developer;
    }

    private void exiger(boolean condition, String message) {
        if (!condition) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    private boolean vide(String s) {
        return s == null || s.isBlank();
    }

    private String nettoyer(String s) {
        return vide(s) ? null : s.trim();
    }

    private List<String> separer(String texte) {
        List<String> liste = new ArrayList<>();
        if (texte != null) {
            for (String element : texte.split(",")) {
                if (!element.isBlank()) liste.add(element.trim());
            }
        }
        return liste;
    }

    public Developer completerProfil(Developer developer) {

            return developer;
    }
}
