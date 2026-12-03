package com.example.pet_adoption.domain.adoption.service;

import com.example.pet_adoption.domain.accounts.Publisher;
import com.example.pet_adoption.repository.PublisherRepository;
import com.example.pet_adoption.service.JwtService;
import jakarta.transaction.Transactional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("demo")
@Transactional // desfaz a desativação ao final
class JwtFilterTest {

    @Autowired
    MockMvc mvc;
    @Autowired
    JwtService jwtService;
    @Autowired
    PublisherRepository publisherRepository;

    @Test
    void tokenInvalidoNaoQuebraRotaPublica() throws Exception {
        mvc.perform(get("/adoptions").header("Authorization", "Bearer lixo"))
                .andExpect(status().isOk());
        mvc.perform(get("/users/me/adoptions").header("Authorization", "Bearer lixo"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void contaDesativadaPerdeAcessoNaHora() throws Exception {
        Publisher shelter = publisherRepository.findByEmail("abrigo@email.com").orElseThrow();
        String token = jwtService.generateToken(shelter);

        mvc.perform(get("/users/me/adoptions").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        shelter.deactivate();
        publisherRepository.saveAndFlush(shelter);

        mvc.perform(get("/users/me/adoptions").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }
}
