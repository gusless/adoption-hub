package com.example.pet_adoption.repository;

import com.example.pet_adoption.domain.adoption.AdoptionPet;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdoptionPetRepository extends JpaRepository<AdoptionPet, Long> {
    boolean existisByAdoptionIdAndPetId(Long adoptionId, Long petId);

    boolean existsByIdAndPetId(Long id, Long PetId);
}
