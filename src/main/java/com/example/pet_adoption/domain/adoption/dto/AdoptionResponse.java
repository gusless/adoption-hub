package com.example.pet_adoption.domain.adoption.dto;

import com.example.pet_adoption.domain.accounts.dto.PublisherSummaryResponse;
import com.example.pet_adoption.domain.address.dto.AddressResponse;
import com.example.pet_adoption.domain.adoption.Adoption;
import com.example.pet_adoption.domain.adoption.AdoptionPet;
import com.example.pet_adoption.domain.adoption.AdoptionStatus;
import com.example.pet_adoption.domain.pet.dto.PetResponse;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.stream.Collectors;

public record AdoptionResponse(
        Long id,
        String title,
        PublisherSummaryResponse publisher,
        Set<PetResponse> pets,
        AdoptionStatus status,
        LocalDateTime postedAt,
        String description,
        AddressResponse address
) {
    public AdoptionResponse(Adoption adoption){
        this(
                adoption.getId(),
                adoption.getTitle(),
                new PublisherSummaryResponse(adoption.getPublisher()),
                adoption.getAdoptionPets()
                        .stream()
                        .map(AdoptionPet::getPet)
                        .map(PetResponse::fromEntity)
                        .collect(Collectors.toSet()),
                adoption.getStatus(),
                adoption.getPostedAt(),
                adoption.getDescription(),
                new AddressResponse(adoption.getAddress())
        );
    }
}
