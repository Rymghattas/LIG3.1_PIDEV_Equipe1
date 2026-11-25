
package com.devondeck.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.devondeck.entity.Offer;
import com.devondeck.repository.OfferRepository;

@Service
public class OfferService {

    private final OfferRepository offerRepository;

    public OfferService(OfferRepository offerRepository) {
        this.offerRepository = offerRepository;
    }

    public Offer ajouterOffer(Offer offer) {
        return offerRepository.save(offer);
    }

    public List<Offer> afficherOffers() {
        return offerRepository.findAll();
    }

    public Offer afficherOffer(Long id) {
        return offerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offre introuvable"));
    }

    public Offer modifierOffer(Long id, Offer nouvelleOffer) {
        Offer offer = afficherOffer(id);

        offer.setTitle(nouvelleOffer.getTitle());
        offer.setDescription(nouvelleOffer.getDescription());
        offer.setCity(nouvelleOffer.getCity());
        offer.setContractType(nouvelleOffer.getContractType());
        offer.setWorkMode(nouvelleOffer.getWorkMode());
        offer.setStudyLevel(nouvelleOffer.getStudyLevel());
        offer.setPublicationDate(nouvelleOffer.getPublicationDate());
        offer.setDeadline(nouvelleOffer.getDeadline());
        offer.setStatus(nouvelleOffer.getStatus());

        return offerRepository.save(offer);
    }

    public void supprimerOffer(Long id) {
        offerRepository.deleteById(id);
    }
}
