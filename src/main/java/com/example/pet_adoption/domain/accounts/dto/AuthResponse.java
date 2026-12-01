package com.example.pet_adoption.domain.accounts.dto;

import com.example.pet_adoption.domain.accounts.Publisher;
import org.springframework.security.core.GrantedAuthority;

import java.util.List;

public record AuthResponse(
      String token,
      String type,
      Long id,
      String email,
      List<String> roles
) {
    public static AuthResponse from(String token, Publisher publisher){
        List<String> roles = publisher.getAuthorities().stream()
              .map(GrantedAuthority::getAuthority)
              .toList();

        return new AuthResponse(
              token,
              "Bearer",
              publisher.getId(),
              publisher.getEmail(),
              roles
        );
    }
}
