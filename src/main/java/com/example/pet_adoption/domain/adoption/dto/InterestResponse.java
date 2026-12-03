package com.example.pet_adoption.domain.adoption.dto;

import com.example.pet_adoption.domain.adoption.AdoptionInterest;
import com.example.pet_adoption.domain.adoption.InterestStatus;

import java.util.List;

public record InterestResponse(
        Long id,
        Long adopterId,
        String adopterName,
        String adopterPhone,
        InterestStatus status
) {

    public InterestResponse(AdoptionInterest i) {
        this(
                i.getId(),
                i.getAdopter().getId(),
                i.getAdopter().getName(),
                i.getAdopter().getPhone(),
                i.getStatus()
        );
    }
}