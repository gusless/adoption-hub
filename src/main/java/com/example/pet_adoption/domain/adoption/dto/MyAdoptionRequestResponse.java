package com.example.pet_adoption.domain.adoption.dto;

public record MyAdoptionRequestResponse(
        Long id,
        String status,
        AdoptionResponse adoption
) {}