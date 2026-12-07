package com.example.pet_adoption.repository;

import com.example.pet_adoption.domain.adoption.AdoptionInterest;
import com.example.pet_adoption.domain.adoption.InterestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AdoptionInterestRepository
        extends JpaRepository<AdoptionInterest, Long> {

    List<AdoptionInterest> findByAdoptionIdAndStatus(
            Long adoptionId,
            InterestStatus status
    );

    boolean existsByAdoptionIdAndAdopterIdAndStatus(
            Long adoptionId,
            Long adopterId,
            InterestStatus status
    );

    List<AdoptionInterest> findByAdoptionIdAndAdopterId(
            Long adoptionId,
            Long adopterId
    );

    Optional<AdoptionInterest> findByAdoptionIdAndAdopterIdAndStatus(
            Long adoptionId,
            Long adopterId,
            InterestStatus status
    );

    List<AdoptionInterest> findByAdopterId(Long adopterId);
}