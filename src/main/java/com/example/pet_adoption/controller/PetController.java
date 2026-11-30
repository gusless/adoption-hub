package com.example.pet_adoption.controller;

import com.example.pet_adoption.domain.pet.Pet;
import com.example.pet_adoption.domain.pet.dto.PetResponse;
import com.example.pet_adoption.repository.PetRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/pets")
public class PetController {

    private final PetRepository repository;

    public PetController(PetRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<PetResponse> getPet(@PathVariable Long id){

        Pet pet = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        return ResponseEntity.ok(PetResponse.fromEntity(pet));
    }


}
