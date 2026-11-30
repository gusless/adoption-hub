package com.example.pet_adoption.service;

import com.example.pet_adoption.domain.pet.Pet;
import com.example.pet_adoption.domain.vaccine.PetVaccine;
import com.example.pet_adoption.domain.vaccine.TargetSpecie;
import com.example.pet_adoption.domain.vaccine.Vaccine;
import com.example.pet_adoption.domain.vaccine.dto.PetVaccineRequest;
import com.example.pet_adoption.repository.VaccineRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class PetVaccineService {

    private final VaccineRepository vaccineRepository;

    public PetVaccineService(VaccineRepository vaccineRepository) {
        this.vaccineRepository = vaccineRepository;
    }

    public void attachVaccinations(Pet pet, @Valid List<PetVaccineRequest> vaccinations) {
        if (vaccinations == null || vaccinations.isEmpty()) return;
        for (PetVaccineRequest vac : vaccinations){
            Vaccine vaccine = vaccineRepository.findById(vac.vaccineId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

            pet.addVaccination(vaccine, vac.appliedAt(), vac.nextDoseAt());
        }
    }
}
