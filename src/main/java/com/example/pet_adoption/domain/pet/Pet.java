package com.example.pet_adoption.domain.pet;

import com.example.pet_adoption.domain.accounts.User;
import com.example.pet_adoption.domain.address.Address;
import com.example.pet_adoption.domain.adoption.Adoption;
import com.example.pet_adoption.domain.adoption.AdoptionPet;
import com.example.pet_adoption.domain.pet.dto.DogRequest;
import com.example.pet_adoption.domain.pet.dto.PetRequest;
import com.example.pet_adoption.domain.pet.dto.PetUpdateRequest;
import com.example.pet_adoption.domain.pet.pet_enums.Castration;
import com.example.pet_adoption.domain.pet.pet_enums.GeneralTraits;
import com.example.pet_adoption.domain.pet.pet_enums.PetGenre;
import com.example.pet_adoption.domain.vaccine.PetVaccine;
import com.example.pet_adoption.domain.vaccine.TargetSpecie;
import com.example.pet_adoption.domain.vaccine.Vaccine;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.Period;
import java.util.*;
import java.util.stream.Collectors;

@Entity
    @Table(name = "pets")
    @Inheritance(strategy = InheritanceType.SINGLE_TABLE)
    @DiscriminatorColumn(name = "pet_type", discriminatorType = DiscriminatorType.STRING)
    public abstract class Pet {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(length = 30, nullable = false)
        private String name;

        @Column(length = 2000)
        private String description;

        private Double weight;

        @Column(nullable = false)
        private LocalDate birth;

        @Column(nullable = false)
        private boolean estimatedBirth;

        @Enumerated(EnumType.STRING)
        @Column(nullable = false)
        private PetGenre genre;

        @Enumerated(EnumType.STRING)
        @Column(nullable = false)
        private Castration castration;

        @ElementCollection
        @CollectionTable(
              name = "general_traits",
              joinColumns = @JoinColumn(name = "pet_id")
        )
        @Enumerated(EnumType.STRING)
        @Column(name = "trait")
        private Set<GeneralTraits> generalTraits = new HashSet<>();

        @OneToMany(mappedBy = "pet", cascade = CascadeType.ALL, orphanRemoval = true)
        private final List<PetVaccine> vaccinations = new ArrayList<>();

        @ElementCollection
        @CollectionTable(
              name = "pet_photos",
              joinColumns = @JoinColumn(name = "pet_id")
        )
        @OrderColumn(name = "display_order")
        @Column(name = "url", nullable = false, length = 500)
        private List<String> photoUrls = new ArrayList<>();

        @OneToMany(mappedBy = "pet", cascade = CascadeType.ALL, orphanRemoval = true)
        private final List<AdoptionPet> adoptions = new ArrayList<>();

        @Column(name = "adopted", nullable = false)
        private boolean adopted = false;

        @Column(name = "active", nullable = false)
        private boolean active = true;

    protected Pet(){}

    public Pet(
          String name, String description, Double weight, LocalDate birth,
          boolean estimatedBirth, PetGenre genre, Castration castration,
          Set<GeneralTraits> generalTraits,  List<String> photoUrls) {
        this.name = trimString(name);
        this.description = trimString(description);
        this.weight = weight;
        this.birth = birth;
        this.estimatedBirth = estimatedBirth;
        this.genre = genre;
        this.castration = castration;
        this.generalTraits = generalTraits;
        this.photoUrls = photoUrls;
    }

    public Pet(
            String name, String description, Double weight, LocalDate birth,
            boolean estimatedBirth, PetGenre genre, Castration castration,
            Set<GeneralTraits> generalTraits,  List<String> photoUrls, boolean adopted) {
        this.name = trimString(name);
        this.description = trimString(description);
        this.weight = weight;
        this.birth = birth;
        this.estimatedBirth = estimatedBirth;
        this.genre = genre;
        this.castration = castration;
        this.generalTraits = generalTraits;
        this.photoUrls = photoUrls;
        this.adopted = adopted;
    }

    public Pet(PetRequest petRequest) {
        this.name = trimString(petRequest.name());
        this.description= trimString(petRequest.description());
        this.weight = petRequest.weight();
        this.birth = petRequest.birth();
        this.estimatedBirth = petRequest.estimatedBirth();
        this.genre = petRequest.genre();
        this.castration = petRequest.castration();
        this.generalTraits = petRequest.generalTraits();
        this.photoUrls = new ArrayList<>(petRequest.photoUrls());
    }

    @Transient
    public Period getAge(){
        if (this.birth == null){
            throw new NullPointerException("A idade não pode ser vazia");
        }
        return Period.between(birth, LocalDate.now());
    }

    public void AddPhotoUrl(String url){
        if (this.photoUrls.size() >= 10){
            throw new IllegalStateException("Limite máximo de 10 fotos por pet excedido");
        }
        this.photoUrls.add(url);
    }

    protected void updateBase(String name, String description, Double weight, LocalDate birth,
                       boolean estimatedBirth, PetGenre genre, Castration castration,
                       Set<GeneralTraits> generalTraits,  List<String> photoUrls){

        if (!this.active){
            throw new IllegalStateException("Este pet já foi adotado.");
        }
        this.name = name;
        this.description = description;
        this.weight = weight;
        this.birth = birth;
        this.estimatedBirth = estimatedBirth;
        this.genre = genre;
        this.castration = castration;

        this.generalTraits.clear();
        this.generalTraits = generalTraits;

        this.photoUrls.clear();
        this.photoUrls = photoUrls;
    }

    protected static String trimString(String toTrim){
        return (toTrim != null )
              ? toTrim.trim()
              : null;
    }

    public abstract TargetSpecie getTargetSpecies();

    public void addVaccination(
            Vaccine vaccine, LocalDate appliedAt, LocalDate nextDoseAt
    ){
        if (vaccine.getTargetSpecie() != this.getTargetSpecies()
        && vaccine.getTargetSpecie() != TargetSpecie.BOTH){
            throw new IllegalArgumentException(
                    "A vacina " + vaccine.getName() + " não é compatível com "
                    + this.getTargetSpecies().getDisplayName().toLowerCase() + "s."
            );
        }
        this.vaccinations.add(new PetVaccine(this, vaccine, appliedAt, nextDoseAt));
    }

    public void removeVaccination(PetVaccine vaccination){
        PetVaccine toRemove = this.vaccinations.stream()
              .filter(v -> Objects.equals(v.getId(), vaccination.getId()))
              .findFirst()
              .orElseThrow(() -> new EntityNotFoundException("Vacinação não encontrada neste pet."));
        this.vaccinations.remove(toRemove);
        toRemove.setPet(null);
    }

    public List<String> getGeneralTraitsWithDisplayName(){
        return this.generalTraits.stream()
              .map(GeneralTraits::getDisplayName)
              .toList();
    }

    public abstract List<String> getSpecieTraitsWithDisplayName();

    public void addAdoption(AdoptionPet adoptionPet) {
        this.adoptions.add(adoptionPet);
    }

    public void deactivate(){
        this.active = false;
    }

    public void markAsAdopted() {
        this.adopted = true;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public Double getWeight() {
        return weight;
    }

    public LocalDate getBirth() {
        return birth;
    }

    public boolean isEstimatedBirth() {
        return estimatedBirth;
    }

    public PetGenre getGenre() {
        return genre;
    }

    public Castration getCastration() {
        return castration;
    }

    public Set<GeneralTraits> getGeneralTraits() {
        return generalTraits;
    }

    public List<PetVaccine> getVaccination() {
        return vaccinations;
    }

    public List<String> getPhotoUrls() {
        return photoUrls;
    }

    public List<AdoptionPet> getAdoptions() {
        return adoptions;
    }

    public boolean isAdopted() {
        return adopted;
    }

    public boolean isActive() {
        return active;
    }
}

