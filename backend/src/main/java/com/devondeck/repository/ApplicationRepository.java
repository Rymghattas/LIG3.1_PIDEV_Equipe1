package com.devondeck.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.devondeck.entity.Application;

@Repository
public interface ApplicationRepository
        extends JpaRepository<Application, Long> {

    List<Application> findByDeveloper_IdDeveloper(Long idDeveloper);

    List<Application> findByOffer_IdOffer(Long idOffer);

    boolean existsByDeveloper_IdDeveloperAndOffer_IdOffer(
            Long idDeveloper, Long idOffer);

    boolean existsByDeveloper_IdDeveloperAndOffer_Organization_IdOrganizationAndStatusIgnoreCase(
            Long idDeveloper, Long idOrganization, String status);
}
