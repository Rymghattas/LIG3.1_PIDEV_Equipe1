
package com.devondeck.controller;

import java.security.Principal;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.dto.ChatbotRequestDTO;
import com.devondeck.dto.ChatbotResponseDTO;
import com.devondeck.entity.User;
import com.devondeck.repository.UserRepository;
import com.devondeck.service.ChatbotService;

@RestController
@RequestMapping("/api/chatbot")
public class ChatbotController {

    private final ChatbotService chatbotService;
    private final UserRepository userRepository;

    public ChatbotController(
            ChatbotService chatbotService,
            UserRepository userRepository) {
        this.chatbotService = chatbotService;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ChatbotResponseDTO discuter(
            @RequestBody ChatbotRequestDTO request,
            Principal principal) {

        String message = request.message() == null
                ? ""
                : request.message().trim();

        if (message.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Veuillez saisir une question.");
        }

        if (message.length() > 300) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le message est limité à 300 caractères.");
        }

        // Visiteur : aucune authentification obligatoire
        if (principal == null) {
            return chatbotService.repondre(null, message);
        }

        // Utilisateur connecté : récupération du compte
        User user = userRepository
                .findByEmail(principal.getName().trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Utilisateur introuvable."));

        return chatbotService.repondre(user, message);
    }
}
