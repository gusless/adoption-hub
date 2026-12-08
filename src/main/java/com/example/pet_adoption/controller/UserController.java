package com.example.pet_adoption.controller;

import com.example.pet_adoption.domain.accounts.Publisher;
import com.example.pet_adoption.domain.accounts.User;
import com.example.pet_adoption.domain.adoption.AdoptionStatus;
import com.example.pet_adoption.domain.adoption.dto.AdoptionResponse;
import com.example.pet_adoption.domain.adoption.dto.MyAdoptionRequestResponse;
import com.example.pet_adoption.service.AdoptionService;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.data.web.PagedModel;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/users")
public class UserController {

    private final AdoptionService adoptionService;

    public UserController(AdoptionService adoptionService) {
        this.adoptionService = adoptionService;
    }

    @GetMapping("/me/adoptions")
    public ResponseEntity<PagedModel<AdoptionResponse>> findMyAdoptions(
          @RequestParam(required = false) AdoptionStatus status,
          @PageableDefault(size = 10, sort = "postedAt", direction = Sort.Direction.DESC) Pageable pageable,
          @AuthenticationPrincipal Publisher publisher
          ){
        return ResponseEntity.ok(
            adoptionService.findByPublisher(publisher, status, pageable)
        );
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

}
