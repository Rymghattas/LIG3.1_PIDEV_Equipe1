
package com.devondeck.repository;

import com.devondeck.entity.Message;
import com.devondeck.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    @Query("""
        SELECT m FROM Message m
        WHERE (m.sender = :user1 AND m.recipient = :user2)
           OR (m.sender = :user2 AND m.recipient = :user1)
        ORDER BY m.sentAt ASC
    """)
    List<Message> findConversation(
            @Param("user1") User user1,
            @Param("user2") User user2
    );

    List<Message> findByRecipientAndSenderAndIsReadFalse(
            User recipient, User sender
    );

    List<Message> findByRecipientAndIsReadFalse(User recipient);

    long countByRecipientAndSenderAndIsReadFalse(
            User recipient, User sender
    );

    // Récupérer les messages du compte connecté,
    // du plus récent au plus ancien.
    List<Message> findBySenderOrRecipientOrderBySentAtDesc(
            User sender, User recipient
    );
}
