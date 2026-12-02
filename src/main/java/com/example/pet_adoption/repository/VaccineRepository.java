package com.example.pet_adoption.repository;

import com.example.pet_adoption.domain.vaccine.TargetSpecie;
import com.example.pet_adoption.domain.vaccine.Vaccine;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface VaccineRepository extends JpaRepository<Vaccine, Long> {

    Page<Vaccine> findAllByTargetSpecieIn(Collection<TargetSpecie> targetSpecies, Pageable pageable);
}
