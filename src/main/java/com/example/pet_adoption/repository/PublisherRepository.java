package com.example.pet_adoption.repository;

import com.example.pet_adoption.domain.accounts.Publisher;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PublisherRepository extends JpaRepository<Publisher, Long> {
    Optional<Publisher> findByEmail(String email);

    boolean existsByEmail(@NotBlank @Email String email);

    List<Publisher> id(Long id);
}
