package com.example.pet_adoption.domain.vaccine.dto;

import com.example.pet_adoption.domain.vaccine.TargetSpecie;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record VaccineUpdateRequest(
        @NotBlank
        String name,
        String description,
        @NotNull
        TargetSpecie targetSpecie
) {
}
