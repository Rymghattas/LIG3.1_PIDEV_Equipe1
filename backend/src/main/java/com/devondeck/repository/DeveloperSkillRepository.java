package com.devondeck.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.devondeck.entity.DeveloperSkill;
import com.devondeck.entity.DeveloperSkillId;

@Repository
public interface DeveloperSkillRepository
        extends JpaRepository<DeveloperSkill, DeveloperSkillId> {

    List<DeveloperSkill> findByDeveloper_IdDeveloper(Long idDeveloper);
}
