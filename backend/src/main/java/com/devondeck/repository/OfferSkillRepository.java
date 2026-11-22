
package com.devondeck.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.devondeck.backend.entity.OfferSkill;
import com.devondeck.backend.entity.OfferSkillId;

@Repository
public interface OfferSkillRepository
        extends JpaRepository<OfferSkill, OfferSkillId> {
}