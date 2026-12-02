package com.example.pet_adoption.service;

import com.example.pet_adoption.domain.vaccine.TargetSpecie;
import com.example.pet_adoption.domain.vaccine.Vaccine;
import com.example.pet_adoption.domain.vaccine.dto.VaccineResponse;
import com.example.pet_adoption.repository.VaccineRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class VaccineService {

    private final VaccineRepository vaccineRepository;

    public VaccineService(VaccineRepository vaccineRepository) {
        this.vaccineRepository = vaccineRepository;
    }

    public Page<VaccineResponse> findByTarget(TargetSpecie target, Pageable pageable) {
        Page<Vaccine> vaccines = switch (target) {
            case null -> vaccineRepository.findAll(pageable);
            case DOG -> vaccineRepository.findAllByTargetSpecieIn(List.of(TargetSpecie.DOG, TargetSpecie.BOTH), pageable);
            case CAT -> vaccineRepository.findAllByTargetSpecieIn(List.of(TargetSpecie.CAT, TargetSpecie.BOTH), pageable);
            case BOTH -> vaccineRepository.findAllByTargetSpecieIn(List.of(TargetSpecie.BOTH), pageable);
        };

        return vaccines.map(VaccineResponse::new);
    }
}
