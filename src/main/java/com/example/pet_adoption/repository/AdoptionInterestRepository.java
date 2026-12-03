package com.example.pet_adoption.repository;

import com.example.pet_adoption.domain.adoption.AdoptionInterest;
import com.example.pet_adoption.domain.adoption.InterestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AdoptionInterestRepository extends JpaRepository<AdoptionInterest, Long> {
    boolean existsByAdoptionIdAndAdopterIdAndStatus(Long adoptionId, Long adopterId, InterestStatus status);
    List<AdoptionInterest> findByAdoptionIdAndStatus(Long adoptionId, InterestStatus status);
    Optional<AdoptionInterest> findByAdoptionIdAndAdopterId(
            Long adoptionId,
            Long adopterId
    );
}
