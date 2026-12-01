package com.example.pet_adoption.repository;

import com.example.pet_adoption.domain.accounts.Shelter;
import jakarta.validation.constraints.NotBlank;
import org.hibernate.validator.constraints.br.CNPJ;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShelterRepository extends JpaRepository<Shelter, Long> {
    boolean existsByCnpj(String cnpj);
}
