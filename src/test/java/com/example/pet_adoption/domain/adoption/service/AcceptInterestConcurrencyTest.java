package com.example.pet_adoption.domain.adoption.service;

import org.junit.jupiter.api.Test;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.ConcurrencyFailureException;
import org.springframework.web.server.ResponseStatusException;

import com.example.pet_adoption.domain.address.State;

import java.util.UUID;
import java.util.concurrent.*;
import java.util.*;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;
import com.example.pet_adoption.domain.accounts.Genre;
import com.example.pet_adoption.domain.accounts.Shelter;
import com.example.pet_adoption.domain.accounts.User;
import com.example.pet_adoption.domain.address.Address;
import com.example.pet_adoption.domain.adoption.Adoption;
import com.example.pet_adoption.domain.adoption.AdoptionInterest;
import com.example.pet_adoption.domain.adoption.AdoptionStatus;
import com.example.pet_adoption.domain.adoption.InterestStatus;
import com.example.pet_adoption.domain.pet.Dog;
import com.example.pet_adoption.domain.pet.pet_enums.*;
import com.example.pet_adoption.repository.AdoptionInterestRepository;
import com.example.pet_adoption.repository.AdoptionRepository;
import com.example.pet_adoption.repository.PublisherRepository;
import com.example.pet_adoption.service.AdoptionService;
import org.junit.jupiter.api.Test;
import org.springframework.dao.ConcurrencyFailureException;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.*;

import java.util.UUID;
import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
@ActiveProfiles("demo")
class AcceptInterestConcurrencyTest {

    @Autowired
    AdoptionService adoptionService;
    @Autowired
    PublisherRepository publisherRepository;
    @Autowired
    AdoptionRepository adoptionRepository;
    @Autowired
    AdoptionInterestRepository interestRepository;

    private Address address() {
        return new Address("59000000", State.RN, "Natal", "Centro", "Rua A", "10", null);
    }

    private String digits(int n) {
        return String.valueOf(ThreadLocalRandom.current()
                .nextLong((long) Math.pow(10, n - 1), (long) Math.pow(10, n)));
    }

    @Test
    void doisAceitesSimultaneosGeramUmUnicoAdotante() throws Exception {
        String s = UUID.randomUUID().toString().substring(0, 8);

        Shelter shelter = publisherRepository.save(new Shelter("abrigo-" + s + "@t.com", "x",
                "84999990000", address(), "Abrigo " + s, digits(14),
                new ArrayList<>(List.of("https://exemplo.com/a.jpg"))));
        User u1 = publisherRepository.save(new User("u1-" + s + "@t.com", "x", "84988880001",
                address(), "Ana", digits(11), null, LocalDate.of(2000, 1, 1), Genre.FEMALE));
        User u2 = publisherRepository.save(new User("u2-" + s + "@t.com", "x", "84988880002",
                address(), "Bia", digits(11), null, LocalDate.of(2000, 1, 1), Genre.FEMALE));

        Adoption adoption = new Adoption("Titulo", shelter, "Descricao", address());
        adoption.addPet(new Dog("Rex", "desc", 10.0, LocalDate.of(2022, 1, 1), false,
                PetGenre.MALE, Castration.CASTRATED,
                new HashSet<>(Set.of(GeneralTraits.CALM)),
                new ArrayList<>(List.of("https://exemplo.com/p.jpg")),
                DogBreed.SRD, new HashSet<>(Set.of(DogTraits.RETRIEVER))));
        Adoption saved = adoptionRepository.save(adoption);
        Long adoptionId = saved.getId();

        Long i1 = interestRepository.save(new AdoptionInterest(saved, u1)).getId();
        Long i2 = interestRepository.save(new AdoptionInterest(saved, u2)).getId();

        ExecutorService pool = Executors.newFixedThreadPool(2);
        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch start = new CountDownLatch(1);
        List<Future<Boolean>> results = new ArrayList<>();

        for (Long interestId : List.of(i1, i2)) {
            results.add(pool.submit(() -> {
                start.await();
                ready.countDown();
                try {
                    adoptionService.acceptInterest(adoptionId, interestId, shelter);
                    return true;
                } catch (ConcurrencyFailureException | ResponseStatusException e) {
                    return false;   // perdeu a corrida (lock otimista) ou chegou depois (409)
                }
            }));
        }
        ready.await();
        start.countDown();

        long sucessos = 0;
        for (Future<Boolean> f : results) if (f.get()) sucessos++;
        pool.shutdown();

        assertEquals(1, sucessos);
        assertEquals(1, interestRepository
                .findByAdoptionIdAndStatus(adoptionId, InterestStatus.ACCEPTED).size());
        assertEquals(AdoptionStatus.IN_PROGRESS,
                adoptionRepository.findById(adoptionId).orElseThrow().getStatus());
    }
}