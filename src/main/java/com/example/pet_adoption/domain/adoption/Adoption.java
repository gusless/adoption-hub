package com.example.pet_adoption.domain.adoption;

import com.example.pet_adoption.domain.accounts.Publisher;
import com.example.pet_adoption.domain.address.Address;

import com.example.pet_adoption.domain.pet.Pet;
import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.hibernate.validator.constraints.Length;

import java.time.LocalDateTime;
import java.util.*;

@Entity
@Table(name = "adoptions")
public class Adoption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 30, nullable = false)
    private String title;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "publisher_id", nullable = false)
    private Publisher publisher;

    @OneToMany(mappedBy = "adoption", cascade = CascadeType.ALL, orphanRemoval = true)
    private final Set<AdoptionPet> adoptionPets = new HashSet<>();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AdoptionStatus status;

    @ElementCollection
    @CollectionTable(
            name = "adoption_status_history",
            joinColumns = @JoinColumn(name = "adoption_id")
    )
    @OrderBy("changedAt ASC")
    private final List<StatusChange> statusHistory = new ArrayList<>();

    private final LocalDateTime postedAt = LocalDateTime.now();

    @Column(length = 2000)
    private String description;

    @ManyToOne(fetch = FetchType.LAZY, optional = false, cascade = CascadeType.PERSIST)
    @JoinColumn(name = "address_id", nullable = false)
    private Address address;

    protected Adoption(){}

    public Adoption(String title, Publisher publisher, String description, Address address) {
        this.title = title;
        this.publisher = publisher;
        this.description = description;
        this.address = address;
        changeStatus(AdoptionStatus.UP_FOR_ADOPTION);
    }

    public void changeStatus(AdoptionStatus newStatus){
        Objects.requireNonNull(newStatus, "O status da adoção não pode ser nulo");
        this.status = newStatus;
        statusHistory.add(new StatusChange(newStatus));
    }

    public void addPet(Pet pet) {
        AdoptionPet adoptionPet = new AdoptionPet(this, pet);
        this.adoptionPets.add(adoptionPet);
        pet.addAdoption(adoptionPet);
    }

    public void update(String title, String description, Address address) {
        this.title = title;
        this.description = description;
        this.address = address;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public Publisher getPublisher() {
        return publisher;
    }

    public Set<AdoptionPet> getAdoptionPets() {
        return adoptionPets;
    }

    public AdoptionStatus getStatus() {
        return status;
    }

    public List<StatusChange> getStatusHistory() {
        return statusHistory;
    }

    public LocalDateTime getPostedAt() {
        return postedAt;
    }

    public String getDescription() {
        return description;
    }

    public Address getAddress() {
        return address;
    }

}
