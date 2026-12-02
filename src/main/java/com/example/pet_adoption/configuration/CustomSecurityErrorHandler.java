package com.example.pet_adoption.configuration;

import com.example.pet_adoption.controller.dto.ApiErrorResponse;
import com.example.pet_adoption.controller.dto.FieldValidationError;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.ConstraintViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.exc.InvalidFormatException;
import tools.jackson.databind.exc.MismatchedInputException;

import java.io.IOException;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
public class CustomSecurityErrorHandler implements AuthenticationEntryPoint, AccessDeniedHandler {
    private final ObjectMapper objectMapper;

    public CustomSecurityErrorHandler(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    public void commence(
          HttpServletRequest request,
          HttpServletResponse response,
          AuthenticationException authException
    ) throws IOException {
        writeErrorResponse(
              response,
              HttpStatus.UNAUTHORIZED,
              "Autenticação necessária ou token inválido/expirado.",
              request.getRequestURI()
        );
    }

    @Override
    public void handle(
          HttpServletRequest request,
          HttpServletResponse response,
          AccessDeniedException accessDeniedException
    ) throws IOException {
        writeErrorResponse(
              response,
              HttpStatus.FORBIDDEN,
              "Acesso negado: você não tem permissão para acessar este recurso.",
              request.getRequestURI()
        );
    }


    private void writeErrorResponse(
          HttpServletResponse response,
          HttpStatus status,
          String message,
          String path
    ) throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");

        var body = Map.of(
              "timestamp", Instant.now().toString(),
              "status", status.value(),
              "error", status.getReasonPhrase(),
              "message", message,
              "path", path
        );

        objectMapper.writeValue(response.getWriter(), body);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiErrorResponse> handleUnreadableMessage(
          HttpMessageNotReadableException ex,
          HttpServletRequest request
    ) {
        Throwable cause = ex.getCause();
        String message = "Corpo da requisição inválido ou malformado.";
        List<FieldValidationError> details = List.of();

        if (cause instanceof InvalidFormatException ife) {
            String fieldName = ife.getPath().stream()
                  .map(ref -> ref.getPropertyName() != null ? ref.getPropertyName() : "[" + ref.getIndex() + "]")
                  .collect(Collectors.joining("."));

            if (ife.getTargetType() != null && ife.getTargetType().isEnum()) {
                String acceptedValues = Arrays.toString(ife.getTargetType().getEnumConstants());
                message = "Valor inválido para o campo '" + fieldName + "'.";
                details = List.of(new FieldValidationError(
                      fieldName,
                      "Valor '" + ife.getValue() + "' não é aceito. Valores válidos: " + acceptedValues
                ));
            } else {
                message = "Formato inválido para o campo '" + fieldName + "'.";
                details = List.of(new FieldValidationError(
                      fieldName,
                      "Valor '" + ife.getValue() + "' incompatível com o tipo esperado (" + ife.getTargetType().getSimpleName() + ")."
                ));
            }
        } else if (cause instanceof MismatchedInputException mie && mie.getMessage() != null && mie.getMessage().contains("petType")) {
            message = "Tipo de pet ('petType') ausente ou inválido.";
            details = List.of(new FieldValidationError("petType", "Valores aceitos: [DOG, CAT]"));
        }

        return buildResponse(HttpStatus.BAD_REQUEST, message, request.getRequestURI(), details);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiErrorResponse> handleTypeMismatch(
          MethodArgumentTypeMismatchException ex,
          HttpServletRequest request
    ) {
        String paramName = ex.getName();
        String detailMessage = "Valor '" + ex.getValue() + "' inválido para o parâmetro '" + paramName + "'.";

        if (ex.getRequiredType() != null && ex.getRequiredType().isEnum()) {
            detailMessage += " Valores aceitos: " + Arrays.toString(ex.getRequiredType().getEnumConstants());
        }

        return buildResponse(
              HttpStatus.BAD_REQUEST,
              "Parâmetro de URL inválido.",
              request.getRequestURI(),
              List.of(new FieldValidationError(paramName, detailMessage))
        );
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleConstraintViolation(
          ConstraintViolationException ex,
          HttpServletRequest request
    ) {
        List<FieldValidationError> details = ex.getConstraintViolations().stream()
              .map(v -> new FieldValidationError(v.getPropertyPath().toString(), v.getMessage()))
              .toList();

        return buildResponse(
              HttpStatus.BAD_REQUEST,
              "Violação de restrição nos parâmetros.",
              request.getRequestURI(),
              details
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
