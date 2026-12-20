package com.devondeck.service;

import java.text.Normalizer;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Service;

import com.devondeck.dto.ChatbotResponseDTO;
import com.devondeck.dto.OffreSuggestionDTO;
import com.devondeck.entity.Developer;
import com.devondeck.entity.Offer;
import com.devondeck.entity.Role;
import com.devondeck.entity.User;
import com.devondeck.repository.ApplicationRepository;
import com.devondeck.repository.DeveloperRepository;
import com.devondeck.repository.OfferRepository;

@Service
public class ChatbotService {

    private final DeveloperRepository developerRepository;
    private final OfferRepository offerRepository;
    private final ApplicationRepository applicationRepository;
    private final MatchingService matchingService;

    public ChatbotService(DeveloperRepository developerRepository,
                          OfferRepository offerRepository,
                          ApplicationRepository applicationRepository,
                          MatchingService matchingService) {
        this.developerRepository = developerRepository;
        this.offerRepository = offerRepository;
        this.applicationRepository = applicationRepository;
        this.matchingService = matchingService;
    }

    public ChatbotResponseDTO repondre(User user, String message) {

        Role role = user.getRole();
        String texte = normaliser(message);

        if (role != Role.DEVELOPER && role != Role.ORGANIZATION) {
            return reponse("Le chatbot est réservé aux développeurs et aux organisations.", List.of());
        }

        boolean dev = role == Role.DEVELOPER;

        if (texte.isBlank()) {
            return reponse("Posez-moi une question, par exemple : « "
                    + (dev ? "comment postuler ?" : "comment publier une offre ?") + " ».", menu(dev));
        }

        // 1) Anonymat des candidats
        if (contientUn(texte, "anonym", "identite", "nom du candidat", "masque", "nom visible")) {
            return reponse(dev
                            ? "Votre candidature est anonyme : l'organisation voit « Candidat n°X », vos compétences et votre niveau d'études. "
                              + "Votre nom, vos coordonnées et votre CV ne sont révélés que si elle accepte votre candidature."
                            : "Les candidatures sont anonymes : vous voyez les compétences et le niveau d'études, mais pas le nom. "
                              + "L'identité et les coordonnées du candidat sont révélées uniquement quand vous acceptez sa candidature.",
                    menu(dev));
        }

        // 2) Recommandation d'offres
        if (contientUn(texte, "recommande", "conseille", "offre pour moi", "offres pour moi",
                "offre adaptee", "offres adaptees", "quelle offre", "meilleure offre", "me correspond")) {
            if (!dev) {
                return reponse("Les recommandations d'offres sont réservées aux développeurs.", menu(false));
            }
            return recommander(user);
        }

        // 3) Évaluations et modération
        if (contientUn(texte, "evaluation", "evaluer", "avis", "moderation")) {
            return reponse(
                    "Une évaluation comporte une note de 1 à 5 et un commentaire de 10 à 1000 caractères, sans lien, email ni numéro de téléphone. "
                            + "Elle est publiée sur le profil du développeur uniquement après validation par un administrateur, "
                            + "qui peut la refuser avec un motif.",
                    menu(dev));
        }

        // 4) Notifications
        if (contientUn(texte, "notification", "notif")) {
            return reponse("Cliquez sur « Notifications » dans le menu : vous y retrouvez "
                    + (dev ? "les réponses à vos candidatures (acceptée ou refusée)."
                    : "les nouvelles candidatures reçues sur vos offres.")
                    + " Un badge indique le nombre de notifications non lues.", menu(dev));
        }

        // 5) Publier une offre
        if (contientUn(texte, "publier", "creer une offre", "ajouter une offre", "nouvelle offre")) {
            return reponse(dev
                            ? "Seules les organisations peuvent publier des offres. Vous pouvez consulter les offres dans « Opportunités »."
                            : "Cliquez sur « Publier une offre », renseignez le titre, la description, la ville, le type de contrat, "
                              + "le mode de travail, le niveau d'études et les compétences requises, puis validez.",
                    menu(dev));
        }

        // 6) Candidatures
        if (contientUn(texte, "postuler", "candidat", "candidature")) {
            return reponse(dev
                            ? "Ouvrez une offre dans « Opportunités », cliquez sur « Postuler » et joignez si vous le souhaitez votre lettre de motivation en PDF. "
                              + "Suivez ensuite le statut dans « Mes candidatures »."
                            : "Dans « Candidatures reçues », vous voyez les candidatures de chacune de vos offres avec le score de compatibilité. "
                              + "Utilisez « Accepter » ou « Refuser » : l'identité du candidat est révélée après l'acceptation.",
                    menu(dev));
        }

        // 7) Profil, CV, compétences
        if (contientUn(texte, "profil", "cv", "competence", "modifier")) {
            return reponse(dev
                            ? "Ouvrez « Profil » puis « Modifier » pour mettre à jour vos informations, vos langages, vos frameworks et téléverser votre CV en PDF. "
                              + "Plus vos compétences sont complètes, meilleures sont les recommandations."
                            : "Ouvrez « Profil » puis « Modifier » pour mettre à jour la description, le secteur, le site web et les informations de votre organisation.",
                    menu(dev));
        }

        // 8) Compte
        if (contientUn(texte, "mot de passe", "connexion", "deconnexion", "compte", "inscription")) {
            return reponse("Utilisez « Se déconnecter » en haut à droite pour quitter votre session. "
                    + "Votre mot de passe doit contenir au moins 8 caractères, dont une lettre et un chiffre.", menu(dev));
        }

        // 9) Politesse et aide
        if (contientUn(texte, "merci")) {
            return reponse("Avec plaisir ! Je reste disponible si vous avez d'autres questions.", menu(dev));
        }
        if (contientUn(texte, "bonjour", "salut", "bonsoir", "hello", "salam", "ahla")) {
            return reponse("Bonjour ! Je suis l'assistant DevOnDeck. Comment puis-je vous aider ?", menu(dev));
        }
        if (contientUn(texte, "aide", "menu", "help", "que peux", "que sais")) {
            return reponse("Voici ce que je peux faire pour vous :", menu(dev));
        }

        return reponse("Je n'ai pas compris votre question. Essayez l'une de ces suggestions :", menu(dev));
    }

