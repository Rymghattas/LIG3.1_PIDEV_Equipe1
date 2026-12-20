
package com.devondeck.controller;

import com.devondeck.entity.Message;
import com.devondeck.entity.User;
import com.devondeck.service.MessageService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    private final MessageService messageService;

    public MessageController(MessageService messageService) {
        this.messageService = messageService;
    }

    @PostMapping("/send")
    @ResponseStatus(HttpStatus.CREATED)
    public Message sendMessage(@RequestBody Map<String, Object> request) {

        Long recipientId = Long.valueOf(
                request.get("recipientId").toString()
        );

        String content = request.get("content").toString();

        return messageService.sendMessage(recipientId, content);
    }

    @GetMapping("/conversation/{otherUserId}")
    public List<Message> getConversation(
            @PathVariable Long otherUserId) {

        return messageService.getConversation(otherUserId);
    }

    @GetMapping("/unread/{senderId}")
    public long compterMessagesNonLus(@PathVariable Long senderId) {
        return messageService.compterMessagesNonLus(senderId);
    }

    // Récupérer toutes les conversations de l'utilisateur connecté
    @GetMapping("/conversations")
    public List<User> getMesConversations() {
        return messageService.getMesConversations();
    }
}
