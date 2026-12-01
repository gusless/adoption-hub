package com.example.pet_adoption.domain.accounts.dto;

import com.example.pet_adoption.domain.accounts.Genre;
import com.example.pet_adoption.domain.address.dto.AddressRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.hibernate.validator.constraints.URL;
import org.hibernate.validator.constraints.br.CNPJ;

import java.util.List;

public record RegisterShelterRequest(
      @NotBlank String shelterName,

      @NotBlank(message = "E-mail é obrigatório")
      @Email(message = "E-mail inválido")
      String email,

      @NotBlank(message = "Senha é obrigatória")
      @Size(min = 8, max = 64, message = "A senha deve ter entre 8 e 64 caracteres")
      @Pattern(
            regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#._-]).+$",
            message = "A senha deve conter pelo menos uma letra maiúscula, uma minúscula, um número e um caractere especial"
      )
      @NotBlank @Size(min = 8)
      String password,

      @NotBlank
      @CNPJ(message = "CNPJ inválido")
      String cnpj,

      @NotBlank(message = "Telefone é obrigatório")
      @Pattern(regexp = "^\\d{10,11}$", message = "Telefone deve conter DDD + número (10 ou 11 dígitos)")
      @NotBlank String phone,

      @NotEmpty
      List<@URL String> photoUrls,

      @Valid @NotNull AddressRequest address
) {
}
