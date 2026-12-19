
package com.devondeck.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.entity.Developer;
import com.devondeck.entity.Evaluation;
import com.devondeck.entity.User;
import com.devondeck.dto.EvaluationRequestDTO;
import com.devondeck.repository.DeveloperRepository;
import com.devondeck.repository.UserRepository;
import com.devondeck.service.EvaluationService;
import com.devondeck.dto.ModerationRequestDTO;

@RestController
@RequestMapping("/api/evaluations")
public class EvaluationController {

    private final EvaluationService evaluationService;
    private final DeveloperRepository developerRepository;
    private final UserRepository userRepository;

    public EvaluationController(
            EvaluationService evaluationService,
            DeveloperRepository developerRepository,
            UserRepository userRepository) {

        this.evaluationService = evaluationService;
        this.developerRepository = developerRepository;
        this.userRepository = userRepository;
    }

    // Récupérer l'utilisateur connecté
    private User getAuthenticatedUser(Principal principal) {

        if (principal == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentification requise.");
        }

        return userRepository.findByEmail(
                        principal.getName().trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Utilisateur introuvable."));
    }

    // Ajouter une évaluation à un développeur
    @PostMapping("/developer/{developerId}")
    @ResponseStatus(HttpStatus.CREATED)
    public Evaluation ajouterEvaluation(
            @PathVariable Long developerId,
            @RequestBody EvaluationRequestDTO request,
            Principal principal) {

        User reviewer = getAuthenticatedUser(principal);

        Developer developer = developerRepository.findById(developerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Développeur introuvable."));

        Evaluation evaluation = new Evaluation();

        evaluation.setRating(request.getRating());
        evaluation.setComment(request.getComment());
        evaluation.setDeveloper(developer);
        evaluation.setReviewer(reviewer);

        return evaluationService.ajouterEvaluation(evaluation);
    }

    // Afficher les évaluations approuvées d'un développeur
    @GetMapping("/developer/{developerId}")
    public List<Evaluation> afficherEvaluations(
            @PathVariable Long developerId) {

        Developer developer = developerRepository.findById(developerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Développeur introuvable."));

        return evaluationService.afficherEvaluationsApprouvees(developer);
    }

    // Afficher les évaluations en attente (ADMIN)
    @GetMapping("/admin/pending")
    public List<Evaluation> afficherEvaluationsEnAttente() {
        return evaluationService.afficherEvaluationsEnAttente();
    }

    // Afficher toutes les évaluations publiées (ADMIN)
    @GetMapping("/admin/approved")
    public List<Evaluation> afficherEvaluationsApprouveesAdmin() {
        return evaluationService.afficherEvaluationsApprouveesAdmin();
    }

    // Approuver une évaluation (ADMIN)
    @PutMapping("/admin/{id}/approve")
    public Evaluation approuverEvaluation(@PathVariable Long id) {
        return evaluationService.approuverEvaluation(id);
    }

    // Refuser une évaluation (ADMIN)
    // Refuser une évaluation (ADMIN) : motif obligatoire
    @PutMapping("/admin/{id}/reject")
    public Evaluation refuserEvaluation(
            @PathVariable Long id,
            @RequestBody ModerationRequestDTO request) {
        return evaluationService.refuserEvaluation(id, request.getMotif());
    }

    // Afficher les évaluations refusées (ADMIN)
    @GetMapping("/admin/rejected")
    public List<Evaluation> afficherEvaluationsRefusees() {
        return evaluationService.afficherEvaluationsRefusees();
    }

    // Supprimer une évaluation
    @DeleteMapping("/admin/{id}")
    public void supprimerEvaluation(@PathVariable Long id) {
        evaluationService.supprimerEvaluation(id);
    }
}
