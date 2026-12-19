
package com.devondeck.repository;

import com.devondeck.entity.Evaluation;
import com.devondeck.entity.Developer;
import com.devondeck.entity.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EvaluationRepository
        extends JpaRepository<Evaluation, Long> {

    // Afficher les évaluations d'un développeur
    List<Evaluation> findByDeveloper(Developer developer);

    // Afficher les évaluations approuvées
    List<Evaluation> findByDeveloperAndStatus(
            Developer developer,
            Evaluation.EvaluationStatus status
    );

    // Afficher les évaluations en attente
    List<Evaluation> findByStatus(
            Evaluation.EvaluationStatus status
    );

    // Vérifier si un utilisateur a déjà évalué un développeur
    boolean existsByDeveloperAndReviewer(
            Developer developer,
            User reviewer
    );
}
