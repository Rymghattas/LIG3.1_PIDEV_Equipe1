package com.devondeck.service;

import com.devondeck.entity.Offer;

import java.util.List;

public interface OfferService {
    Offer addOffer(Offer offer);

    List<Offer> getAllOffers();

    Offer getOfferById(Long id);

    List<Offer> getOffersByOrganization(Long idOrganization);

    Offer updateOffer(Long id, Offer offer);

    void deleteOffer(Long id);

}

