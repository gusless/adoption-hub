package com.example.pet_adoption.domain.adoption;

import com.example.pet_adoption.domain.pet.Pet;
import jakarta.persistence.*;

@Entity
@Table(name = "adoption_pets")
public class AdoptionPet {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "adoption_id", nullable = false)
    private Adoption adoption;

    @ManyToOne(fetch = FetchType.LAZY, optional = false, cascade = CascadeType.PERSIST)
    @JoinColumn(name = "pet_id", nullable = false)
    private Pet pet;

    protected AdoptionPet(){}

    public AdoptionPet(Adoption adoption, Pet pet) {
        this.adoption = adoption;
        this.pet = pet;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Adoption getAdoption() {
        return adoption;
    }

    public void setAdoption(Adoption adoption) {
        this.adoption = adoption;
    }

    public Pet getPet() {
        return pet;
    }

    public void setPet(Pet pet) {
        this.pet = pet;
    }
}