    // ===== Recommandation d'offres (développeur) =====

    private ChatbotResponseDTO recommander(User user) {

        Developer developer = developerRepository.findByUser_IdUser(user.getIdUser()).orElse(null);

        if (developer == null) {
            return reponse("Je n'ai pas trouvé votre profil développeur.", menu(true));
        }

        List<OffreSuggestionDTO> top = offerRepository.findAll().stream()
                .filter(o -> "PUBLIEE".equalsIgnoreCase(String.valueOf(o.getStatus())))
                .filter(o -> !applicationRepository.existsByDeveloper_IdDeveloperAndOffer_IdOffer(
                        developer.getIdDeveloper(), o.getIdOffer()))
                .map(o -> versSuggestion(o, developer))
                .filter(s -> s.score() > 0)
                .sorted(Comparator.comparingInt(OffreSuggestionDTO::score).reversed())
                .limit(3)
                .toList();

        if (top.isEmpty()) {
            return reponse("Aucune offre ne correspond pour l'instant à vos compétences. "
                            + "Complétez votre profil dans « Profil » > « Modifier » pour obtenir des recommandations.",
                    menu(true));
        }

        return new ChatbotResponseDTO(
                "Voici les offres les plus compatibles avec vos compétences :",
                List.of("Comment postuler ?", "Mes notifications"),
                top);
    }

    private OffreSuggestionDTO versSuggestion(Offer offer, Developer developer) {

        Number score = matchingService.calculateCompatibilityScore(offer, developer);

        String organisation = offer.getOrganization() != null
                ? offer.getOrganization().getName() : "Organisation non renseignée";

        return new OffreSuggestionDTO(
                offer.getIdOffer(),
                offer.getTitle(),
                organisation,
                offer.getCity(),
                score == null ? 0 : score.intValue());
    }

    // ===== Utilitaires =====

    private ChatbotResponseDTO reponse(String texte, List<String> suggestions) {
        return new ChatbotResponseDTO(texte, suggestions, List.of());
    }

    private List<String> menu(boolean dev) {
        return dev
                ? List.of("Comment postuler ?", "Recommande-moi des offres",
                "Anonymat de ma candidature", "Mes notifications", "Évaluations")
                : List.of("Comment publier une offre ?", "Candidatures reçues",
                "Anonymat des candidats", "Mes notifications", "Évaluations");
    }

    private boolean contientUn(String texte, String... motsCles) {
        for (String mot : motsCles) {
            if (texte.contains(mot)) {
                return true;
            }
        }
        return false;
    }

    // minuscules + suppression des accents
    private String normaliser(String s) {
        if (s == null) {
            return "";
        }
        String sansAccents = Normalizer.normalize(s, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");
        return sansAccents.toLowerCase(Locale.ROOT).trim();
    }
}