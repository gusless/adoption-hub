package com.example.pet_adoption.service;

import com.example.pet_adoption.domain.address.State;
import com.example.pet_adoption.domain.adoption.Adoption;
import com.example.pet_adoption.domain.adoption.AdoptionStatus;
import com.example.pet_adoption.domain.adoption.dto.AdoptionFilter;
import com.example.pet_adoption.domain.pet.Cat;
import com.example.pet_adoption.domain.pet.Dog;
import com.example.pet_adoption.domain.pet.Pet;
import com.example.pet_adoption.domain.pet.pet_enums.*;
import jakarta.persistence.criteria.Join;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;

public final class AdoptionSpecification {

    private AdoptionSpecification(){}

    public static Specification<Adoption> withFilter(AdoptionFilter filter) {
        return Specification
                .where(hasStatus(filter.status()))
                .and(hasState(filter.state()))
                .and(hasCity(filter.city()))
                .and(hasSpecies(filter.specie()))
                .and(hasStage(filter.stage()))
                .and(hasGenre(filter.genre()))
                .and(hasCatBreed(filter.catBreed()))
                .and(hasDogBreed(filter.dogBreed()));
    }

    private static Specification<Adoption> hasStatus(AdoptionStatus status) {
        return (root, query, cb) ->
            status == null ? null : cb.equal(root.get("status"), status);
    }

    private static Specification<Adoption> hasState(State state) {
        return (root, query, cb) ->
            state == null ? null : cb.equal(root.get("address").get("state"), state);
    }

    private static Specification<Adoption> hasCity(String city) {
        return (root, query, cb) -> {
            if (city == null || city.isBlank()) return null;
            return cb.like(
                cb.lower(root.get("address").get("city")),
                "%" + city.trim().toLowerCase() + "%"
            );
        };
    }

    private static Specification<Adoption> hasSpecies(Specie specie){
        return (root, query, cb) -> {
            if (specie == null) return null;
            query.distinct(true);
            Join<Adoption, Pet> petJoin = root.join("pets");

            return switch (specie) {
                case Specie.CAT -> cb.equal(petJoin.type(), Cat.class);
                case Specie.DOG -> cb.equal(petJoin.type(), Dog.class);
            };
        };
    }

    private static Specification<Adoption> hasStage(LifeStage stage){
        return (root, query, cb) -> {
          if (stage == null) return null;
          query.distinct(true);
          Join<Adoption, Pet> petJoin = root.join("pets");

          LocalDate today = LocalDate.now();
          LocalDate bornBeforeOrOn = today.minusYears(stage.getMinAgeYears());

          if (stage == LifeStage.SENIOR) {
              return cb.lessThanOrEqualTo(petJoin.get("birth"),
                  LifeStage.SENIOR.getMinAgeYears());
          }

          LocalDate bornAfter = today.minusYears(stage.getMaxAgeYears());

          return cb.and(
              cb.greaterThan(petJoin.get("birth"), bornAfter),
              cb.lessThanOrEqualTo(petJoin.get("birth"), bornBeforeOrOn)
          );
        };
    }

    private static Specification<Adoption> hasGenre(PetGenre genre){
        return (root, query, cb) -> {
            if (genre == null) return null;
            query.distinct(true);
            Join<Adoption, Pet> petJoin = root.join("pets");

            return cb.equal(petJoin.get("genre"), genre);
        };
    }

    private static Specification<Adoption> hasCatBreed(CatBreed breed){
        return (root, query, cb) -> {
            if (breed == null) return null;
            query.distinct(true);
            Join<Adoption, Cat> catJoin = cb.treat(
                root.join("pets"), Cat.class);
            return cb.equal(catJoin.get("breed"), breed);
        };
    }

    private static Specification<Adoption> hasDogBreed(DogBreed breed){
        return (root, query, cb) -> {
            if (breed == null) return null;
            query.distinct(true);
            Join<Adoption, Dog> dogJoin = cb.treat(
                root.join("pets"), Dog.class);
            return cb.equal(dogJoin.get("breed"), breed);
        };
    }

}
