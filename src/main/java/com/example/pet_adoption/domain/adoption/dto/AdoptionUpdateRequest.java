package com.example.pet_adoption.domain.adoption.dto;

import com.example.pet_adoption.domain.address.dto.AddressUpdateRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import org.hibernate.validator.constraints.Length;

public record AdoptionUpdateRequest(
      @NotBlank @Length(max = 30, message = "O título deve haver no máximo 30 caracteres")
      String title,
      @NotBlank(message = "Deve ser feita uma descrição da adoção")
      @Length(max = 2000, message = "A descrição deve ter no máximo 2000 caracteres")
      String description,
      @Valid @NotNull(message = "Deve ser escolhido um endereço válido")
      AddressUpdateRequest address
) {
}
