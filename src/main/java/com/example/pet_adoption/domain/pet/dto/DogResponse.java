package com.example.pet_adoption.domain.pet.dto;

import com.example.pet_adoption.domain.pet.Dog;
import com.example.pet_adoption.domain.pet.pet_enums.*;
import com.example.pet_adoption.domain.vaccine.dto.PetVaccineResponse;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

public record DogResponse(
        Long id,
        String name,
        String description,
        Double weight,
        LocalDate birth,
        boolean estimatedBirth,
        String breed, //dog
        PetGenre genre,
        Castration castration,
        List<String> generalTraits,
        List<String> dogTraits, //dog
        List<PetVaccineResponse> vaccinations,
        List<String> photoUrls
) implements PetResponse {
    public static DogResponse fromEntity(Dog dog){
        return new DogResponse(
                dog.getId(),
                dog.getName(),
                dog.getDescription(),
                dog.getWeight(),
                dog.getBirth(),
                dog.isEstimatedBirth(),
                dog.getBreed().getDisplayName(), //dog
                dog.getGenre(),
                dog.getCastration(),
                dog.getGeneralTraitsWithDisplayName(),
                dog.getSpecieTraitsWithDisplayName(), //dog
                dog.getVaccination()
                        .stream()
                        .map(PetVaccineResponse::new)
                        .toList(),
                dog.getPhotoUrls()
        );
    }
}
