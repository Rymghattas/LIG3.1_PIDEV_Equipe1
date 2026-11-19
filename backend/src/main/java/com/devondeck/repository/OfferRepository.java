package com.devondeck.repository;
import com.devondeck.entity.Offer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OfferRepository extends JpaRepository<Offer, Long>{
    List<Offer> findByOrganizationIdOrganization(Long idOrganization);
}
