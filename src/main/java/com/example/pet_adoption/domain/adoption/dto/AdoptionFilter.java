package com.example.pet_adoption.domain.adoption.dto;

import com.example.pet_adoption.domain.address.State;
import com.example.pet_adoption.domain.adoption.AdoptionStatus;
import com.example.pet_adoption.domain.pet.pet_enums.*;

import java.util.List;

public record AdoptionFilter(
        AdoptionStatus status,
        State state,
        String city,
        Specie specie,
        List<LifeStage> stage,
        PetGenre genre,
        CatBreed catBreed,
        DogBreed dogBreed
) {
}
