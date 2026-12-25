package com.devondeck.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.devondeck.entity.ProfileImage;

@Repository
public interface ProfileImageRepository extends JpaRepository<ProfileImage, Long> {

    Optional<ProfileImage> findByProfileTypeAndProfileId(String profileType, Long profileId);

    @Transactional
    void deleteByProfileTypeAndProfileId(String profileType, Long profileId);
}
