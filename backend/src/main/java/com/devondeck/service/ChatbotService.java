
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

    public ChatbotService(
            DeveloperRepository developerRepository,
            OfferRepository offerRepository,
            ApplicationRepository applicationRepository,
            MatchingService matchingService) {

        this.developerRepository = developerRepository;
        this.offerRepository = offerRepository;
        this.applicationRepository = applicationRepository;
        this.matchingService = matchingService;
    }

    // =====================================================
    // MÉTHODE PRINCIPALE
    // =====================================================

    public ChatbotResponseDTO repondre(User user, String message) {

        String q = normaliser(message);

        // VISITEUR SANS COMPTE
        if (user == null) {
            return repondreVisiteur(q);
        }

        // UTILISATEUR CONNECTÉ
        Role role = user.getRole();

        if (role != Role.DEVELOPER && role != Role.ORGANIZATION) {
            return reponse(
                    "L'assistant DevOnDeck est destiné aux développeurs et aux organisations.",
                    List.of("Comment créer un compte ?", "Principe de DevOnDeck ?")
            );
        }

        boolean dev = role == Role.DEVELOPER;

        if (q.isBlank()) {
            return reponse(
                    "Posez-moi une question sur DevOnDeck. Vous pouvez demander comment créer un compte, compléter un profil, publier une offre, postuler, suivre une candidature, utiliser le matching, les notifications ou la messagerie.",
                    menu(dev)
            );
        }

        // SALUTATIONS
        if (contient(q, "bonjour", "bonsoir", "salut", "hello",
                "salam", "ahla", "coucou")) {

            return reponse(
                    "Bonjour ! Je suis l'assistant DevOnDeck. " +
                            "Je peux vous guider dans les fonctionnalités de votre espace " +
                            (dev ? "Développeur" : "Organisation") + ". Que souhaitez-vous faire ?",
                    menu(dev)
            );
        }

        if (contient(q, "merci", "thanks", "barakallah")) {
            return reponse(
                    "Avec plaisir ! Je reste disponible pour vous aider à utiliser DevOnDeck.",
                    menu(dev)
            );
        }

        // AIDE GÉNÉRALE
        if (contient(q, "aide", "help", "menu", "que peux tu faire",
                "que sais tu faire", "fonctionnalites", "fonctionnalite")) {

            return reponse(
                    "Je peux vous expliquer le fonctionnement de DevOnDeck et vous guider pour le compte, le profil, les offres, les candidatures, le matching, les notifications, la messagerie et les évaluations. Je peux aussi recommander des offres compatibles à un développeur.",
                    menu(dev)
            );
        }

        // PRÉSENTATION
        if (contient(q, "principe", "objectif", "but de", "a quoi sert",
                "c est quoi devondeck", "qu est ce que devondeck",
                "presentation", "fonctionnement de l application",
                "fonctionnement de la plateforme", "application devondeck",
                "plateforme devondeck", "devondeck c est quoi",
                "idee de l application", "concept de l application")) {

            return reponse(
                    "DevOnDeck est une plateforme de mise en relation entre les développeurs et les organisations. " +
                            "Le développeur crée un profil, présente ses compétences et son CV, consulte les offres et peut postuler. " +
                            "L'organisation présente son profil, publie et gère ses offres, consulte les candidatures reçues et décide de les accepter ou de les refuser. " +
                            "La plateforme accompagne ces échanges avec le matching des compétences, le suivi des candidatures, les notifications, la messagerie et les évaluations.",
                    menu(dev)
            );
        }

        // RÔLES
        if (contient(q, "difference entre", "role du developpeur",
                "role de l organisation", "que fait un developpeur",
                "que fait une organisation", "qui peut utiliser",
                "types d utilisateur", "deux espaces", "deux roles",
                "developpeur ou organisation")) {

            return reponse(
                    "DevOnDeck propose deux espaces. Le Développeur crée et met à jour son profil, ajoute ses compétences et son CV, recherche des offres, postule et suit ses candidatures. " +
                            "L'Organisation crée son profil, publie des offres, consulte les candidatures reçues et peut les accepter ou les refuser.",
                    menu(dev)
            );
        }

        // INSCRIPTION
        if (contient(q, "inscription", "inscrire", "creer un compte",
                "creation de compte", "nouveau compte", "register",
                "sign up", "s enregistrer")) {

            return reponse(
                    "Pour créer un compte, choisissez « Créer un compte » depuis l'écran de connexion, puis sélectionnez le type de compte : Développeur ou Organisation. " +
                            "Remplissez les champs demandés et validez le formulaire. Les deux types de comptes disposent d'un espace adapté à leur rôle.",
                    menu(dev)
            );
        }

        // CONNEXION
        if (contient(q, "connexion", "connecter", "login",
                "se connecter", "mot de passe", "deconnexion",
                "deconnecter", "quitter ma session", "logout")) {

            return reponse(
                    "Pour vous connecter, utilisez l'adresse e-mail et le mot de passe de votre compte depuis l'écran « Se connecter ». " +
                            "Pour quitter votre espace, utilisez « Déconnexion ». Si la connexion échoue, vérifiez vos identifiants.",
                    menu(dev)
            );
        }

        // PROFIL
        if (contient(q, "profil", "modifier mes informations",
                "modifier mon profil", "mettre a jour",
                "informations personnelles", "bio",
                "description du profil", "photo de profil")) {

            return reponse(
                    dev
                            ? "Dans « Profil », consultez vos informations puis utilisez la modification du profil pour mettre à jour votre nom, vos coordonnées, votre biographie et votre niveau d'études. Un profil complet aide les organisations à mieux comprendre votre parcours."
                            : "Dans « Profil », consultez et modifiez les informations de votre organisation, notamment son nom, sa description, son secteur, sa taille, son site web, son adresse et son téléphone.",
                    menu(dev)
            );
        }

        // CV
        if (contient(q, "cv", "curriculum vitae",
                "televerser mon cv", "ajouter mon cv",
                "modifier mon cv", "fichier cv")) {

            return reponse(
                    dev
                            ? "Vous pouvez ajouter ou mettre à jour votre CV depuis votre profil Développeur, dans la partie consacrée au CV. Vérifiez que le document choisi est au format accepté par le formulaire."
                            : "Le CV concerne le profil du développeur. En tant qu'organisation, vous pouvez consulter les informations disponibles du candidat selon les règles de confidentialité de la candidature.",
                    menu(dev)
            );
        }

        // COMPÉTENCES ET EXPÉRIENCES
        if (contient(q, "competence", "technologie", "langage",
                "framework", "experience", "formation",
                "niveau d etude", "etudes", "education")) {

            return reponse(
                    dev
                            ? "Ajoutez vos langages, frameworks, compétences techniques, expériences et niveau d'études dans votre profil. Ces informations servent notamment à présenter votre parcours et à calculer la compatibilité avec les offres."
                            : "Les compétences, technologies, expériences et le niveau d'études renseignés par les développeurs permettent de mieux comprendre leur profil et d'évaluer leur adéquation avec les compétences demandées dans une offre.",
                    menu(dev)
            );
        }

        // RECOMMANDATIONS PERSONNALISÉES
        if (contient(q, "recommande", "recommandation", "conseille",
                "offre pour moi", "offres pour moi", "offre adaptee",
                "offres adaptees", "quelle offre", "meilleure offre",
                "me correspond", "offres compatibles",
                "offre compatible", "suggestion d offre")) {

            return dev
                    ? recommander(user)
                    : reponse(
                    "Les recommandations personnalisées sont destinées aux développeurs. En tant qu'organisation, vous pouvez publier et gérer vos offres, puis consulter les candidatures reçues.",
                    menu(false)
            );
        }

        // RECHERCHE ET CONSULTATION DES OFFRES
        if (contient(q, "chercher une offre", "rechercher une offre",
                "trouver une offre", "consulter les offres",
                "voir les offres", "offres disponibles",
                "liste des offres", "opportunite",
                "filtrer les offres", "detail d une offre",
                "details d une offre", "ville", "contrat",
                "mode de travail", "teletravail",
                "presentiel", "hybride")) {

            return reponse(
                    dev
                            ? "Ouvrez la rubrique « Offres » pour parcourir les opportunités. Sélectionnez une annonce pour consulter sa description, la ville, le type de contrat, le mode de travail, le niveau d'études et les compétences requises. Vous pourrez ensuite postuler si l'offre vous intéresse."
                            : "Vous pouvez consulter les offres publiées. Pour créer une nouvelle annonce, utilisez la fonction « Publier une offre » de votre espace Organisation. Vous pouvez aussi ouvrir vos offres publiées pour consulter leurs détails.",
                    menu(dev)
            );
        }

        // PUBLICATION DES OFFRES
        if (contient(q, "publier", "publication", "creer une offre",
                "ajouter une offre", "nouvelle offre",
                "poster une offre", "mettre une offre en ligne",
                "annonce emploi")) {

            return reponse(
                    dev
                            ? "La publication des offres est réservée aux organisations. Vous pouvez parcourir les annonces disponibles et postuler depuis la rubrique « Offres »."
                            : "Depuis votre espace Organisation, ouvrez « Publier une offre ». Renseignez le titre, la description, la ville, le type de contrat, le mode de travail, le niveau d'études et les compétences requises, puis validez. Vous pourrez retrouver vos annonces dans « Mes offres publiées ».",
                    menu(dev)
            );
        }

        // GESTION DES OFFRES
        if (contient(q, "mes offres", "offres publiees",
                "modifier une offre", "supprimer une offre",
                "gerer mes offres", "offre urgente")) {

            return reponse(
                    dev
                            ? "La gestion et la publication des offres appartiennent à l'espace Organisation. Dans votre espace Développeur, vous pouvez consulter les offres disponibles et postuler."
                            : "Ouvrez « Mes offres publiées » dans votre espace Organisation pour retrouver vos annonces et consulter leurs détails.",
                    menu(dev)
            );
        }

        // LETTRE DE MOTIVATION
        if (contient(q, "lettre de motivation", "lettre motivation",
                "cover letter", "pdf motivation", "joindre une lettre",
                "sans lettre", "lettre obligatoire",
                "lettre facultative")) {

            return reponse(
                    "La lettre de motivation est facultative sur DevOnDeck. Le développeur peut envoyer sa candidature sans joindre de lettre. S'il souhaite en ajouter une, il peut joindre un fichier PDF respectant la limite affichée dans le formulaire de candidature.",
                    menu(dev)
            );
        }

        // POSTULER
        if (contient(q, "postuler", "comment candidater",
                "envoyer ma candidature", "faire une candidature",
                "candidater", "postulation", "deposer ma candidature")) {

            return reponse(
                    dev
                            ? "Pour postuler, ouvrez « Offres », sélectionnez l'annonce qui vous intéresse puis appuyez sur « Postuler ». La lettre de motivation est facultative : vous pouvez envoyer votre candidature sans fichier ou joindre un PDF. Vous pourrez ensuite suivre son état dans « Mes candidatures »."
                            : "Les développeurs postulent depuis les détails d'une offre. Dans votre espace Organisation, les candidatures liées à vos annonces apparaissent dans « Candidatures reçues ».",
                    menu(dev)
            );
        }

        // SUIVI DES CANDIDATURES
        if (contient(q, "statut", "etat de ma candidature",
                "suivre ma candidature", "mes candidatures",
                "candidature en attente", "candidature acceptee",
                "candidature refusee", "reponse a ma candidature",
                "resultat de candidature")) {

            return reponse(
                    dev
                            ? "Ouvrez « Mes candidatures » pour retrouver les offres auxquelles vous avez postulé et consulter le statut. Une candidature peut être « En attente », « Acceptée » ou « Refusée »."
                            : "Dans « Candidatures reçues », ouvrez les candidatures liées à vos offres. Vous pouvez consulter les informations disponibles et choisir d'accepter ou de refuser une candidature.",
                    menu(dev)
            );
        }

        // CANDIDATURES REÇUES
        if (contient(q, "candidatures recues", "candidats",
                "voir les candidatures", "gerer les candidatures",
                "accepter", "refuser", "recruter",
                "selectionner un candidat", "identite du candidat")) {

            return reponse(
                    dev
                            ? "Vous pouvez suivre vos propres candidatures dans « Mes candidatures ». La consultation et le traitement des candidatures reçues sont réservés aux organisations."
                            : "Ouvrez « Candidatures reçues » depuis votre espace Organisation. Les candidatures sont présentées avec les informations disponibles et le score de matching. Vous pouvez accepter ou refuser une candidature.",
                    menu(dev)
            );
        }

        // ANONYMAT
        if (contient(q, "anonym", "identite", "nom du candidat",
                "masque", "nom visible", "confidentialite candidat")) {

            return reponse(
                    "Les candidatures sont présentées de manière anonyme à l'organisation au départ. Elle peut examiner les compétences et le niveau d'études sans voir immédiatement l'identité du candidat. L'identité est révélée selon les règles de confidentialité et le fonctionnement de la plateforme.",
                    menu(dev)
            );
        }

        // MATCHING
        if (contient(q, "matching", "compatibilite", "score",
                "pourcentage", "correspondance", "adequation",
                "calcul du score", "score de compatibilite")) {

            return reponse(
                    "Le matching estime la correspondance entre les compétences renseignées dans le profil du développeur et les compétences demandées dans une offre. Le score est une aide pour repérer les profils ou les offres compatibles ; il ne garantit pas à lui seul un recrutement. Compléter et actualiser le profil améliore la pertinence de cette comparaison.",
                    menu(dev)
            );
        }

        // NOTIFICATIONS
        if (contient(q, "notification", "notifications", "notif",
                "alerte", "non lue", "non lues",
                "marquer comme lu")) {

            return reponse(
                    dev
                            ? "Ouvrez « Notifications » pour consulter les informations liées à vos candidatures, notamment lorsqu'une organisation accepte ou refuse votre candidature."
                            : "Ouvrez « Notifications » dans votre espace Organisation pour consulter les nouvelles candidatures et les autres alertes liées à votre compte.",
                    menu(dev)
            );
        }

        // MESSAGERIE
        if (contient(q, "messagerie", "message", "discuter",
                "contacter", "conversation", "envoyer un message",
                "nouveau message", "repondre a un message", "chat")) {

            return reponse(
                    "La messagerie permet aux développeurs et aux organisations d'échanger. Ouvrez « Messagerie », choisissez « Nouveau message », recherchez le nom du destinataire (développeur ou organisation), sélectionnez-le puis ouvrez la conversation pour envoyer votre message. Les conversations existantes se retrouvent dans l'onglet « Conversations ».",
                    menu(dev)
            );
        }

        // ÉVALUATIONS
        if (contient(q, "evaluation", "evaluer", "avis",
                "note", "commentaire", "moderation",
                "avis sur le developpeur")) {

            return reponse(
                    "La rubrique « Évaluations » permet de consulter les évaluations associées au profil du développeur. Une évaluation comporte une note et un commentaire et peut être soumise à une validation par l'administrateur avant publication.",
                    menu(dev)
            );
        }

        // ADMINISTRATION
        if (contient(q, "administrateur", "admin", "moderateur",
                "gerer les utilisateurs", "supprimer un compte")) {

            return reponse(
                    "Certaines opérations d'administration sont réservées au compte Administrateur et ne sont pas disponibles dans les espaces Développeur ou Organisation. Utilisez les fonctions visibles dans votre espace selon votre rôle.",
                    menu(dev)
            );
        }

        // PROBLÈMES TECHNIQUES
        if (contient(q, "bug", "erreur", "probleme",
                "ne fonctionne pas", "bloque", "panne",
                "impossible")) {

            return reponse(
                    "Pour vous aider, précisez la fonctionnalité concernée (connexion, profil, offres, candidature, notifications, messagerie ou évaluations) et le message affiché. Vous pouvez aussi vérifier votre connexion et que votre session est toujours active.",
                    menu(dev)
            );
        }

        // QUESTION NON RECONNUE
        return reponse(
                "Je n'ai pas encore identifié précisément le sujet de votre question. Je peux vous aider sur : le compte et la connexion, le profil et le CV, les compétences, la recherche et la publication des offres, les candidatures et leur statut, la lettre de motivation facultative, le matching, les notifications, la messagerie et les évaluations. Reformulez votre question avec le nom de la fonctionnalité ou décrivez ce que vous souhaitez faire.",
                menu(dev)
        );
    }

    // =====================================================
    // MODE VISITEUR SANS COMPTE
    // =====================================================

    private ChatbotResponseDTO repondreVisiteur(String q) {

        if (q.isBlank()) {
            return reponse(
                    "Bonjour ! Je suis l'assistant DevOnDeck. Comment puis-je vous aider ? Vous pouvez me poser vos questions sur la plateforme.",
                    List.of(
                            "Quel est le principe de DevOnDeck ?",
                            "Comment créer un compte ?",
                            "Comment consulter les offres ?"
                    )
            );
        }

        if (contient(q, "bonjour", "bonsoir", "salut",
                "hello", "salam", "ahla", "coucou")) {

            return reponse(
                    "Bonjour ! Bienvenue sur DevOnDeck. Je suis votre assistant virtuel. Je peux vous expliquer le fonctionnement de la plateforme et ses fonctionnalités.",
                    List.of(
                            "Quel est le principe de DevOnDeck ?",
                            "Comment créer un compte ?"
                    )
            );
        }

        if (contient(q, "merci", "thanks", "barakallah")) {
            return reponse(
                    "Avec plaisir ! N'hésitez pas à me poser d'autres questions sur DevOnDeck.",
                    List.of(
                            "Comment créer un compte ?",
                            "Quelles sont les fonctionnalités ?"
                    )
            );
        }

        // PRÉSENTATION DE LA PLATEFORME
        if (contient(q, "principe", "objectif", "but de",
                "a quoi sert", "c est quoi", "qu est ce que",
                "presentation", "fonctionnement", "concept",
                "idee de l application", "plateforme",
                "application", "devondeck")) {

            return reponse(
                    "DevOnDeck est une plateforme de mise en relation entre les développeurs et les organisations. " +
                            "Les développeurs peuvent créer leur profil, présenter leurs compétences et leur CV, rechercher des offres d'emploi et envoyer des candidatures. " +
                            "Les organisations peuvent présenter leur structure, publier des offres, consulter les candidatures reçues et prendre des décisions de recrutement. " +
                            "La plateforme propose également le matching des compétences, le suivi des candidatures, les notifications, la messagerie et les évaluations.",
                    List.of(
                            "Comment créer un compte ?",
                            "Comment fonctionne le matching ?",
                            "Comment consulter les offres ?"
                    )
            );
        }

        // INSCRIPTION
        if (contient(q, "inscription", "inscrire",
                "creer un compte", "creation de compte",
                "nouveau compte", "register", "sign up",
                "s enregistrer")) {

            return reponse(
                    "Pour rejoindre DevOnDeck, cliquez sur « Créer un compte » depuis l'écran de connexion. Vous pourrez choisir entre deux types de comptes : Développeur ou Organisation. Remplissez les informations demandées puis validez votre inscription.",
                    List.of(
                            "Comment créer un compte développeur ?",
                            "Comment créer un compte organisation ?"
                    )
            );
        }

        // DÉVELOPPEUR
        if (contient(q, "developpeur", "developer",
                "competence", "cv", "profil developpeur")) {

            return reponse(
                    "L'espace Développeur permet de créer un profil, ajouter un CV, présenter ses compétences et ses expériences, consulter les offres, postuler et suivre ses candidatures. La création d'un compte Développeur est nécessaire pour utiliser ces fonctionnalités personnelles.",
                    List.of(
                            "Comment créer un compte développeur ?",
                            "Comment postuler ?"
                    )
            );
        }

        // ORGANISATION
        if (contient(q, "organisation", "entreprise",
                "recruteur", "publier une offre",
                "publier", "recruter")) {

            return reponse(
                    "L'espace Organisation permet de présenter une structure, publier et gérer des offres d'emploi, consulter les candidatures reçues et accepter ou refuser les candidatures. Il faut créer un compte Organisation pour accéder à cet espace.",
                    List.of(
                            "Comment créer un compte organisation ?",
                            "Comment publier une offre ?"
                    )
            );
        }

        // OFFRES
        if (contient(q, "offre", "emploi", "travail",
                "job", "opportunite", "chercher un emploi",
                "recherche d emploi")) {

            return reponse(
                    "DevOnDeck permet de consulter les offres publiées par les organisations. Chaque offre présente notamment sa description, sa ville, son contrat, son mode de travail et les compétences recherchées. Pour postuler, vous devez disposer d'un compte Développeur.",
                    List.of(
                            "Comment créer un compte ?",
                            "Comment postuler ?"
                    )
            );
        }

        // CANDIDATURES ET LETTRE
        if (contient(q, "postuler", "candidature",
                "candidater", "lettre de motivation",
                "cover letter")) {

            return reponse(
                    "Les développeurs peuvent postuler aux offres depuis leurs détails. La lettre de motivation est facultative : une candidature peut être envoyée sans lettre ou avec un fichier PDF. Un compte Développeur est nécessaire pour envoyer une candidature.",
                    List.of(
                            "Comment créer un compte développeur ?",
                            "Comment fonctionne le matching ?"
                    )
            );
        }

        // MATCHING
        if (contient(q, "matching", "compatibilite",
                "score", "correspondance", "competences",
                "pourcentage")) {

            return reponse(
                    "Le matching permet d'estimer la compatibilité entre les compétences d'un développeur et celles demandées dans une offre. Il aide les développeurs à repérer les offres adaptées et les organisations à identifier les candidatures correspondantes.",
                    List.of(
                            "Comment créer un compte ?",
                            "Comment améliorer son profil ?"
                    )
            );
        }

        // MESSAGERIE
        if (contient(q, "messagerie", "message",
                "discuter", "contacter", "conversation", "chat")) {

            return reponse(
                    "DevOnDeck propose une messagerie pour permettre aux développeurs et aux organisations de communiquer. Pour démarrer une conversation, il faut disposer d'un compte et être connecté.",
                    List.of("Comment créer un compte ?")
            );
        }

        // NOTIFICATIONS
        if (contient(q, "notification", "notifications",
                "alerte")) {

            return reponse(
                    "Les notifications permettent aux utilisateurs de recevoir des informations sur leurs activités, notamment les candidatures et les décisions des organisations. Leur consultation nécessite un compte connecté.",
                    List.of("Comment créer un compte ?")
            );
        }

        // ÉVALUATIONS
        if (contient(q, "evaluation", "evaluer",
                "avis", "note")) {

            return reponse(
                    "DevOnDeck propose un système d'évaluations permettant de consulter des notes et des commentaires associés aux profils. Certaines actions d'évaluation nécessitent un compte connecté.",
                    List.of("Comment créer un compte ?")
            );
        }

        // PROFIL
        if (contient(q, "profil", "modifier",
                "informations personnelles", "mon compte",
                "mes informations")) {

            return reponse(
                    "Les développeurs et les organisations disposent chacun d'un profil adapté à leur rôle. Pour consulter ou modifier vos informations personnelles, vous devez créer un compte et vous connecter.",
                    List.of(
                            "Comment créer un compte développeur ?",
                            "Comment créer un compte organisation ?"
                    )
            );
        }

        // QUESTION NON RECONNUE
        return reponse(
                "Bienvenue sur DevOnDeck ! Je peux vous aider à découvrir la plateforme. DevOnDeck met en relation les développeurs et les organisations. Posez-moi une question sur les comptes, les profils, les offres, les candidatures, le matching, les notifications, la messagerie ou les évaluations.",
                List.of(
                        "Quel est le principe de DevOnDeck ?",
                        "Comment créer un compte ?",
                        "Comment postuler ?",
                        "Comment fonctionne le matching ?"
                )
        );
    }

    // =====================================================
    // RECOMMANDATIONS PERSONNALISÉES POUR LE DÉVELOPPEUR
    // =====================================================

    private ChatbotResponseDTO recommander(User user) {

        Developer developer = developerRepository
                .findByUser_IdUser(user.getIdUser())
                .orElse(null);

        if (developer == null) {
            return reponse(
                    "Je n'ai pas trouvé votre profil développeur. Vérifiez que votre profil est bien créé et associé à votre compte.",
                    menu(true)
            );
        }

        List<OffreSuggestionDTO> top = offerRepository.findAll().stream()
                .filter(o -> "PUBLIEE".equalsIgnoreCase(
                        String.valueOf(o.getStatus())))
                .filter(o -> !applicationRepository
                        .existsByDeveloper_IdDeveloperAndOffer_IdOffer(
                                developer.getIdDeveloper(),
                                o.getIdOffer()))
                .map(o -> versSuggestion(o, developer))
                .filter(s -> s.score() > 0)
                .sorted(Comparator.comparingInt(
                        OffreSuggestionDTO::score).reversed())
                .limit(3)
                .toList();

        if (top.isEmpty()) {
            return reponse(
                    "Je n'ai pas trouvé d'offre publiée correspondant suffisamment à vos compétences pour le moment. Complétez votre profil et ajoutez vos compétences dans « Profil » pour améliorer les recommandations.",
                    menu(true)
            );
        }

        return new ChatbotResponseDTO(
                "Voici les offres publiées les plus compatibles avec les compétences de votre profil :",
                List.of(
                        "Comment postuler ?",
                        "Comment fonctionne le matching ?",
                        "Mes notifications"
                ),
                top
        );
    }

    private OffreSuggestionDTO versSuggestion(
            Offer offer,
            Developer developer) {

        Number score = matchingService
                .calculateCompatibilityScore(offer, developer);

        String organisation = offer.getOrganization() != null
                ? offer.getOrganization().getName()
                : "Organisation non renseignée";

        return new OffreSuggestionDTO(
                offer.getIdOffer(),
                offer.getTitle(),
                organisation,
                offer.getCity(),
                score == null ? 0 : score.intValue()
        );
    }

    // =====================================================
    // RÉPONSES ET SUGGESTIONS
    // =====================================================

    private ChatbotResponseDTO reponse(
            String texte,
            List<String> suggestions) {

        return new ChatbotResponseDTO(
                texte,
                suggestions,
                List.of()
        );
    }

    private List<String> menu(boolean dev) {

        if (dev) {
            return List.of(
                    "Comment postuler ?",
                    "Recommande-moi des offres",
                    "Comment fonctionne le matching ?",
                    "Mes notifications",
                    "Messagerie"
            );
        }

        return List.of(
                "Comment publier une offre ?",
                "Candidatures reçues",
                "Comment fonctionne le matching ?",
                "Mes notifications",
                "Messagerie"
        );
    }

    // =====================================================
    // RECONNAISSANCE DES MOTS ET EXPRESSIONS
    // =====================================================

    private boolean contient(String texte, String... expressions) {

        for (String expression : expressions) {

            String e = normaliser(expression);

            if (!e.isBlank()
                    && (" " + texte + " ").contains(" " + e + " ")) {
                return true;
            }
        }

        return false;
    }

    // =====================================================
    // NORMALISATION DES QUESTIONS
    // =====================================================

    private String normaliser(String valeur) {

        if (valeur == null) {
            return "";
        }

        String s = Normalizer.normalize(
                        valeur,
                        Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replace('’', ' ')
                .replace('\'', ' ')
                .replaceAll("[^a-z0-9\\s]", " ")
                .replaceAll("\\s+", " ")
                .trim();

        // Correction de quelques fautes fréquentes
        s = s.replaceAll("\\bpricipe\\b", "principe")
                .replaceAll("\\bprinciple\\b", "principe")
                .replaceAll("\\bfonctonnement\\b", "fonctionnement")
                .replaceAll("\\bfonctionement\\b", "fonctionnement")
                .replaceAll("\\bdevloppeur\\b", "developpeur")
                .replaceAll("\\bdevelopeur\\b", "developpeur")
                .replaceAll("\\borganisaton\\b", "organisation")
                .replaceAll("\\bcandidture\\b", "candidature")
                .replaceAll("\\bnotifcation\\b", "notification")
                .replaceAll("\\bmessageriee\\b", "messagerie")
                .replaceAll("\\bmatcing\\b", "matching");

        return s;
    }
}
