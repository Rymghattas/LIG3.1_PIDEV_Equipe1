

package com.devondeck.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.devondeck.entity.Offer;
import com.devondeck.service.OfferService;

@RestController
@RequestMapping("/api/offers")
public class OfferController {

    private final OfferService offerService;

    public OfferController(OfferService offerService) {
        this.offerService = offerService;
    }

    @PostMapping
    public Offer ajouterOffer(@RequestBody Offer offer) {
        return offerService.ajouterOffer(offer);
    }

    @GetMapping
    public List<Offer> afficherOffers() {
        return offerService.afficherOffers();
    }

    @GetMapping("/organization/{idOrganization}")
    public List<Offer> afficherParOrganization(@PathVariable Long idOrganization) {
        return offerService.afficherOffersParOrganization(idOrganization);
    }

    @GetMapping("/{id}")
    public Offer afficherOffer(@PathVariable Long id) {
        return offerService.afficherOffer(id);
    }

    @PutMapping("/{id}")
    public Offer modifierOffer(
            @PathVariable Long id,
            @RequestBody Offer offer) {
        return offerService.modifierOffer(id, offer);
    }

    @DeleteMapping("/{id}")
    public void supprimerOffer(@PathVariable Long id) {
        offerService.supprimerOffer(id);
    }
}
