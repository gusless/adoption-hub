package com.example.pet_adoption.service;

import com.example.pet_adoption.domain.accounts.Shelter;
import com.example.pet_adoption.domain.accounts.User;
import com.example.pet_adoption.domain.accounts.dto.RegisterShelterRequest;
import com.example.pet_adoption.domain.accounts.dto.RegisterUserRequest;
import com.example.pet_adoption.domain.address.Address;
import com.example.pet_adoption.repository.PublisherRepository;
import com.example.pet_adoption.repository.ShelterRepository;
import com.example.pet_adoption.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Period;

@Service
public class AuthService {
    private final PublisherRepository publisherRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final ShelterRepository shelterRepository;

    public AuthService(PublisherRepository publisherRepository, PasswordEncoder passwordEncoder, UserRepository userRepository, ShelterRepository shelterRepository) {
        this.publisherRepository = publisherRepository;
        this.passwordEncoder = passwordEncoder;
        this.userRepository = userRepository;
        this.shelterRepository = shelterRepository;
    }

    @Transactional
    public User registerUser(RegisterUserRequest request){
        if (publisherRepository.existsByEmail(request.email())){
            throw new IllegalArgumentException("E-mail já cadastrado.");
        }
        if (userRepository.existsByCpf(request.cpf())) {
            throw new IllegalArgumentException("CPF já cadastrado.");
        }

        validateMinimumAge(request.birth());

        User user = new User(
              request.email(),
              passwordEncoder.encode(request.password()),
              request.phone(),
              new Address(request.address()),
              request.name(),
              request.cpf(),
              request.photoUrl(),
              request.birth(),
              request.genre()
        );
        return publisherRepository.save(user);
    }

    public Shelter registerShelter(RegisterShelterRequest request){
        if (publisherRepository.existsByEmail(request.email())){
            throw new IllegalArgumentException("E-mail já cadastrado.");
        }
        if (shelterRepository.existsByCnpj(request.cnpj())) {
            throw new IllegalArgumentException("CNPJ já cadastrado.");
        }

        Shelter shelter = new Shelter(
              request.email(),
              passwordEncoder.encode(request.password()),
              request.phone(),
              new Address(request.address()),
              request.shelterName(),
              request.cnpj(),
              request.photoUrls()
        );
        return publisherRepository.save(shelter);
    }

    private void validateMinimumAge(LocalDate birth) {
        if (Period.between(birth, LocalDate.now()).getYears() < 18) {
            throw new IllegalArgumentException("Deve ter pelo menos 18 anos");
        }
    }

}
