package com.example.pet_adoption.domain.accounts.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
      @NotBlank @Email String email,
      @NotBlank String password
) {
}
