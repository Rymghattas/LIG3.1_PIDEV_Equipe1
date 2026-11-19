package com.devondeck.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.devondeck.entity.Developer;

@Repository
public interface DeveloperRepository extends JpaRepository<Developer , Long> {
}

