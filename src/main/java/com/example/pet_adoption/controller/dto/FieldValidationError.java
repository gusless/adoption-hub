package com.example.pet_adoption.controller.dto;

public record FieldValidationError(
      String field,
      String message
) {
}
