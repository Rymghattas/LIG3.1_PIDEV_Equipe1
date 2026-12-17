
package com.devondeck.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.devondeck.entity.OfferSkill;
import com.devondeck.entity.OfferSkillId;

@Repository
public interface OfferSkillRepository
        extends JpaRepository<OfferSkill, OfferSkillId> {

    List<OfferSkill> findByOffer_IdOffer(Long idOffer);
}
