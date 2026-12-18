package com.devondeck.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.devondeck.dto.OfferUpdateRequest;
import com.devondeck.entity.Offer;
import com.devondeck.entity.OfferSkill;
import com.devondeck.entity.OfferSkillId;
import com.devondeck.entity.Skill;
import com.devondeck.repository.OfferRepository;
import com.devondeck.repository.OfferSkillRepository;
import com.devondeck.repository.OrganizationRepository;
import com.devondeck.repository.SkillRepository;

@ExtendWith(MockitoExtension.class)
class OfferServiceTest {

    @Mock
    private OfferRepository offerRepository;
    @Mock
    private OrganizationRepository organizationRepository;
    @Mock
    private OfferSkillRepository offerSkillRepository;
    @Mock
    private SkillRepository skillRepository;

    @InjectMocks
    private OfferService offerService;

    @Test
    void replacesRemovedOfferSkillsAndAddsNewRequiredSkills() {
        Offer offer = new Offer();
        offer.setIdOffer(15L);
        offer.setTitle("Développeur");

        Skill oldSkill = new Skill(1L, "Java", "Langage");
        OfferSkill oldAssociation = new OfferSkill(
                new OfferSkillId(15L, 1L), offer, oldSkill, true);

        Skill newSkill = new Skill(2L, "Python", "Langage");

        when(offerRepository.findById(15L)).thenReturn(Optional.of(offer));
        when(offerSkillRepository.findByOffer_IdOffer(15L))
                .thenReturn(List.of(oldAssociation));
        when(skillRepository.findByNameIgnoreCase("Python"))
                .thenReturn(Optional.of(newSkill));
        when(offerRepository.save(any(Offer.class))).thenAnswer(invocation -> invocation.getArgument(0));

        OfferUpdateRequest request = new OfferUpdateRequest(
                "Développeur Python",
                "Description suffisamment longue",
                "Tunis",
                "Full-Time",
                "Hybride",
                "Master",
                null,
                null,
                "PUBLIEE",
                List.of(" Python "));

        offerService.modifierOffer(15L, request);

        verify(offerSkillRepository).delete(oldAssociation);
        ArgumentCaptor<OfferSkill> newAssociation = ArgumentCaptor.forClass(OfferSkill.class);
        verify(offerSkillRepository).save(newAssociation.capture());
        assertEquals(15L, newAssociation.getValue().getOffer().getIdOffer());
        assertEquals(newSkill, newAssociation.getValue().getSkill());
        assertEquals(true, newAssociation.getValue().getIsRequired());
        verify(offerRepository).save(argThat(saved -> "Développeur Python".equals(saved.getTitle())));
    }
}
