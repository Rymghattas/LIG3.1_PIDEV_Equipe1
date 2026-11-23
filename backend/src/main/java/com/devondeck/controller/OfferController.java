package com.devondeck.controller;

import java.util.List;

import com.devondeck.entity.Offer;
import com.devondeck.service.OfferService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;


@RestController

public class OfferController {

    @Autowired
    private OfferService offerService;

    @PostMapping
    public Offer addOffer(@RequestBody Offer offer) {
        return offerService.addOffer(offer);
    }

    @GetMapping
    public List<Offer> getAllOffers() {
        return offerService.getAllOffers();
    }

    @GetMapping("/{id}")
    public Offer getOfferById(@PathVariable Long id) {
        return offerService.getOfferById(id);
    }

    @GetMapping("/organization/{idOrganization}")
    public List<Offer> getOffersByOrganization(
            @PathVariable Long idOrganization) {

        return offerService.getOffersByOrganization(idOrganization);
    }

    @PutMapping("/{id}")
    public Offer updateOffer(
            @PathVariable Long id,
            @RequestBody Offer offer) {

        return offerService.updateOffer(id, offer);
    }

    @DeleteMapping("/{id}")
    public void deleteOffer(@PathVariable Long id) {
        offerService.deleteOffer(id);
    }
}


