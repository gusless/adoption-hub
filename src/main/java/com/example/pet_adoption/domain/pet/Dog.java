package com.example.pet_adoption.domain.pet;

import com.example.pet_adoption.domain.pet.dto.DogRequest;
import com.example.pet_adoption.domain.pet.pet_enums.*;
import com.example.pet_adoption.domain.vaccine.TargetSpecie;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Entity
@DiscriminatorValue("DOG")
public class Dog extends Pet {

    @Enumerated(EnumType.STRING)
    private DogBreed breed;

    @ElementCollection
    @CollectionTable(
            name = "dog_traits",
            joinColumns = @JoinColumn(name = "pet_id")
    )
    @Enumerated(EnumType.STRING)
    @Column(name = "trait")
    private Set<DogTraits> dogTraits = new HashSet<>();

    protected Dog(){}


    public Dog(DogRequest dogRequest) {
        super(dogRequest);
        this.breed = dogRequest.breed();
        this.dogTraits = dogRequest.dogTraits();
    }

    public Dog(String name, String description, Double weight, LocalDate birth,
               boolean estimatedBirth, PetGenre genre, Castration castration,
               Set<GeneralTraits> generalTraits, List<String> photoUrls,
               DogBreed breed, Set<DogTraits> dogTraits, boolean adopted) {
        super(name, description, weight, birth, estimatedBirth,
              genre, castration, generalTraits, photoUrls, adopted);
        this.breed = breed;
        this.dogTraits = dogTraits;
    }

    public Dog(String name, String description, Double weight, LocalDate birth,
               boolean estimatedBirth, PetGenre genre, Castration castration,
               Set<GeneralTraits> generalTraits, List<String> photoUrls,
               DogBreed breed, Set<DogTraits> dogTraits) {
        super(name, description, weight, birth, estimatedBirth,
              genre, castration, generalTraits, photoUrls);
        this.breed = breed;
        this.dogTraits = dogTraits;
    }

    public void update(String name, String description, Double weight, LocalDate birth,
                       boolean estimatedBirth, PetGenre genre, Castration castration,
                       Set<GeneralTraits> generalTraits, List<String> photoUrls,
                       DogBreed breed, Set<DogTraits> dogTraits) {
        super.updateBase(name, description, weight, birth, estimatedBirth,
              genre, castration, generalTraits, photoUrls);
        this.breed = breed;
        this.dogTraits = dogTraits;
    }

    @Override
    public List<String> getSpecieTraitsWithDisplayName(){
        return this.dogTraits.stream()
              .map(DogTraits::getDisplayName)
              .toList();
    }

    @Override
    public TargetSpecie getTargetSpecies() {
        return TargetSpecie.DOG;
    }

    public DogBreed getBreed() {
        return breed;
    }

    public Set<DogTraits> getDogTraits() {
        return dogTraits;
    }
}
