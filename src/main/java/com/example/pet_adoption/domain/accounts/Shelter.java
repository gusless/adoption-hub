package com.example.pet_adoption.domain.accounts;

import com.example.pet_adoption.domain.address.Address;
import jakarta.persistence.*;
import org.jspecify.annotations.NullMarked;
import org.jspecify.annotations.Nullable;
import org.springframework.security.core.GrantedAuthority;

import java.util.*;

@Entity
@Table(name = "shelters")
public class Shelter extends Publisher {

    @Column(name = "shelter_name", nullable = false, length = 250)
    private String shelterName;

    @Column(nullable = false, updatable = false, unique = true, length = 14)
    private String cnpj;

    @ElementCollection
    @CollectionTable(
            name = "shelter_photos",
            joinColumns = @JoinColumn(name = "shelter_id")
    )
    @OrderColumn(name = "display_order")
    @Column(name = "url", length = 500, nullable = false)
    private List<String> photoUrls = new ArrayList<>();

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "shelter_collaborator",
            joinColumns = @JoinColumn(name = "shelter_id"),
            inverseJoinColumns = @JoinColumn(name = "user_id")
    )
    private final Set<User> collaborators = new HashSet<>();

    protected Shelter(){}

    @Override
    @NullMarked
    public String getDisplayName() {
        return shelterName;
    }

    public Shelter(String email, String password, String phone, Address address,
                   String shelterName, String cnpj, List<String> photoUrls) {
        super(email, password, phone, address, Role.SHELTER);
        setShelterName(shelterName);
        setCnpj(cnpj);
        this.photoUrls = photoUrls;
    }

    public String getShelterName() {
        return shelterName;
    }

    public String getCnpj() {
        return cnpj;
    }

    public List<String> getPhotoUrls() {
        return photoUrls;
    }

    public Set<User> getCollaborators() {
        return collaborators;
    }

    private void setShelterName(String shelterName) {
        this.shelterName = (shelterName != null)
              ? shelterName.trim()
              : null;
    }

    private void setCnpj(String cnpj) {
        this.cnpj = (cnpj != null)
              ? cnpj.replaceAll("\\D", "")
              : null;
    }
}
