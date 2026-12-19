
package com.devondeck.service;

import com.devondeck.entity.Developer;
import com.devondeck.entity.User;
import com.devondeck.entity.Evaluation;
import com.devondeck.entity.Evaluation.EvaluationStatus;

import com.devondeck.repository.EvaluationRepository;

import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;

@Service
public class EvaluationService {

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

        if (evaluation.getComment() == null ||
                evaluation.getComment().trim().isEmpty()) {
            throw new RuntimeException(
                    "Le commentaire est obligatoire"
            );
        }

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

        return evaluationRepository.findByStatus(
                EvaluationStatus.EN_ATTENTE
        );
    }
    // Afficher toutes les évaluations approuvées pour l'administrateur
    public List<Evaluation> afficherEvaluationsApprouveesAdmin() {

        return evaluationRepository.findByStatus(
                EvaluationStatus.APPROUVEE
        );
    }

    // Approuver une évaluation
    public Evaluation approuverEvaluation(Long id) {

        Evaluation evaluation = evaluationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Evaluation introuvable"
                ));

        evaluation.setStatus(EvaluationStatus.APPROUVEE);

        return evaluationRepository.save(evaluation);
    }

    // Refuser une évaluation
    public Evaluation refuserEvaluation(Long id) {

        Evaluation evaluation = evaluationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Evaluation introuvable"
                ));

        evaluation.setStatus(EvaluationStatus.REFUSEE);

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
}
