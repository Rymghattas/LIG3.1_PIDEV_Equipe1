package com.devondeck.repository;

import com.devondeck.entity.Experience;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ExperienceRepository extends JpaRepository<Experience, Long> {

    List<Experience> findByDeveloper_IdDeveloper(Long idDeveloper);

    List<Experience> findByDeveloper_IdDeveloperOrderByIdAsc(Long idDeveloper);
}