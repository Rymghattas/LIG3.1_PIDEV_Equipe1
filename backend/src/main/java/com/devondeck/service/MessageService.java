
package com.devondeck.service;

import com.devondeck.entity.Message;
import com.devondeck.entity.Role;
import com.devondeck.entity.User;
import com.devondeck.repository.MessageRepository;
import com.devondeck.repository.UserRepository;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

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

        if (sender.getRole() == recipient.getRole()) {
            throw new RuntimeException(
                    "La messagerie est réservée aux organisations et développeurs"
            );
        }

        if (content == null || content.trim().isEmpty()) {
            throw new RuntimeException("Le message ne peut pas être vide");
        }

        Message message = new Message();
        message.setSender(sender);
        message.setRecipient(recipient);
        message.setContent(content.trim());

        Message savedMessage = messageRepository.save(message);

        // Notification pour l'organisation qui reçoit le message
        if (recipient.getRole() == Role.ORGANIZATION) {
            notificationService.creer(
                    recipient.getIdUser(),
                    "NOUVEAU_MESSAGE",
                    "Vous avez reçu un nouveau message de " + sender.getEmail()
            );
        }

        return savedMessage;
    }

    @Transactional
    public List<Message> getConversation(Long otherUserId) {

        User currentUser = getCurrentUser();

        User otherUser = userRepository.findById(otherUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        if (currentUser.getRole() == otherUser.getRole()
                || currentUser.getIdUser().equals(otherUser.getIdUser())) {
            throw new RuntimeException("Conversation non autorisée");
        }

        List<Message> conversation =
                messageRepository.findConversation(currentUser, otherUser);

        // Marquer comme lus les messages reçus de cet utilisateur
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
                .orElseThrow(() -> new RuntimeException("Organisation introuvable"));

        return messageRepository.countByRecipientAndSenderAndIsReadFalse(
                currentUser, sender
        );
    }
}
