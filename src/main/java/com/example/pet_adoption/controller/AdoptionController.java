package com.example.pet_adoption.controller;

import com.example.pet_adoption.domain.accounts.Publisher;
import com.example.pet_adoption.domain.accounts.User;
import com.example.pet_adoption.domain.adoption.Adoption;
import com.example.pet_adoption.domain.adoption.dto.*;
import com.example.pet_adoption.domain.pet.dto.PetRequest;
import com.example.pet_adoption.domain.pet.dto.PetResponse;
import com.example.pet_adoption.domain.pet.dto.PetUpdateRequest;
import com.example.pet_adoption.domain.vaccine.dto.PetVaccineRequest;
import com.example.pet_adoption.domain.vaccine.dto.PetVaccineResponse;
import com.example.pet_adoption.repository.AdoptionRepository;
import com.example.pet_adoption.service.AdoptionService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.nio.file.AccessDeniedException;
import java.util.List;

@RestController
@RequestMapping("/adoptions")
public class AdoptionController {

    private final AdoptionService adoptionService;
    private final AdoptionRepository adoptionRepository;

    public AdoptionController(
            AdoptionService service,
            AdoptionRepository repository) {
        this.adoptionService = service;
        this.adoptionRepository = repository;
    }

    @PostMapping
    public ResponseEntity<AdoptionResponse> addAdoption(
            @Valid @RequestBody AdoptionRequest newAdoption,
            @AuthenticationPrincipal Publisher publisher,
            UriComponentsBuilder uriBuilder){

        AdoptionResponse response = adoptionService.create(newAdoption, publisher.getId());
        URI uri = uriBuilder.path("/adoptions/{id}").buildAndExpand(response.id()).toUri();

        return ResponseEntity.created(uri).body(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AdoptionResponse> updateAdoption(
          @PathVariable Long id,
          @RequestBody @Valid AdoptionUpdateRequest updateAdoption,
          @AuthenticationPrincipal Publisher publisher){
        AdoptionResponse response = adoptionService.update(id, updateAdoption, publisher);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelAdoption(
          @PathVariable Long id,
          @AuthenticationPrincipal Publisher publisher){
        adoptionService.cancel(id, publisher);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<AdoptionResponse> getAdoption(@PathVariable Long id){
        AdoptionResponse response = new AdoptionResponse(
                adoptionRepository.findById(id)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND))
        );
        return ResponseEntity.ok(response);
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<Page<AdoptionResponse>> findAllAdoptions(
            AdoptionFilter filter,
            @PageableDefault(size = 30) Pageable pageable
    ){
        return ResponseEntity.ok(adoptionService.findAll(filter, pageable));
    }

    @PostMapping("/{adoptionId}/pets")
    public ResponseEntity<PetResponse> addPet(
                @PathVariable Long adoptionId,
                @RequestBody @Valid PetRequest request,
                @AuthenticationPrincipal Publisher publisher
            ) {

        PetResponse response = adoptionService.addPet(adoptionId, request, publisher);
        URI uri = URI.create("/pets/" + response.id());
        return ResponseEntity.created(uri).body(response);
    }

    @PutMapping("/{adoptionId}/pets/{petId}")
    public ResponseEntity<PetResponse> updatePet(
        @PathVariable Long adoptionId,
        @PathVariable Long petId,
        @Valid @RequestBody PetUpdateRequest request,
        @AuthenticationPrincipal Publisher publisher
    ){
        PetResponse response = adoptionService.updateAPet(
              adoptionId, petId, request, publisher
        );
        return ResponseEntity.ok(response);

    }

    @DeleteMapping("/{adoptionId}/pets/{petId}")
    public ResponseEntity<Void> deactivatePet(
        @PathVariable Long adoptionId,
        @PathVariable Long petId,
        @AuthenticationPrincipal Publisher publisher
    ){
        adoptionService.deactivate(
              adoptionId, petId, publisher
        );
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{adoptionId}/pets/{petId}/vaccinations")
    public ResponseEntity<PetVaccineResponse> addVaccination(
        @PathVariable Long adoptionId,
        @PathVariable Long petId,
        @RequestBody@Valid PetVaccineRequest request,
        @AuthenticationPrincipal Publisher publisher
    ){
        PetVaccineResponse response = adoptionService.addVaccination(
            adoptionId, petId, request, publisher
        );
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{adoptionId}/pets/{petId}/vaccinations/{vaccinationId}")
    public ResponseEntity<Void> removeVaccination(
        @PathVariable Long adoptionId,
        @PathVariable Long petId,
        @PathVariable Long vaccinationId,
        @AuthenticationPrincipal Publisher publisher
    ){
        adoptionService.removeVaccination(
              adoptionId, petId, vaccinationId, publisher
        );
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/interests")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Void> requestAdoption(
            @PathVariable Long id,
            @AuthenticationPrincipal User adopter) {
        adoptionService.requestAdoption(id, adopter);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping("/{id}/interests")
    public ResponseEntity<List<InterestResponse>> listInterests(
            @PathVariable Long id,
            @AuthenticationPrincipal Publisher publisher) {
        return ResponseEntity.ok(adoptionService.listPendingInterests(id, publisher));
    }

    @PatchMapping("/{id}/interests/{interestId}/accept")
    public ResponseEntity<AdoptionResponse> acceptInterest(
            @PathVariable Long id,
            @PathVariable Long interestId,
            @AuthenticationPrincipal Publisher publisher) {
        return ResponseEntity.ok(adoptionService.acceptInterest(id, interestId, publisher));
    }

    @PatchMapping("/{id}/interests/{interestId}/reject")
    public ResponseEntity<Void> rejectInterest(
            @PathVariable Long id,
            @PathVariable Long interestId,
            @AuthenticationPrincipal Publisher publisher) {

        adoptionService.rejectInterest(id, interestId, publisher);

        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/interests/cancel")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<AdoptionResponse> cancelInterest(
            @PathVariable Long id,
            @AuthenticationPrincipal User adopter) {
        adoptionService.cancelByAdopter(id, adopter);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me/adoption-requests")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<List<MyAdoptionRequestResponse>> findMyAdoptionRequests(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(
                adoptionService.findMyAdoptionRequests(user)
        );
    }

    @PatchMapping("/{id}/complete")
    public ResponseEntity<AdoptionResponse> complete(
            @PathVariable Long id,
            @AuthenticationPrincipal Publisher publisher) {
        return ResponseEntity.ok(adoptionService.complete(id, publisher));
    }

}
