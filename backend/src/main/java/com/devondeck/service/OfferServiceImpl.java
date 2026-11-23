package com.devondeck.service;

import com.devondeck.entity.Offer;
import com.devondeck.repository.OfferRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Transactional
public class OfferServiceImpl implements OfferService{
    @Autowired
    private OfferRepository offerRepository;

    @Override
    public Offer addOffer(Offer offer) {
        return offerRepository.save(offer);
    }

    @Override
    public List<Offer> getAllOffers() {
        return offerRepository.findAll();
    }

    @Override
    public Offer getOfferById(Long id) {
        return offerRepository.findById(id)
                .orElse(null);
    }

    @Override
    public List<Offer> getOffersByOrganization(Long idOrganization) {
        return offerRepository.findByOrganization_IdOrganization(idOrganization);
    }

    @Override
    public Offer updateOffer(Long id, Offer offer) {

        Offer existingOffer = offerRepository.findById(id)
                .orElse(null);

        if (existingOffer != null) {
            existingOffer.setTitle(offer.getTitle());
            existingOffer.setDescription(offer.getDescription());
            existingOffer.setCity(offer.getCity());
            existingOffer.setContractType(offer.getContractType());
            existingOffer.setWorkMode(offer.getWorkMode());
            existingOffer.setStudyLevel(offer.getStudyLevel());
            existingOffer.setPublicationDate(offer.getPublicationDate());
            existingOffer.setDeadline(offer.getDeadline());
            existingOffer.setStatus(offer.getStatus());

            return offerRepository.save(existingOffer);
        }

        return null;
    }

    @Override
    public void deleteOffer(Long id) {
        offerRepository.deleteById(id);
    }
}

