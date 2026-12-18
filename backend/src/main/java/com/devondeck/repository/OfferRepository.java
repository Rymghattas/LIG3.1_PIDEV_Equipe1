package com.devondeck.repository;
import com.devondeck.entity.Offer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;


public interface OfferRepository extends JpaRepository<Offer, Long>{

    List<Offer> findByOrganization_IdOrganization(Long idOrganization);
    List<Offer> findAllByOrderByUrgentDescPublicationDateDesc();


}
List<Offer> findByOrganization_IdOrganizationAndStatus(
        Long idOrganization, String status);
List<Offer> findByOrganization_IdOrganizationAndStatus(
        Long idOrganization, String status);