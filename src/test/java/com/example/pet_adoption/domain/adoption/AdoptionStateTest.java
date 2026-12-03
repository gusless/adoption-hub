package com.example.pet_adoption.domain.adoption;

import com.example.pet_adoption.domain.accounts.Genre;
import com.example.pet_adoption.domain.accounts.User;
import com.example.pet_adoption.domain.address.Address;
import com.example.pet_adoption.domain.address.State;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertThrows;

class AdoptionStateTest {

    private Adoption novaAdocao(User user) {
        Address a = new Address("59000000", State.RN, "Natal", "Centro", "Rua A", "10", null);
        return new Adoption("Titulo", user, "Descricao", a);
    }

    private User user() {
        Address a = new Address("59000000", State.RN, "Natal", "Centro", "Rua A", "10", null);
        return new User("a@a.com", "x", "84999999999", a, "Maria", "12345678901",
                null, LocalDate.of(2000, 1, 1), Genre.FEMALE);
    }

    @Test
    void adocaoConcluidaNaoPodeSerReaberta() {
        User u = user();
        Adoption adoption = novaAdocao(u);
        adoption.startProgress(u);
        adoption.complete();

        assertThrows(InvalidAdoptionStateException.class, adoption::backToAvailable);
        assertThrows(InvalidAdoptionStateException.class, adoption::cancel);
        assertThrows(InvalidAdoptionStateException.class, () -> adoption.startProgress(u));
    }

    @Test
    void naoConcluiSemEstarEmAndamento() {
        Adoption adoption = novaAdocao(user());
        assertThrows(InvalidAdoptionStateException.class, adoption::complete);
    }
}