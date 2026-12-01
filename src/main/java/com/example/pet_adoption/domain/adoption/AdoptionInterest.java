package com.example.pet_adoption.domain.adoption;

import com.example.pet_adoption.domain.accounts.User;
import jakarta.persistence.*;

@Entity
@Table(name = "adoption_interests")
public class AdoptionInterest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "adoption_id", nullable = false)
    private Adoption adoption;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "adopter_id", nullable = false)
    private User adopter;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private InterestStatus status = InterestStatus.PENDING;

    protected AdoptionInterest(){}

    public AdoptionInterest(Adoption adoption, User adopter) {
        this.adoption = adoption;
        this.adopter = adopter;
    }

    public void accept() { this.status = InterestStatus.ACCEPTED; }

    public void reject() { this.status = InterestStatus.REJECTED; }

    public void cancel() { this.status = InterestStatus.CANCELED; }

    public Long getId() {
        return id;
    }

    public Adoption getAdoption() {
        return adoption;
    }

    public User getAdopter() {
        return adopter;
    }

    public InterestStatus getStatus() {
        return status;
    }
}
