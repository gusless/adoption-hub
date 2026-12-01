package com.example.pet_adoption.domain.adoption.dto;

import com.example.pet_adoption.domain.adoption.AdoptionInterest;

public record InterestResponse(Long id, Long adopterId, String adopterName, String adopterPhone) {
    public InterestResponse(AdoptionInterest i) {
        this(i.getId(), i.getAdopter().getId(), i.getAdopter().getName(), i.getAdopter().getPhone());
    }
}
