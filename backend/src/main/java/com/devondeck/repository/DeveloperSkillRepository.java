
package com.devondeck.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.devondeck.entity.DeveloperSkill;
import com.devondeck.entity.DeveloperSkillId;

@Repository
public interface DeveloperSkillRepository
        extends JpaRepository<DeveloperSkill, DeveloperSkillId> {
}
