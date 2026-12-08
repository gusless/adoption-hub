package com.example.pet_adoption.service;

import com.example.pet_adoption.domain.address.State;
import com.example.pet_adoption.domain.adoption.Adoption;
import com.example.pet_adoption.domain.adoption.AdoptionPet;
import com.example.pet_adoption.domain.adoption.AdoptionStatus;
import com.example.pet_adoption.domain.adoption.dto.AdoptionFilter;
import com.example.pet_adoption.domain.pet.Cat;
import com.example.pet_adoption.domain.pet.Dog;
import com.example.pet_adoption.domain.pet.Pet;
import com.example.pet_adoption.domain.pet.pet_enums.*;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.text.Normalizer;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;

public final class AdoptionSpecification {

    private AdoptionSpecification() {}

    public static Specification<Adoption> withFilter(AdoptionFilter filter) {
        return Specification
              .where(hasStatus(filter.status()))
              .and(hasState(filter.state()))
              .and(hasCity(filter.city()))
              .and(hasSpecies(filter.specie()))
              .and(hasStage(filter.stage()))
              .and(hasGenre(filter.genre()))
              .and(hasBreed(filter.breed()));
    }

    public static Specification<Adoption> hasStatus(AdoptionStatus status) {
        return (root, query, cb) ->
              status == null ? null : cb.equal(root.get("status"), status);
    }

    public static Specification<Adoption> hasState(State state) {
        return (root, query, cb) ->
              state == null ? null : cb.equal(root.get("address").get("state"), state);
    }

    public static Specification<Adoption> hasCity(String city) {
        return (root, query, cb) -> {
            if (city == null || city.isBlank()) return null;
            return cb.like(
                  cb.lower(root.get("address").get("city")),
                  "%" + city.trim().toLowerCase() + "%"
            );
        };
    }

    public static Specification<Adoption> hasSpecies(Specie specie) {
        return (root, query, cb) -> {
            if (specie == null) return null;
            query.distinct(true);
            Join<Adoption, AdoptionPet> adoptionPetJoin = root.join("adoptionPets");
            Join<AdoptionPet, Pet> petJoin = adoptionPetJoin.join("pet");

            return switch (specie) {
                case Specie.CAT -> cb.equal(petJoin.type(), Cat.class);
                case Specie.DOG -> cb.equal(petJoin.type(), Dog.class);
            };
        };
    }

    public static Specification<Adoption> hasStage(List<LifeStage> stages) {
        return (root, query, cb) -> {
            if (stages == null || stages.isEmpty()) return null;

            query.distinct(true);
            Join<Adoption, AdoptionPet> adoptionPetJoin = root.join("adoptionPets");
            Join<AdoptionPet, Pet> petJoin = adoptionPetJoin.join("pet");

            LocalDate today = LocalDate.now();

            List<Predicate> stagePredicates = stages.stream()
                  .filter(Objects::nonNull)
                  .map(stage -> {
                      LocalDate bornBeforeOrOn = today.minusYears(stage.getMinAgeYears());

                      if (stage == LifeStage.SENIOR) {
                          return cb.lessThanOrEqualTo(petJoin.get("birth"), bornBeforeOrOn);
                      }

                      LocalDate bornAfter = today.minusYears(stage.getMaxAgeYears());
                      return cb.and(
                            cb.greaterThan(petJoin.get("birth"), bornAfter),
                            cb.lessThanOrEqualTo(petJoin.get("birth"), bornBeforeOrOn)
                      );
                  })
                  .toList();

            if (stagePredicates.isEmpty()) return null;

            return cb.or(stagePredicates.toArray(new Predicate[0]));
        };
    }

    public static Specification<Adoption> hasGenre(PetGenre genre) {
        return (root, query, cb) -> {
            if (genre == null) return null;
            query.distinct(true);
            Join<Adoption, AdoptionPet> adoptionPetJoin = root.join("adoptionPets");
            Join<AdoptionPet, Pet> petJoin = adoptionPetJoin.join("pet");

            return cb.equal(petJoin.get("genre"), genre);
        };
    }

    public static Specification<Adoption> hasBreed(String breedSearch) {
        return (root, query, cb) -> {
            if (breedSearch == null || breedSearch.isBlank()) return null;

            String normalized = normalizeText(breedSearch);

            List<DogBreed> matchingDogs = Arrays.stream(DogBreed.values())
                  .filter(b -> normalizeText(b.getDisplayName()).contains(normalized)
                        || normalizeText(b.name()).contains(normalized))
                  .toList();

            List<CatBreed> matchingCats = Arrays.stream(CatBreed.values())
                  .filter(b -> normalizeText(b.getDisplayName()).contains(normalized)
                        || normalizeText(b.name()).contains(normalized))
                  .toList();

            if (matchingDogs.isEmpty() && matchingCats.isEmpty()) {
                return cb.disjunction();
            }

            query.distinct(true);
            Join<Adoption, AdoptionPet> adoptionPetJoin = root.join("adoptionPets");
            Join<AdoptionPet, Pet> petJoin = adoptionPetJoin.join("pet");

            List<Predicate> predicates = new ArrayList<>();

            if (!matchingDogs.isEmpty()) {
                predicates.add(cb.and(
                      cb.equal(petJoin.type(), Dog.class),
                      cb.treat(petJoin, Dog.class).get("breed").in(matchingDogs)
                ));
            }

            if (!matchingCats.isEmpty()) {
                predicates.add(cb.and(
                      cb.equal(petJoin.type(), Cat.class),
                      cb.treat(petJoin, Cat.class).get("breed").in(matchingCats)
                ));
            }

            return cb.or(predicates.toArray(new Predicate[0]));
        };
    }

    private static String normalizeText(String text) {
        return Normalizer.normalize(text.trim(), Normalizer.Form.NFD)
              .replaceAll("\\p{M}", "")
              .toLowerCase();
    }

    public static Specification<Adoption> belongsToPublisher(Long id) {
        return (root, query, cb) ->
              id == null ? null : cb.equal(root.get("publisher").get("id"), id);
    }
}