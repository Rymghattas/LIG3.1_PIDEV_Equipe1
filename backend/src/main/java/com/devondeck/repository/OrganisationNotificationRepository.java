
package com.devondeck.repository;

import com.devondeck.entity.OrganisationNotification;
import com.devondeck.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrganisationNotificationRepository
        extends JpaRepository<OrganisationNotification, Long> {

    List<OrganisationNotification> findByRecipientOrderByCreatedAtDesc(User recipient);

    List<OrganisationNotification> findByRecipientAndIsReadFalseOrderByCreatedAtDesc(User recipient);
}
