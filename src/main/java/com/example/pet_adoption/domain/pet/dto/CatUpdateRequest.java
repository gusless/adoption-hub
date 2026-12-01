package com.example.pet_adoption.domain.pet.dto;

import com.example.pet_adoption.domain.pet.Cat;
import com.example.pet_adoption.domain.pet.Pet;
import com.example.pet_adoption.domain.pet.pet_enums.*;
import com.example.pet_adoption.domain.vaccine.dto.PetVaccineRequest;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

public record CatUpdateRequest (
      String name,
      String description,
      @Max(value = 30, message = "O peso máximo exigido é 30kg.")
      Double weight,
      LocalDate birth,
      boolean estimatedBirth,
      @NotNull(message = "O gato deve ter uma raça, caso não saiba, selecione Sem Raça Definida (SRD)")
      CatBreed breed, //cat
      PetGenre genre,
      Castration castration,
      Set<GeneralTraits> generalTraits,
      @NotEmpty(message = "Deve haver pelo menos uma característica do gato")
      Set<CatTraits> catTraits, //cat
      List<String> photoUrls,
      boolean adopted
    ) implements PetUpdateRequest {

    @Override
    public Pet toEntity() {
        return new Cat(
              name,
              description,
              weight,
              birth,
              estimatedBirth,
              genre,
              castration,
              generalTraits,
              photoUrls,
              breed,
              catTraits,
              adopted
        );
    }
}
