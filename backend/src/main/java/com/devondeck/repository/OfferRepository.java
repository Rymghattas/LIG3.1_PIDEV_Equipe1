package com.devondeck.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.devondeck.entity.Offer;

@Repository
public interface OfferRepository extends JpaRepository<Offer, Long> {

    List<Offer> findByOrganization_IdOrganization(Long idOrganization);

    List<Offer> findAllByOrderByUrgentDescPublicationDateDesc();




    List<Offer> findByOrganization_IdOrganizationAndStatus(
            Long idOrganization, String status);

    List<Offer> findByStatusOrderByUrgentDescPublicationDateDesc(String status);


}