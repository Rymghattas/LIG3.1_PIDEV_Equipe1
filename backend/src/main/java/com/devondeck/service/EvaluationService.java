
package com.devondeck.service;

import com.devondeck.entity.Developer;
import com.devondeck.entity.Evaluation;
import com.devondeck.entity.Evaluation.EvaluationStatus;

import com.devondeck.repository.EvaluationRepository;

import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class EvaluationService {

    private static final int COMMENTAIRE_MIN = 10;
    private static final int COMMENTAIRE_MAX = 1000;
    private static final int MOTIF_MIN = 10;
    private static final int MOTIF_MAX = 500;

    private static final Pattern LIEN =
            Pattern.compile("(https?://|www\\.)\\S+", Pattern.CASE_INSENSITIVE);
    private static final Pattern EMAIL =
            Pattern.compile("[\\w.+-]+@[\\w-]+\\.[\\w.]+");
    private static final Pattern TELEPHONE =
            Pattern.compile("(\\+?\\d[\\s.-]?){8,}");
    private static final Pattern MOTS_INAPPROPRIES = Pattern.compile(
            "\\b(idiot|imbécile|imbecile|stupide|crétin|cretin|abruti|connard|salaud|merde|escroc|voleur|arnaqueur)\\b",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE | Pattern.UNICODE_CHARACTER_CLASS);

    @Autowired
    private EvaluationRepository evaluationRepository;

    // Ajouter une évaluation
    public Evaluation ajouterEvaluation(Evaluation evaluation) {

        if (evaluation.getRating() == null ||
                evaluation.getRating() < 1 ||
                evaluation.getRating() > 5) {
            throw new RuntimeException(
                    "La note doit être entre 1 et 5 étoiles"
            );
        }

        String commentaire = evaluation.getComment() == null
                ? "" : evaluation.getComment().trim();

        if (commentaire.length() < COMMENTAIRE_MIN
                || commentaire.length() > COMMENTAIRE_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Le commentaire doit contenir entre " + COMMENTAIRE_MIN
                            + " et " + COMMENTAIRE_MAX + " caractères.");
        }

        if (contientCoordonnees(commentaire)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Le commentaire ne doit contenir ni lien, ni email, ni numéro de téléphone.");
        }

        evaluation.setComment(commentaire);

        if (evaluation.getDeveloper() == null ||
                evaluation.getReviewer() == null) {
            throw new RuntimeException(
                    "Le développeur et l'évaluateur sont obligatoires"
            );
        }

        boolean existe = evaluationRepository.existsByDeveloperAndReviewer(
                evaluation.getDeveloper(),
                evaluation.getReviewer()
        );

        if (existe) {
            throw new RuntimeException(
                    "Vous avez déjà évalué ce développeur"
            );
        }

        evaluation.setStatus(EvaluationStatus.EN_ATTENTE);

        return evaluationRepository.save(evaluation);
    }

    // Afficher les évaluations approuvées d'un développeur
    public List<Evaluation> afficherEvaluationsApprouvees(
            Developer developer) {

        return evaluationRepository.findByDeveloperAndStatus(
                developer,
                EvaluationStatus.APPROUVEE
        );
    }

    // Afficher les évaluations en attente pour l'administrateur
    public List<Evaluation> afficherEvaluationsEnAttente() {

        List<Evaluation> liste =
                evaluationRepository.findByStatus(EvaluationStatus.EN_ATTENTE);

        for (Evaluation e : liste) {
            e.setAlertes(analyser(e));
        }

        return liste;
    }
    public List<Evaluation> afficherEvaluationsRefusees() {
        return evaluationRepository.findByStatus(EvaluationStatus.REFUSEE);
    }

    // Afficher toutes les évaluations approuvées pour l'administrateur
    public List<Evaluation> afficherEvaluationsApprouveesAdmin() {

        return evaluationRepository.findByStatus(
                EvaluationStatus.APPROUVEE
        );
    }

    public Evaluation approuverEvaluation(Long id) {

        Evaluation evaluation = trouverEnAttente(id);

        evaluation.setStatus(EvaluationStatus.APPROUVEE);
        evaluation.setMotifRefus(null);
        evaluation.setDateModeration(LocalDateTime.now());

        return evaluationRepository.save(evaluation);
    }

    public Evaluation refuserEvaluation(Long id, String motif) {

        String motifNettoye = motif == null ? "" : motif.trim();

        if (motifNettoye.length() < MOTIF_MIN || motifNettoye.length() > MOTIF_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Le motif de refus est obligatoire (" + MOTIF_MIN
                            + " à " + MOTIF_MAX + " caractères).");
        }

        Evaluation evaluation = trouverEnAttente(id);

        evaluation.setStatus(EvaluationStatus.REFUSEE);
        evaluation.setMotifRefus(motifNettoye);
        evaluation.setDateModeration(LocalDateTime.now());

        return evaluationRepository.save(evaluation);
    }
    // Supprimer une évaluation
    public void supprimerEvaluation(Long id) {

        if (!evaluationRepository.existsById(id)) {
            throw new RuntimeException(
                    "Evaluation introuvable"
            );
        }

        evaluationRepository.deleteById(id);
    }

    private Evaluation trouverEnAttente(Long id) {

        Evaluation evaluation = evaluationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Évaluation introuvable."));

        if (evaluation.getStatus() != EvaluationStatus.EN_ATTENTE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Cette évaluation a déjà été modérée.");
        }

        return evaluation;
    }

    private boolean contientCoordonnees(String texte) {
        return LIEN.matcher(texte).find()
                || EMAIL.matcher(texte).find()
                || TELEPHONE.matcher(texte).find();
    }

    private List<String> analyser(Evaluation e) {

        List<String> alertes = new ArrayList<>();
        String commentaire = e.getComment() == null ? "" : e.getComment();

        if (contientCoordonnees(commentaire)) {
            alertes.add("R2 : contient un lien, un email ou un numéro de téléphone.");
        }

        if (MOTS_INAPPROPRIES.matcher(commentaire).find()) {
            alertes.add("R3 : langage potentiellement injurieux ou diffamatoire.");
        }

        long lettres = commentaire.chars().filter(Character::isLetter).count();
        long majuscules = commentaire.chars().filter(Character::isUpperCase).count();
        if (lettres > 15 && majuscules * 100 / lettres > 60) {
            alertes.add("R3 : commentaire écrit majoritairement en majuscules.");
        }

        if (e.getRating() != null && (e.getRating() == 1 || e.getRating() == 5)
                && commentaire.trim().length() < 20) {
            alertes.add("R4 : note extrême avec un commentaire très court.");
        }

        return alertes;
    }
}
