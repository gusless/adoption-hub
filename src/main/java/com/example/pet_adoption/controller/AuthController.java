package com.example.pet_adoption.controller;

import com.example.pet_adoption.domain.accounts.Publisher;
import com.example.pet_adoption.domain.accounts.Shelter;
import com.example.pet_adoption.domain.accounts.User;
import com.example.pet_adoption.domain.accounts.dto.AuthResponse;
import com.example.pet_adoption.domain.accounts.dto.LoginRequest;
import com.example.pet_adoption.domain.accounts.dto.RegisterShelterRequest;
import com.example.pet_adoption.domain.accounts.dto.RegisterUserRequest;
import com.example.pet_adoption.service.AuthService;
import com.example.pet_adoption.service.JwtService;
import jakarta.validation.Valid;
import org.apache.coyote.Response;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final AuthService authService;

    public AuthController(
          AuthenticationManager authenticationManager,
          JwtService jwtService,
          AuthService authService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
          @RequestBody @Valid LoginRequest request){

        Authentication authentication = authenticationManager.authenticate(
              new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );
        Publisher publisher = (Publisher) authentication.getPrincipal();
        assert publisher != null;
        String token = jwtService.generateToken(publisher);

        return ResponseEntity.ok(AuthResponse.from(token, publisher));

    }

    @PostMapping("/register/user")
    public ResponseEntity<AuthResponse> registerUser(
          @RequestBody @Valid RegisterUserRequest request){
        User savedUser = authService.registerUser(request);
        String token = jwtService.generateToken(savedUser);

        return ResponseEntity.status(HttpStatus.CREATED)
              .body(AuthResponse.from(token, savedUser));
    }

    @PostMapping("/register/shelter")
    public ResponseEntity<AuthResponse> registerShelter(
          @RequestBody @Valid RegisterShelterRequest request){
        Shelter savedShelter = authService.registerShelter(request);
        String token = jwtService.generateToken(savedShelter);

        return ResponseEntity.status(HttpStatus.CREATED)
              .body(AuthResponse.from(token, savedShelter));
    }
}
