
package com.devondeck.service;

import com.devondeck.entity.Message;
import com.devondeck.entity.User;
import com.devondeck.repository.MessageRepository;
import com.devondeck.repository.UserRepository;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;

@Service
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public MessageService(
            MessageRepository messageRepository,
            UserRepository userRepository,
            NotificationService notificationService) {
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    private User getCurrentUser() {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()
                || authentication.getPrincipal().equals("anonymousUser")) {
            throw new RuntimeException("Utilisateur non connecté");
        }

        return userRepository.findByEmail(
                authentication.getName().trim().toLowerCase()
        ).orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
    }

    @Transactional
    public Message sendMessage(Long recipientId, String content) {
        User sender = getCurrentUser();

        User recipient = userRepository.findById(recipientId)
                .orElseThrow(() -> new RuntimeException("Destinataire introuvable"));

        if (sender.getIdUser().equals(recipient.getIdUser())) {
            throw new RuntimeException("Vous ne pouvez pas vous envoyer un message");
        }

        if (content == null || content.trim().isEmpty()) {
            throw new RuntimeException("Le message ne peut pas être vide");
        }

        Message message = new Message();
        message.setSender(sender);
        message.setRecipient(recipient);
        message.setContent(content.trim());

        Message savedMessage = messageRepository.save(message);

        notificationService.creer(
                recipient.getIdUser(),
                "NOUVEAU_MESSAGE",
                "Vous avez reçu un nouveau message de " + sender.getEmail(),
                sender.getIdUser()
        );
        return savedMessage;
    }

    @Transactional
    public List<Message> getConversation(Long otherUserId) {
        User currentUser = getCurrentUser();

        User otherUser = userRepository.findById(otherUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        if (currentUser.getIdUser().equals(otherUser.getIdUser())) {
            throw new RuntimeException("Conversation non autorisée");
        }

        List<Message> conversation =
                messageRepository.findConversation(currentUser, otherUser);

        List<Message> nonLus =
                messageRepository.findByRecipientAndSenderAndIsReadFalse(
                        currentUser, otherUser
                );

        nonLus.forEach(message -> message.setRead(true));
        messageRepository.saveAll(nonLus);

        return conversation;
    }

    @Transactional(readOnly = true)
    public long compterMessagesNonLus(Long senderId) {
        User currentUser = getCurrentUser();

        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        return messageRepository.countByRecipientAndSenderAndIsReadFalse(
                currentUser, sender
        );
    }

    @Transactional(readOnly = true)
    public List<User> getMesConversations() {
        User currentUser = getCurrentUser();

        List<Message> messages =
                messageRepository.findBySenderOrRecipientOrderBySentAtDesc(
                        currentUser, currentUser
                );

        Map<Long, User> interlocuteurs = new LinkedHashMap<>();

        for (Message message : messages) {
            User autreUser = message.getSender().getIdUser()
                    .equals(currentUser.getIdUser())
                    ? message.getRecipient()
                    : message.getSender();

            interlocuteurs.putIfAbsent(autreUser.getIdUser(), autreUser);
        }

        return List.copyOf(interlocuteurs.values());
    }
}
