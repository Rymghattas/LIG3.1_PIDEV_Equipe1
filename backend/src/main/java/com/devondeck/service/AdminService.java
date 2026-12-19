package com.devondeck.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminService {

    private final JdbcTemplate jdbc;

    public AdminService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional
    public void supprimerDeveloppeur(Long idDeveloper) {
        Long idUser = trouverUser(
                "SELECT id_user FROM developers WHERE id_developer = ?",
                idDeveloper, "Développeur introuvable.");

        // Évaluations reçues par ce développeur (pas de cascade en base)
        jdbc.update("DELETE FROM evaluations WHERE developer_id = ?", idDeveloper);

        supprimerUtilisateur(idUser);
    }

    @Transactional
    public void supprimerOrganisation(Long idOrganization) {
        Long idUser = trouverUser(
                "SELECT id_user FROM organizations WHERE id_organization = ?",
                idOrganization, "Organisation introuvable.");

        // Les offres et candidatures partent en cascade avec l'organisation
        supprimerUtilisateur(idUser);
    }

    private void supprimerUtilisateur(Long idUser) {
        // Évaluations écrites par cet utilisateur (FK reviewer_id sans cascade)
        jdbc.update("DELETE FROM evaluations WHERE reviewer_id = ?", idUser);
        // Notifications (pas de FK, sinon elles restent orphelines)
        jdbc.update("DELETE FROM notifications WHERE id_user = ?", idUser);
        // Supprime users -> cascade vers developers/organizations, skills, experiences...
        jdbc.update("DELETE FROM users WHERE id_user = ?", idUser);
    }

    private Long trouverUser(String sql, Long id, String messageIntrouvable) {
        List<Long> ids = jdbc.queryForList(sql, Long.class, id);
        if (ids.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, messageIntrouvable);
        }
        return ids.get(0);
    }
}