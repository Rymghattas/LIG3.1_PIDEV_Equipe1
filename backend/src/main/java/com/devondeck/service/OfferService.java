
package com.devondeck.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.devondeck.entity.Offer;
import com.devondeck.entity.Organization;
import com.devondeck.repository.OfferRepository;
import com.devondeck.repository.OrganizationRepository;

@Service
public class OfferService {

    private final OfferRepository offerRepository;

    private final OrganizationRepository organizationRepository;

    public OfferService(OfferRepository offerRepository,
                        OrganizationRepository organizationRepository) {
        this.offerRepository = offerRepository;
        this.organizationRepository = organizationRepository;
    }

    public Offer ajouterOffer(Offer offer) {
        if (offer.getOrganization() == null || offer.getOrganization().getIdOrganization() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "organization.idOrganization est obligatoire");
        }
        if (offer.getTitle() == null || offer.getTitle().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre de l'offre est obligatoire");
        }

        Organization organization = organizationRepository
                .findById(offer.getOrganization().getIdOrganization())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Organisation introuvable"));

        offer.setIdOffer(null);
        offer.setOrganization(organization);
        return offerRepository.save(offer);
    }

    public List<Offer> afficherOffersParOrganization(Long idOrganization) {
        return offerRepository.findByOrganization_IdOrganization(idOrganization);
    }

    public List<Offer> afficherOffers() {
        return offerRepository.findAllByOrderByUrgentDescPublicationDateDesc();
    }

    public Offer afficherOffer(Long id) {
        return offerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Offre introuvable"));
    }

    public List<Offer> afficherOffresPubliees() {
        return offerRepository.findByStatusOrderByUrgentDescPublicationDateDesc("PUBLIEE");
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
        offer.setUrgent(nouvelleOffer.isUrgent());

        return offerRepository.save(offer);
    }

    public void supprimerOffer(Long id) {
        offerRepository.deleteById(id);
    }


    public Offer changerUrgence(Long id, boolean urgent) {
        Offer offer = afficherOffer(id);
        offer.setUrgent(urgent);
        return offerRepository.save(offer);
    }
}
