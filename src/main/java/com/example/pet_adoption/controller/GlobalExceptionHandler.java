package com.example.pet_adoption.controller;

import com.example.pet_adoption.controller.dto.ApiErrorResponse;
import com.example.pet_adoption.controller.dto.FieldValidationError;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorResponse> handleValidationErrors(
          MethodArgumentNotValidException ex,
          HttpServletRequest request
    ) {
        List<FieldValidationError> fieldErrors = ex.getBindingResult()
              .getFieldErrors()
              .stream()
              .map(err -> new FieldValidationError(err.getField(), err.getDefaultMessage()))
              .toList();

        return buildResponse(
              HttpStatus.BAD_REQUEST,
              "Erro de validação nos campos enviados.",
              request.getRequestURI(),
              fieldErrors
        );
    }

    private ResponseEntity<ApiErrorResponse> buildResponse(
          HttpStatus status,
          String message,
          String path,
          List<FieldValidationError> errors
    ) {
        var body = new ApiErrorResponse(
              Instant.now(),
              status.value(),
              status.getReasonPhrase(),
              message,
              path,
              errors
        );
        return ResponseEntity.status(status).body(body);
    }
}
