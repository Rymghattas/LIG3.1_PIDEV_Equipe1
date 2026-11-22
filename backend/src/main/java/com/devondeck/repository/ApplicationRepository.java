package com.devondeck.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.devondeck.entity.Application;

@Repository
public interface ApplicationRepository
        extends JpaRepository<Application, Long> {

    List<Application> findByDeveloperIdDeveloper(Long idDeveloper);

    List<Application> findByOfferIdOffer(Long idOffer);

    boolean existsByDeveloperIdDeveloperAndOfferIdOffer(
            Long idDeveloper, Long idOffer);
}
